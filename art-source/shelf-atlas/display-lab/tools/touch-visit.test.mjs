import test from 'node:test'
import assert from 'node:assert/strict'
import {stickVector,dragSurface} from '../floor/touch-visit.js'
import {shopView} from '../floor/shop-view.js'

test('touch walk has a neutral center and proportional, bounded motion',()=>{
  assert.deepEqual(stickVector(0,0),{x:0,z:0})
  assert.deepEqual(stickVector(3,2),{x:0,z:0})
  assert.deepEqual(stickVector(0,-15),{x:0,z:-.5})
  assert.deepEqual(stickVector(-400,0),{x:-1,z:0})
  for(const [dx,dy] of [[30,-40],[-400,-30],[200,400]]){
    const {x,z}=stickVector(dx,dy)
    assert.ok(Math.abs(Math.hypot(x,z)-1)<1e-5)
    assert.ok(Math.abs(x/z-dx/dy)<1e-5)
  }
})

test('one thumb can pan while walking and a cancelled touch cannot leave a held input',()=>{
  let active=false,walk=0,pan=0
  const pad=new EventTarget(),view=new EventTarget(),captures=[]
  for(const element of [pad,view])element.setPointerCapture=id=>captures.push(id)
  const reset=dragSurface(pad,()=>active,e=>walk=e.clientY,()=>walk=0)
  dragSurface(view,()=>active,(e,prev)=>pan+=e.clientX-prev.clientX)
  function send(surface,type,id,v){
    const event=new Event('pointer'+type,{cancelable:true})
    return surface.dispatchEvent(Object.assign(event,{pointerId:id,clientX:v,clientY:v,button:0}))
  }
  assert.equal(send(pad,'down',1,12),true)
  active=true
  assert.equal(send(pad,'down',1,12),false)
  assert.equal(send(view,'down',2,25),false)
  send(view,'down',3,40)
  send(pad,'move',1,17)
  send(view,'move',2,55)
  send(view,'move',3,77)
  assert.deepEqual(captures,[1,2])
  assert.equal(walk,17)
  assert.equal(pan,30)
  send(pad,'cancel',1)
  assert.equal(walk,0)
  send(view,'move',2,29)
  assert.equal(pan,4)
  send(view,'up',2)
  send(view,'move',2,35)
  assert.equal(pan,4)
  send(pad,'down',4,14)
  pad.dispatchEvent(Object.assign(new Event('lostpointercapture'),{pointerId:4}))
  assert.equal(walk,0)
  send(pad,'down',5,16)
  reset()
  send(pad,'move',5,18)
  assert.equal(walk,0)
})

test('a stationary visitor sees the next demo prompt with no basket or camera change',t=>{
  const ui={setAttribute(){},replaceChildren(){},classList:{toggle(){}}}
  globalThis.document={createElement:()=>ui,body:{append(){}}}
  globalThis.window=new EventTarget()
  t.after(()=>{delete globalThis.window;delete globalThis.document})
  const events={},eyes={position:{y:1.65}}
  const shop=shopView({
    cameras:{active:eyes,eyes},controls:{active:true},bus:{on(name,fn){events[name]=fn}},
    player:{x:0,y:0,z:1,yaw:0,pitch:0}
  })
  const slot={u:0,h:1.65,w:.4,height:.4,label:'Start',demo(){slot.label+='!'}}
  shop.register({x:0,z:0,yaw:0,front:0,reach:2,slots:[slot]},[],()=>{})
  events.start({mode:'browse'})
  const before=shop.version
  for(let n=1;n<=2;n++){
    shop.scan(shop.target())
    assert.equal(shop.version,before+n)
    assert.equal(shop.target().label,'Start'+'!'.repeat(n))
    assert.equal(shop.count,0)
  }
})
