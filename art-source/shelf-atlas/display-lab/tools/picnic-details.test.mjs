import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import { snacks,snackStop } from '../floor/snacks.js'
import { terrace,terraceStop } from '../floor/terrace.js'
import { chimepuff } from '../floor/chimepuff.js'
import { buildFloor } from '../floor/plan.js'
import { STEP } from '../floor/levels.js'
import { cartEye } from '../floor/shot-framing.js'

// Use the same unit forms and rotation order as hall.js. Bound the packaged
// goods by their full box, including the blank corners of the till.
const shape={
  box:new T.BoxGeometry(), rod:new T.CylinderGeometry(.5,.5,1,12),
  bead:new T.SphereGeometry(.5,12,8), bulb:new T.SphereGeometry(.5,8,5),
  gem:new T.OctahedronGeometry(.5)
}
function fixtures(build){
  const labels=[], parts=[], lanes=[]
  function put(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    const mesh=new T.Mesh(shape[type])
    mesh.position.set(x,y,z)
    mesh.rotation.set(rx,ry,rz,'YXZ')
    mesh.scale.set(w,h,d)
    mesh.updateMatrixWorld()
    parts.push(mesh)
    if(type==='box'&&h<.01&&d>1.5&&w>.84)lanes.push({x,y,z,w,d})
  }
  build({put,solid:()=>{},
    box:(...args)=>put('box',...args),
    ball:(x,y,z,w,c)=>put('bulb',x,y,z,w,w,w,c),
    prop:(id,x,y,z,w,h,d,ry)=>put('box',x,y+h/2,z,w,h,d,undefined,0,ry),
    label:(text,x,y,z,ry,w,h)=>labels.push({text,x,y,z,w,h,ry})
  })
  return {labels,parts,lanes}
}
const express=fixtures(snacks), picnic=fixtures(terrace)

for(const [shop,stop,cards] of [
  [express,snackStop,['DRINKS  $2','CHOCOLATE  $3','COOKIES  $3','POPCORN  $2','ICE POPS  $2','CHIME BUNS','PICNIC  ↑ 02']],
  [picnic,terraceStop,['CHIMEPUFF PICNIC','CHIME BUN   $4','ORDER HERE','TRAY','RETURN','WASTE','TAP']]
]){
  test(stop.name+' menu and service labels clear the rails from both eye heights',()=>{
    const ray=new T.Raycaster()
    for(const elevation of [cartEye,1.62]){
      const camera=new T.PerspectiveCamera(75,1.6,.05,20)
      camera.position.set(stop.x,(stop.y??0)+elevation,stop.z)
      camera.rotation.set(stop.pitch,stop.yaw,0,'YXZ')
      camera.updateMatrixWorld()
      for(const text of cards){
        const plate=shop.labels.find(l=>l.text===text)
        assert.ok(plate,text)
        for(const u of [-.4,0,.4])for(const v of [-.2,.2]){
          const point=new T.Vector3(plate.x+u*plate.w,plate.y+v*plate.h,plate.z)
          const ndc=point.clone().project(camera)
          assert.ok(Math.max(Math.abs(ndc.x),Math.abs(ndc.y))<1,text+' outside view')
          ray.set(camera.position,point.clone().sub(camera.position).normalize())
          ray.far=camera.position.distanceTo(point)-.0001
          const obstruction=ray.intersectObjects(shop.parts,false)[0]
          if(obstruction)assert.fail(text+' hidden at '+elevation+' m by '+obstruction.object.position.toArray())
        }
      }
    }
  })
}

test('the three pipes clear the cab roof, cookie shelf and steamer opening',()=>{
  for(const [kind,w,floor,ceiling,gap] of [
    ['live',.339,3.031,3.474-.075/2,.457],
    ['cookie',.249,1.053,1.398-.09,.303],
    ['bun',.363,1.246+.017,1.695-.028/2,.413]
  ]){
    const {parts}=fixtures(({put})=>chimepuff(put,0,floor,0,w,kind))
    const bounds=new T.Box3()
    for(const part of parts)bounds.expandByObject(part,true)
    assert.ok(Math.abs(bounds.min.y-floor)<.0001,kind)
    assert.ok(bounds.max.y<ceiling,kind)
    assert.ok(bounds.min.x>-gap/2&&bounds.max.x<gap/2,kind)
  }
})

test('the same trays fit the cool landing, both tables and the return slot',()=>{
  const trays=picnic.parts.filter(m=>m.scale.x===.49&&m.scale.z===.336)
  const byDepth=z=>trays.filter(m=>m.position.z===z)
  const clean=byDepth(.986),stack=byDepth(.846)
  assert.equal(clean.length,2)
  assert.equal(byDepth(1.565).length,2)
  assert.equal(stack.length,3)
  const heaters=picnic.parts.filter(m=>m.position.z===.575&&m.scale.x>=.437)
  assert.ok(heaters.length>=2)
  for(const a of clean)for(const b of heaters)
    assert.ok(a.position.z-a.scale.z/2>b.position.z+b.scale.z/2)

  // Sweep the whole tray, including its liner, into the empty upper slot.
  const carried=new T.Box3().setFromObject(stack[0])
  carried.min.y=STEP+1.316
  carried.max.y=carried.min.y+.037
  carried.max.z=1.35
  for(const p of picnic.parts)
    assert.ok(!carried.intersectsBox(new T.Box3().setFromObject(p)),p.position.toArray().join(','))
})

test('three cart approaches stay clear of dining furniture, parked carts and the cross aisle',()=>{
  assert.equal(express.lanes.length,1)
  assert.equal(picnic.lanes.length,2)
  const {world}=buildFloor()
  const areas=world.solids.slice()
  for(const table of [-2.81,2.41])for(const s of [-1,1]){
    const x=table+s*.41
    areas.push({area:'parked cart',minX:x-.35,maxX:x+.35,minZ:2.06,maxZ:3.26,minY:STEP,maxY:STEP+1})
  }
  for(const {x,y,z,w,d} of [...express.lanes,...picnic.lanes]){
    const floor=y>STEP?STEP:0
    assert.ok(w>=.7&&d>=1.2)
    assert.ok(z+d/2<=(floor?3.5:4.6))
    for(const b of areas)if(b.maxY>floor+.04&&b.minY<floor+2.2)
      assert.ok(x+w/2<=b.minX||x-w/2>=b.maxX||z+d/2<=b.minZ||z-d/2>=b.maxZ,b.area)
    areas.push({area:'occupied queue',minX:x-w/2,maxX:x+w/2,minY:floor,maxY:floor+1.8,minZ:z-d/2,maxZ:z+d/2})
  }
})

test('four serving marks leave turning space even when a family stops at Chimepuff Picnic',()=>{
  const {world}=buildFloor()
  const spots=picnic.parts.filter(m=>m.geometry===shape.rod&&Math.abs(m.scale.x-.638)<1e-6)
  assert.equal(spots.length,4)
  for(const {x,z,d} of picnic.lanes){
    const line=spots.filter(m=>m.position.x===x).map(m=>m.position.z).sort((a,b)=>a-b)
    assert.equal(line.length,2)
    assert.ok(line[0]-.319>=z-d/2&&line[1]+.319<=z+d/2&&line[1]-line[0]>=1.07)
    const rails=world.solids.filter(s=>s.area==='Rail'&&s.minY===STEP&&s.minZ>z&&s.minX<x&&s.maxX>x)
    const width=Math.min(...rails.map(s=>s.minZ))-z-d/2
    // An adult stopped next to a Luna basket, plus a cart turning behind.
    assert.ok(Number.isFinite(width)&&width>=.5+.809+1.44,width)
  }
})
