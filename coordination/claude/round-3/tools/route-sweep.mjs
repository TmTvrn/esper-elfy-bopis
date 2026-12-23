// Walk and cart sweep for the Display Lab floor. No browser needed.
//   node coordination/claude/round-3/tools/route-sweep.mjs [--root <worktree>] [--json] [--only <routeId>]
// Drives a shopper through the real MovementSystem + CollisionWorld and
// sweeps rigid cart / pallet-jack footprints along the same polylines
// against world.solids from buildFloor(). Clearance = gap between the
// footprint and the nearest solid in the 0.05-1.8 m band above the floor.
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'

export async function routeSweep(ROOT,{only}={}){
const L=ROOT+'/art-source/shelf-atlas/display-lab/floor/', G=ROOT+'/archive/gray-store/src/'
const { buildFloor } = await import(L+'plan.js')
const { STEP } = await import(L+'curve.js')
const { PlayerState, PLAYER } = await import(G+'game/player-state.js')
const { EventBus } = await import(G+'core/events.js')
const { MovementSystem } = await import(G+'game/systems/movement-system.js')
const { CollisionWorld } = await import(G+'game/collision-world.js')
const { liftRide, inCar } = await import(L+'lift.js')
const { shaft } = await import(L+'lift-shaft.js')
const { freightShaft, inFreightCar } = await import(L+'freight.js')
const { lanes } = await import(L+'checkout.js')
const E=lanes[0].x, F=lanes[1].x // express and family lane centres, from the build
// Lane 01 exit: follow the painted Express inlay when the build has one
// (floor/express-inlay.js, 81109ec). Its joints are not exported, so
// capture the centre ribbon (width 1.094 at y .013) through the kit API.
let paint=null
try{
  const {expressInlay}=await import(L+'express-inlay.js'), rods=[], boxes=[]
  const centre=(y,w)=>Math.abs(y-.013)<1e-6&&Math.abs(w-1.094)<1e-6
  expressInlay({put:(t,x,y,z,w)=>{if(t==='rod'&&centre(y,w))rods.push([x,z])},
    box:(x,y,z,w)=>{if(centre(y,w))boxes.push([x,z])}},lanes[0])
  if(rods.length&&boxes.length)paint=[[2*boxes[0][0]-rods[0][0],2*boxes[0][1]-rods[0][1]],...rods]
}catch{}
const lane01=paint?[...paint,[paint.at(-1)[0],3.2]]:[[E,3.2]]
const lane01Source=paint?'painted inlay, '+paint.length+' joints':'straight lane line x '+Math.round(E*100)/100
const { world } = buildFloor()

// ---- Footprints (metres). P is the pivot that stays on the polyline. ----
// a runs along travel (+ ahead of P), b across. Discs are [a,b,r].
const VEHICLES={
  shopper:{note:'PLAYER square, half-width '+PLAYER.halfWidth,square:PLAYER.halfWidth},
  // Full-size supermarket cart 0.60 W x 0.95 L (assumed), fixed rear axle
  // 0.15 m in from the back, so it pivots there. Pusher is a 0.25 m disc.
  cart:{note:'cart 0.60 x 0.95 m + pusher disc r0.25, pivot on rear axle',
    push:{rects:[[-.15,.80,.60]],discs:[[-.45,0,.25]]}},
  // GMA pallet 1219 x 1016 (forks enter the 1016 face) on a 1.60 m hand
  // jack (1.15 m forks, 0.68 m chassis). Tightest turn pivots on the load
  // rollers 0.10 m behind the fork tips. Operator disc r0.30, 0.45 m behind tiller.
  jack:{note:'1219x1016 pallet on 1.60 m jack + operator, pivot on load rollers',
    push:{rects:[[-1.05,.169,1.016],[-1.50,-1.05,.68]],discs:[[-1.95,0,.30]]},
    pull:{rects:[[-.169,1.05,1.016],[1.05,1.50,.68]],discs:[[1.95,0,.30]]}},
}

// ---- Routes. Legs share one level; 'ride' switches level at the last point. ----
const lantern=[shaft.x,shaft.z], freight=[freightShaft.x,44.95], fr=[freightShaft.x,45.2]
const ROUTES=[
  {id:'A1',name:'Accessible stall curb -> entrance -> Snack Express',vehicles:['shopper','cart'],legs:[
    {level:0,pts:[[9.6,-8],[9.6,-1.6],[0,-1.6],[0,2.2],[10.86,2.2],[10.86,3.0]]}]},
  {id:'A2',name:'Snack Express -> Lantern Lift 01 -> 02 terrace',vehicles:['shopper','cart'],legs:[
    {level:0,pts:[[10.86,3.0],[10.86,2.2],[0,2.2],[0,9.38],[6.35,9.38],lantern],ride:'lantern'},
    {level:1,pts:[lantern,[6.35,4.6],[-0.2,4.6]]}]},
  {id:'B1',name:'Entrance -> checkout lane 01 ('+lane01Source+') -> doors',vehicles:['shopper','cart'],legs:[
    {level:0,pts:[[0,-1.6],[0,11.5],[E,11.5],...lane01,[-1,3.2],[0,-1.6]]}]},
  {id:'B1r',name:'Lane 01 entered from the exit side, south to north ('+lane01Source+')',vehicles:['shopper','cart'],legs:[
    {level:0,pts:[[-1,3.2],...[...lane01].reverse(),[E,11.5],[0,11.5]]}]},
  {id:'B1b',name:'Entrance -> lane 01 with jog west of the column -> pickup bypass',vehicles:['shopper','cart'],legs:[
    {level:0,pts:[[0,-1.6],[0,11.5],[E,11.5],[E,7.6],[E-.45,7.0],[E-.45,3.2],[-8.85,2.0]]}]},
  {id:'B2',name:'Entrance -> checkout lane 02 -> pickup counter',vehicles:['shopper','cart'],legs:[
    {level:0,pts:[[0,-1.6],[0,11.5],[F,11.5],[F,3.2],[-8.85,2.0]]}]},
  {id:'B3',name:'Entrance -> pickup counter (bypass lanes)',vehicles:['shopper','cart'],legs:[
    {level:0,pts:[[0,-1.6],[0,2.2],[-8.85,2.0]]}]},
  {id:'C',name:'Entrance -> Lantern Lift -> 02 and 03 balconies',vehicles:['shopper','cart'],legs:[
    {level:0,pts:[[0,-1.6],[0,9.38],[6.35,9.38],lantern],ride:'lantern'},
    {level:1,pts:[lantern,[6.35,4.0],lantern],ride:'lantern'},
    {level:2,pts:[lantern,[6.35,4.0]]}]},
  {id:'S0',name:'Van tail lift -> apron -> dock door -> receiving',vehicles:['shopper','jack'],legs:[
    {level:0,mode:'pull',pts:[[-33.38,52],[-32.4,52],[-32.4,48.75],[-41.25,48.75],[-41.25,40.7],[-34.2,40.7],[-34.2,33.0]]}]},
  {id:'S1',name:'Receiving -> STOCK+FREIGHT gate -> crew hall -> staff door into store',vehicles:['shopper','jack'],legs:[
    {level:0,mode:'push',pts:[[-34.2,33.0],[-34.2,23.8],[-34.2,7.0],[-34.2,4.7],[-27.0,4.7]]}]},
  {id:'S2',name:'Receiving -> freight lift -> 02 Abyss Club gallery and sales floor',vehicles:['shopper','jack'],legs:[
    {level:0,mode:'push',pts:[[-34.2,33.0],[-34.2,41.5],[-31.9,41.5],fr],ride:'freight'},
    {level:1,mode:'pull',pts:[fr,[-31.9,41.5],[-39.5,41.5]]},
    {level:1,mode:'pull',pts:[fr,[-31.9,41.5],[-26.0,41.5]]}]},
  {id:'S3',name:'Receiving -> freight lift -> 03 Palace Charms gallery and sales floor',vehicles:['shopper','jack'],legs:[
    {level:0,mode:'push',pts:[[-34.2,33.0],[-34.2,41.5],[-31.9,41.5],fr],ride:'freight'},
    {level:2,mode:'pull',pts:[fr,[-31.9,41.5],[-39.5,40.0]]},
    {level:2,mode:'pull',pts:[fr,[-31.9,41.5],[-26.0,41.5]]}]},
  {id:'L1',name:'Luna cart station -> east pier lane -> door',vehicles:['shopper','cart'],legs:[
    {level:0,pts:[[2.6,-32.48],[1.85,-32.48],[1.85,-1.8],[1.6,-1.2],[1.6,2.0]]}]},
  {id:'L3',name:'Luna wayfinder -> west pier lane -> door',vehicles:['shopper','cart'],legs:[
    {level:0,pts:[[-2.8,-30.5],[-1.85,-29.5],[-1.85,-1.8],[-1.6,-1.2],[-1.6,2.0]]}]},
]

// ---- Geometry ----
const band=level=>world.solids.filter(s=>s.maxY>level*STEP+.05&&s.minY<level*STEP+1.8)
function boxGap(ax0,ax1,az0,az1,s){const dx=Math.max(s.minX-ax1,ax0-s.maxX,0),dz=Math.max(s.minZ-az1,az0-s.maxZ,0)
  if(dx===0&&dz===0)return -Math.min(ax1-s.minX,s.maxX-ax0,az1-s.minZ,s.maxZ-az0);return Math.hypot(dx,dz)}
function segPt(px,pz,ax,az,bx,bz){const vx=bx-ax,vz=bz-az,t=Math.max(0,Math.min(1,((px-ax)*vx+(pz-az)*vz)/(vx*vx+vz*vz||1)));return Math.hypot(px-ax-t*vx,pz-az-t*vz)}
function polyGap(poly,s){
  const xs=poly.map(p=>p[0]),zs=poly.map(p=>p[1])
  const corners=[[s.minX,s.minZ],[s.maxX,s.minZ],[s.maxX,s.maxZ],[s.minX,s.maxZ]]
  let sep=-Infinity
  for(const axes of [[[1,0],[0,1]],poly.map((p,i)=>{const q=poly[(i+1)%poly.length];return [q[1]-p[1],p[0]-q[0]]})])for(const [nx,nz] of axes){
    const l=Math.hypot(nx,nz),pp=poly.map(p=>(p[0]*nx+p[1]*nz)/l),bb=corners.map(p=>(p[0]*nx+p[1]*nz)/l)
    sep=Math.max(sep,Math.min(...bb)-Math.max(...pp),Math.min(...pp)-Math.max(...bb))}
  if(sep<0)return sep
  let d=Infinity
  for(const [x,z] of poly)d=Math.min(d,boxGap(x,x,z,z,s))
  for(let i=0;i<4;i++)for(let j=0;j<poly.length;j++){const q=poly[(j+1)%poly.length];d=Math.min(d,segPt(corners[i][0],corners[i][1],poly[j][0],poly[j][1],q[0],q[1]))}
  return d
}
function shapes(v,mode,P,th){
  if(v.square)return {sq:v.square}
  const f=v[mode]||v.push,c=Math.cos(th),s=Math.sin(th),T=(a,b)=>[P[0]+a*c-b*s,P[1]+a*s+b*c]
  return {polys:f.rects.map(([a0,a1,w])=>[T(a0,-w/2),T(a1,-w/2),T(a1,w/2),T(a0,w/2)]),discs:f.discs.map(([a,b,r])=>[...T(a,b),r])}
}
function clearance(sh,P,sol){
  let best={d:Infinity}
  for(const s of sol){
    let d
    if(sh.sq)d=boxGap(P[0]-sh.sq,P[0]+sh.sq,P[1]-sh.sq,P[1]+sh.sq,s)
    else{d=Infinity;for(const p of sh.polys)d=Math.min(d,polyGap(p,s));for(const [x,z,r] of sh.discs)d=Math.min(d,boxGap(x,x,z,z,s)-r)}
    if(d<best.d)best={d,area:s.area}
  }
  return best
}
// Waypoint snap: if a waypoint itself leaves the shopper square closer
// than SNAP_MIN to a solid, move it to the nearest point within 0.5 m
// that clears SNAP_MIN, and report the nudge. Segments are not altered,
// so a pinch between two free waypoints (lane 01 vs the column) still shows.
const SNAP_MIN=.05, nudges=[]
function snap(route,leg){
  const sol=band(leg.level), sq={sq:PLAYER.halfWidth}
  return leg.pts.map(p=>{
    if(clearance(sq,p,sol).d>=SNAP_MIN)return p
    let best=null
    for(let r=.02;r<=.5+1e-9&&!best;r+=.02)for(let k=0;k<32;k++){
      const q=[p[0]+r*Math.cos(k*Math.PI/16),p[1]+r*Math.sin(k*Math.PI/16)]
      if(clearance(sq,q,sol).d>=SNAP_MIN){best=q;break}}
    nudges.push({route:route.id,level:leg.level,from:p,to:best,ok:!!best})
    return best||p
  })
}
const ang=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0])
function sweepLeg(v,leg,prevTh){
  const sol=band(leg.level),mode=leg.mode||'push',out=[]
  // Travel heading: push = fork/cart front leads; pull = operator leads.
  let th=prevTh
  for(let i=0;i+1<leg.pts.length;i++){
    const a=leg.pts[i],b=leg.pts[i+1],t1=ang(a,b)
    let seg={from:a,to:b,min:Infinity}
    const take=(P,t)=>{const c=clearance(shapes(v,mode,P,t),P,sol);if(c.d<seg.min)Object.assign(seg,{min:c.d,at:[...P],level:leg.level,area:c.area,deg:Math.round(t*180/Math.PI)})}
    if(th!==undefined&&!v.square){let d=t1-th;d=Math.atan2(Math.sin(d),Math.cos(d));for(let k=0;k<=36;k++)take(a,th+d*k/36)}
    const n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.02))
    for(let k=0;k<=n;k++)take([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],t1)
    th=t1;out.push(seg)
  }
  return {segs:out,th}
}

// ---- Driven shopper: real MovementSystem, pure pursuit, real lift rides. ----
function drive(route){
  const L0=route.legs[0],p0=L0.pts[0]
  const player=new PlayerState({spawn:[p0[0],L0.level*STEP,p0[1]],facing_degrees:0})
  const intent={x:0,z:0,turn:0,tilt:0}
  const movement=new MovementSystem({player,bus:new EventBus(),onMove:world.onMove,
    controls:{active:true,intent:()=>intent},collision:new CollisionWorld(world.solids.map(s=>({...s})))})
  const log=[]
  for(const [li,leg] of route.legs.entries()){
    if(li&&route.legs[li-1].ride===undefined){ // independent leg: respawn at its start
      Object.assign(player,{x:leg.pts[0][0],z:leg.pts[0][1],y:leg.level*STEP,prevX:leg.pts[0][0],prevZ:leg.pts[0][1],prevY:leg.level*STEP})}
    for(const goal of leg.pts.slice(1)){
      let best=Infinity,still=0,t=0
      for(;t<60*40;t++){
        const dx=goal[0]-player.x,dz=goal[1]-player.z,d=Math.hypot(dx,dz)
        if(d<.06)break
        const s=Math.min(1,d/.3);intent.x=dx/d*s;intent.z=dz/d*s;player.yaw=0
        movement.fixedUpdate(1/60)
        if(d<best-.005){best=d;still=0}else if(++still>90)break
      }
      intent.x=intent.z=0
      const d=Math.hypot(goal[0]-player.x,goal[1]-player.z)
      log.push({level:leg.level,goal,ok:d<.1,stoppedAt:[+player.x.toFixed(3),+player.z.toFixed(3)],miss:+d.toFixed(3)})
    }
    if(leg.ride){
      const next=route.legs[li+1].level
      const car=leg.ride==='freight'?freightShaft:shaft, aboard=leg.ride==='freight'?inFreightCar:inCar
      const ride=liftRide(player,false,car,aboard)
      const ok=ride.begin(next)
      for(let i=0;ok&&ride.target!==undefined&&i<2000;i++){movement.fixedUpdate(1/60);ride.fixedUpdate(1/60)}
      log.push({ride:leg.ride,to:next,ok:ok&&Math.abs(player.y-next*STEP)<1e-6,at:[+player.x.toFixed(3),+player.z.toFixed(3)]})
    }
  }
  return log
}

  const r2=v=>Math.round(v*100)/100
// ---- Run ----
const results=[]
for(let route of ROUTES){
  if(only&&route.id!==only)continue
  route={...route,legs:route.legs.map(leg=>({...leg,pts:snap(route,leg)}))}
  const res={id:route.id,name:route.name,vehicles:{}}
  for(const vn of route.vehicles){
    const v=VEHICLES[vn],segs=[];let th
    for(const [li,leg] of route.legs.entries()){
      if(li&&!route.legs[li-1].ride)th=undefined
      const r=sweepLeg(v,leg,th);th=r.th;segs.push(...r.segs)
      if(leg.ride)th=undefined // car is boarded straight; heading restarts on exit
    }
    const worst=segs.reduce((a,b)=>b.min<a.min?b:a)
    res.vehicles[vn]={segs,worst}
  }
  res.drive=drive(route)
  results.push(res)
}
  return {root:ROOT,nudges,results,VEHICLES,lane01Source}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
const args=process.argv.slice(2)
const opt=k=>{const i=args.indexOf(k);return i<0?undefined:args[i+1]}
const here=path.dirname(fileURLToPath(import.meta.url))
const ROOT=path.resolve(opt('--root')||path.join(here,'../../../..'))
const only=opt('--only'), r2=v=>Math.round(v*100)/100
const {nudges,results,VEHICLES}=await routeSweep(ROOT,{only})
if(args.includes('--json')){console.log(JSON.stringify({root:ROOT,nudges,results},null,1));process.exit(0)}
console.log('root',ROOT)
for(const n of nudges)console.log('  SNAP',n.route,'L'+(n.level+1),n.from.join(','),'->',n.ok?n.to.map(v=>v.toFixed(2)).join(','):'no free point within 0.5 m')
for(const [k,v] of Object.entries(VEHICLES))console.log(' ',k.padEnd(8),v.note)
for(const r of results){
  console.log('\n'+r.id+'  '+r.name)
  for(const [vn,{segs,worst}] of Object.entries(r.vehicles)){
    for(const s of segs){
      const flag=s.min<0?'BLOCKED':s.min<.1?'TIGHT':''
      console.log('  '+vn.padEnd(8)+' L'+(s.level+1)+' '+s.from.map(r2).join(',')+' -> '+s.to.map(r2).join(',')+'  min '+r2(s.min).toFixed(2)+' m at ('+s.at.map(r2).join(', ')+') vs '+s.area+(s.deg!==undefined&&vn!=='shopper'?' hdg '+s.deg:'')+' '+flag)
    }
    console.log('  '+vn.padEnd(8)+' TIGHTEST '+r2(worst.min).toFixed(2)+' m at ('+worst.at.map(r2).join(', ')+', L'+(worst.level+1)+') vs '+worst.area)
  }
  const fails=r.drive.filter(d=>!d.ok)
  console.log('  walk     '+(fails.length?'STALLED '+JSON.stringify(fails):'reached all '+r.drive.length+' waypoints and rides'))
}

}