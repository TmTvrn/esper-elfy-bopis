import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {basket,shopTarget} from '../floor/shop.js'
import {guideAim} from '../floor/product-guide.js'
import {workbench} from '../floor/workshop-feature.js'
import {stop as benchStop} from '../floor/riftwick-feature.js'

const hook=registerHooks({resolve(id,context,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,context)
}})
const {riftwickStock,nameplate}=await import('../floor/riftwick-pack.js')
const {Forge}=await import('../floor/riftwick-forge.js')
const {makeRiftwick}=await import('../floor/riftwick.js')
const {default:install}=await import('../floor/riftwick-live.js')
hook.deregister()
const V=(...p)=>new T.Vector3(...p)
const stock=new T.Group(),{bank,product,show,map}=riftwickStock(stock)
const [casework,panels]=stock.children
const body=new T.Mesh(casework.geometry,casework.material)
const ray=(from,to)=>new T.Raycaster(from,to.clone().sub(from).normalize()).intersectObject(body)[0]
const front=(x,y)=>ray(V(x,y,160),V(x,y,0))?.point.z

test('the four beveled cartons sit on the 305 mm deck without sharing space',()=>{
  assert.equal(bank.front,1135)
  assert.deepEqual(bank.slots.map(s=>s.u),[-495,-165,165,495])
  assert.ok(stock.children.length<=3)
  let triangles=0
  const extents=new T.Box3(),transform=new T.Matrix4()
  for(const m of stock.children){
    assert.ok(m.isInstancedMesh)
    assert.equal(m.count,4)
    const g=m.geometry
    g.computeBoundingBox()
    extents.union(g.boundingBox)
    triangles+=g.index.count/3
    for(const {array} of Object.values(g.attributes))assert.ok(array.every(Number.isFinite))
    assert.ok(g.index.array.every(j=>j<g.attributes.position.count))
    for(const [i,{u,h}] of bank.slots.entries()){
      m.getMatrixAt(i,transform)
      assert.deepEqual(transform,new T.Matrix4().makeTranslation(u,h,1020))
    }
  }
  assert.ok(triangles<21000)
  assert.equal(extents.min.y+510,305)
  assert.ok(extents.max.y+510<=715)
  assert.ok(extents.min.z>=-115&&extents.max.z<=115)
  assert.ok(extents.min.x>=-150&&extents.max.x<=150)
  assert.ok(extents.max.x+495<workbench.w*500)
  assert.ok(extents.max.z+1020<workbench.d*1000)
})

test('the entire stationary figure is baked at a consistent scale and planted on its tray',()=>{
  const {root,pose}=makeRiftwick()
  pose({time:.38,wind:.087,turn:.025,look:.72,aim:.23})
  root.scale.setScalar(248)
  root.position.set(3,-110,18)
  root.updateMatrixWorld(true)
  const b=new T.Box3().setFromObject(root,true)
  assert.equal(b.min.y,-110)
  assert.ok(b.max.y<145&&b.min.x>-130&&b.max.x<130)
  assert.ok(b.min.z>-70&&b.max.z<94)
  const {position}=body.geometry.attributes,source=V(),baked=V()
  let cursor=0,vertices=0,eyes=0
  root.traverse(o=>{
    if(!o.isMesh)return
    const xyz=o.geometry.attributes.position
    for(let i=0;i<xyz.count;i++){
      source.fromBufferAttribute(xyz,i).applyMatrix4(o.matrixWorld)
      if(!vertices)while(cursor<position.count&&baked.fromBufferAttribute(position,cursor).distanceTo(source)>.001)cursor++
      assert.ok(cursor<position.count)
      assert.ok(baked.fromBufferAttribute(position,cursor++).distanceTo(source)<.001,o.name)
      vertices++
    }
    if(!o.name.startsWith('Amber lens'))return
    eyes++
    const focus=new T.Box3().setFromObject(o,true).getCenter(V())
    for(const y of [440,1140])for(const {u} of bank.slots){
      const at=ray(V(-u,y,1500),focus).point
      assert.ok(at.distanceTo(focus)<9)
    }
  })
  assert.equal(eyes,4)
  assert.ok(vertices>10000)
})

test('rays distinguish the open die, the cut-metal R and the hole through the small key',()=>{
  assert.equal(front(-128,110),-70)
  assert.equal(front(-132,110),111)
  assert.equal(front(-109,-156),108)
  assert.ok(front(-117,-156)>113)
  assert.equal(front(11.94,180),108.5)
  assert.ok(front(23,180)>111)
  assert.ok(front(1,180)>111)
  const film=stock.children[2]
  assert.ok(film.material.transparent&&!film.material.depthWrite)
  assert.equal(film.geometry.attributes.color.itemSize,4)
  for(const z of film.geometry.attributes.position.array.filter((_,i)=>i%3===2))
    assert.ok(z>94&&z<108)
})

test('lithography uses the same 2:1 workshop and four square tools as the lock',()=>{
  assert.equal(panels.material.map,map)
  assert.ok(map.isTexture)
  assert.equal(map.colorSpace,T.SRGBColorSpace)
  const file=readFileSync(new URL('../prints/vendors/riftwick/bench.webp',import.meta.url))
  assert.equal(file.toString('ascii',8,16),'WEBPVP8 ')
  assert.deepEqual([file.readUInt16LE(26),file.readUInt16LE(28)],[1024,768])
  const {uv}=panels.geometry.attributes
  let scenes=0,tools=[0,0,0,0]
  for(let i=0;i<uv.count;i+=4){
    const x=uv.getX(i)*1024-1,y=(1-uv.getY(i+2))*1024-1
    const w=uv.getX(i+2)*1024+1-x,h=(1-uv.getY(i))*1024+1-y
    assert.ok(x>=0&&x+w<=1024&&y>=0&&y+h<=1024)
    if(y===0&&x===0){
      assert.deepEqual([w,h],[1024,512])
      scenes++
    }
    if(y===512){
      assert.deepEqual([w,h],[256,256])
      tools[x/256]++
    }
  }
  assert.equal(scenes,2)
  assert.deepEqual(tools,[2,2,2,2])
})

test('the workbench can take the same raised lettering without any rear print',()=>{
  const f=new Forge()
  nameplate(f,true)
  const front=f.cast('Workbench name').geometry
  front.computeBoundingBox()
  const b=front.boundingBox
  assert.ok(b.min.z>107&&b.max.z<114)
  assert.ok(b.min.x> -124&&b.max.x<124)
  assert.ok(b.getSize(V()).x>239)
  const complete=new Forge()
  nameplate(complete)
  const box=complete.cast('Front and back').geometry
  box.computeBoundingBox()
  assert.ok(box.boundingBox.min.z< -114)
  assert.ok(box.index.count>front.index.count)
})

test('the mounted cartons share the five fixture prints and all four eyes clear the dial rail',()=>{
  const scene=new T.Group()
  install({scene,track(){},reduced:true})(1)
  scene.updateMatrixWorld(true)
  const bench=scene.getObjectByName(benchStop.name)
  const cartons=bench.getObjectByName('Riftwick • Window carton')
  const {map}=bench.getObjectByName('Riftwick • Workbench prints').material
  for(const name of ['Tool 1','Tool 2','Tool 3','Tool 4','The coiled mountain'])
    assert.equal(bench.getObjectByName(name).material.map,map)
  const rail=bench.children.filter(c=>!c.isInstancedMesh||!c.name.startsWith('Riftwick • '))
  const matrix=new T.Matrix4()
  for(let i=0;i<4;i++){
    cartons.getMatrixAt(i,matrix)
    for(const eye of [.95,1.65]){
      const from=V(benchStop.x,benchStop.y+eye,benchStop.z)
      for(const x of [-59,-28,9,37])for(const y of [33,42]){
        const point=cartons.localToWorld(V(x,y,77).applyMatrix4(matrix))
        const ray=new T.Raycaster(from,point.clone().sub(from).normalize(),0,from.distanceTo(point))
        const [hit]=ray.intersectObjects(rail,true)
        assert.equal(hit?.object.name,undefined,'blocked by '+hit?.object.name)
      }
    }
  }
})

test('each facing leads to the same $32 SKU from cart and eye height',()=>{
  const world={...workbench,front:bank.front/1000,reach:bank.reach/1000,
    slots:bank.slots.map(({id,u,h,w,height})=>({id,u:u/1000,h:h/1000,w:w/1000,height:height/1000}))}
  const stop={x:workbench.x,y:0,z:workbench.z+2.52}
  for(const eye of [.95,1.65])for(const slot of world.slots){
    const player={...stop,...guideAim({stop,slot,bank:world},eye)}
    const hit=shopTarget([world],player,eye)
    assert.equal(hit?.id,product.id)
    assert.equal(hit.u,slot.u)
  }
  assert.equal(product.price,32)
  assert.equal(product.capacity,4)
})

test('full, empty, undo, checkout and restock affect all three batches together',()=>{
  const cart=basket(),{id}=product
  const check=n=>assert.ok(stock.children.every(o=>o.count===n))
  cart.stock(id,product,n=>show(id,n))
  show('other',0)
  check(4)
  for(let n=3;n>=0;n--){
    assert.equal(cart.take(id),true)
    check(n)
  }
  assert.equal(cart.take(id),false)
  assert.equal(cart.ticket().total,128)
  cart.undo()
  check(1)
  assert.equal(cart.pay().total,96)
  check(1)
  cart.restock()
  check(4)
})
