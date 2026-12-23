import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {T,V} from './facets.mjs'
import {keeper} from './keeper.mjs'
import {village} from './village.mjs'
// Node 22.15+ resolves bare Three imports as Vite does. No hall texture pixels are needed.
const floor='../../../../art-source/shelf-atlas/display-lab/floor/'
const three=new URL('../../../../archive/gray-store/node_modules/three/build/three.module.js',import.meta.url)
const hook=registerHooks({resolve(s,c,next){return next(s,s.startsWith('three')?{...c,parentURL:three.href}:c)}})
const {addTrain}=await import(floor+'train.js')
const {buildHall}=await import(floor+'hall.js')
const {buildFloor}=await import(floor+'plan.js')
hook.deregister()
const hall=new T.Scene(),rail=new T.Scene(),train=addTrain(rail)
hall.add(Object.assign(new T.Group(),{name:'Lights'}).add(...['Sun','Fill'].map(name=>Object.assign(new T.Light(),{name}))))
const documentBefore=Object.getOwnPropertyDescriptor(globalThis,'document')
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>ctx)})
globalThis.document={createElement:()=>({getContext:()=>ctx})}
try {buildHall(hall,buildFloor(),()=>{})} finally {
  if(documentBefore)Object.defineProperty(globalThis,'document',documentBefore)
  else delete globalThis.document
}

const matrix=new T.Matrix4(),pendants=[]
for(const m of hall.children.filter(m=>m.isInstancedMesh && m.geometry.type==='OctahedronGeometry')){
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix)
    const e=matrix.elements
    if(Math.abs(e[0]-.52)<1e-5 && Math.abs(e[5]-1.19)<1e-5)pendants.push(V().setFromMatrixPosition(matrix))
  }
}
assert.equal(pendants.length,12)
const track=rail.children[0],[bulbs,...cars]=track.children,wheels=cars.pop()

assert.equal(cars.length,4)
assert.equal(wheels.count,16)
const box=(x,y,z,X,Y,Z)=>new T.Box3(V(x,y,z),V(X,Y,Z))
// Check the actual suspension and lamp sizes at each gem axis, including low-detail silhouettes.
const assemblies=pendants.map(()=>new Set())
for(const m of hall.children.filter(m=>m.isInstancedMesh && m.userData.cell)){
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix)
    const e=matrix.elements,j=pendants.findIndex(p=>p.x===e[12] && p.z===e[14])
    if(j<0)continue
    const {y}=pendants[j],parts=lanterns([pendants[j]])
    const k=e[13]>y?0:e[13]===y?1:2
    for(const g of [m.geometry,m.userData.distant].filter(Boolean)){
      const bounds=new T.Box3().setFromBufferAttribute(g.attributes.position).applyMatrix4(matrix)
      assert.ok(parts[k].clone().expandByScalar(.00001).containsBox(bounds),'Pendant dimensions changed')
    }
    assemblies[j].add(k)
  }
}
assert.ok(assemblies.every(s=>s.size===3))
const front=pendants.find(p=>p.z===7&&p.x>0)
const proposed=pendants.map(p=>p===front?p.clone().add(V(0,0,.65)):p)

const gaps=(a,b)=>Math.hypot(...['x','y','z'].map(k=>Math.max(0,a.min[k]-b.max[k],b.min[k]-a.max[k])))
// Enclose the gem, bulb and full suspension separately. Pad for float conversion.
function lanterns(points){
  return points.flatMap(({x,y,z})=>[
    box(x-.013,y,z-.013,x+.013,18.471,z+.013),
    box(x-.261,y-.596,z-.261,x+.261,y+.596,z+.261),
    box(x-.121,y-.791,z-.121,x+.121,y-.549,z+.121)])
}
const lamps=lanterns(proposed)
const show=new T.Group(),act=keeper(show),ride=village(show)
const envelope=box(-5.2,0,17.6,5.2,15,22.30),pt=V()
for(let frame=0;frame<=360;frame++){
  act(frame/4);ride(frame/4);show.updateMatrixWorld()
  show.traverse(m=>{
    if(!m.isMesh)return
    const p=m.geometry.attributes.position
    for(let j=0;j<p.count;j++)assert.ok(envelope.containsPoint(pt.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld)),m.name)
  })
}
const lampShow=Math.min(...lanterns([...pendants,...proposed]).map(b=>gaps(b,envelope)))
assert.ok(lampShow>=.910)
console.log('Show / pendant',lampShow)

// Each static rail, sleeper, support and bulb triangle fits its vertex box.
rail.updateMatrixWorld()
for(const mesh of [track,bulbs]){
  const {attributes:{position:p},index}=mesh.geometry
  let clearance=Infinity,cord=Infinity
  const tri=new T.Box3()
  for(let i=0;i<(index?.count??p.count);i+=3){
    tri.makeEmpty()
    for(let k=i;k<i+3;k++)tri.expandByPoint(pt.fromBufferAttribute(p,index?index.getX(k):k).applyMatrix4(mesh.matrixWorld))
    clearance=Math.min(clearance,gaps(tri,envelope))
    for(const lamp of lamps)cord=Math.min(cord,gaps(lamp,tri))
  }
  console.log(mesh===track?'Track':'Bulbs',clearance,cord)
  assert.ok(clearance>=(mesh===track?1.680:1.699)&&cord>=.251)
}

// Full-spin cylinder bounds in each car's frame, including mirrored wheel bosses.
const parts=cars.map(car=>[new T.Box3().setFromBufferAttribute(car.geometry.attributes.position)])
let radius=0,span=0
const vertices=wheels.geometry.attributes.position
for(let i=0;i<vertices.count;i++){
  radius=Math.max(radius,Math.hypot(vertices.getX(i),vertices.getY(i)))
  span=Math.max(span,Math.abs(vertices.getZ(i)))
}
for(let i=0;i<wheels.count;i++){
  const j=i>>2
  wheels.getMatrixAt(i,matrix)
  matrix.premultiply(cars[j].matrix.clone().invert())
  const m=matrix.elements,r=radius*Math.hypot(m[0],m[1]),w=span*Math.abs(m[10])
  parts[j].push(new T.Box3().setFromCenterAndSize(V().setFromMatrixPosition(matrix),V(2*r,2*r,2*w)).expandByScalar(.0001))
}
// train.md derives the interpolation guard for the 9 × 11.7 ellipse at 2.85 m/s.
const N=4096,guard=.016
assert.ok(Math.abs(train.lap-22.91409628)<1e-6,'Recompute train sweep guard')
let carShow=Infinity,carLamp=Infinity
for(let i=0;i<N;i++){
  train.update(train.lap*i/N)
  for(const [j,car] of cars.entries()){
    const center=car.position.clone().add(track.position),cs=Math.cos(car.rotation.y),sn=Math.sin(car.rotation.y)
    for(const part of parts[j]){
      const {min:a,max:b}=part
      const reach=Math.hypot(Math.max(-a.x,b.x),Math.max(-a.z,b.z))
      assert.ok(reach<2.3)
      const world=part.clone().applyMatrix4(car.matrix).translate(track.position)
      carShow=Math.min(carShow,gaps(envelope,world)-guard)
      for(const l of lamps){
        const x=l.min.x+(l.max.x-l.min.x)*.5-center.x,z=l.min.z+(l.max.z-l.min.z)*.5-center.z
        if(Math.abs(x)>4||Math.abs(z)>4)continue
        const u=x*cs-z*sn,v=x*sn+z*cs,r=(l.max.x-l.min.x)*.5*(Math.abs(cs)+Math.abs(sn))
        carLamp=Math.min(carLamp,Math.hypot(Math.max(0,a.x-u-r,u-b.x-r),
          Math.max(0,a.z-v-r,v-b.z-r),Math.max(0,l.min.y-center.y-b.y,a.y+center.y-l.max.y))-guard)
      }
    }
  }
}
console.log('Cars',carShow,carLamp)
assert.ok(carShow>=.466&&carLamp>=.186)

// Positive control. Test an actual wheel surface against the existing cord axis.
const t=train.lap*1560/N
train.update(t);rail.updateMatrixWorld()
const wheel=new T.Mesh(wheels.geometry,wheels.material)
wheels.getMatrixAt(2,matrix)
wheel.matrixWorld.multiplyMatrices(wheels.matrixWorld,matrix)
const hit=new T.Raycaster(front,V(0,1,0),0,18.47-front.y).intersectObject(wheel,false)[0]
assert.ok(hit,'Recheck existing east pendant')
console.log('Existing wheel contact',t,hit.point.toArray())
