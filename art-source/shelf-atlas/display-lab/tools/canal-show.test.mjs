import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {shopTarget,shelfPitch} from '../floor/shop.js'
import canal,{channel,canalBank} from '../floor/canal-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group}=await import('three')
const {default:show}=await import('../floor/canal-live.js')
hooks.deregister()

const {low,high,upperGate,lowerGate,upperDock,lowerDock,halfHull}=channel
const near=(a,b,tolerance=.0001)=>assert.ok(Math.abs(a-b)<tolerance,a+' should be near '+b)
function play({reduced=false,fixed=false}={}){
  const scene=new Group(),banks=[],sounds=[]
  const bus={emit(type,notes){assert.equal(type,'sound'); sounds.push(notes)}}
  const shop=fixed?null:{register(bank,items){
    assert.deepEqual(items,[])
    banks.push(bank)
  }}
  const draw=show({scene,track(){},shop,reduced,bus})
  const root=scene.children[0],get=name=>root.getObjectByName(name)
  const boats=['Cherry','Gold'].map(get),gate=['Upper gate','Lower gate'].map(get)
  return {draw,root,banks,boats,gate,sounds,get,push:i=>banks[0].slots[i].demo()}
}
const top=body=>body.position.y+.5*body.scale.y

test('the four controls aim at the real table at standing and cart heights',()=>{
  const {banks}=play()
  const {stop}=canal,{eyeHeight}=PLAYER
  const lever=shopTarget(banks,stop,eyeHeight)
  assert.equal(lever.label,'Race through the lock')
  for(const slot of canalBank.slots){
    const dx=canalBank.x+canalBank.front-stop.x
    const dz=canalBank.z-slot.u-stop.z
    const p={...stop,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(slot.h-eyeHeight,Math.hypot(dx,dz))}
    assert.equal(shopTarget(banks,p,eyeHeight).label,slot.label)
    const pitch=shelfPitch(banks,p,eyeHeight,cartEye)
    assert.equal(shopTarget(banks,{...p,pitch},cartEye).label,slot.label)
    assert.equal(shopTarget(banks,{...p,x:canalBank.x-1},eyeHeight),undefined)
    assert.equal(shopTarget(banks,{...p,x:canalBank.x+4},eyeHeight),undefined)
  }
})

test('both legs fit inside the existing collider, clear Dewdrop and keep each hull afloat',()=>{
  const {world,accents}=buildFloor()
  const table=world.solids.find(s=>s.area==='Splashworks · Canal races')
  const mount=accents.find(m=>m.model==='dewdrop_minnow'&&m.display==='0/24.49/18.29')
  assert.ok(mount)
  near(mount.y,.994)
  near(mount.size,.515)
  const {x,z}=canal.stop
  for(const s of world.solids)if(s.maxY>0&&s.minY<PLAYER.height)
    assert.ok(x<s.minX-.71||x>s.maxX+.71||z<s.minZ-.71||z>s.maxZ+.71,s.area)
  const {draw,push,root,get,boats,gate}=play()
  draw(0)
  for(const [round,control] of [1,2].entries()){
    const time=round*6.25
    draw(time)
    push(control)
    let last=top(get('Lock chamber'))
    for(let i=0;i<=300;i++){
      draw(time+i/50)
      const surface=top(get('Lock chamber'))
      assert.ok(surface>=low-.0001&&surface<=high+.0001)
      if(Math.abs(surface-last)>.00001)assert.ok(gate.every(g=>g.scale.y===1))
      if(gate[0].scale.y<1)near(surface,high)
      if(gate[1].scale.y<1)near(surface,low)
      for(const boat of boats){
        const {x,y,z}=boat.position
        const wet=x<upperGate?high:x>lowerGate?low:surface
        near(y,wet,.005)
        assert.ok(x+halfHull<1.082-.314&&x-halfHull>-1.52)
        assert.ok(Math.abs(z)>.12&&Math.abs(z)<.29)
        for(const [j,u] of [upperGate,lowerGate].entries())
          if(Math.abs(u-x)<halfHull+.03)assert.ok(gate[j].scale.y<.01)
      }
      if(i%10===0){
        get('Bow waves and finish spray').computeBoundingBox()
        const {min,max}=new Box3().setFromObject(root)
        assert.ok(min.x>=table.minX&&max.x<=table.maxX)
        assert.ok(min.z>=table.minZ&&max.z<=table.maxZ)
        assert.ok(min.y>.8&&max.y<=table.maxY)
      }
      last=surface
    }
    const dock=round?upperDock:lowerDock
    near((boats[0].position.x+boats[1].position.x)/2,dock)
    assert.ok((boats[round].position.x-dock)*(round?-1:1)>.055)
  }
})

test('changing lanes before release changes the winner and a replay can end in a tie',()=>{
  const {draw,push,boats,sounds,get}=play()
  draw(1)
  push(0)
  push(0)
  assert.equal(sounds.length,1)
  const lever=get('Start lever'),angle=lever.rotation.z
  draw(1.3)
  assert.notEqual(lever.rotation.z,angle)
  push(2)
  draw(3.6)
  draw(4.9)
  push(1)
  draw(6.3)
  assert.ok(boats[1].position.x>boats[0].position.x)
  assert.equal(sounds.length,5)
  assert.ok(get('Winner').scale.x>1)
  draw(7.1)
  push(3)
  draw(13.2)
  for(const boat of boats)near(boat.position.x,upperDock)
  for(const notes of sounds)for(const note of notes){
    assert.equal(note.length,5)
    assert.ok(note.every(Number.isFinite)&&note[3]<.4)
  }
})

test('a still shot needs no shop, and reduced motion only changes state on input',()=>{
  const still=play({fixed:true,reduced:true})
  still.draw(0)
  assert.ok(still.gate[0].scale.y<.01)
  near(top(still.get('Lock chamber')),high)
  assert.deepEqual(still.sounds,[])
  const {draw,push,sounds,boats,gate,get}=play({reduced:true})
  draw(0)
  push(1)
  assert.equal(sounds.length,1)
  assert.ok(boats[0].position.x>lowerDock)
  assert.ok(gate.every(g=>g.scale.y===1))
  assert.ok(!get('Bow waves and finish spray').visible)
  const positions=boats.map(b=>b.position.clone())
  draw(0)
  draw(12)
  assert.deepEqual(boats.map(b=>b.position),positions)
})
