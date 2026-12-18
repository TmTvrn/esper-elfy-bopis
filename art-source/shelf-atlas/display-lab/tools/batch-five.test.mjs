import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {approved,batch5,cabinetCasts,cabinetPair} from '../floor/cabinet-casts.js'
import {batchMesh} from './batch-mesh.mjs'
import {packs} from '../floor/cast-packs.js'

const hook=registerHooks({resolve(id,ctx,next){
  const file=id==='three'?'build/three.module.js':id==='three/addons/loaders/GLTFLoader.js'?'examples/jsm/loaders/GLTFLoader.js':null
  if(file)return {url:new URL('../../../../game/node_modules/three/'+file,import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {addCollectibles}=await import('../floor/collectibles.js')
const {finishSculpt}=await import('../floor/batch-five.js')
hook.deregister()

test('the five new studies load independently and their input edition remains selectable',()=>{
  assert.deepEqual(Object.keys(batch5).sort(),['lather','orbit_raver','roe','scoreblaze','tundra_belle'])
  for(const [id,file] of Object.entries(batch5)){
    assert.equal(file,'batch-5/'+id.replaceAll('_','-')+'/'+id+'_b5.glb')
    assert.equal(approved[id],file)
    assert.deepEqual(cabinetPair(null,false,[id]),{[id]:file})
  }
  assert.deepEqual(cabinetPair('batch5',false),batch5)
  assert.deepEqual(cabinetPair('batch5',false,['vitreel']),{...batch5,vitreel:approved.vitreel})
  assert.equal(cabinetPair('original',true,Object.keys(approved)),null)
})

test('the atlas islands still belong to the five reviewed source meshes',()=>{
  // Pinned to the checksums in studies/neon/batch-5/README.md. Recheck the
  // UV ranges in batch-five.js before adopting a new export or paint pass.
  const hashes={lather:'d6eb710d45c5',orbit_raver:'169250ef138f',scoreblaze:'f840ac03c35a',
    roe:'9cad52a2714b',tundra_belle:'56273e069ebd'}
  for(const [id,file] of Object.entries(batch5)){
    const bytes=readFileSync(new URL('../studies/neon/'+file,import.meta.url))
    assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,12),hashes[id],id)
    const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
    const expected=['lather','orbit_raver'].includes(id)?id+'_shell':undefined
    assert.equal(doc.nodes[0].extras.replaces_shell_id,expected)
    assert.equal(doc.materials[0].alphaMode??'OPAQUE','OPAQUE')
  }
})

function load(id){
  const data=readFileSync(new URL('../studies/neon/'+batch5[id],import.meta.url))
  const {indices,pos,normals,uv}=batchMesh(data,id)
  const geometry=new T.BufferGeometry().setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos.flat(),3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals.flat(),3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
  const figure=new T.Mesh(geometry,new T.MeshStandardMaterial())
  figure.name=id
  return figure
}

test('Scoreblaze varies the dark housing alone and retains the standard emissive shader',()=>{
  const {geometry,material}=load('scoreblaze')
  const shader={fragmentShader:T.ShaderLib.standard.fragmentShader}
  finishSculpt('scoreblaze',geometry,material)
  material.onBeforeCompile(shader)
  assert.match(shader.fragmentShader,/diffuseColor\.rgb \+= .*housing/)
  assert.match(shader.fragmentShader,/#include <emissivemap_fragment>/)
})

// Isolate the real shelf and motion loops. The packed mock has a single
// body and a transparent shell in either order. The replacement is the
// actual GLB decoded without following any external URLs.
for(const id of ['lather','orbit_raver'])test(id+' shares one GLB across the shelf, hand and moving display',async t=>{
  const place={model:id,x:0,y:0,z:0,ry:0,size:.5,display:'test'}
  const accents=[place,{...place,motion:{radius:1,speed:1}},{...place,model:'shardling'}]
  let installed=true,missing=false
  const requests=[]
  globalThis.document={querySelector:key=>({content:installed&&key.includes('lab-toys')?id:''})}
  t.after(()=>{delete globalThis.document})
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1,height:1}))
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    const scene=new T.Scene()
    if(url.includes('/studies/neon/')){
      requests.push(url)
      if(missing)throw Error('File removed after initial listing')
      scene.add(load(id))
    }else if(url.includes('/'+packs[0]+'.glb')){
      for(const glass of id==='lather'?[true,false]:[false,true]){
        const part=new T.Mesh(new T.BoxGeometry())
        part.userData={model:id,baked:true,glass}
        part.name=id+(glass?'_shell':'')
        scene.add(part)
      }
    }
    return {scene}
  })

  async function exercise(cast,swapped,fetch){
    requests.length=0
    const scene=new T.Scene(),moving=[],registered=[]
    const inspection={register(mesh,model){if(model===id)registered.push(mesh)}}
    await addCollectibles(scene,accents,()=>{},null,moving,inspection,cast)
    const riders=scene.children.filter(m=>m.name===id&&!m.isInstancedMesh)
    assert.equal(requests.length,fetch?1:0)
    assert.equal(registered.length,swapped?1:2)
    assert.equal(riders.length,registered.length)
    assert.equal(moving.length,riders.length)
    for(const [i,shelf] of registered.entries()){
      assert.equal(shelf.count,1)
      assert.equal(shelf.material,riders[i].material)
      assert.equal(shelf.geometry,riders[i].geometry)
      assert.equal(shelf.material.transparent,shelf.name.endsWith('_shell'))
      assert.equal(!!shelf.material.isMeshStandardMaterial,swapped)
      moving[i](Math.PI/2)
      assert.equal(riders[i].position.x,1)
    }
    if(swapped&&id==='lather')assert.equal(registered[0].material.vertexColors,cast!=='batch5')
  }
  await exercise(null,true,true)
  await exercise('batch5',true,true)
  await exercise('original',false,false)
  installed=false
  await exercise(null,false,false)
  installed=true
  missing=true
  const warning=t.mock.method(console,'warn',()=>{})
  await exercise(null,false,true)
  assert.equal(warning.mock.callCount(),1)
  await assert.rejects(exercise('batch5',false,true),/File removed/)
})

test('a missing Cabinet file after the listing puts both heroes back in their packed edition',async t=>{
  const heroes=Object.keys(cabinetCasts.zero)
  const accents=[...heroes,'shardling'].map(model=>({model,x:0,y:0,z:0,ry:0,size:1,display:'test'}))
  globalThis.document={querySelector:key=>({content:key.includes('lab-toys')?heroes.join(','):''})}
  t.after(()=>{delete globalThis.document})
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1,height:1}))
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    const scene=new T.Scene()
    if(url.endsWith(cabinetCasts.zero.seam_stalker))throw Error('Unavailable')
    if(url.endsWith(cabinetCasts.zero.mab_milktooth)){
      const mab=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
      mab.name='mab_milktooth'
      scene.add(mab)
    }else if(url.includes('/'+packs[0]+'.glb')){
      for(const model of heroes){
        const part=new T.Mesh(new T.BoxGeometry())
        part.name=model
        part.userData={model,baked:true}
        scene.add(part)
      }
    }
    return {scene}
  })
  const warning=t.mock.method(console,'warn',()=>{})
  const scene=new T.Scene()
  await addCollectibles(scene,accents,()=>{},null,[],null,null)
  assert.equal(warning.mock.callCount(),1)
  for(const id of heroes)assert.ok(scene.getObjectByName(id).material.isMeshBasicMaterial)
})
