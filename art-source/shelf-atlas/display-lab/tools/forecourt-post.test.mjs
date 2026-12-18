import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {castContacts} from './cast-contacts.mjs'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {arrivalStops} from '../floor/arrival.js'
import {shuttleStop} from '../floor/site.js'
import {cartEye} from '../floor/shot-framing.js'
import {circuits} from '../floor/shopper-route.js'
import {postcardRect,rowHeight,sheetWidth} from '../floor/luna-postcard-layout.js'
const three=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url:three,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,PerspectiveCamera,Ray,Vector3}=await import('three')
const {lunaLine}=await import('../floor/luna-line.js')
const {forecourtPost}=await import('../floor/forecourt-post.js')
hooks.deregister()
const keys=['luna-descent','starfall-span','parcel-regatta']
const stops=[shuttleStop,arrivalStops[1],arrivalStops[2]]
const near=(a,b,d=.001)=>assert(Math.abs(a-b)<d,a+' should be near '+b)
const box=m=>new Box3().setFromObject(m,true)
function setup(reduced=false){
  const scene=new Group(),tick=forecourtPost({scene,track(){},reduced})
  const get=name=>scene.getObjectByName(name)
  const draw=t=>{tick(t);scene.updateMatrixWorld(true)}
  draw(0)
  return {get,draw}
}

test('all three visitor approaches see complete two-to-one cards at both heights without changing the cut',()=>{
  const {get}=setup(),ink=get(keys[0]).material
  const file=readFileSync(new URL('../prints/vendors/forecourt-post.webp',import.meta.url))
  assert.equal(file.toString('ascii',8,16),'WEBPVP8 ')
  assert.deepEqual([file.readUInt16LE(26),file.readUInt16LE(28)],[sheetWidth,rowHeight*keys.length])
  for(const [i,key] of keys.entries()){
    const image=get(key),{uv,position}=image.geometry.attributes,[x,y,w,h]=postcardRect(keys,key)
    assert.equal(image.material,ink)
    const data=new Box3().setFromBufferAttribute(position).getSize(new Vector3())
    near(data.x/data.y,2)
    const pieces=uv.count/4
    for(let part=0;part<pieces;part++)for(let j=0;j<4;j++){
      const corner=4*part+j
      near(uv.getX(corner)*sheetWidth,x+w*(part+j%2)/pieces)
      near((1-uv.getY(corner))*keys.length*rowHeight,y+(j>=2?h:0))
    }
    for(const eye of [PLAYER.eyeHeight,cartEye]){
      const s=stops[i],cam=new PerspectiveCamera(75,1260/792,.1,120)
      cam.position.set(s.x,eye,s.z)
      cam.lookAt(s.x-Math.sin(s.yaw),eye+Math.tan(s.pitch),s.z-Math.cos(s.yaw))
      cam.updateMatrixWorld(true)
      const extent=new Box3(),p=new Vector3()
      for(let j=0;j<position.count;j++)extent.expandByPoint(
        p.fromBufferAttribute(position,j).applyMatrix4(image.matrixWorld).project(cam))
      assert(extent.min.x>-.93&&extent.max.x<.93&&extent.min.y>-.91&&extent.max.y<.91,key)
      assert(extent.max.x-extent.min.x>.2&&extent.max.z<1)
    }
  }
})

test('the lantern clears the wayfinder, both cart lanes and every visible part of the breathing shuttle',()=>{
  const {get}=setup(),sign=box(get('luna-descent')),casting=get('Luna lightbox')
  const housing=new Box3(),post=new Box3(),v=new Vector3()
  const positions=casting.geometry.attributes.position
  for(let i=0;i<positions.count;i++){
    v.fromBufferAttribute(positions,i).applyMatrix4(casting.matrixWorld)
    if(v.y>5)housing.expandByPoint(v)
    if(v.y<3.4)post.expandByPoint(v)
  }
  assert(post.min.x>=-6.14&&post.max.x<=-5.86&&post.min.z>-41&&post.max.z<-31)
  for(const route of circuits)for(let d=0;d<route.length;d+=.035){
    const {x,z}=route.at(d)
    if(z<-30)assert(post.distanceToPoint(v.set(x,1.1,z))>.75)
  }
  const scene=new Group(),tick=lunaLine(scene),m=new Matrix4()
  const rays=[cartEye,PLAYER.eyeHeight].map(y=>{
    const {x,z}=shuttleStop
    assert((sign.min.y-y)/(z-sign.min.z)>(3.18-y)/(z+31.72))
    return new Ray(new Vector3(x,y,z))
  })
  for(let frame=0;frame<28;frame++){
    tick(frame*.25)
    scene.updateMatrixWorld(true)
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
            if(ray.intersectsBox(housing))assert.fail('Lightbox obscures '+o.name)
          }
        }
      }
    })
  }
})

test('the fare card stays inside motor 03, below the tail diamond and opposite the collection plate',()=>{
  const part=box(setup().get('Parcel regatta'))
  assert(part.min.x>-7.93&&part.max.x<-5.47&&part.min.z>-9.09&&part.max.z<-8.6)
  assert(part.min.y>.2&&part.max.y<.899-.324/2)
})

test('the twelve shutters roll around their own axles with clearance to the frame and one another',()=>{
  const {get,draw}=setup(),train=get('Starfall sky train')
  const leaves=get('Starfall shutters'),face=get('starfall-span')
  const {uv,position}=face.geometry.attributes
  const still=position.array.slice(),cut=uv.array.slice()
  const m=new Matrix4(),v=new Vector3(),p=new Vector3()
  const plate=new Box3().setFromBufferAttribute(leaves.geometry.attributes.position)
  const radius=Math.hypot(plate.max.x,Math.min(plate.min.z,-18))
  const pitch=position.getX(4)-position.getX(0)
  assert.equal(leaves.count,12)
  assert(radius<pitch/2&&radius<230)
  const frame=box(train)
  assert(frame.min.x>30.14&&frame.max.x>32.13&&frame.max.x<32.35)
  assert(frame.max.y<6&&frame.max.z<-23.62)
  const turned=new Set()
  let peak=0
  for(let frame=0;frame<111;frame++){
    draw(4.95+.033*frame)
    let active=0
    for(let i=0;i<leaves.count;i++){
      leaves.getMatrixAt(i,m)
      if(m.elements[0]<0)turned.add(i)
      if(m.elements[0]<.999999)active++
      for(let j=0;j<4;j++){
        v.set(j%2?plate.max.x:plate.min.x,j<2?plate.max.y:plate.min.y,18).applyMatrix4(m)
        p.fromBufferAttribute(position,i*4+j)
        near(v.distanceTo(p),0)
        assert(Math.abs(p.x-m.elements[12])<pitch/2&&Math.abs(p.z)<230)
      }
    }
    peak=Math.max(active,peak)
  }
  assert.equal(turned.size,12)
  assert.equal(peak,5)
  assert.deepEqual(uv.array,cut)
  assert.deepEqual(position.array,still)
})

test('reduced motion, dwell and hidden periods leave geometry and GPU uploads alone',()=>{
  for(const reduced of [true,false]){
    const {get,draw}=setup(reduced)
    const train=get('Starfall sky train'),mesh=get('Starfall shutters')
    const {position}=get('starfall-span').geometry.attributes
    const cpu=position.array.slice(),gpu=mesh.instanceMatrix.version
    draw(4.9)
    train.visible=reduced
    draw(6.466)
    assert.deepEqual(position.array,cpu)
    assert.equal(mesh.instanceMatrix.version,gpu)
    train.visible=true
    draw(6.473)
    assert.equal(mesh.instanceMatrix.version,gpu+(reduced?0:1))
    draw(10)
    assert.deepEqual(position.array,cpu)
  }
})

test('the die edges hold the print and all fittings even midway through the roll',()=>{
  const {get,draw}=setup()
  draw(6.493)
  const v=new Vector3(),m=new Matrix4()
  for(const key of keys){
    const pos=[],indices=[]
    get(key).parent.traverse(o=>{
      if(!o.geometry)return
      const {position}=o.geometry.attributes
      for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
        if(o.isInstancedMesh)o.getMatrixAt(i,m)
        else m.identity()
        m.premultiply(o.matrixWorld)
        const base=pos.length
        for(let j=0;j<position.count;j++){
          v.fromBufferAttribute(position,j).applyMatrix4(m)
          pos.push(v.toArray().map(x=>Math.round(x*1e6)/1e6))
        }
        for(const k of o.geometry.index.array)indices.push(base+k)
      }
    })
    const {groups,crossings}=castContacts({pos,indices})
    assert.equal(groups.length,1,key+' detached')
    assert.equal(crossings.length,0,key+' pierced')
  }
})
