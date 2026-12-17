import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { buildFloor } from '../floor/plan.js'
import { loopPose } from '../floor/clockwork.js'
import { plushTheater } from '../floor/theater-fronts.js'

// Mirror the display lab's browser import map just while loading the renderer.
const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const { Scene, Object3D, Vector3, Box3, Euler, Matrix4 }=await import('three')
const { addRotors }=await import('../floor/rotors.js')
const { addMarbles, conveyor }=await import('../floor/marble-run.js')
hook.deregister()

test('each working demo uses one tracked draw at a fixed axle',()=>{
  const {accents,world,extras,bays}=buildFloor(), scene=new Scene(), tracked=[]
  const spin=addRotors(scene,accents,(m,range)=>tracked.push({mesh:m,range,bounds:m.geometry.boundingBox.clone()}))
  const rotors=accents.filter(p=>p.rotor)
  assert.deepEqual(rotors.map(p=>p.rotor).sort(),['juggler','lens','lens','orrery','paddle','paddle','paddle','paddle','paddle','paddle','paddle','pinwheel'])
  assert.equal(tracked.length,rotors.length)
  assert.equal(scene.children.length,rotors.length)
  for(const [i,{rotor,x,y,z,ry,radius,speed}] of rotors.entries()){
    const {mesh,bounds}=tracked[i]
    assert.equal(scene.children[i],mesh)
    const stand=extras.find(b=>rotors[i].display===b.level+'/'+b.x+'/'+b.z)
    const name=world.solids.some(b=>b.area===stand.title)?stand.title:bays.find(b=>b.id===stand.id).title
    assert.ok(world.solids.some(b=>b.area===name && b.minX<=x && x<=b.maxX &&
      b.minY<=y && y<=b.maxY && b.minZ<=z && z<=b.maxZ),name)
    assert.ok(mesh.isMesh && mesh.material.isMaterial && !mesh.children.length)
    assert.ok(radius>0 && Number.isFinite(speed) && speed!==0)
    assert.deepEqual(mesh.scale.toArray(),[radius,radius,radius])
    assert.ok(mesh.rotation.z===0)
    assert.deepEqual(mesh.position.toArray(),[x,y,z])
    for(const time of [1.25,4,4,0]){
      spin(time)
      assert.deepEqual(mesh.position.toArray(),[x,y,z])
      assert.ok(mesh.rotation.x===0 && mesh.rotation.y===ry && mesh.rotation.z===time*speed)
    }
    // Every vertex sweeps a circle about local Z. Check its full extrema
    // against the box captured at rest, including angles between frames.
    const {min,max}=bounds
    if(rotor==='pinwheel'||rotor==='juggler')assert.equal(tracked[i].range,16)
    if(rotor==='pinwheel')assert.ok(max.z<=.335,'folded tips exceed the pinwheel casing')
    const limit=Math.min(-min.x,-min.y,max.x,max.y)
    const p=mesh.geometry.attributes.position
    assert.ok(p.count>0)
    for(let j=0;j<p.count;j++){
      assert.ok(Math.hypot(p.getX(j),p.getY(j))<=limit && min.z<=p.getZ(j) && p.getZ(j)<=max.z,name)
    }
  }
})

test('the canal wheel sits on its copper pin and clears the flume, lock and sign',()=>{
  const {accents,extras}=buildFloor(),scene=new Scene()
  const booth=extras.find(b=>b.title==='Discovery Lab')
  const wheels=accents.filter(a=>a.rotor==='paddle' && a.display===booth.level+'/'+booth.x+'/'+booth.z)
  assert.equal(wheels.length,1)
  const [wheel]=wheels
  addRotors(scene,wheels,()=>{})
  // Transform the full swept cylinder into shelf space. Only the axle
  // can enter it, including between the animation's sampled frames.
  const {x,y,z}=new Vector3(wheel.x-booth.x,wheel.y-booth.y,wheel.z-booth.z)
    .applyAxisAngle(new Vector3(0,1,0),-booth.ry)
  const {min,max}=scene.children[0].geometry.boundingBox,scale=wheel.radius
  const touched=booth.prims.filter(p=>{
    if(p.kind!=='box'||p.z+p.d/2<=z+min.z*scale||p.z-p.d/2>=z+max.z*scale)return false
    const dx=x-p.x,dy=y-p.y-p.h/2,c=Math.cos(p.rz),s=Math.sin(p.rz)
    const u=Math.max(0,Math.abs(dx*c+dy*s)-p.w/2),v=Math.max(0,Math.abs(dy*c-dx*s)-p.h/2)
    return Math.hypot(u,v)<scale*max.x
  })
  assert.equal(touched.length,1)
  const [pin]=touched
  assert.equal(pin.color,'#ff853e')
  assert.ok(Math.hypot(x-pin.x,y-pin.y-pin.h/2)<1e-6)
})

test('the star wheel clears the velvet crescent and both trapeze lines all the way around',()=>{
  const parts=[],scene=new Scene()
  let rotor
  function put(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    const matrix=new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz,'YXZ'))
      .setPosition(x,y,z)
    const half=new Vector3(w,h,d).multiplyScalar(.5)
    parts.push(new Box3(half.clone().negate(),half).applyMatrix4(matrix))
  }
  plushTheater({put,box:(...p)=>put('box',...p),figure(){},
    ball:(x,y,z,d)=>put('bulb',x,y,z,d,d,d),
    rotor:(kind,x,y,z,radius,speed)=>{rotor={rotor:kind,x,y,z,radius,speed,ry:0}}})
  assert.equal(rotor.rotor,'juggler')
  addRotors(scene,[rotor],()=>{})
  const {x,y,z,radius}=rotor
  const {min,max}=scene.children[0].geometry.boundingBox
  const through=parts.filter(b=>{
    if(b.max.z<z+min.z*radius||b.min.z>z+max.z*radius)return false
    const dx=Math.max(0,b.min.x-x,x-b.max.x),dy=Math.max(0,b.min.y-y,y-b.max.y)
    return Math.hypot(dx,dy)<radius*max.x
  })
  assert.equal(through.length,1,'only the axle touches the swept cylinder')
  const axis=through[0].getCenter(new Vector3())
  assert.ok(Math.hypot(axis.x-x,axis.y-y)<.0001)
})

test('the looping locomotive runs on its wheels through the whole circuit',()=>{
  const engine=buildFloor().accents.find(a=>a.motion&&a.model==='ouroboros_engine_3d')
  assert.ok(engine)
  const {x,y,z,ry,motion:{radius,speed}}=engine
  const centre=new Vector3(x,y,z),mesh=new Object3D()
  for(const yaw of [0,ry,Math.PI/2,-Math.PI/2]){
    for(let i=0;i<=64;i++){
      const a=Math.PI*i/32
      loopPose(mesh,{...engine,ry:yaw},a/speed)
      const spoke=centre.clone().sub(mesh.position)
      assert.ok(Math.abs(spoke.length()-radius)<1e-6)
      assert.ok(spoke.normalize().dot(new Vector3(0,1,0).applyQuaternion(mesh.quaternion))>.999999)
      assert.ok(Math.abs(spoke.dot(new Vector3(1,0,0).applyQuaternion(mesh.quaternion)))<1e-6)
    }
  }
})

test('all rolling marbles finish the loop, stay on the rails and clear one another',()=>{
  const {accents}=buildFloor(),motion=[],scene=new Scene()
  const tracks=accents.filter(a=>a.marbles)
  assert.equal(tracks.length,2)
  const seen=[]
  addMarbles(scene,accents,mesh=>seen.push(mesh),motion)
  assert.equal(scene.children.length,tracks.length)
  assert.equal(motion.length,tracks.length)
  for(const [index,{marbles,diameter,colors}] of tracks.entries()){
    const tracked=seen[index]
    assert.equal(scene.children[index],tracked)
    const {at,period}=conveyor(marbles)
    assert.deepEqual(marbles[0],marbles.at(-1))
    assert.ok(period>4 && period<30)
    assert.equal(tracked.count,colors.length)
    const p=new Vector3(),q=new Vector3()
    for(let step=0;step<300;step++){
      const t=step*period/300
      at(t,p)
      at(t+period,q)
      assert.ok(q.distanceTo(p)<1e-6)
      motion[index](t)
      const points=Array.from(colors,(_,i)=>new Vector3().fromArray(tracked.instanceMatrix.array,i*16+12))
      for(const [i,a] of points.entries()){
        assert.ok(tracked.boundingBox.containsPoint(a))
        for(const b of points.slice(i+1)) assert.ok(a.distanceTo(b)>diameter)
      }
    }
  }
})

test('the rescue lift stops at both landings and carries its rider without turning',()=>{
  const item=buildFloor().accents.find(a=>a.motion?.lift)
  assert.equal(item.model,'hazard_ogre')
  const mesh=new Object3D(), {period,lift}=item.motion
  for(let i=0;i<=240;i++){
    loopPose(mesh,item,i*period/240)
    assert.equal(mesh.position.x,item.x)
    assert.equal(mesh.position.z,item.z)
    assert.equal(mesh.rotation.y,item.ry)
    assert.equal(mesh.rotation.z,0)
    const h=mesh.position.y-item.y
    assert.ok(h>=0 && h<=lift+1e-6)
    if(i>=50 && i<=70)assert.ok(Math.abs(h-lift)<1e-6)
    if(i>=170 && i<=190)assert.equal(h,0)
  }
})
