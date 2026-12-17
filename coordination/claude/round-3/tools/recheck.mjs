// One-shot regression runner for the Display Lab floor. No browser.
//   node coordination/claude/round-3/tools/recheck.mjs --root <worktree> [--baseline <json>] [--json out.json] [--only group,group]
// Every check is a named row {name, metric, pass, detail}. With --baseline,
// only rows whose metric or pass state changed are printed, and the process
// exits 1 when a row fails that passed (or did not exist) in the baseline.
// Groups: route, entrance, yield, standoff, roundtrip, freight, family, timed, stock
import { fileURLToPath, pathToFileURL } from 'node:url'
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { routeSweep } from './route-sweep.mjs'

const here=path.dirname(fileURLToPath(import.meta.url))
const r2=v=>Math.round(v*100)/100, r3=v=>Math.round(v*1000)/1000

export async function recheck(ROOT,{only}={}){
  const L=ROOT+'/art-source/shelf-atlas/display-lab/floor/', T=ROOT+'/art-source/shelf-atlas/display-lab/tools/', G=ROOT+'/game/src/'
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
    const windowOnly=report.ledger.filter(l=>[l.home,...l.secondary].every(s=>/^front\d+$/.test(s.key)))
    row('stock.windowOnlyCount',windowOnly.length,true,'figures shown only in windows (review list)')
    for(const l of windowOnly)row('stock.windowOnly.'+l.id,1,false,'only at '+l.home.key+'; no retail display')
  }
  return rows
}

function sha(root){try{return execFileSync('git',['-C',root,'rev-parse','--short','HEAD'],{encoding:'utf8'}).trim()}catch{return 'unknown'}}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i<0?undefined:args[i+1]}
  const root=path.resolve(opt('--root')||path.join(here,'../../../..'))
  const only=opt('--only')?.split(',')
  const t0=Date.now(),rows=await recheck(root,{only}),seconds=r2((Date.now()-t0)/1000)
  const out={root:path.basename(root),sha:sha(root),seconds,rows}
  if(opt('--json'))writeFileSync(opt('--json'),JSON.stringify(out,null,1))
  const fmt=r=>`${r.pass?'pass':'FAIL'}  ${r.name.padEnd(36)} ${String(r.metric).padStart(8)}  ${r.detail}`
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
    console.log(`${rows.length} rows, ${fails.length} failing, ${seconds} s, ${out.sha}`)
  }
  process.exit(exit)
}
