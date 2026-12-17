import assert from 'node:assert/strict'
import test from 'node:test'
import { addDirectory, directoryAddress } from '../floor/directory.js'
import { freightShaft } from '../floor/freight.js'
import { STEP } from '../floor/curve.js'
import { buildFloor } from '../floor/plan.js'

const floor=buildFloor()
const point=(x,z,i=0)=>({x,y:i*STEP,z,yaw:0})

test('location follows the gallery level and changes at the freight sill',()=>{
  for(const [i,title] of ['Crew & shipping','Abyss Club','Palace Charms'].entries()){
    const address=directoryAddress(point(-36,40.7,i))
    assert.ok(address.endsWith(title),address)
    if(i)assert.ok(address.startsWith('0'+(i+1)))
    assert.ok(!directoryAddress(point(-29.7,40.7,i)).includes(title))
    assert.ok(directoryAddress(point(-31.9,42.5,i)).endsWith(title))
    const ride=directoryAddress(point(freightShaft.x,freightShaft.z,i))
    assert.ok(ride.startsWith('0'+(i+1)) && ride.endsWith('Freight Lift'))
  }
  assert.equal(directoryAddress(point(-34,-1)),'Forecourt')
  assert.equal(directoryAddress(point(0,10,1)),'02   ●   The Loop')
})

// Exercise the real Tab drawing path at its reference size. Record text
// anchors and the unrotated pointer origin before the arrow is drawn.
function directory(t){
  const player=point(0,1.6), overview={layers:{disableAll(){}}}
  const events={},labels=[],pointers=[],stack=[]
  let frame,transform={x:0,y:0,s:1}
  const noop=()=>{}
  const ctx={
    beginPath:noop,moveTo:noop,lineTo:noop,fill:noop,stroke:noop,clip:noop,
    rect:noop,roundRect:noop,fillRect:noop,setLineDash:noop,setTransform:noop,
    save(){stack.push({...transform})},restore(){transform=stack.pop()},
    translate(x,y){transform.x+=x*transform.s;transform.y+=y*transform.s},
    scale(s){transform.s*=s},
    rotate(a){if(a===Math.PI)pointers.push({...transform})},
    fillText(value,x,y){labels.push({value,x:transform.x+x*transform.s,y:transform.y+y*transform.s})}
  }
  const canvas={style:{},setAttribute:noop,getContext:()=>ctx}
  const document={createElement:()=>canvas,body:{append:noop},getElementById:()=>({hidden:true})}
  for(const [key,value] of Object.entries({document,innerWidth:1344,innerHeight:756,devicePixelRatio:1})){
    const old=Object.getOwnPropertyDescriptor(globalThis,key)
    Object.defineProperty(globalThis,key,{value,configurable:true})
    t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key]})
  }
  addDirectory({...floor,player,cameras:{overview,active:overview},loop:{add(v){frame=v.frame}},
    bus:{on(key,fn){events[key]=fn}}})
  return (p,mode='explore')=>{
    labels.length=pointers.length=0
    Object.assign(player,p)
    events.start({mode})
    frame()
    assert.equal(stack.length,0)
    assert.equal(canvas.width,1344)
    assert.equal(canvas.height,756)
    const found=value=>labels.filter(l=>l.value===value)
    return {found,pointer:pointers[0],labels}
  }
}

test('upper galleries keep the player and the freight shaft on their own floor tickets',t=>{
  const draw=directory(t)
  for(const level of [1,2]){
    const left=32+432*level
    const {found,pointer,labels}=draw(point(freightShaft.x,freightShaft.z,level))
    assert.equal(found('Grounds & crew').length,0)
    assert.equal(found('Freight Lift').length,3)
    assert.equal(found('YOU ARE HERE').length,1)
    assert.ok(found('YOU ARE HERE')[0].x>left && found('YOU ARE HERE')[0].x<left+416)
    const lift=found('F').filter(l=>l.y>200)
    assert.equal(lift.length,3)
    assert.equal(lift[level].x,pointer.x)
    assert.equal(lift[level].y,pointer.y)
    for(const [i,key] of ['DOCK','ABYSS','CHARMS'].entries()){
      const badge=found(key)[0]
      assert.ok(badge.x>lift[i].x+20 && badge.x<32+432*i+396,key)
    }
    assert.ok(labels.some(l=>l.value.endsWith('Abyss Club')))
    assert.ok(labels.some(l=>l.value.endsWith('Palace Charms')))
    for(const b of floor.bays){
      const badge=found(b.id).filter(l=>l.y>200 && l.y<460 && l.x>32+b.level*432 && l.x<448+b.level*432)
      assert.equal(badge.length,1,b.id)
    }
    for(const x of [-42.1,-30.01,-29.9]){
      const {pointer:p}=draw(point(x,40.7,level))
      assert.ok(p.x+14<=left+416 && p.x-14>=left)
    }
  }
})

test('ground crew plan includes the freight stop and pickup keeps the magnified route',t=>{
  const draw=directory(t)
  const {found,pointer}=draw(point(freightShaft.x,freightShaft.z))
  assert.equal(found('Grounds & crew').length,1)
  const f=found('F')
  assert.equal(f.length,2)
  assert.ok(Math.hypot(f[0].x-pointer.x,f[0].y-pointer.y)<.001)
  assert.equal(found('Freight Lift')[0].y,f[1].y)
  for(const title of ['Crew lockers','Pickup room','Shipping dock','Parcel Express'])assert.equal(found(title).filter(l=>l.y<696).length,1)
  assert.equal(draw(point(-15.5,4.7),'pickup').found('01   /   Pickup route').length,1)
  assert.equal(draw(point(0,1.6)).found('Freight Lift').length,3)
})
