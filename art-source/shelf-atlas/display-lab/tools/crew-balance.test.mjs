import assert from 'node:assert/strict'
import test from 'node:test'
import { registerHooks } from 'node:module'
import { PLAYER } from '../../../../game/src/game/player-state.js'
import { buildFloor } from '../floor/plan.js'
import { cartEye } from '../floor/shot-framing.js'
import { sitePlaces,stops,visitRooms } from '../floor/site.js'
import { staff } from '../floor/staff.js'
import { castContacts } from './cast-contacts.mjs'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,BoxGeometry,CylinderGeometry,Object3D,Raycaster,Scene,Vector3}=await import('three')
const {makeEyeCamera,resizeCamera}=await import('../../../../game/src/render/cameras.js')
const {crewBalance}=await import('../floor/crew-balance.js')
hook.deregister()

const {world}=buildFloor()
const lights=[],boxes=[],labels=new Map()
function fixture(x,y,z,w,h,d){
  return new Box3().setFromCenterAndSize(new Vector3(x,y,z),new Vector3(w,h,d))
}
staff({
  box(x,y,z,w,h,d){
    if(y>=4.4)lights.push(fixture(x,y,z,w,h,d))
    else if(y>=1.9&&h<1)boxes.push(fixture(x,y,z,w,h,d))
  },
  put(kind,...a){if(kind==='bulb')lights.push(fixture(...a))},
  prop(kind,x,y,z,w,h,d){if(kind==='box')boxes.push(fixture(x,y+h/2,z,w,h,d))},
  label(text,x,y,z,ry,w,h){labels.set(text,{x,y,z,ry,w,h})},
  solid(){},ball(){}
})
const cases=[
  ['lounge','Comet Café Gimbrel','Galley','COMET   CAFÉ',13.2],
  ['receiving','Receiving Gimbrel','Receiving station','RECEIVING',10.8]
]
for(const [key,name,counter,title,period] of cases){
  const scene=new Scene(),tick=crewBalance(scene),stop=sitePlaces[key]
  const mount=scene.getObjectByName(name),beam=mount.getObjectByName('Beam')
  const stone=beam.getObjectByName('Counterweight')
  const initial=[beam.rotation.z,...stone.position]
  const pans=beam.children.filter(o=>o!==stone)
  const desk=world.solids.find(s=>s.area===counter)
  function pose(t,reduced=false){
    tick({...stop,y:0},period*t,reduced)
    scene.updateMatrixWorld(true)
    assert.ok(mount.visible)
  }

  test(name+' joins the loads, hinges and trim in a single assembly without pierced shells',()=>{
    pose(.25)
    const pos=[],indices=[],point=new Vector3()
    function add({geometry,matrixWorld}){
      const base=pos.length,vertices=geometry.attributes.position
      // Weld duplicated rim vertices after applying the moving joints.
      for(let i=0;i<vertices.count;i++){
        point.fromBufferAttribute(vertices,i).applyMatrix4(matrixWorld)
        pos.push(point.toArray().map(x=>Math.round(x*1e6)/1e6))
      }
      for(const i of geometry.index.array)indices.push(base+i)
    }
    mount.traverse(add)
    if(key==='lounge'){
      // The old dial and hands support the new ticks and hub. Include
      // those four pieces with the same kit shapes and rotations as hall.
      const kit={box:new BoxGeometry(),rod:new CylinderGeometry(.5,.5,1,12)}
      function put(kind,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
        if(Math.abs(x-mount.position.x)>.4||Math.abs(z-mount.position.z)>.14||y<3.3||y>3.7)return
        const o=new Object3D()
        o.geometry=kit[kind]
        o.position.set(x,y,z)
        o.scale.set(w,h,d)
        o.rotation.set(rx,ry,rz,'YXZ')
        o.updateMatrixWorld()
        add(o)
      }
      staff({put,box:(...p)=>put('box',...p),solid(){},ball(){},label(){}})
    }
    const {groups,crossings}=castContacts({pos,indices})
    assert.equal(crossings.length,0,JSON.stringify(crossings[0]))
    assert.equal(groups.length,1,JSON.stringify(groups))
  })

  test(name+' keeps each suspended load level and inside the counter for a full cycle',()=>{
    assert.equal(pans.length,2)
    // Keep the three sweeps separate. The hands of the old clock, for
    // example, lie between the hanging pans but below the rotating beam.
    const beamPath=new Box3(),trayPaths=pans.map(()=>new Box3()),travel=new Box3()
    const vertex=new Vector3(),points=beam.geometry.attributes.position
    for(let i=0;i<96;i++){
      pose(i/96)
      for(let j=0;j<points.count;j++)beamPath.expandByPoint(vertex.fromBufferAttribute(points,j).applyMatrix4(beam.matrixWorld))
      beamPath.expandByObject(stone,true)
      travel.expandByPoint(stone.position)
      for(const [j,pan] of pans.entries()){
        trayPaths[j].expandByObject(pan,true)
        const up=new Vector3(0,1,0).transformDirection(pan.matrixWorld)
        assert.ok(up.distanceTo(new Vector3(0,1,0))<1e-6)
      }
      // Trace back from the center of the moving wheel to the rail.
      const back=new Vector3(0,0,-1).transformDirection(beam.matrixWorld)
      const ray=new Raycaster(stone.getWorldPosition(new Vector3()),back,0,.0585)
      assert.ok(ray.intersectObject(beam,false).length,'counterweight jumped its rail')
    }
    assert.ok(travel.max.x>pans[1].position.x*.84 && travel.min.x<pans[0].position.x*.84)
    assert.ok(travel.max.y-travel.min.y>.2)
    for(const sweep of [beamPath,...trayPaths]){
      assert.ok(sweep.min.x>desk.minX && sweep.max.x<desk.maxX)
      assert.ok(sweep.min.z>desk.minZ && sweep.max.z<desk.maxZ)
      assert.ok(sweep.min.y>desk.maxY+.2)
      for(const fixture of [...lights,...boxes]){
        assert.ok(!sweep.intersectsBox(fixture.clone().expandByScalar(.05)),'fixture in swing '+JSON.stringify(fixture))
      }
    }
  })

  test(name+' keeps the stone, trays and original sign visible at both Explore heights',()=>{
    assert.equal(visitRooms[key],stop)
    assert.equal(stops.filter(s=>s===stop).length,1)
    const camera=makeEyeCamera()
    resizeCamera(camera,1.6)
    camera.rotation.set(stop.pitch,stop.yaw,0,'YXZ')
    const {x,y,z,w,h,ry}=labels.get(title)
    for(const height of [PLAYER.eyeHeight,cartEye]){
      const eye=camera.position.set(stop.x,height,stop.z)
      camera.updateMatrixWorld()
      for(let i=0;i<12;i++){
        pose(i/12)
        const {min,max}=new Box3().setFromObject(mount,true)
        for(const a of [min.x,max.x])for(const b of [min.y,max.y])for(const c of [min.z,max.z]){
          const p=new Vector3(a,b,c).project(camera)
          assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y))<.98 && p.z>0 && p.z<1,'cropped at '+height)
        }
        const target=stone.getWorldPosition(new Vector3())
        const ray=new Raycaster(eye,target.clone().sub(eye).normalize(),0,eye.distanceTo(target))
        assert.ok(ray.intersectObject(mount)[0]?.object===stone,'masked counterweight')
        for(const light of lights){
          const hit=ray.ray.intersectBox(light,new Vector3())
          assert.ok(!hit||eye.distanceTo(hit)>ray.far,'lamp in front of counterweight at '+height)
        }
        for(const dx of [-.4,0,.4])for(const dy of [-.3,.3]){
          const letter=new Vector3(x+w*dx*Math.cos(ry),y+dy*h,z-w*dx*Math.sin(ry))
          ray.set(eye,letter.clone().sub(eye).normalize())
          ray.far=eye.distanceTo(letter)
          assert.equal(ray.intersectObject(mount).length,0,title)
        }
      }
    }
  })

  test(name+' freezes in reduced motion and stays off the upper floors',()=>{
    pose(0,true)
    const still=[beam.rotation.z,...stone.position]
    assert.deepEqual(still,initial)
    pose(.45,true)
    assert.deepEqual([beam.rotation.z,...stone.position],still)
    pose(.45)
    assert.notEqual(beam.rotation.z,still[0])
    tick({...stop,y:5.4},0)
    assert.ok(!mount.visible)
    let calls=0,triangles=0
    mount.traverse(o=>{
      if(!o.isMesh)return
      calls++
      triangles+=o.geometry.index.count/3
    })
    assert.ok(calls<=5 && triangles<6800,calls+' calls, '+triangles+' triangles')
  })
}
