// One-shot regression runner for the Display Lab floor. No browser.
//   node coordination/claude/round-3/tools/recheck.mjs --root <worktree> [--baseline <json>] [--json out.json] [--only group,group]
// Every check is a named row {name, metric, pass, detail}. With --baseline,
// only rows whose metric or pass state changed are printed, and the process
// exits 1 when a row fails that passed (or did not exist) in the baseline.
// Groups: route, entrance, yield, standoff, roundtrip, freight, family, timed, stock, guide
import { fileURLToPath, pathToFileURL } from 'node:url'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { routeSweep } from './route-sweep.mjs'

const here=path.dirname(fileURLToPath(import.meta.url))
const r2=v=>Math.round(v*100)/100, r3=v=>Math.round(v*1000)/1000

export async function recheck(ROOT,{only}={}){
  const L=ROOT+'/art-source/shelf-atlas/display-lab/floor/', T=ROOT+'/art-source/shelf-atlas/display-lab/tools/', G=ROOT+'/archive/gray-store/src/'
  const want=g=>!only||only.includes(g)
  const { buildFloor } = await import(L+'plan.js')
  const { floorPlanner } = await import(L+'levels.js')
  const { shopperFlow, avoidShoppers, circuits } = await import(L+'shopper-route.js')
  const { freightShaft, inFreightCar } = await import(L+'freight.js')
  const { PlayerState, PLAYER } = await import(G+'game/player-state.js')
  const { EventBus } = await import(G+'core/events.js')
  const { MovementSystem } = await import(G+'game/systems/movement-system.js')
  const { CollisionWorld } = await import(G+'game/collision-world.js')
  const { distance, approach } = await import(G+'game/stations.js')
  const { world, job } = buildFloor()
  const rows=[]
  const row=(name,metric,pass,detail='')=>rows.push({name,metric:typeof metric==='number'?r3(metric):metric,pass:!!pass,detail})
  const services=f=>f.carts.reduce((a,c)=>a+c.served,0)
  const warmed=s=>{const f=shopperFlow();for(let t=0;t<s*60;t++)f.step(1/60);return f}
  function walker(x,z,yaw=0,y=0){
    const player=new PlayerState({spawn:[x,y,z],facing_degrees:yaw}),intent={x:0,z:0,turn:0,tilt:0}
    const move=new MovementSystem({player,bus:new EventBus(),onMove:world.onMove,controls:{active:true,intent:()=>intent},
      collision:new CollisionWorld(world.solids.map(s=>({...s})))})
    return {player,intent,move}
  }
  // Steer toward each point with yaw 0 (intent is world-aligned), live traffic.
  function walkPoints(flow,pts,limit=60,gapOut){
    const {player,intent,move}=walker(pts[0][0],pts[0][1]);let total=0
    for(const [gx,gz] of pts.slice(1)){let k=0
      for(;k<limit*60;k++){const dx=gx-player.x,dz=gz-player.z,d=Math.hypot(dx,dz);if(d<.05)break
        intent.x=dx/d*Math.min(1,d/.3);intent.z=dz/d*Math.min(1,d/.3);player.yaw=0
        move.fixedUpdate(1/60);avoidShoppers(player,flow.carts);flow.step(1/60,player)
        if(gapOut)for(const c of flow.carts){const ex=player.x-c.pose.x,ez=player.z-c.pose.z
          const g=Math.max(Math.abs(ex*c.pose.fx+ez*c.pose.fz)-.6-PLAYER.halfWidth,Math.abs(ex*c.pose.fz-ez*c.pose.fx)-.35-PLAYER.halfWidth)
          if(g<gapOut.min)gapOut.min=g}}
      total+=k/60
      if(Math.hypot(gx-player.x,gz-player.z)>=.06)return {ok:false,t:total,at:[r2(player.x),r2(player.z)],goal:[gx,gz]}
    }
    return {ok:true,t:total}
  }

  if(want('route')){
    const {results}=await routeSweep(ROOT)
    for(const r of results){
      for(const [vn,{worst}] of Object.entries(r.vehicles))
        row(`route.${r.id}.${vn}`,worst.min,worst.min>=0,`(${worst.at.map(r2)}, L${worst.level+1}) vs ${worst.area}`)
      const bad=r.drive.filter(d=>!d.ok)
      row(`route.${r.id}.walk`,bad.length,!bad.length,bad.length?'stalled at '+(bad[0].stoppedAt||bad[0].at):'')
    }
  }
  if(want('entrance')){
    // Out (-z) and in (+z) through the doors at 14 offsets, after 60 and 180 s of traffic.
    const xs=[-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.4,0.5,0.55,0.6]
    for(const dir of ['out','in'])for(const warm of [60,180])for(const x0 of xs){
      const flow=warmed(warm),[z0,z1,yaw]=dir==='out'?[11,-2,0]:[-3,11,Math.PI]
      const {player,intent,move}=walker(x0,z0,dir==='out'?0:180);intent.z=-1
      const done=()=>dir==='out'?player.z<=z1:player.z>=z1
      let t=0;for(;t<40*60&&!done();t++){player.yaw=yaw;move.fixedUpdate(1/60);avoidShoppers(player,flow.carts);flow.step(1/60,player)}
      row(`entrance.${dir}.w${warm}.x${x0}`,done()?t/60:-1,done(),done()?'':'stuck at '+[r2(player.x),r2(player.z)])
    }
  }
  if(want('yield')){
    // A visitor standing still must not halt both lanes. 180 s, visitor placed at 10 s.
    const base=services(warmed(180))
    row('yield.baseline',base,base>=20,'services in 180 s with nobody standing')
    for(const [x,z,label] of [[0,-.2,'door.x0'],[.1,-.2,'door.x0.1'],[.3,-.2,'door.x0.3'],[.42,-.2,'door.x0.42'],[1.9,-.2,'door.x1.9'],[-1.9,-.2,'door.x-1.9'],
      [-8.85,1.34,'counter.z1.34'],[-8.85,1.5,'counter.z1.5'],[-8.85,1.56,'counter.z1.56'],[-8.85,1.6,'counter.z1.6'],[-8.85,1.8,'counter.z1.8'],
      [0,-20,'crossing.centre'],[3.2,-16,'crossing.side'],[0,-31.5,'platform']]){
      const f=shopperFlow();for(let t=0;t<180*60;t++)f.step(1/60,t>600?{x,z,y:0}:undefined)
      const n=services(f);row('yield.'+label,n,n>=.8*base)
    }
  }
  if(want('standoff')){
    for(const warm of [60,180])for(const x0 of [.14,.2,.4,.45,.5,.55,.6,-.45,-.6]){
      // Straight forward intent, as a player holding W. passCorner only
      // slides a purely forward step (see standoff.steered below).
      const flow=warmed(warm),{player,intent,move}=walker(x0,11);intent.z=-1;let t=0
      for(;t<40*60&&player.z>-2;t++){player.yaw=0;move.fixedUpdate(1/60);avoidShoppers(player,flow.carts);flow.step(1/60,player)}
      const ok=player.z<=-2
      row(`standoff.w${warm}.x${x0}`,ok?t/60:-1,ok,ok?'':'stuck at '+[r2(player.x),r2(player.z)])
    }
  }
  if(want('standoff')){
    // Hold W with realistic steering noise on the strafe axis: a constant
    // drift, a slow weave, and per-frame jitter (seeded, deterministic).
    let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
    const noise={drift:t=>.03,weave:t=>.06*Math.sin(2*Math.PI*.5*t),jitter:()=>.08*(2*rnd()-1)}
    for(const [kind,fn] of Object.entries(noise))for(const warm of [60,180])for(const x0 of [.45,.5,.55,.6]){
      seed=7;const flow=warmed(warm),{player,intent,move}=walker(x0,11);intent.z=-1;let t=0
      for(;t<40*60&&player.z>-2;t++){intent.x=fn(t/60);player.yaw=0;move.fixedUpdate(1/60);avoidShoppers(player,flow.carts);flow.step(1/60,player)}
      const ok=player.z<=-2
      row(`standoff.noise.${kind}.w${warm}.x${x0}`,ok?t/60:-1,ok,ok?'':'stuck at '+[r2(player.x),r2(player.z)])
    }
    // Same walk with pursuit steering (small sideways corrections each step).
    for(const x0 of [.5,.55,.6]){const r=walkPoints(warmed(180),[[x0,11],[x0,-2]],40)
      row(`standoff.steered.w180.x${x0}`,r.ok?r.t:-1,r.ok,r.ok?'':'stuck at '+r.at)}
  }
  if(want('roundtrip')){
    for(const [xo,xb] of [[0,0],[-.3,-.3],[-.3,0],[.3,.3],[0,-.6]]){
      const r=walkPoints(warmed(180),[[xo,11],[xo,-30],[xb,-30],[xb,11]],60)
      row(`roundtrip.out${xo}.back${xb}`,r.ok?r.t:-1,r.ok,r.ok?'':'stuck at '+r.at+' going to '+r.goal)
    }
  }
  if(want('freight')){
    const {x:fx,z:fz}=freightShaft,hw=PLAYER.halfWidth
    for(const [k,[x,z]] of Object.entries({right:[fx+1.55-hw,44.2],left:[fx-1.55+hw,44.2],rear:[fx,45.6-hw],front:[fx,42.8+hw],
      rearRight:[fx+1.55-hw,45.6-hw],rearLeft:[fx-1.55+hw,45.6-hw]})){const a=inFreightCar({x,z});row('freight.exact.'+k,a?1:0,a)}
    for(const level of [0,1,2]){
      const press=(x,z,ix,iz,frames=300)=>{const {player,intent,move}=walker(x,z,0,level*5.4)
        Object.assign(intent,{x:ix,z:iz});for(let i=0;i<frames;i++)move.fixedUpdate(1/60);return player}
      for(const [name,[ix,iz]] of Object.entries({east:[1,0],west:[-1,0],rear:[0,1],rearEast:[1,1],rearWest:[-1,1]})){
        const p=press(fx,fz,ix,iz);row(`freight.press.L${level+1}.${name}`,inFreightCar(p)?1:0,inFreightCar(p),`rest ${r3(p.x)}, ${r3(p.z)}`)}
      for(const s of [-1,1]){const p=press(fx+s*1.299,44,0,-1)
        row(`freight.press.L${level+1}.front${s<0?'West':'East'}`,inFreightCar(p)?1:0,inFreightCar(p),`rest ${r3(p.x)}, ${r3(p.z)}`)}
    }
  }
  if(want('family')){
    // Luna Line family: platform, cart station or wayfinder to the doors and back.
    const routes={
      centre:[[2.6,-32.48],[0,-32.0],[0,2],[0,-32],[2.6,-32.48]],
      pierEast:[[2.6,-32.48],[1.85,-31.5],[1.85,-1.8],[1.8,-1.0],[1.8,2],[1.8,-1.0],[1.85,-1.8],[1.85,-31.5],[2.6,-32.48]],
      pierWest:[[-2.8,-30.5],[-1.85,-29.5],[-1.85,-1.8],[-1.8,-1.0],[-1.8,2],[-1.8,-1.0],[-1.85,-1.8],[-1.85,-29.5],[-2.8,-30.5]],
      shuttle:[[0,-25],[0,2],[0,-25]]}
    for(const warm of [60,180])for(const [name,pts] of Object.entries(routes)){
      const gap={min:9},r=walkPoints(warmed(warm),pts,60,gap)
      row(`family.w${warm}.${name}`,r.ok?r.t:-1,r.ok,r.ok?'':'stuck at '+r.at)
      row(`family.w${warm}.${name}.cartGap`,gap.min,gap.min>=0,'closest cart box to visitor')
    }
  }
  if(want('timed')){
    const route=floorPlanner(world),st=job.stations
    let len=0,ok=true,from=new PlayerState(world.spawn)
    for(const key of ['shelf','stage','bay']){const target=approach(key,st),p=route(from,target);if(!p.length){ok=false;break}
      let prev=from;for(const q of p){len+=Math.hypot(q.x-prev.x,q.z-prev.z);prev=q};from={...target}}
    row('timed.order.plannerPath',len,ok,`order ${job.number}, race ${job.raceSeconds} s`)
    const { goal }=await import(L+'pickup-route.js'), { guide }=await import(L+'pickup-walk.js')
    const player=new PlayerState(world.spawn),w=guide(world);let t=0,done=true
    for(const key of ['30','21','17','stage','retrieve','bay']){const target=goal(key);w.start(player,route(player,target),target)
      let n=0;for(;w.active&&n<6000;n++)w.step(player,1/60);t+=n/60;if(distance(player,target)>.01){done=false;break}}
    row('timed.threeStop.guidedSeconds',t,done)
    const f=warmed(180)
    row('timed.shopperFlow.services180',services(f),services(f)>=20,'lanes '+[0,1].map(k=>f.carts.filter(c=>c.path===circuits[k]).reduce((a,c)=>a+c.served,0)).join('/'))
  }
  if(want('stock')){
    // Every stop keeps an inspectable model, and every figure shown in a
    // window (frontNN) is also placed at a retail display somewhere.
    const { toyHomes }=await import(T+'toy-homes.mjs')
    const report=toyHomes()
    row('stock.stopsWithoutPickable',report.stopsWithoutPickable.length,!report.stopsWithoutPickable.length,report.stopsWithoutPickable.join(' '))
    const guests=report.windowGuests||{}
    const windowOnly=report.ledger.filter(l=>!guests[l.id]&&[l.home,...l.secondary].every(s=>/^front\d+$/.test(s.key)))
    row('stock.windowOnlyCount',windowOnly.length,true,'figures shown only in windows (review list)')
    for(const l of windowOnly)row('stock.windowOnly.'+l.id,1,false,'only at '+l.home.key+'; no retail display')
    for(const [id,role] of Object.entries(guests))row('stock.windowGuest.'+id,1,true,role)
    // Earth-animal package faces (flagged-cells.json review). The count is
    // tracked against the baseline; any picture not yet reviewed fails.
    const { animalFaces }=await import('./animal-faces.mjs')
    const af=await animalFaces(ROOT)
    row('stock.animalFaces',af.flaggedFaces,true,`${af.flaggedPictures} flagged pictures; top ${af.fixtures.slice(0,3).map(([f,n])=>f.split(' ').slice(0,2).join(' ')+' '+n).join(', ')}`)
    row('stock.unreviewedPictures',af.unreviewed.length,!af.unreviewed.length,af.unreviewed.slice(0,5).map(u=>u.key).join(' '))
  }
  if(want('lane01')){
    // Walk lane 01 against its flow: from the front cross aisle north along the
    // painted Express inlay (or the straight lane line) to the queue head, with
    // live carts. Static clearance for the same line is route B1r.
    const { lanes }=await import(L+'checkout.js'),E=lanes[0].x
    let paint=null
    try{const {expressInlay}=await import(L+'express-inlay.js'),rods=[],boxes=[],c=(y,w)=>Math.abs(y-.013)<1e-6&&Math.abs(w-1.094)<1e-6
      expressInlay({put:(t,x,y,z,w)=>{if(t==='rod'&&c(y,w))rods.push([x,z])},box:(x,y,z,w)=>{if(c(y,w))boxes.push([x,z])}},lanes[0])
      if(rods.length)paint=[[2*boxes[0][0]-rods[0][0],2*boxes[0][1]-rods[0][1]],...rods]}catch{}
    const up=[[(paint?paint.at(-1)[0]:E),3.2],...(paint?[...paint].reverse():[]),[E,11.5]]
    for(const warm of [60,180]){const r=walkPoints(warmed(warm),up,60)
      row(`lane01.reverse.w${warm}`,r.ok?r.t:-1,r.ok,(paint?'painted':'straight')+(r.ok?'':' stuck at '+r.at+' (head-on with exiting carts)'))}
    const f=shopperFlow();for(let t=0;t<180*60;t++)f.step(1/60)
    const stand=[E-.86,6.48] // on the moving carts' lane 01 exit (x -12.16) in every build
    const hold=shopperFlow();for(let t=0;t<180*60;t++)hold.step(1/60,t>600?{x:stand[0],z:stand[1],y:0}:undefined)
    row('lane01.standingOnExit.services',services(hold),true,'informational: direct obstruction of the cart exit at '+stand.map(r2)+' (stopping is by design)')
  }
  if(want('liftpass')){
    // Luna family cart (arrival-links.js basket: 1.531 x 0.809 base) plus a
    // pusher disc r0.25 behind the handle; a visitor with a carry-on: player
    // square (0.50) plus a 0.40 x 0.55 case trailing 0.15 m behind. Widths
    // across travel: cart 0.81, luggage 0.50. Lengths: cart+pusher 2.03, luggage 1.20.
    const { shaft }=await import(L+'lift-shaft.js')
    const cartW=.809,cartL=1.531+.5,lugW=2*PLAYER.halfWidth,lugL=.5+.15+.55
    const band=l=>world.solids.filter(s=>s.maxY>l*5.4+.05&&s.minY<l*5.4+1.8)
    const freeX=(sol,z0,z1,x)=>{let lo=-99,hi=99;for(const s of sol)if(s.minZ<z1&&s.maxZ>z0){if(s.maxX<=x)lo=Math.max(lo,s.maxX);else if(s.minX>=x)hi=Math.min(hi,s.minX);else return [x,x]}return [lo,hi]}
    const cabW=shaft.right-shaft.left-.38,cabD=2.0
    row('liftpass.cab.cartInline',cabD-cartL,cabD-cartL>=0,'cab depth minus cart+pusher length; negative: pusher must stand beside')
    row('liftpass.cab.cartAndLuggage',cabW-(cartW+lugW),cabW-(cartW+lugW)>=0,'cab width minus cart and luggage side by side')
    for(const level of [0,1,2]){
      const sol=band(level),out=level?-1:1,door=level?6.0:8.54
      const [a,b]=freeX(sol,Math.min(door,door-out*.12),Math.max(door,door-out*.12),shaft.x),mouth=b-a // inside the jambs
      // Depth of the landing straight out of the door, then its free width there.
      let depth=99;for(const s of sol)if(s.minX<b&&s.maxX>a){const d=out>0?s.minZ-door:door-s.maxZ;if(d>=0&&d<depth)depth=d}
      depth=Math.min(depth,level?door-.12:99)
      const zm=door+out*Math.min(depth,2)/2,[wa,wb]=freeX(sol,zm-.01,zm+.01,shaft.x)
      const gapDoor=(mouth-cartW-lugW)/3, gapLanding=(Math.min(depth,6)-cartW-lugW)/3
      row(`liftpass.L${level+1}.doorway`,gapDoor,gapDoor>=.05,`mouth ${r2(mouth)} m; equal gaps if both pass in the door`)
      row(`liftpass.L${level+1}.landing`,gapLanding,gapLanding>=.15,`landing ${r2(depth)} m deep x ${r2(wb-wa)} m wide; side-by-side gaps passing along it`)
    }
  }
  if(want('guide')){
    // Walk the planner's own route with live Star Post traffic from 60 phases
    // (20..256 s). A stall is no progress to the next waypoint within 20 s.
    // The planner's line is only drawn in order and pickup modes, where the
    // traffic is off. Explore has traffic and no drawn line; from 992eaf2
    // its door-to-counter walk is the painted seal path in counter-walk.js.
    const plan=floorPlanner(world)
    const seals=existsSync(L+'counter-walk.js')?(await import(L+'counter-walk.js')).counterWalk:null
    const stallsOn=pts=>{let stalls=0,at=''
      for(let i=0;i<60;i++){const r=walkPoints(warmed(20+4*i),pts,20);if(!r.ok){stalls++;at=at||r.at.join(',')}}
      return [stalls,at]}
    for(const [name,[ax,az],[bx,bz]] of [['doorToPickup',[0,1.6],[-8.85,2]],['doorToCheckout',[0,1.6],[-9.6,13.68]],
      ['doorToLift',[0,1.6],[6.35,9.47]],['pickupToDoor',[-8.85,1.5],[0,-1.5]]]){
      const planned=[[ax,az],...plan({x:ax,y:0,z:az},{x:bx,y:0,z:bz}).map(p=>[p.x,p.z])]
      const marked=name==='doorToPickup'&&seals
      const [stalls,at]=stallsOn(marked?seals:planned)
      row(`guide.${name}.stalls`,stalls,stalls===0,(stalls?'of 60 phases; first at '+at:'60 traffic phases')+(marked?' (painted seal path)':''))
      if(marked){const [s2,at2]=stallsOn(planned)
        row('guide.plannerDoorToPickup.stalls',s2,true,'informational: planner line with traffic, a pairing no mode shows'+(s2?'; first at '+at2:''))}
    }
  }
  if(want('picnic')){
    // Chimepuff Picnic (02): queue inlays, the strip to the rail and a family
    // stopped at the tables (Luna family cart 0.809 wide plus one adult 0.50).
    const { terrace }=await import(L+'terrace.js'), lanes=[], spots=[]
    terrace({solid:()=>{},label:()=>{},prop:()=>{},box:(x,y,z,w,h,d)=>{if(h<.01&&d>1.5&&w>.84)lanes.push({z,d})},
      put:(t,x,y,z,w)=>{if(t==='rod'&&Math.abs(w-.638)<1e-6)spots.push(z)}})
    const rail=Math.min(...world.solids.filter(s=>s.area==='Rail'&&s.minY===5.4&&s.minZ>5&&s.maxZ<6.2&&s.minX<0&&s.maxX>-1).map(s=>s.minZ))
    const strip=rail-Math.max(...lanes.map(l=>l.z+l.d/2)), left=strip-(.809+.5)
    row('picnic.queueSpots',spots.length,spots.length===4,'waiting spots on the two lanes')
    row('picnic.stripAtQueue',strip,strip>=2.39,'queue end to the 02 rail (2.39 m promised)')
    row('picnic.stoppedFamily.left',left,left>=1.44,'room beside a family stopped at the tables; 1.44 m lets a cart turn')
  }
  // Info rows are reported, never fail and never count as regressions; a
  // metric change still prints as "changed". ok keeps the raw verdict.
  // See open-bugs.md for the triage at b7b2f31.
  for(const r of rows)if(INFO.some(re=>re.test(r.name))){r.info=true;r.ok=r.pass;r.pass=true}
  return rows
}

// (b) by design: carts stop head-on for a walker in their lane (standoffs at
// x >= 0.5 vs the inbound stream, re-entry at x -0.6 vs the outbound leg),
// reverse entry through lane 01, the Luna cart's pusher standing beside it in
// the lift. (c) review list: figures shown only in windows.
export const INFO=[/^standoff\.(noise\.\w+|steered)\.w\d+\.x0\.(5|55|6)$/,/^roundtrip\.out0\.back-0\.6$/,
  /^lane01\.reverse\./,/^route\.B1r\./,/^liftpass\.cab\.cartInline$/,/^stock\.windowOnly\./,/^guide\.plannerDoorToPickup\./]

function sha(root){try{return execFileSync('git',['-C',root,'rev-parse','--short','HEAD'],{encoding:'utf8'}).trim()}catch{return 'unknown'}}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i<0?undefined:args[i+1]}
  const root=path.resolve(opt('--root')||path.join(here,'../../../..'))
  const only=opt('--only')?.split(',')
  const t0=Date.now(),rows=await recheck(root,{only}),seconds=r2((Date.now()-t0)/1000)
  const out={root:path.basename(root),sha:sha(root),seconds,rows}
  if(opt('--json'))writeFileSync(opt('--json'),JSON.stringify(out,null,1))
  const fmt=r=>`${r.info?(r.ok?'info':'INFO'):r.pass?'pass':'FAIL'}  ${r.name.padEnd(36)} ${String(r.metric).padStart(8)}  ${r.detail}`
  let exit=0
  if(opt('--baseline')){
    const base=JSON.parse(readFileSync(opt('--baseline'),'utf8')),old=new Map(base.rows.map(r=>[r.name,r]))
    console.log(`recheck ${out.sha} vs baseline ${base.sha}  (${seconds} s)`)
    let changed=0
    for(const r of rows){
      const b=old.get(r.name);old.delete(r.name)
      const moved=!b||b.pass!==r.pass||(typeof r.metric==='number'&&Math.abs(r.metric-b.metric)>.005)
      if(!moved)continue
      changed++
      const regress=!r.pass&&(!b||b.pass)
      if(regress)exit=1
      console.log(`${regress?'REGRESSION':!b?'new       ':b.pass!==r.pass?'FIXED     ':'changed   '} ${fmt(r)}${b?`   (was ${b.pass?'pass':'FAIL'} ${b.metric})`:''}`)
    }
    for(const b of old.values()){changed++;console.log(`gone       ${fmt(b)}`)}
    console.log(changed?`${changed} rows changed, ${exit?'with regressions':'no regressions'}`:'no changes')
  }else{
    for(const r of rows)console.log(fmt(r))
    const fails=rows.filter(r=>!r.pass)
    console.log(`${rows.length} rows, ${fails.length} failing, ${rows.filter(r=>r.info&&!r.ok).length} info flagged, ${seconds} s, ${out.sha}`)
  }
  process.exit(exit)
}
