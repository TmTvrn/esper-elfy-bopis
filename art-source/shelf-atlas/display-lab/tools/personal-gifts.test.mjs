import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {gifts,H,W} from '../floor/personal-gifts-layout.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Vector3}=await import('three')
const [day,apple,heart,cape,halo]=await Promise.all(['scentbar','atomizers','pocket','knitrail','lampstudio']
  .map(key=>import('../floor/'+key+'-live.js')))
hooks.deregister()

function install({default:make}){
  const scene=new Group()
  let controls
  const tick=make({scene,track(){},reduced:true,bus:{emit(){}},shop:{
    register(bank){controls=bank.slots.filter(s=>s.demo)}
  }})
  const root=scene.children[0]
  root.position.set(0,0,0)
  root.rotation.y=0
  root.scale.setScalar(1)
  function tap(...seq){
    for(const i of seq)controls[i].demo()
    tick(4)
    root.updateMatrixWorld(true)
  }
  tap()
  return {tap,get:name=>root.getObjectByName(name)}
}

// Recover a specific physical surface from a whole batch of molded parts.
function ink(m,width,height,x,y,w,h){
  const {uv,position,glaze}=m.geometry.attributes
  const b=new Box3()
  for(let i=0;i<uv.count;i++){
    const u=uv.getX(i)*width,v=(1-uv.getY(i))*height
    if(glaze?.getX(i)!==2||u<x||v<y||u>x+w||v>y+h)continue
    b.expandByPoint(new Vector3().fromBufferAttribute(position,i))
  }
  assert(!b.isEmpty(),m.name)
  return b
}

test('all five art-only cuts have their own registered product and at least one gutter',(t)=>{
  const file=readFileSync(new URL('../prints/vendors/personal-gifts.webp',import.meta.url))
  assert.equal(file.toString('ascii',8,16),'WEBPVP8X')
  assert.deepEqual([file.readUIntLE(24,3)+1,file.readUIntLE(27,3)+1],[W,H])
  const used=[],lfsMissing=[]
  for(const [slug,[id,x,y,w,h]] of Object.entries(gifts)){
    const path='../studies/claude/vendor-production/derivatives/surfaces/'+slug+'/'
    const plate=JSON.parse(readFileSync(new URL(path+'plate.json',import.meta.url)))
    const cut=readFileSync(new URL(path+'plate-textfree.png',import.meta.url))
    assert.equal(plate.status,'ready')
    assert.equal(plate.parent_job,id)
    assert(x>=8&&y>=8&&x+w<=W-8&&y+h<=H-8)
    for(const [a,b,u,v] of used)assert(x+w+16<=a||a+u+16<=x||y+h+16<=b||b+v+16<=y)
    used.push([x,y,w,h])
    if(cut.subarray(0,40).toString('utf8').startsWith('version https://git-lfs.github.com/spec/')){
      lfsMissing.push(slug+'/plate-textfree.png')
      continue
    }
    assert.ok(cut.length>=24&&cut.toString('hex',0,8)==='89504e470d0a1a0a','Expected PNG bytes for '+slug)
    assert.equal(cut.readUInt32BE(16)*h,cut.readUInt32BE(20)*w)
  }
  assert.equal(used.length,5)
  if(lfsMissing.length)t.skip('Git LFS pointer not hydrated: '+lfsMissing.join(', '))
})

test('the shared horizon rises between the guides as both caps leave their spray heads',()=>{
  const {get,tap}=install(day),card=get('Daytide • horizon')
  const b=ink(card,1024,1152,8,890,496,248)
  assert.equal(b.max.x-b.min.x,2*(b.max.y-b.min.y))
  const y=card.position.y
  tap(0)
  assert(card.position.y>y+40)
  assert(b.max.y+card.position.y<329)
  for(const name of ['Aqua cap','Blush cap']){
    const cap=get(name)
    assert(cap.position.y>245)
    assert(cap.material===card.material)
  }
  tap(0)
  assert.equal(card.position.y,y)
})

test('the ruby compact reads through the full stroke of the pressure pointer',()=>{
  const {get,tap}=install(apple)
  const b=ink(get('Laboratory flask'),1696,800,1296,423,320,320)
  const pointer=get('Pressure dial'),v=new Vector3(),radius=b.max.x-pointer.position.x
  assert.equal(radius,48)
  assert.equal(b.min.x,pointer.position.x-radius)
  const p=pointer.geometry.attributes.position
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i)
    assert(Math.hypot(v.x,v.y)>radius-1)
    assert(v.z+pointer.position.z>b.max.z-2)
  }
  assert(pointer.rotation.z>1)
  tap(0)
  assert(pointer.rotation.z< -1)
})

test('the bolted heart sits on its socket until three correct taps reveal the board',()=>{
  const {get,tap}=install(heart),disc=get('heart-circuit'),bolt=get('Crush • lightning heart')
  const center=disc.getWorldPosition(new Vector3())
  const p=()=>bolt.getWorldPosition(new Vector3())
  assert(p().z>center.z)
  assert(Math.hypot(p().x-center.x,p().y-center.y)<1)
  tap(0,1,0)
  assert(p().distanceTo(center)>disc.geometry.parameters.radius)
  tap(1)
  assert(p().distanceTo(center)<35)
})

test('the cape appliqué and lock share one sheet while each rain trail can extend',()=>{
  const {get,tap}=install(cape),patch=get('listening-loop'),lock=install(heart).get('heart-circuit')
  assert.equal(patch.material,lock.material)
  for(const m of [patch,lock]){
    const [,x,y,w,h]=gifts[m.name]
    const uv=m.geometry.attributes.uv
    for(let j=0;j<uv.count;j++){
      const u=W*uv.getX(j),v=H*(1-uv.getY(j))
      assert(u>=x-.01&&u<=x+w+.01&&v>=y-.01&&v<=y+h+.01)
    }
  }
  const at=patch.matrixWorld.clone()
  tap(1)
  assert(patch.matrixWorld.equals(at))
  assert(get('Cloudberry Rain • trail').visible)
  const a=new Box3().setFromObject(patch,true)
  const b=new Box3().setFromObject(get('Cloudberry Rain • cloud pocket'),true)
  assert(!a.intersectsBox(b))
})

test('all moving projections fall in front of the upper Halo panel',()=>{
  const {get,tap}=install(halo),wall=get('Halo wall colors')
  const b=ink(get('Lamp bench'),1376,1024,950,746,416,208)
  assert.equal(b.max.x-b.min.x,2*(b.max.y-b.min.y))
  assert(b.min.z>61)
  for(let i=0;i<5;i++){
    const where=new Matrix4()
    for(let j=0;j<3;j++){
      wall.getMatrixAt(j,where)
      const p=new Vector3().setFromMatrixPosition(where)
      assert(p.z>b.max.z&&p.x>=b.min.x&&p.x<=b.max.x&&p.y>=b.min.y&&p.y<=b.max.y)
    }
    tap(0)
  }
})
