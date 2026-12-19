// Run from any directory after installing game dependencies. No writes to the live floor.
import {buildFloor} from '../../../art-source/shelf-atlas/display-lab/floor/plan.js'
import {liftStop} from '../../../art-source/shelf-atlas/display-lab/floor/lift-shaft.js'
import {checkoutStop, lanes, till} from '../../../art-source/shelf-atlas/display-lab/floor/checkout.js'
import {sketch,rows,portals,intersects,solid} from './sketch.mjs'
import assert from 'node:assert/strict'

const {world,job} = buildFloor()
const draft=sketch(world.solids)
const start=[0,1.6], checkout=[checkoutStop.x,checkoutStop.z]
const exit=[[-17.45,21.8],[-17.45,23.55],[-12.50,23.55],[-8.3,23.55],[-8.3,18.2]]
const paths={
  promenade:[[0,4.2],[0,15.7],[-15.5,15.7],[-17.45,18.2],...exit,
    [-11.3,15.7],checkout,[lanes[0].x,till.z],[-10,4.5],start],
  direct:[checkout],lift:[[liftStop.x,liftStop.z]]
}
function trace(plan,key,from,stops) {
  let prev=from,length=0
  const points=[[prev.x,prev.z]]
  for (const [x,z] of stops) {
    const path=plan(prev,{x,y:from.y,z})
    assert.ok(path.length,key+' disconnected at '+[x,z])
    for(const next of path) {
      length+=Math.hypot(next.x-prev.x,next.z-prev.z)
      points.push([+next.x.toFixed(3),+next.z.toFixed(3)])
      prev=next
    }
    assert.ok(Math.hypot(prev.x-x,prev.z-z)<.001,key+' unreachable stop '+[x,z])
  }
  return {points,m:+length.toFixed(2)}
}
const output={portals}
for (const [label,solids] of [['base',world.solids],['draft',draft]]) {
  const plan=job.routePlanner({solids})
  for (const [key,steps] of Object.entries(paths)){
    const walk=trace(plan,key,{x:start[0],z:start[1],y:0},steps)
    if(label==='draft') output[key]=walk
    if(!process.argv.includes('--json'))console.log(label,key,walk.m+' m')
  }
}

// Swept disk includes all rotations of a buffered 0.90 × 1.52 m cart.
// Subtract half a step to bound the unsampled interval by the triangle inequality.
const turn=Math.hypot(.45,.76)
const group=solid(['Stopped group',-21.4,-19.6,20.85,21.95])
const low=draft.filter(s=>s.minY<1.2 && s.maxY>0)
assert.ok(!low.some(s=>intersects(s,group)))
function sweep(path,radius,obstacles){
  let margin=Infinity,near
  for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[c,d]=path[i], n=Math.ceil(Math.hypot(c-a,d-b)*1000)
    for(const s of obstacles) {
      if(Math.max(a,c)+radius+2<s.minX||Math.min(a,c)-radius-2>s.maxX||
          Math.max(b,d)+radius+2<s.minZ||Math.min(b,d)-radius-2>s.maxZ)continue
      for(let j=0;j<=n;j++) {
        const x=a+(c-a)*j/n, z=b+(d-b)*j/n
        const clearance=Math.hypot(Math.max(0,s.minX-x,x-s.maxX),Math.max(0,s.minZ-z,z-s.maxZ))-radius-.0005
        if(clearance<margin){margin=clearance;near=s.area}
      }
    }
  }
  assert.ok(Number.isFinite(margin)&&margin>0,'Clearance '+margin+' m beside '+near)
  return {points:path,minimum_mm:Math.floor(margin*1000),near}
}
output.cart=sweep([[-15.5,15.7],[-17.45,18.2],...exit,[-8.3,15.7]],turn,[...low,group])
output.west=sweep([[-26.625,23.67],[-26.625,31.5]],1.55,low)
output.bypass=sweep([[-19.95,31.38],[-19.95,33.90]],1.55,low)
for(const [label,x,X,z,Z] of [['North turn',-26.09,-23.69,35.54,37.94],['East turn',-15.35,-12.95,21.85,24.25]]){
  const collision=low.find(s=>intersects(s,solid([label,x,X,z,Z])))
  assert.ok(!collision,label+' overlaps '+collision?.area)
}
for(const [id,y,x,z,width,height] of portals){
  const w=id==='P4'?.35:width/2,d=id==='P4'?width/2:.25
  const collision=draft.find(s=>intersects(s,solid([id,x-w,x+w,z-d,z+d,y,height])))
  assert.ok(!collision,id+' obstruction '+collision?.area)
}
const plan=job.routePlanner({solids:draft})
const approach=(x,y,z,key)=>trace(plan,key,{x:6.35,y,z:y===0?9.47:5},[[x,z]])
for(const a of rows('amenities').filter(a=>a.use==='public'&&a.name!=='Lantern Lift')){
  approach(+a.approach_x,+a.y,+a.approach_z,a.name)
}
for(const [x,y,z,k] of [[-18.2,10.8,15,'Couture case'],[-8.95,0,19.4,'Shared snacks'],[-17.45,0,23.55,'Dry lab'],[-27.1,5.4,43.4,'Grin Theatre']]) approach(x,y,z,k)
if(process.argv.includes('--json')) console.log(JSON.stringify(output))
else console.log('P3 one-way cart',output.cart.minimum_mm,'mm spare at',output.cart.near,
  '· west and bypass 3.1 m sections clear · two 2.4 m turns · 6 portal sections · public approaches')
