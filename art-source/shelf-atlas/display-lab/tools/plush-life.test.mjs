import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import { liloon } from '../floor/liloon.js'
import { addPlush } from '../floor/plush.js'
import { skyWalls } from '../floor/sky-walls.js'
import { atticWalls } from '../floor/attic-walls.js'
import { cartEye } from '../floor/shot-framing.js'

// Same profiles and rotation order as the floor's instanced shapes.
const shape={
  box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,12),
  bead:new T.SphereGeometry(.5,12,8),bulb:new T.SphereGeometry(.5,8,5),
  gem:new T.OctahedronGeometry(.5),spire:new T.CylinderGeometry(.04,.5,1,12)
}

function sample(draw){
  const parts=[],art=[],figures=[],logos=[],solids=[]
  const put=(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>{
    const mesh=new T.Mesh(shape[type])
    mesh.userData.tint=c
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.rotation.set(rx,ry,rz,'YXZ')
    mesh.updateMatrixWorld()
    parts.push(mesh)
  }
  draw({put,box:(...args)=>put('box',...args),ball:(x,y,z,d,c)=>put('bulb',x,y,z,d,d,d,c),
    art:(...args)=>art.push(args),figure:id=>figures.push(id),label(){},
    logo:(name,x,y,z,...args)=>logos.push([name,x,y,z,...(args.length===2?[0,...args]:args)]),
    solid:name=>solids.push(name)})
  return {parts,art,figures,logos,solids}
}
const shelves=sample(addPlush)
const gates=sample(skyWalls.find(w=>w.key==='moonport').build)
const village=sample(atticWalls.find(w=>w.key==='village').build)

test('each Liloon phase fits one position on the curved Moon Buddies trays',()=>{
  for(let phase=0;phase<3;phase++){
    const {parts}=sample(({put})=>liloon((type,x,y,z,w,h,d,c,rx,rz)=>
      put(type,x,y,z,w,h,d,c,rx,0,rz),'#83ee42',phase))
    const bounds=new T.Box3()
    for(const part of parts)bounds.expandByObject(part,true)
    const s=.46 // largest shelf sample, including on the tighter end curve
    const {min,max}=bounds
    assert.ok(Math.abs(min.y)<.001)
    assert.ok(max.y*s < .61-.024-.041-.115/2)
    assert.ok(Math.max(-min.x,max.x)*s < .227,'next toy')
    assert.ok(1.142+max.z*s<1.42,'front of tray')
    assert.ok(1.086+min.z*s>.77,'back of tray')
  }
})

test('the three assortments retain their stock, pilots and full-size samples',()=>{
  assert.deepEqual(shelves.figures,['orbitot','four_phases_3d','orbitot','orbitot',...Array(5).fill('galaxy_stirrer'),'nebulurk',...Array(4).fill('patchgrowl')])
  assert.deepEqual(gates.figures,Array(3).fill('orbitot'))
  assert.equal(shelves.solids.filter(s=>s==='Moon Buddies').length,5)
  assert.equal(shelves.art.length,56)
  assert.equal(gates.art.length,38)
  assert.equal(village.art.length,37)
  // Each gate has three boxes with the loose green and mixed colour rows above.
  for(let i=0;i<3;i++){
    const bay=gates.art.filter(([id,x])=>Math.abs(x-(.661+i*2.154))<1)
    assert.deepEqual(bay.map(([id])=>id),['134-03','134-03','134-03','134-04','134-05','134-04'])
  }
})

test('Moon Buddies and Moss & Moon wordmarks read from both heights',()=>{
  const ray=new T.Raycaster()
  for(const [display,[name,x,y,z,a,w,h],distance] of [
    ...shelves.logos.filter(([name])=>name==='moonport').map(logo=>[shelves,logo,3]),
    [village,village.logos[0],5.1], [gates,gates.logos[0],5.87]
  ]){
    const sn=Math.sin(a),cs=Math.cos(a)
    for(const height of [cartEye,1.62]){
      const eye=new T.Vector3(x+distance*sn,height+(display===shelves?10.8:0),z+distance*cs)
      for(const u of [-.4,0,.4])for(const v of [-.2,.2]){
        const mark=new T.Vector3(x+w*u*cs,y+h*v,z-w*u*sn)
        ray.set(eye,mark.clone().sub(eye).normalize())
        ray.far=mark.distanceTo(eye)-.001
        const hit=ray.intersectObjects(display.parts,false)[0]
        if(hit)assert.fail(name+' from '+height+' m blocked by '+hit.object.position.toArray())
      }
    }
  }
})

test('the low branches leave a clear line to all 22 Sapwell lenses',()=>{
  const eyes=village.parts.filter(m=>m.geometry===shape.bulb&&m.userData.tint==='#261c48')
  const branches=village.parts.filter(m=>m.geometry===shape.box&&m.userData.tint==='#774450')
  assert.equal(eyes.length,22)
  assert.ok(branches.length)
  const ray=new T.Raycaster()
  for(const height of [cartEye,1.62]){
    // Village tour position expressed in the +Z coordinates of the shelf.
    const eye=new T.Vector3(-.38,height,7.79)
    for(const {position} of eyes){
      ray.set(eye,position.clone().sub(eye).normalize())
      ray.far=position.distanceTo(eye)
      const hit=ray.intersectObjects(branches,false)[0]
      if(hit)assert.fail('Sapwell at '+position.toArray()+' hidden by '+hit.object.position.toArray())
    }
  }
})

test('the 82 loose crescents sit on the trays and the display sample clears the saucer',()=>{
  const floor=10.8,mid=-4.88
  const byLevel=[0,0,0,0]
  const seats=shelves.parts.filter(m=>m.geometry===shape.bead&&
    Math.abs(m.scale.x/m.scale.y-.856/.476)<1e-6)
  for(const toy of seats){
    const {x,z}=toy.position
    const {min,max}=new T.Box3().setFromObject(toy,true)
    if(min.y>floor+2.5)continue
    const i=Math.round((min.y-floor-.29)/.61)
    const end=z<=30.47||z>=32.46
    assert.ok(Math.abs(min.y-floor-(.29+.61*i)-(end?.0175:.0165))<1e-6,'floating sample')
    const depth=Math.hypot(x-mid,z-Math.max(30.47,Math.min(z,32.46)))
    assert.ok(depth>=1.08&&depth<1.15)
    assert.ok(max.y<floor+.8+.61*i)
    byLevel[i]++
  }
  assert.deepEqual(byLevel,[22,22,19,19])
  // Check every upper vertex against the lower dome in its local frame.
  const dome=shelves.parts.find(m=>m.geometry===shape.bead&&m.scale.x===2.52)
  const inverse=dome.matrixWorld.clone().invert()
  const crest=shelves.parts.filter(m=>Math.abs(m.position.x-mid)<.6&&
    m.position.z<30.49&&m.position.y>floor+3.3&&m.position.y<floor+4)
  assert.ok(crest.length>0)
  for(const m of crest){
    const pos=m.geometry.attributes.position
    const p=new T.Vector3()
    for(let i=0;i<pos.count;i++){
      p.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld).applyMatrix4(inverse)
      assert.ok(p.length()>.52,'lifted crescent meets the mobile')
    }
  }
})
