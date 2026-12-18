import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Raycaster,Vector3}=await import('three')
const {sipzipBottles,sipzipWordmark}=await import('../floor/sipzip-bottles.js')
hook.deregister()

const v=(...args)=>new Vector3(...args)
const stock=sipzipBottles(),mark=sipzipWordmark()
const [blue,pink,lime]=stock
const bounds=mesh=>new Box3().setFromObject(mesh,true)
const near=(a,b,tolerance=.0001)=>assert.ok(Math.abs(a-b)<tolerance,a+' should be near '+b)

test('the three bottles stand on their own axes and share one opaque material across stock',()=>{
  assert.equal(stock.length,3)
  for(const [mesh,height] of [[blue,.46],[pink,.39],[lime,.35]]){
    const b=bounds(mesh)
    near(b.min.y,0)
    near(b.max.y,height,.002)
    assert.ok(Math.max(b.max.x-b.min.x,b.max.z-b.min.z)<.25)
    const p=mesh.geometry.attributes.position,foot=new Box3()
    for(let i=0;i<p.count;i++)if(p.getY(i)===0)foot.expandByPoint(v().fromBufferAttribute(p,i))
    assert.ok(foot.getSize(v()).x>.09)
    assert.ok(foot.getCenter(v()).length()<.0001)
    assert.equal(mesh.material,blue.material)
    assert.equal(mesh.material.transparent,false)
    const copy=mesh.clone()
    copy.position.x=.25
    assert.ok(bounds(copy).min.x>b.max.x)
    assert.equal(copy.material,mesh.material)
    assert.equal(copy.geometry,mesh.geometry)
  }
})

test('the rigid spouts have open mouths and the loop can be seen through',()=>{
  for(const [mesh,tip,tangent] of [[blue,v(.087,.449,0),v(28,12,0)],[pink,v(.053,.378,0),v(19,5,0)]]){
    const origin=tip.clone().addScaledVector(tangent.normalize(),.05)
    const hit=new Raycaster(origin,tangent.negate()).intersectObject(mesh)[0]
    assert.ok(hit&&hit.distance>.058&&hit.distance<.065,mesh.name)
  }
  const front=x=>new Raycaster(v(x,.313,.15),v(0,0,-1)).intersectObject(lime)
  assert.equal(front(0).length,0)
  for(const x of [-.032,.032])assert.ok(front(x).length)
})

test('both frosted grips rise to the right and the drink surfaces stay horizontal',()=>{
  for(const [mesh,height] of [[blue,.270],[pink,.233],[lime,.201]]){
    const {position:p,tank,ink}=mesh.geometry.attributes
    const water=new Box3(),grip=new Box3()
    for(let i=0;i<p.count;i++){
      const point=v().fromBufferAttribute(p,i)
      if(tank.getW(i)&&tank.getY(i)===0)water.expandByPoint(point)
      if(ink.getW(i)<0)grip.expandByPoint(point)
    }
    near(water.min.y,height)
    near(water.max.y,height)
    assert.ok(water.getSize(v()).x>.11)
    if(mesh===blue)assert.ok(grip.isEmpty())
    else{
      const mid=grip.getCenter(v()).y
      const depth=(x,y)=>new Raycaster(v(x,y,.15),v(0,0,-1)).intersectObject(mesh)[0].point.z
      for(const side of [-1,1]){
        const x=.04*side,dy=.02*side
        assert.ok(depth(x,mid+dy)>depth(x,mid-dy)+.003)
      }
    }
  }
})

test('the 3D wordmark scales from its center and all four pieces draw as single indexed meshes',()=>{
  const b=bounds(mark)
  assert.ok(b.getCenter(v()).length()<.0001)
  near(b.getSize(v()).x,1)
  assert.ok(b.getSize(v()).y>.25&&b.getSize(v()).y<.35)
  for(const mesh of [...stock,mark]){
    const {index,attributes,groups}=mesh.geometry
    assert.ok(mesh.isMesh&&!mesh.children.length&&!Array.isArray(mesh.material)&&!groups.length)
    assert.ok(index.count/3<=(mesh===mark?5500:3400))
    for(const a of Object.values(attributes))assert.ok(a.array.every(Number.isFinite))
    const point=i=>v().fromBufferAttribute(attributes.position,index.array[i])
    for(let i=0;i<index.count;i+=3){
      const a=point(i)
      assert.ok(point(i+1).sub(a).cross(point(i+2).sub(a)).lengthSq()>1e-21,mesh.name+' triangle '+i/3)
    }
  }
})
