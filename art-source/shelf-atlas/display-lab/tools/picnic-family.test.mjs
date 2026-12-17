import assert from 'node:assert/strict'
import test from 'node:test'
import {terrace,terraceStop} from '../floor/terrace.js'
import {STEP} from '../floor/levels.js'
import {cartEye} from '../floor/shot-framing.js'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {firstChord,tastingPlate} from '../floor/picnic-family.js'

// The unit primitives and transform order used by hall.js.
const material=new T.MeshBasicMaterial()
const shapes={
  box:new T.BoxGeometry(),gem:new T.OctahedronGeometry(.5),bead:new T.SphereGeometry(.5,12,8),
  bulb:new T.SphereGeometry(.5,8,5),rod:new T.CylinderGeometry(.5,.5,1,12)
}
function capture(make){
  const parts=[]
  make((kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0)=>{
    const mesh=new T.Mesh(shapes[kind],material)
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.rotation.set(rx,ry,rz,'YXZ')
    mesh.updateMatrixWorld()
    parts.push({kind,mesh,x,y,z,w,h,d,color,bounds:new T.Box3().setFromObject(mesh,true)})
  },0)
  return parts
}
const family=capture(firstChord),lunch=capture(tastingPlate)

// Transform all the existing furniture into left booth coordinates.
const seatX=terraceStop.x-2.61
const all=capture(p=>{
  const put=(kind,x,y,...args)=>p(kind,x-seatX,y-STEP,...args)
  terrace({put,box:(...args)=>put('box',...args),label(){},solid(){}})
})

test('the family fits on the original cushions with space for carts and the hanging chimes',()=>{
  const booth=new T.Box3(new T.Vector3(-.915,.5,.245),new T.Vector3(.915,2.36,2.055))
  const knees=new T.Box3(new T.Vector3(-.72,.03,1.268),new T.Vector3(.72,.802,2.055))
  for(const p of [...family,...lunch]){
    assert.ok(booth.containsBox(p.bounds))
    assert.ok(!knees.intersectsBox(p.bounds))
  }
  // The second bench stays free for another group.
  assert.ok(lunch.every(p=>p.bounds.min.z>1.73))
  const seats=all.filter(p=>p.w===.916&&p.h===.166&&p.x<1)
  assert.equal(seats.length,2)
  for(const seat of seats){
    const guests=family.filter(p=>Math.abs(p.x-seat.x)<.25)
    const base=Math.min(...guests.map(p=>p.bounds.min.y))
    assert.ok(base<=seat.bounds.max.y&&base>seat.bounds.max.y-.02)
  }
})

test('both tasting dishes rest fully on their table and clear the serving tray',()=>{
  const dishes=all.filter(p=>p.kind==='rod'&&p.h===.028&&p.z>1.74)
  assert.equal(dishes.length,2)
  const ray=new T.Raycaster()
  for(const dish of dishes){
    const nearby=p=>Math.abs(p.x-dish.x)<.45
    const table=all.find(p=>nearby(p)&&p.w===1.43&&p.d===.78)
    const tray=all.find(p=>nearby(p)&&p.w===.49&&p.d===.336)
    assert.ok(dish.bounds.min.z>tray.bounds.max.z)
    assert.ok(Math.abs(dish.bounds.min.y-table.bounds.max.y)<1e-6)
    // Ray-test the corners against the actual twelve-sided tabletop.
    const pos=dish.mesh.geometry.attributes.position,point=new T.Vector3()
    for(let i=0;i<pos.count;i++){
      point.fromBufferAttribute(pos,i).applyMatrix4(dish.mesh.matrixWorld)
      point.y+=.01
      ray.set(point,new T.Vector3(0,-1,0))
      assert.ok(ray.intersectObject(table.mesh).length,'overhang at '+point.toArray())
    }
  }
})

test('both pairs of eyes clear the organ, drinks and counter at visitor and cart heights',()=>{
  const pupils=all.filter(p=>p.kind==='bulb'&&p.color==='#221336'&&p.x<1&&p.w<.08)
  const highlights=all.filter(p=>p.color==='#ffffef'&&p.x<1&&p.y<1.5)
  assert.equal(highlights.length,4)
  assert.equal(pupils.length,4)
  const meshes=all.map(p=>p.mesh),ray=new T.Raycaster()
  const views=[[terraceStop.x-seatX,terraceStop.z],[0,4.6],[0,3.47],[0,2.47]]
  for(const h of [1.62,cartEye])for(const [x,z] of views){
    const from=new T.Vector3(x,h,z)
    for(const p of [...pupils,...highlights]){
      ray.set(from,p.mesh.position.clone().sub(from).normalize())
      const hit=ray.intersectObjects(meshes,false)[0]
      assert.ok(hit?.object===p.mesh,'eye hidden from '+from.toArray())
    }
  }
})

test('the family, sweets and tasting plate use existing instanced shapes within 15k triangles',()=>{
  let triangles=0
  for(const {mesh} of [...family,...lunch]){
    const g=mesh.geometry
    triangles+=(g.index??g.attributes.position).count/3
  }
  assert.ok(triangles<15000,triangles+' triangles')
})
