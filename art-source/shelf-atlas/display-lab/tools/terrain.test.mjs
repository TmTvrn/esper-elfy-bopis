import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import feature,{bank,kits,stockY} from '../floor/terrain-feature.js'
import {basket,shopTarget,shelfPitch} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import {guideAim,guideIndex} from '../floor/product-guide.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Vector3}=await import('three')
const {default:build}=await import('../floor/terrain-live.js')
hooks.deregister()

const near=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' should be near '+b)
function display(reduced=false){
  const scene=new Group(),player={...feature.stop},cart=basket(),catalog=new Map(),banks=[],stops=new Map()
  const shop={register(bank,items,update,stop){
    banks.push(bank)
    stops.set(bank,stop)
    for(const item of items){
      cart.stock(item.id,item,n=>update(item.id,n))
      catalog.set(item.id,item)
    }
  }}
  const draw=build({scene,shop,reduced,track(){},player})
  return {scene,draw,player,banks,cart,get:name=>scene.getObjectByName(name),
    guide:()=>guideIndex({banks,catalog,cart,stops}),play:i=>banks[0].slots[i].demo()}
}

test('the sidestep stop aims at Archways and the guide reaches all eight lanes at both heights',()=>{
  const {banks,guide}=display(),{stop}=feature
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).label,'Snap the trail tiles')
  const {groups}=guide()
  assert.equal(groups[0].rows.length,8)
  for(const row of groups[0].rows)for(const eye of [PLAYER.eyeHeight,cartEye]){
    const aim={...stop,...guideAim(row,eye)}
    const slot=shopTarget(banks,aim,eye)
    assert.equal(slot.id,row.id)
    assert.equal(slot.label,row.slot.label)
    assert.equal(!!slot.demo,row.demo)
    const pitch=shelfPitch(banks,aim,eye,cartEye)
    assert.equal(shopTarget(banks,{...aim,pitch},cartEye).h,row.slot.h)
    assert(!shopTarget(banks,{...aim,y:0},eye))
  }
})

test('four mounted samples back 22 removable cartons on the original lower shelf',()=>{
  const {get,cart}=display(),boxes=[]
  for(const [i,{id,name,plate,copies,capacity}] of kits.entries()){
    assert.equal(feature.prints[i].vendor,'terrain-'+plate)
    const job=(i?'gear__':'retail__')+id
    const path=new URL('../studies/claude/vendor-production/derivatives/flats/jobs/'+job+'/dieline.json',import.meta.url)
    const {W,H,D}=JSON.parse(readFileSync(path)).params
    const mesh=get(name+' cartons')
    mesh.geometry.computeBoundingBox()
    assert.deepEqual(mesh.geometry.boundingBox.getSize(new Vector3()).toArray(),[W,H,D])
    for(const [j,p] of copies.entries()){
      const m=new Matrix4()
      mesh.getMatrixAt(j,m)
      const b=mesh.geometry.boundingBox.clone().applyMatrix4(m)
      near(b.min.y,stockY)
      assert(b.min.z>feature.prints[i].z&&b.max.z<bank.front&&b.max.y<.617)
      assert(b.min.x> -1.989&&b.max.x<1.989)
      if(j)assert(p[2]>=copies[j-1][2])
      assert(boxes.every(other=>!other.intersectsBox(b)))
      boxes.push(b)
    }
    for(let n=capacity;n>0;n--){assert.equal(mesh.count,n);assert(cart.take(id))}
    assert.equal(mesh.count,0)
    assert(!cart.take(id))
    assert.equal(cart.undo().id,id)
    assert(cart.take(id))
  }
  assert.equal(boxes.length,22)
  assert.equal(cart.pay().total,406)
  cart.restock()
  for(const {name,capacity} of kits)assert.equal(get(name+' cartons').count,capacity)
})

test('the scout clears the fork before the compact cart passes through the stone A',()=>{
  const {scene,draw,get,play,cart,player}=display()
  const scout=get('Archways • orange scout'),truck=get('Field Cart • yellow saddle').parent
  const root=scene.children[0]
  root.position.set(0,0,0)
  play(1)
  for(let j=0;j<=47;j++){
    const t=j*.05
    draw(t)
    scene.updateMatrixWorld()
    const box=new Box3().setFromObject(truck,true)
    assert(Number.isFinite(box.min.x))
    assert(!box.intersectsBox(new Box3().setFromObject(scout,true)))
    if(t>1.3&&t<1.5){
      assert(box.min.z<.61&&box.max.z>.95)
      assert(box.min.x> -.24&&box.max.x<.24)
      assert(box.max.y<1.571)
    }
  }
  for(let i=1;i<=5;i++)near(get('Archways • snap tile '+i).position.x,0)
  near(truck.position.x,.625)
  player.x=bank.x+1.28
  for(let j=0;j<49;j++)draw(2.41+j*.05)
  near(scout.position.x,1.591)
  assert.equal(cart.size,0)
})

test('pitch the tent, unroll the quilt, lower the mesh ramp and return three pods to their holders',()=>{
  const {get,play,cart}=display(true)
  play(0)
  assert(get('ZipZap • compass needle').rotation.z< -6)
  play(0)
  near(get('ZipZap • pocket tent').scale.y,1)
  play(0)
  near(get('ZipZap • sleeping quilt').scale.z,1)
  play(2)
  assert(get('Field Cart • mesh tailgate').rotation.z< -1.52)
  assert(get('Field Cart • tool bench').rotation.x< -.9)
  play(2)
  for(let i=1;i<=3;i++)assert(get('Field Cart • seed '+i).position.x>500)
  play(2)
  near(get('Field Cart • mesh tailgate').rotation.z,0)
  for(let i=1;i<=3;i++)near(get('Field Cart • seed '+i).position.x,119+(i-1)*31)
  assert.equal(cart.size,0)
})

test('the bowl clicks into the terrace before the four lamps light in order',()=>{
  const {get,play,draw}=display()
  const bowl=get('Lantern Terrace • loop bowl')
  assert(bowl.position.y>.09)
  play(3)
  draw(.78)
  near(bowl.position.y,0)
  play(3)
  draw(1)
  assert(get('Lantern Terrace • lamp 1').visible)
  assert(!get('Lantern Terrace • lamp 4').visible)
  draw(1.57)
  for(let j=1;j<=4;j++)assert(get('Lantern Terrace • lamp '+j).visible)
  play(3)
  draw(2.48)
  assert(!get('Lantern Terrace • lamp 1').visible)
})
