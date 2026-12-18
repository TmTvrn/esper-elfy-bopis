import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {basket,shopTarget} from '../floor/shop.js'
import {guideAim,guideIndex} from '../floor/product-guide.js'
import feature,{equipment,station} from '../floor/sweepvolt-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group}=await import('three')
const {default:sweepvolt}=await import('../floor/sweepvolt-live.js')
hooks.deregister()
const near=(a,b)=>assert(Math.abs(a-b)<1e-4,a+' near '+b)
function visit(reduced=false){
  const scene=new Group(),cart=basket(),banks=[],stops=new Map(),sounds=[]
  const shop={register(b,items,show,stop){
    assert.deepEqual(items,[])
    banks.push(b)
    stops.set(b,stop)
  }}
  const draw=sweepvolt({scene,shop,reduced,track(){},bus:{emit(type,notes){
    assert.equal(type,'sound')
    sounds.push(notes)
  }}})
  const get=name=>scene.getObjectByName('SweepVolt • '+name)
  return {get,draw,banks,sounds,cart,group:scene.children[0],play:i=>banks[i].slots[0].demo(),
    guide:()=>guideIndex({banks,stops,cart,catalog:new Map()})}
}
test('the recess leaves Ready for Pickup, the freight gate and the marked lane clear',()=>{
  const {world}=buildFloor(),{stop}=feature
  const bay=world.solids.find(o=>o.area===stop.name)
  assert(bay.minZ>19.351&&bay.maxZ<23.655)
  assert(bay.minX>-32.91&&bay.maxX< -30.15)
  for(const o of world.solids)if(o!==bay&&o.minY<PLAYER.height&&o.maxY>.05){
    assert(o.maxX<=bay.minX||o.minX>=bay.maxX||o.maxZ<=bay.minZ||o.minZ>=bay.maxZ,o.area)
    assert(stop.x<o.minX-.71||stop.x>o.maxX+.71||stop.z<o.minZ-.71||stop.z>o.maxZ+.71,o.area)
  }
  feature.build({solid(){},box(x,y,z,w,h,d){
    assert(x-w/2>=bay.minX&&x+w/2<=bay.maxX)
    assert(z-d/2>=bay.minZ&&z+d/2<=bay.maxZ)
    assert(y-h/2>=0&&y+h/2<=bay.maxY)
  }})
})
test('four free tools resolve where they sit at both eye heights without stock or payment',()=>{
  const {guide,banks,cart,play}=visit(true),[{rows,stop}]=guide().groups
  assert.equal(rows.length,4)
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).label,equipment[0].actions[0])
  for(const [i,row] of rows.entries()){
    assert(row.demo)
    for(const eye of [cartEye,PLAYER.eyeHeight]){
      const aim={...stop,...guideAim(row,eye)},hit=shopTarget(banks,aim,eye)
      assert.equal(hit.bank,row.bank)
      assert.equal(hit.demo,row.slot.demo)
      for(const away of [{x:-37},{x:-30.25},{y:5.4}])assert(!shopTarget(banks,{...aim,...away},eye))
    }
    play(i)
    assert.equal(row.slot.label,equipment[i].actions[1])
    play(i)
    assert.equal(row.slot.label,equipment[i].actions[0])
  }
  assert.equal(cart.size,0)
  assert(!cart.pay())
})
test('the spray arc grows behind the moving skirt and the return pass dries the floor',()=>{
  const {get,draw,play,sounds}=visit()
  const body=get('SV-42'),tire=get('tread'),brush=get('yellow brush skirt'),arc=get('drying arc')
  assert.equal(get('mark').parent,body)
  assert.equal(get('plate').parent,body)
  const initial=body.position.clone(),wet=arc.material.opacity
  play(0);play(0);draw(.828)
  assert.equal(sounds.length,1)
  assert(body.position.x>initial.x&&body.position.z>initial.z)
  near((body.position.x-initial.x)/154,-tire.rotation.z)
  assert(brush.rotation.y>8)
  assert(arc.material.opacity>wet)
  draw(1.85)
  assert.equal(arc.geometry.drawRange.count,arc.geometry.index.count)
  play(0)
  draw(3.75)
  assert(arc.material.opacity<wet&&arc.geometry.drawRange.count<arc.geometry.index.count)
  near(initial.distanceTo(body.position),0)
  near(tire.rotation.z,0)
})
test('the tap fills and drains, the two clips pivot and the mop fits between the wringer jaws',()=>{
  const {get,draw,play}=visit()
  const stream=get('running water'),water=get('basin water'),cloth=get('mop strings'),press=get('wringer jaws')
  const initial=press.position.z
  assert(!stream.visible&&!water.visible)
  play(1);play(3)
  draw(.598)
  assert(stream.visible&&water.visible)
  near(stream.position.y-stream.scale.y,water.position.y)
  assert(get('clip 1').rotation.y>.4&&get('clip -1').rotation.y<-.4)
  draw(1.59)
  assert(!stream.visible&&water.visible)
  cloth.updateWorldMatrix(true,false)
  const open=new Box3().setFromObject(cloth,true)
  play(2);play(1)
  draw(3.2)
  assert(!water.visible&&press.position.z>initial)
  cloth.updateWorldMatrix(true,false)
  const shut=new Box3().setFromObject(cloth,true)
  assert(shut.max.z-shut.min.z<open.max.z-open.min.z)
  assert(Math.abs((shut.max.z+shut.min.z)/2-station.z-1.203)<.094)
})
test('the complete wash station and every pose fit inside the marked recess',()=>{
  const {group,draw,play}=visit()
  let meshes=0,triangles=0
  group.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3}})
  assert(meshes<=23&&triangles<24000)
  group.position.set(0,0,0)
  group.rotation.set(0,0,0)
  for(let i=0;i<2;i++){
    for(let j=0;j<4;j++)play(j)
    for(const t of [0,.112,.317,.531,.729,.984,1.117,1.338,1.666,1.83]){
      draw(i*2+t)
      const {min,max}=new Box3().setFromObject(group,true)
      assert(min.x>-1.897&&max.x<1.897&&min.z>.075&&max.z<1.492)
      assert(min.y>=.018&&max.y<2.495)
    }
  }
})
