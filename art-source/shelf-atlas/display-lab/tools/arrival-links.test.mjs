import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {shuttleStop} from '../floor/site.js'
import {cartEye} from '../floor/shot-framing.js'
import {stops} from '../floor/pickup-route.js'
import {circuits} from '../floor/shopper-route.js'
import {motorKit,platformLinks} from '../floor/arrival-links.js'
import {arrival} from '../floor/arrival.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Euler,Matrix4,Quaternion,Vector3,OctahedronGeometry,Ray,Scene}=await import('three')
const {lunaLine}=await import('../floor/luna-line.js')
hooks.deregister()

const gem=new OctahedronGeometry(.5)
const unit=new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5))
const volume=(x,X,z,Z,y,Y)=>new Box3(new Vector3(x,y,z),new Vector3(X,Y,Z))
function capture(){
  const parts=[],solids=[],labels=[]
  function put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    const q=new Quaternion().setFromEuler(new Euler(rx,ry,rz,'YXZ'))
    const m=new Matrix4().compose(new Vector3(x,y,z),q,new Vector3(w,h,d))
    const bounds=type==='gem'?new Box3().setFromBufferAttribute(gem.clone().applyMatrix4(m).attributes.position):
      unit.clone().applyMatrix4(m)
    parts.push({type,x,y,z,w,h,d,color,bounds})
  }
  return {parts,solids,labels,put,
    solid:(name,x,X,z,Z,y=0,Y=4.9)=>solids.push({name,bounds:volume(x,X,z,Z,y,Y)}),
    box:(...args)=>put('box',...args),
    ball:(x,y,z,d,c)=>put('bulb',x,y,z,d,d,d,c),
    label(text,x,y,z,ry,w,h,bg){
      labels.push({text,x,y,z,ry,w,h})
      put('label',x,y,z,w,h,0,bg,0,ry)
    }}
}

const fittings=capture(),court=capture()
platformLinks(fittings)
arrival(court)

test('the wayfinder and carts fit the side pockets with room to turn',()=>{
  const clear=volume(-2.77,2.77,-35.5,-31,0,3.4)
  const apron=volume(-5.86,5.86,-35.5,-33.71,0,2.2)
  const deck=volume(-5.86,5.86,-35.5,-31,0,3.4)
  for(const {name,bounds} of fittings.solids){
    assert.ok(deck.containsBox(bounds)&&!clear.intersectsBox(bounds)&&!apron.intersectsBox(bounds),name)
    assert.deepEqual(court.solids.find(o=>o.name===name)?.bounds,bounds)
    const pieces=fittings.parts.filter(p=>p.x*bounds.min.x>0)
    const occupied=bounds.clone()
    occupied.min.y=-.005001 // the deck top is 5 mm below the painted carpet
    for(const p of pieces)assert.ok(occupied.containsBox(p.bounds),name+' '+[p.type,p.x,p.y,p.z])
  }
  // Roll either cart out by its handle and pivot within a 1.5 m square.
  // On the bend the nose of a moving cart sweeps wider than its wheels.
  const wheels=fittings.parts.filter(p=>p.type==='rod'&&Math.abs(p.bounds.min.y-.001)<1e-6)
  assert.equal(wheels.length,8)
  const turn=volume(1.78,3.28,Math.min(...wheels.map(w=>w.z))-.5,Math.max(...wheels.map(w=>w.z))+.5,0,1.9)
  assert.ok(court.solids.every(s=>!s.bounds.intersectsBox(turn)))
  for(const route of circuits)for(let d=0;d<route.length;d+=.025){
    const p=route.at(d)
    if(p.z>-30)continue
    const edge=p.x+.35*Math.abs(p.fz)+.6*Math.abs(p.fx)
    assert.ok(edge+.15<turn.min.x,route.lane.name+' too close at '+d)
  }
})

test('the visitor can read both signs past the lamp stems',()=>{
  const lamps=court.parts.filter(p=>p.type==='rod'&&Math.abs(p.x)===4&&p.z===-29.9&&p.h>3)
  const faces=fittings.labels.filter(l=>Math.cos(l.ry)>.5)
  assert.equal(lamps.length,2)
  assert.deepEqual(faces.map(l=>l.text).sort(),['CARTS','STORE','TURN AROUND'])
  for(const l of faces){
    const lamp=lamps.find(p=>p.x*l.x>0)
    for(const k of [-1,1]){
      const x=l.x+k*l.w/2*Math.cos(l.ry),z=l.z-k*l.w/2*Math.sin(l.ry)
      const u=(lamp.z-shuttleStop.z)/(z-shuttleStop.z)
      const projected=shuttleStop.x+u*(x-shuttleStop.x)
      assert.ok(Math.abs(projected)<Math.abs(lamp.x)-lamp.w/2,l.text+' behind lamp')
    }
  }
})

test('the cabin and every part of Veyro stay visible over a full breath',()=>{
  const cabin=court.parts.find(p=>p.type==='bead'&&p.z===-37.6&&p.w>8.7)
  for(const {bounds:{min,max}} of fittings.solids){
    const depth=shuttleStop.z-min.z
    const edge=(cabin.w/2)/(shuttleStop.z-cabin.z)
    assert.ok(Math.min(Math.abs(min.x),Math.abs(max.x))/depth>edge)
  }
  const scene=new Scene(),tick=lunaLine(scene),m=new Matrix4(),v=new Vector3()
  const rays=[cartEye,1.62].map(y=>new Ray(new Vector3(shuttleStop.x,y,shuttleStop.z)))
  for(let frame=0;frame<28;frame++){
    tick(frame*.25)
    scene.updateMatrixWorld()
    scene.traverse(o=>{
      if(!o.isMesh)return
      const p=o.geometry.attributes.position
      for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
        if(o.isInstancedMesh)o.getMatrixAt(i,m)
        else m.identity()
        m.premultiply(o.matrixWorld)
        for(let j=0;j<p.count;j++){
          v.fromBufferAttribute(p,j).applyMatrix4(m)
          for(const ray of rays){
            ray.direction.copy(v).sub(ray.origin).normalize()
            for(const {bounds,name} of fittings.solids){
              if(ray.intersectsBox(bounds))assert.fail(name+' hides '+o.name)
            }
          }
        }
      }
    })
  }
})

test('cab trim, pilots and staff passes stay inside existing motor footprints',()=>{
  for(const model of [0,1,2])for(const face of [-1,1])for(const skin of [null,'#71afff']){
    const kit=capture()
    motorKit(kit,-40,-6.84,face,model,skin)
    const parking=volume(-41.23,-38.77,-9.01,-4.67,0,model===2?2.75:2.32)
    for(const p of kit.parts)assert.ok(parking.containsBox(p.bounds),model+' '+[p.type,p.x,p.y,p.z])
  }
})

test('arrivals point to the numbered pickup cars and protect the verification plate',()=>{
  const reverse=fittings.labels.find(l=>l.text.startsWith('PICKUP'))
  assert.ok(reverse&&Math.cos(reverse.ry)<0)
  for(const [key,bay,c] of [['bay','03','#ffcf45'],['wrongBay','06','#ff6454']]){
    const {x}=stops[key]
    assert.ok(reverse.text.includes(bay))
    assert.ok(court.labels.some(l=>l.text==='PICKUP  '+bay&&l.x===x))
    assert.ok(court.parts.some(p=>p.x===x&&p.z===-6.92&&p.w===2.37&&p.color===c))
  }
  const plate=volume(stops.bay.x-.57,stops.bay.x+.57,-4.555,stops.bay.z,.925,1.355)
  assert.ok(court.parts.every(p=>!p.bounds.intersectsBox(plate)))
})
