import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {guideAim} from '../floor/product-guide.js'
import {shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import feature,{bank,trials} from '../floor/glidebay-feature.js'
import {sportsWall} from '../floor/sports-wall.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  const path=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?'examples/jsm/'+id.slice(13):null
  return path?{url:new URL(path,three).href,shortCircuit:true}:next(id,ctx)
}})
const {Group,Box3,Vector3,Matrix4}=await import('three')
const {default:build}=await import('../floor/glidebay-live.js')
hooks.deregister()
const near=(a,b,d=.0001)=>assert(Math.abs(a-b)<d,a+' should be near '+b)
const box=m=>new Box3().setFromObject(m,true)
const read=path=>readFileSync(new URL(path,import.meta.url))
function setup(options={}){
  const scene=new Group(),sounds=[],banks=[]
  const shop={register(bank){banks.push(bank)}}
  const draw=build({scene,shop,track(){},bus:{emit:(type,cue)=>sounds.push(cue)},...options})
  const tick=t=>{draw(t);scene.updateMatrixWorld(true)}
  for(const g of scene.children){
    near(g.position.x,bank.x)
    near(g.rotation.y,bank.yaw)
    g.position.set(0,0,0);g.rotation.y=0
  }
  tick(0)
  const get=name=>scene.getObjectByName(name),slot=banks[0]?.slots[2]
  return {tick,get,slot,sounds,banks}
}

test('both shopper heights can use the same control at the plinth or on the turn visible above it',()=>{
  const {slot,banks}=setup(),{stop}=feature
  assert.equal(banks.length,1)
  assert.equal(banks[0].slots.length,6)
  for(const eye of [1.65,cartEye])for(const h of [.532,slot.h,2.74]){
    const aim=guideAim({stop,bank,slot:{...slot,h}},eye)
    assert.equal(shopTarget(banks,{...stop,...aim},eye).demo,slot.demo)
  }
})

test('the original parked shadow and first upper link stay registered. A forward stroke precedes the lean and the chaser reverses',()=>{
  const {slot,get,tick,sounds}=setup(),rail=get('Kickturn rail'),wall=get('Kickturn bank')
  const toy=get('Zoomkin lift'),body=get('Zoomkin bank'),dark=get('Scooter shadow'),lamps=get('Kickturn chase')
  const initial=box(dark),colors=lamps.instanceColor.array.slice()
  const angle=wall.rotation.z
  near(toy.position.y,77);near(body.rotation.x,0);near(body.rotation.z,0)
  near(rail.rotation.z,.55);near(rail.position.z,328)
  near(dark.position.z,0);near(dark.rotation.y,.325)
  slot.demo()
  tick(.548)
  assert(rail.position.z>350)
  near(rail.rotation.z,.55)
  assert.notDeepEqual(lamps.instanceColor.array,colors)
  tick(1.943)
  assert(body.rotation.x<-.17&&body.rotation.z<-.12)
  near(wall.rotation.z-angle,rail.rotation.z-.55)
  near(rail.rotation.z,.386)
  near(box(dark).min.y,initial.min.y)
  assert.deepEqual(lamps.instanceColor.array,colors)
  slot.demo()
  tick(4)
  assert.equal(sounds.length,2)
  assert(initial.equals(box(dark)))
  near(rail.rotation.z,.55)
  near(wall.rotation.z,angle)
  near(toy.position.z,0)
})

test('the backdrop stays inside the outer wall and behind the rail, skater and aisle through the full excursion',()=>{
  const {slot,get,tick}=setup(),rail=get('Orbit League upper track')
  const screen=get('Kickturn bank'),light=get('Kickturn chase')
  const rider=get('Zoomkin lift'),nameplate=get('zoom badge')
  const inset=get('Kickturn inset')
  assert.equal(inset.material,get('kickturn').material)
  assert(box(inset).max.y<box(nameplate).min.y-.016)
  assert.equal(inset.geometry.parameters.width,2*inset.geometry.parameters.height)
  const v=new Vector3(),m=new Matrix4(),lamps=new Box3()
  const stage=[]
  sportsWall.build({box(){},put(){},ball(){},logo(){},label(){},art(){},
    figure:(id,...p)=>{if(id==='orbit_raver')stage.push(p)}})
  const [x,y,z,size,yaw]=stage[0]
  // The approved glTF is optional in sparse/LFS checkouts. Its native
  // half depth and width bound the entire rotated rider either way.
  const rear=z-size*(.486*Math.abs(Math.sin(yaw))+.201*Math.cos(yaw))
  assert(y>2.03&&x>1.4)
  slot.demo()
  for(let i=0;i<=78;i++){
    tick(i*.025)
    const a=box(screen),b=box(rail),c=box(rider)
    const slide=get('Kickturn slide'),end=new Vector3(0,1,0).applyMatrix4(slide.matrixWorld)
    light.getMatrixAt(16,m)
    const hinge=new Vector3().setFromMatrixPosition(m)
    hinge.z=0
    near(hinge.applyMatrix4(light.matrixWorld).distanceTo(end),0)
    assert(box(slide).min.y>2.012&&box(slide).min.z>a.max.z)
    assert(a.min.z>.1465&&a.max.z<b.min.z)
    assert(a.max.y<3.79&&a.min.y>2.012&&a.max.x<2.944&&a.min.x>.02)
    assert(b.min.y>2.012&&b.max.y<3.79)
    assert(b.max.x<3.052&&b.min.x>.02)
    if(b.max.x>2.944)assert(b.min.z>.316)
    lamps.makeEmpty()
    for(let j=0;j<light.count;j++){
      light.getMatrixAt(j,m)
      m.premultiply(light.matrixWorld)
      const p=light.geometry.attributes.position
      for(let k=0;k<p.count;k++)lamps.expandByPoint(v.fromBufferAttribute(p,k).applyMatrix4(m))
    }
    assert(lamps.min.y>2.012&&lamps.max.y<3.79&&lamps.min.z>.316)
    assert(lamps.max.z<rear&&b.max.z<rear)
    assert(c.min.z>box(nameplate).max.z&&c.min.z>box(inset).max.z+.007&&c.max.z<bank.front)
    assert(c.min.y>box(get('Pad reflections')).max.y+.016&&c.max.y<.847)
    assert(c.min.x>trials[2].u-trials[2].w/2+.01&&c.max.x<trials[2].u+trials[2].w/2-.01)
  }
})

test('the bank keeps the complete 2:1 frieze and reduced motion selects each end position instantly',()=>{
  const {slot,get}=setup({reduced:true}),print=get('kickturn')
  const {width,height}=print.geometry.parameters
  assert.deepEqual([width,height],[2580,1290])
  const {position,uv}=print.geometry.attributes
  near(position.getZ(0),47);near(position.getZ(24),0)
  near(uv.getX(0),0);near(uv.getX(48),1)
  assert.equal(read('../prints/vendors/glideprints.webp').toString('ascii',8,12),'WEBP')
  slot.demo()
  near(get('Kickturn rail').rotation.z,.386)
  slot.demo()
  near(get('Kickturn rail').rotation.z,.55)
})
