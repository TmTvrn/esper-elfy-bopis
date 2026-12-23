// Node 24, from any directory. Only the in-memory route controls change.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../archive/gray-store/src/game/player-state.js'
import {buildFloor} from '../../../art-source/shelf-atlas/display-lab/floor/plan.js'
import {counterWalk} from '../../../art-source/shelf-atlas/display-lab/floor/counter-walk.js'
import {atRegister} from '../../../art-source/shelf-atlas/display-lab/floor/shop.js'
import {circuits} from '../../../art-source/shelf-atlas/display-lab/floor/shopper-route.js'
import {sketch} from './sketch.mjs'

const rect=({x,z,fx=0,fz=-1},w=.45,l=.76)=>({x,z,fx,fz,w,l})
function scope(path,from,to,step=.001){
  const points=[],absStep=Math.abs(step)
  assert(absStep>0)
  for(let i=0;;i++){
    const p=path.at(from+i*step)
    points.push(rect(p))
    if(to(p,from+i*step))return points
    assert(i*absStep<40)
  }
}

// Both branches have the same sweep after this merge. w and l are half
// extents. The centreline points along the unit vector (fx,fz).
export function doorSweep(step=.001){
  const path=circuits[0]
  return scope(path,path.merge,p=>p.z<=-4,step)
}

if(import.meta.main)await check()
async function check(){
  const file=new URL('../../../art-source/shelf-atlas/display-lab/floor/shopper-route.js',import.meta.url)
  const source=readFileSync(file,'utf8')
  async function trial(name,patches){
    const url=file.href+'?'+name
    let code=source
    for(const [original,change] of patches){
      assert(code.includes(original),'Recheck route control '+original)
      code=code.replace(original,change)
    }
    const hook=registerHooks({load(id,ctx,next){
      return id===url?{format:'module',shortCircuit:true,source:code}:next(id,ctx)
    }})
    try{return (await import(url)).circuits}finally{hook.deregister()}
  }
  const bends=[
    ['[left,7.94,.33],[-12.16,6.98,.49]','[left,7.28,1.33],[-12.16,5.61,.49]'],
    ['[-12,15.69,1.83],[-12,12.02,.47]','[-11.90,15.69,1.83],[-11.90,12.02,.47]']
  ]
  const balanced=await trial('balanced',bends)
  const shifted=await trial('shifted',[...bends,
    ['crossX,cartZ','crossX'],['const left=','const cartZ=2.87\nconst left='],
    ['[-1.13,cartZ,1.58]','[-1.13,cartZ,.70]']])
  // Replace the approach only. Use the last metres before the reader, never
  // the artificial connection between this branch and the start of the loop.
  const feeder=await trial('feeder',[...bends,
    ['...north,','...lane.side<0?[[-9.15,24],[-9.15,22.05],[-9.15,15.69,.90]]:[[-7.65,24],[-7.65,22.05]],'],
    ['[[right,15.69,1.7]]','[[-7.65,18.10,.50],[right,16.50,.50]]']])

  // Separating axes of two oriented rectangles. Positive is spare room on
  // the best separating axis. Negative means overlap on every tested axis.
  const {abs,min,max,hypot}=Math
  const player=(x,z)=>rect({x,z},PLAYER.halfWidth,PLAYER.halfWidth)
  function gap(a,b){
    const x=a.x-b.x,z=a.z-b.z
    const c=abs(a.fx*b.fx+a.fz*b.fz),s=abs(a.fx*b.fz-a.fz*b.fx)
    return max(abs(x*a.fx+z*a.fz)-a.l-b.l*c-b.w*s,abs(x*a.fz-z*a.fx)-a.w-b.w*c-b.l*s,
      abs(x*b.fx+z*b.fz)-b.l-a.l*c-a.w*s,abs(x*b.fz-z*b.fx)-b.w-a.w*c-a.l*s)
  }
  const fixed=sketch(buildFloor().world.solids).filter(o=>o.minY<PLAYER.height&&o.maxY>0)
  const west=fixed.find(s=>s.area==='P0 west'),east=fixed.find(s=>s.area==='P0 east')
  assert(Math.abs(east.minX-west.maxX-3.4)<1e-6)
  function obstacles(end){
    return fixed.map(s=>{
      const {area,minX:x,maxX:X,minZ:z}=s,Z=s===west?end:s.maxZ
      return {area,...rect({x:(x+X)/2,z:(z+Z)/2},(X-x)/2,(Z-z)/2)}
    })
  }
  const full=obstacles(2.30),short=obstacles(1.20)
  assert(!short.some(b=>abs(b.x)<1.70+b.w-1e-8 && abs(b.z-1.21)<1.09+b.l-1e-8))
  assert(west.maxZ===1.20,'Recheck the shortened P0 west contact')
  const mm=n=>Math.round(n*1000)
  function measure(label,points,solids){
    const scores=new Map()
    // Pad the full sweep by more than the buffered half diagonal.
    const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
    const x=min(...xs)-1.6,X=max(...xs)+1.6,z=min(...zs)-1.6,Z=max(...zs)+1.6
    const near=solids.filter(b=>b.x+b.w>x&&b.x-b.w<X&&b.z+b.l>z&&b.z-b.l<Z)
    for(const a of points){
      const body=rect(a,.35,.60)
      for(const b of near){
        if(abs(a.x-b.x)>b.w+1.6||abs(a.z-b.z)>b.l+1.6)continue
        const {area}=b
        const best=scores.get(area)??{area,body:Infinity,buffer:Infinity}
        best.body=min(best.body,gap(body,b))
        best.buffer=min(best.buffer,gap(a,b))
        scores.set(area,best)
      }
    }
    const sorted=[...scores.values()].sort((a,b)=>a.buffer-b.buffer)
    assert(sorted.length)
    console.log(label,'body / buffer (mm)',sorted.slice(0,4).map(a=>a.area+' '+mm(a.body)+'/'+mm(a.buffer)).join(' | '))
    return sorted[0].buffer
  }
  const arrive=p=>scope(p,-13,(_,d)=>d>=0)
  const depart=p=>scope(p,0,p=>p.z<=-4)
  for(const [i,path] of circuits.entries()){
    const lane=path.lane.name
    measure(lane+' original inbound',arrive(path),full)
    const oldGap=measure(lane+' original reader to merge',scope(path,0,(_,d)=>d>=path.merge),full)
    if(i===0)assert.equal(mm(oldGap),-59)
    assert(measure(lane+' original to outside',depart(path),full)<0)
    assert(measure(lane+' revised inbound',arrive(balanced[i]),short)>0)
    assert(measure(lane+' revised to outside',depart(balanced[i]),short)>0)
    assert(measure(lane+' full jamb with shifted exit',depart(shifted[i]),full)>0)
  }

  // Sweep a square visitor along the protected straight part of counterWalk.
  // The perpendicular crossing at x=-4 still needs a separate signal.
  const [[,z],[x]]=counterWalk.slice(1,3)
  const sidewalk=rect({x:x/2,z},abs(x)/2+PLAYER.halfWidth,PLAYER.halfWidth)
  const entry=rect({x:1.13,z:0},.45,4+.76) // Straight inbound track, −4 through +4.
  const onFoot=rect({x:0,z:0},PLAYER.halfWidth,4+PLAYER.halfWidth)
  const sweep=doorSweep()
  const margins=[min(...short.map(b=>gap(entry,b))),min(...sweep.map(a=>gap(a,entry))),
    gap(entry,onFoot),min(...sweep.map(a=>gap(a,onFoot)))]
  assert(min(...margins)>0)
  console.log('Incoming vs floor, outgoing vs incoming, centre walker vs both (mm)',margins.map(mm))
  for(const [i,path] of balanced.entries()){
    let swept=Infinity
    for(let j=-3600;j<=2000;j++){
      const s=j/1000
      swept=min(swept,gap(rect(path.at(s)),rect(path.at(s-1.8))))
    }
    assert(swept>0)
    console.log(path.lane.name,'1.80 m following margin',mm(swept))
    for(const [key,road] of [['recommended',path],['shifted',shifted[i]]]){
      const poses=depart(road)
      const margin=min(...poses.map(a=>gap(a,sidewalk)))
      assert(margin>0)
      console.log(key,'counter walk z3.9',mm(margin))
    }
  }
  // Two guided starts at the rack. Stop through traffic whenever crossing
  // z 15.69. Roll only one feeder while the other cart waits at the rack.
  const waits=[-9.15,-7.65].map(x=>rect({x,z:19.40}))
  const visitor=player(-6.65,20)
  for(const [i,path] of feeder.entries()){
    const poses=scope(path,0,p=>p.z>=22.05,-.001)
    const lane=path.lane.name
    assert(measure(lane+' C1 through reader',poses,short)>0)
    for(const [name,b] of [
      ['other cart',waits[1-i]],['seat visitor',visitor],['companion',rect({x:-6.65,z:20},.45,.65)],
      ['old hold',player(-9.6,17.2)],['new hold',player(-10,17.4)]
    ]){
      const separation=min(...poses.map(a=>gap(a,b)))
      const distance=min(...poses.map(a=>hypot(a.x-b.x,a.z-b.z)))
      if(name!=='old hold')assert(separation>0)
      if(name==='other cart')assert(distance>=1.47)
      console.log(lane,name,mm(separation),'mm, centre',mm(distance))
    }
  }

  // Three occupied marks per lane, including the transaction. Walk when
  // both lines are stopped and the entire through crossing is reserved.
  const queue=balanced.flatMap(path=>[0,1.80,3.60].map(d=>rect(path.at(-d))))
  function tail(a){return a.z+abs(a.fz)*a.l+abs(a.fx)*a.w}
  const between=min(...queue.flatMap((a,i)=>queue.slice(i+1).map(b=>gap(a,b))))
  const fourth=balanced.map(p=>tail(rect(p.at(-5.4))))
  assert(between>0&&queue.every(a=>tail(a)<13.68)&&fourth.every(t=>t>13.68))
  console.log('Occupied queue gap',mm(between),'mm, tails',queue.map(a=>mm(tail(a))),'fourth',fourth.map(mm))
  for(const [i,x] of [-10.20,-8.75].entries()){
    const path=[[-8.95,19.40],[-8.95,17.40],[-10,17.40],[-10,14.80],[-9.60,14.40],[-9.60,11.40],[x,10.42]]
    let fixedGap=Infinity,queueGap=Infinity
    for(let k=1;k<path.length;k++){
      const [a,b]=path[k-1],[c,d]=path[k],n=Math.ceil(hypot(a-c,b-d)*1000)
      for(let j=0;j<=n;j++){
        const p=player(a+(c-a)*j/n,b+(d-b)*j/n)
        for(const s of short)fixedGap=min(fixedGap,gap(p,s))
        for(const s of queue)queueGap=min(queueGap,gap(p,s))
      }
    }
    const number=atRegister({x,z:10.42,y:0,yaw:0,pitch:-.354})
    assert.equal(number,circuits[i].lane.number)
    assert(fixedGap>0&&queueGap>0)
    console.log('Walk',number,'fixed / queue mm',mm(fixedGap),mm(queueGap))
  }
}
