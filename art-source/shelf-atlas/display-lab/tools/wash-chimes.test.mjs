import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import { PLAYER } from '../../../../game/src/game/player-state.js'
import { guest,guestStop } from '../floor/guest.js'
import { staff,staffStops } from '../floor/staff.js'
import { cartEye } from '../floor/shot-framing.js'
import { buildFloor } from '../floor/plan.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Raycaster,Scene,Vector3}=await import('three')
const {washChimes}=await import('../floor/wash-chimes.js')
hook.deregister()

const {world}=buildFloor()
const cases=[
  ['Family',guestStop,4.26],
  ...['Sun','Moon'].map(name=>[name,staffStops.find(s=>s.name===name+' washroom'),4])
]

for(const [name,stop,door] of cases){
  const family=name==='Family',scene=new Scene(),tick=washChimes(scene)
  const harp=scene.getObjectByName(name+' Dew Harp')
  const water=harp.getObjectByName('Spout'),lights=harp.getObjectByName('Glass seconds')
  const {x}=harp.position
  const sink=world.solids.find(s=>s.area===(family?stop.name:'Sink')&&Math.abs((s.minX+s.maxX)/2-x)<.01)
  const p={x,y:0,z:sink.maxZ+.55}
  const count=()=>20*lights.geometry.drawRange.count/lights.geometry.index.count

  test(name+' runs one 20-second wash per visit without starting from the hallway',()=>{
    tick({x:stop.x,y:0,z:door+1.2},0)
    assert.ok(!scene.children.some(m=>m.visible))
    tick({x:stop.x+1.7,y:0,z:door+.6},0)
    assert.ok(!harp.visible,'closed when passing beside the doorway')
    for(const z of [door+1,door,door-.3,2.58]){
      tick({x:stop.x,y:0,z},1)
      assert.ok(harp.visible&&!water.visible)
    }
    tick(p,2)
    for(const elapsed of [.333,1,5,6.66,19.99,20,75]){
      tick(p,2+elapsed)
      assert.equal(water.visible,elapsed<20)
      assert.equal(count(),Math.min(20,Math.floor(elapsed)))
    }
    tick({...p,z:p.z+.33},82)
    assert.equal(count(),20,'small step back preserves the finish')
    tick(stop,83)
    assert.equal(count(),0)
    tick(p,84)
    tick(p,91.2)
    assert.equal(count(),7)
    tick(p,92,true)
    assert.ok(harp.visible&&!water.visible)
    assert.equal(count(),0)
    tick({...p,y:5.4},93)
    assert.ok(!harp.visible&&!water.visible)
    assert.equal(count(),0)
  })

  test(name+' ornament stays inside its room, behind the turning circle and door sweep',()=>{
    const {min,max}=new Box3().setFromObject(harp,true)
    const half=family?1.73:2.14
    assert.ok(min.x>stop.x-half&&max.x<stop.x+half)
    assert.ok(min.z>(family?.29:.15)&&max.z<(family?1.4:1.15))
    assert.ok(min.y>0&&max.y<(family?2.89:2.73))
    const flow=new Box3().setFromObject(water,true)
    assert.ok(flow.min.x>sink.minX&&flow.max.x<sink.maxX&&flow.min.z>sink.minZ&&flow.max.z<sink.maxZ)
    let draws=0,triangles=0
    harp.traverse(o=>{
      if(!o.isMesh)return
      draws++
      triangles+=o.geometry.index.count/3
    })
    assert.ok(draws<=3&&triangles<5600)
  })

  test(name+' exposes every lit drop above the real tap at standing and cart eye height',()=>{
    const taps=[]
    function box(u,y,z,w,h,d){
      if(Math.abs(u-x)>.01||w>.1||y<.9||y>1.33)return
      taps.push(new Box3(new Vector3(u-w/2,y-h/2,z-d/2),new Vector3(u+w/2,y+h/2,z+d/2)))
    }
    const add=family?guest:staff
    add({box,put:(kind,...a)=>{if(kind==='rod')box(...a)},ball(){},label(){},solid(){}})
    assert.equal(taps.length,2)
    tick(p,100)
    tick(p,120)
    scene.updateMatrixWorld(true)
    const {index,attributes:{position}}=lights.geometry
    const step=index.count/20
    for(let j=0;j<20;j++){
      const bounds=new Box3(),point=new Vector3()
      for(let k=step*j;k<step*(j+1);k++)bounds.expandByPoint(point.fromBufferAttribute(position,index.getX(k)))
      const center=bounds.getCenter(point).applyMatrix4(lights.matrixWorld)
      for(const y of [PLAYER.eyeHeight,cartEye])for(const u of [-.18,0,.18]){
        const eye=new Vector3(x+u,y,p.z)
        const ray=new Raycaster(eye,center.clone().sub(eye).normalize())
        const first=ray.intersectObject(harp)[0]
        assert.ok(first.object===lights&&Math.floor(first.faceIndex*3/step)===j,'missing drop '+j)
        for(const tap of taps)assert.ok(!ray.ray.intersectsBox(tap),'hidden by spout at '+j)
      }
    }
  })
}
