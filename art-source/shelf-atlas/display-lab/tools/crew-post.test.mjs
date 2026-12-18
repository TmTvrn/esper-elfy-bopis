import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {cartEye} from '../floor/shot-framing.js'
import {visitRooms} from '../floor/site.js'
import {staff} from '../floor/staff.js'
import {slugs} from '../floor/crew-post-layout.js'
import {postcardRect,sheetWidth,rowHeight} from '../floor/luna-postcard-layout.js'
import {castContacts} from './cast-contacts.mjs'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,PerspectiveCamera,Raycaster,Vector3}=await import('three')
const {crewPost}=await import('../floor/crew-post.js')
const {crewBalance}=await import('../floor/crew-balance.js')
const {addSpeedway}=await import('../floor/speedway.js')
const {addPrivacy}=await import('../floor/privacy.js')
hooks.deregister()

const rooms=['guest','lounge','receiving']
function setup(reduced=false){
  const scene=new Group(),player={x:0,y:0,z:0},posts=[]
  const move=crewPost({scene,track:o=>posts.push(o),player,reduced})
  const balance=crewBalance(scene),drive=addSpeedway(scene),doors=addPrivacy(scene)
  const get=k=>scene.getObjectByName(k)
  function pose(key,t){
    Object.assign(player,visitRooms[key])
    drive(t)
    doors(player)
    balance(player,t)
    move(t)
    scene.updateMatrixWorld(true)
  }
  pose('guest',0)
  return {scene,posts,get,pose}
}

test('the three pictures have one sheet with all four bleed edges intact',()=>{
  const {get}=setup()
  const bytes=readFileSync(new URL('../prints/vendors/crew-post.webp',import.meta.url))
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8 ')
  assert.deepEqual([bytes.readUInt16LE(26),bytes.readUInt16LE(28)],[sheetWidth,rowHeight*slugs.length])
  for(const [i,key] of slugs.entries()){
    const card=get(key)
    assert(card.material===get(slugs[0]).material)
    const dir='../studies/neon/vendor-art/surfaces/07-luna-line/'+key+'/'
    const record=JSON.parse(readFileSync(new URL(dir+'metadata.json',import.meta.url)))
    assert.equal(record.parent,'visit/'+rooms[i])
    const [x,y,w,h]=postcardRect(slugs,key)
    const {uv}=card.geometry.attributes,{width,height}=card.geometry.parameters
    assert.equal(width/height,w/h)
    for(let j=0;j<4;j++){
      assert.equal(Math.round(uv.getX(j)*sheetWidth),x+(j%2)*w)
      assert.equal(Math.round((1-uv.getY(j))*slugs.length*rowHeight),y+(j>=2?h:0))
    }
  }
})

test('each housing, print and moving mechanism form one joined assembly',()=>{
  const {posts,pose}=setup()
  assert.equal(posts.length,3)
  pose('receiving',5.271)
  for(const post of posts){
    const pos=[],indices=[]
    let draws=0
    post.traverse(o=>{
      if(!o.geometry)return
      draws++
      const base=pos.length,p=o.geometry.attributes.position
      const v=new Vector3()
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld)
        pos.push(v.toArray().map(x=>Math.round(x*1e6)/1e6))
      }
      for(const index of o.geometry.index.array)indices.push(base+index)
    })
    const {groups,crossings}=castContacts({pos,indices})
    assert.equal(crossings.length,0,post.name+' pierced')
    assert.equal(groups.length,1,post.name+' detached')
    assert(draws<=4&&indices.length<=3*11000)
  }
})

test('the old indicators stay clear and visitors can see each card from both heights',()=>{
  const {scene,get,pose,posts}=setup()
  const furniture=[]
  function fixture(x,y,z,w,h,d){
    furniture.push(new Box3().setFromCenterAndSize(new Vector3(x,y,z),new Vector3(w,h,d)))
  }
  // Include the vending machine and the parcels piled on the counter.
  // The low cart view is particularly sensitive to the front top edges.
  staff({solid(){},put(){},ball(){},label(){},
    box(x,y,z,w,h,d){
      if(x>-42&&x<-40&&z>11.5&&z<14)fixture(x,y,z,w,h,d)
    },
    prop(kind,x,y,z,w,h,d){
      if(kind==='box'&&x>-33&&z>26&&z<35)fixture(x,y+h/2,z,w,h,d)
    }
  })
  const camera=new PerspectiveCamera(75,1.56,.1,100)
  for(const [i,key] of rooms.entries()){
    const m=get(slugs[i]),{width,height}=m.geometry.parameters
    const stop=visitRooms[key]
    camera.rotation.set(stop.pitch,stop.yaw,0,'YXZ')
    for(const eye of [cartEye,PLAYER.eyeHeight]){
      const p=camera.position.set(stop.x,eye,stop.z)
      camera.updateMatrixWorld(true)
      for(const t of [0,2.54,6.25]){
        pose(key,t)
        for(const a of [-.484,0,.484])for(const b of [-.47,0,.47]){
          const target=m.localToWorld(new Vector3(width*a,height*b,0))
          const f=target.clone().project(camera)
          assert(Math.max(Math.abs(f.x),Math.abs(f.y))<.99&&f.z>0&&f.z<1,key+' cropped')
          const ray=new Raycaster(p,target.clone().sub(p).normalize())
          assert.equal(ray.intersectObject(scene,true)[0]?.object.name,m.name)
          for(const obstacle of furniture){
            const hit=ray.ray.intersectBox(obstacle,new Vector3())
            assert(!hit||p.distanceTo(hit)>p.distanceTo(target),key+' behind furniture')
          }
        }
        const marker=get(['Pond privacy doors','Comet Café Gimbrel','Receiving Gimbrel'][i])
        const target=marker.getWorldPosition(new Vector3())
        const ray=new Raycaster(p,target.clone().sub(p).normalize(),0,target.distanceTo(p))
        assert.equal(ray.intersectObject(posts[i],true).length,0)
      }
    }
  }
})

test('the roof legs miss the speedway and both scales complete their swings',()=>{
  const {posts,get,pose}=setup()
  const [pond,cafe,cargo]=posts.map(p=>new Box3().setFromObject(p,true))
  assert(pond.min.y>=3.03&&pond.max.y<4.8)
  assert(cafe.min.y>=2.8&&cafe.max.y<4.345)
  assert(cargo.min.y>2.4&&cargo.max.y<4.345)
  assert(cargo.max.x<-30.1499&&cargo.min.z>24&&cargo.max.z<27.17)
  const speedway=get('Motor Pool · Magnetic loop')
  const point=new Vector3()
  function clearance(mesh){
    const p=mesh.geometry.attributes.position
    let closest=Infinity
    for(let i=0;i<p.count;i++){
      point.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld)
      closest=Math.min(closest,pond.distanceToPoint(point))
    }
    return closest
  }
  speedway.traverse(m=>{if(m.isMesh)assert(clearance(m)>.09)})
  for(let i=0;i<72;i++){
    // One circuit split between four cars, then a full revolution
    // of each balance. The props have a little extra room to swing.
    pose('guest',i*.047)
    for(const car of speedway.children.slice(1))assert(clearance(car)>.19)
    pose('lounge',i*.203)
    const a=new Box3().setFromObject(get('Comet Café Gimbrel'),true)
    assert(a.min.z>cafe.max.z+.5)
    pose('receiving',i*.203)
    const b=new Box3().setFromObject(get('Receiving Gimbrel'),true)
    assert(b.min.z>cargo.max.z+.25)
  }
})

test('lanterns, sweep hand and descending parcel keep their opening poses in reduced motion',()=>{
  for(const reduced of [false,true]){
    const {get,pose}=setup(reduced)
    const lantern=get('Pearl Pond • lantern'),hand=get('Comet Café • second hand')
    const parcel=get('Receiving • parcel gondola')
    const old=[lantern.rotation.z,hand.rotation.z,parcel.position.x]
    const line=parcel.position.y+.089*parcel.position.x
    pose('guest',4.2)
    assert.equal(lantern.rotation.z===old[0],reduced)
    assert.equal(hand.rotation.z===old[1],reduced)
    assert.equal(parcel.position.x===old[2],reduced)
    assert(Math.abs(parcel.position.y+.089*parcel.position.x-line)<1e-6)
    assert.equal(parcel.rotation.z,0)
  }
})
