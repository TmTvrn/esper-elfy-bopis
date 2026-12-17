import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {approved,cabinetPair,vendorSculpts} from '../floor/cabinet-casts.js'
import {buildFloor} from '../floor/plan.js'
import {batchMesh} from './batch-mesh.mjs'

const hook=registerHooks({resolve(id,ctx,next){
  const file=id==='three'?'build/three.module.js':id==='three/addons/loaders/GLTFLoader.js'?'examples/jsm/loaders/GLTFLoader.js':null
  if(file)return {url:new URL('../../../../game/node_modules/three/'+file,import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {finishVendorSculpt,repairMercurialUV}=await import('../floor/vendor-sculpt-finish.js')
const {addCollectibles}=await import('../floor/collectibles.js')
hook.deregister()

// UV regions and Mercurial's seam tip depend on these particular exports.
const hashes={
  chrome_splat:'28ea363ad940d90a',ice_maw:'f4147d3e8a9cee24',magma_boulder:'a85e640c7b091aad',
  thermal_brute:'5ca9cae2831524a4',flask_imp:'8885b5140fb84936',hazard_ogre:'03e30794089b2390',
  chalkfiend:'12d3bb4b8efe58e2'
}
const source=id=>readFileSync(new URL('../studies/neon/'+vendorSculpts[id],import.meta.url))

function load(id){
  const {pos,normals,uv,indices}=batchMesh(source(id),id)
  const geometry=new T.BufferGeometry().setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos.flat(),3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals.flat(),3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial())
  mesh.name=id
  return mesh
}

test('each vendor finish keeps its reviewed source available for a direct comparison',()=>{
  assert.deepEqual(cabinetPair('vendor',false),vendorSculpts)
  assert.deepEqual(cabinetPair('vendor',false,['vitreel']),{...vendorSculpts,vitreel:approved.vitreel})
  for(const [id,hash] of Object.entries(hashes)){
    assert.equal(createHash('sha256').update(source(id)).digest('hex').slice(0,16),hash,id)
    assert.deepEqual(cabinetPair(null,false,[id]),{[id]:vendorSculpts[id]})
    assert.equal(cabinetPair('original',true,[id]),null)
  }
})

test('five distinct mercury drops fit the empty atlas gutter and keep the face paint intact',()=>{
  const {geometry:g,material}=load('chrome_splat')
  const raw=g.attributes.uv.clone(),count=raw.count
  const shader={fragmentShader:T.ShaderLib.standard.fragmentShader}
  finishVendorSculpt('chrome_splat',g,material)
  material.onBeforeCompile(shader)
  assert.match(shader.fragmentShader,/droplet \|\| vMapUv\.y < \.74/)
  assert.equal(g.index.count/3,2324)
  const uv=g.attributes.uv
  assert.equal(uv.count,count+5*80*3)
  const drops=[]
  for(let i=0;i<count;i++){
    assert.ok(uv.getX(i)>.017)
    assert.equal(uv.getX(i),raw.getX(i))
    assert.equal(uv.getY(i)-raw.getY(i),i===558 ? .25/1024 : 0)
  }
  for(let i=count;i<uv.count;i+=240){
    const box=new T.Box3()
    for(let j=i;j<i+240;j++){
      assert.ok(uv.getX(j)<.017)
      box.expandByPoint(new T.Vector3().fromBufferAttribute(g.attributes.position,j))
    }
    assert.ok(box.min.y>0&&box.max.y<1)
    assert.ok(drops.every(other=>!box.intersectsBox(other)))
    drops.push(box)
  }
  assert.equal(drops.length,5)
  assert.throws(()=>repairMercurialUV(uv),/Unexpected Mercurial UV layout/)
})

test('six paint adjustments preserve every triangle and the texture coordinates',()=>{
  for(const id of Object.keys(hashes).filter(id=>id!=='chrome_splat')){
    const {geometry:g,material}=load(id)
    const before=g.clone()
    finishVendorSculpt(id,g,material)
    assert.ok(material.vertexColors)
    assert.ok(g.attributes.color.array.some(n=>n>1))
    assert.deepEqual(g.index.array,before.index.array)
    for(const key of ['position','normal','uv'])assert.deepEqual(g.attributes[key].array,before.attributes[key].array)
  }
})

test('Snorkmaw’s moving lift and both static copies use the same cast and restore together',async t=>{
  const id='hazard_ogre'
  const accents=buildFloor().accents.filter(p=>p.model===id||p.model==='shardling')
  const rider=accents.find(p=>p.model===id&&p.motion)
  const b=readFileSync(new URL('../scenery/station.glb',import.meta.url))
  const {scene:station}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  const packed=station.getObjectByName(id)
  let installed=true,requests=0
  globalThis.document={querySelector:key=>({content:installed&&key.includes('lab-toys')?id:''})}
  t.after(()=>{delete globalThis.document})
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1,height:1}))
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    const scene=new T.Scene()
    if(url.endsWith(vendorSculpts[id])){
      requests++
      scene.add(load(id))
    }else if(url.includes('/station.glb'))scene.add(packed.clone())
    return {scene}
  })

  async function exercise(cast,live){
    const scene=new T.Scene(),moving=[],shelves=[]
    requests=0
    const inspection={register(mesh,model){if(model===id)shelves.push(mesh)}}
    await addCollectibles(scene,accents,()=>{},null,moving,inspection,cast)
    assert.equal(requests,live?1:0)
    assert.equal(shelves.length,1)
    const [shelf]=shelves
    assert.equal(shelf.count,2)
    const lift=scene.children.find(m=>m.name===id&&!m.isInstancedMesh)
    assert.equal(lift.geometry,shelf.geometry)
    assert.equal(lift.material,shelf.material)
    assert.equal(!!lift.material.isMeshStandardMaterial,live)
    if(live)assert.equal(lift.material.vertexColors,cast!=='vendor')
    else assert.equal(lift.geometry,packed.geometry)
    assert.equal(lift.children.length,1)
    assert.equal(moving.length,1)
    moving[0](rider.motion.period*.25)
    assert.equal(lift.position.y,rider.y+rider.motion.lift)
    moving[0](rider.motion.period*.75)
    assert.equal(lift.position.y,rider.y)
  }
  await exercise(null,true)
  await exercise('vendor',true)
  await exercise('original',false)
  installed=false
  await exercise(null,false)
})
