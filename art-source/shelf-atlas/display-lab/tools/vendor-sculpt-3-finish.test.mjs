// The floor tests measure every mount and run topology checks on the final
// cast. Here, verify what changed on each source and exercise both shell orders.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {batchMesh,checkMesh} from './batch-mesh.mjs'
import {approved,cabinetPair,vendorSculpts3} from '../floor/cabinet-casts.js'
import {buildFloor} from '../floor/plan.js'

const hook=registerHooks({resolve(id,ctx,next){
  const file=id==='three'?'build/three.module.js':id==='three/addons/loaders/GLTFLoader.js'?'examples/jsm/loaders/GLTFLoader.js':null
  if(file)return {url:new URL('../../../../game/node_modules/three/'+file,import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {finishCast}=await import('../floor/cast-finish.js')
const {addCollectibles}=await import('../floor/collectibles.js')
hook.deregister()

// Vertex-index repairs must be reviewed whenever Neon revises these exports.
const hashes={
  porthole_golem:'27f8ee07a82a457c',neon_box:'52f68d15019a6fb2',jelly_ballerina:'ee0110af3339775f',
  rollergeist:'a5bada81e596cbaf',jet_knuckle:'71521da88d3a0ffe',pipkin_wisp:'eb1df6caa0a9dd90',
  clown_stack:'aabac3f6859346e8',frost_puff:'cd35919cfa486352',rain_belle:'451c7885efc32d15'
}
const faults={
  neon_box:/duplicate directed edge at triangle 2926/,
  jelly_ballerina:/UV overlap at triangles 3119, 2097/,
  jet_knuckle:/UV overlap at triangles 2804, 2894/
}
const read=path=>readFileSync(new URL(path,import.meta.url))
function load(id){
  const bytes=read('../studies/neon/'+vendorSculpts3[id])
  assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,16),hashes[id])
  const model=batchMesh(bytes,id)
  const g=new T.BufferGeometry().setIndex(model.indices)
  g.setAttribute('position',new T.Float32BufferAttribute(model.pos.flat(),3))
  g.setAttribute('normal',new T.Float32BufferAttribute(model.normals.flat(),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(model.uv.flat(),2))
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial())
  mesh.name=id
  return {mesh,model}
}

for(const [id,file] of Object.entries(vendorSculpts3))test(id+' preserves the study and repairs only its reviewed surfaces',()=>{
  assert.equal(approved[id],file)
  const {mesh,model}=load(id)
  if(faults[id])assert.throws(()=>checkMesh(model),faults[id])
  else checkMesh(model)
  const {geometry:g,material:m}=mesh
  const compare=()=>{
    assert.deepEqual(Array.from(g.index.array),model.indices)
    assert.deepEqual(Array.from(g.attributes.uv.array),model.uv.flat())
    assert.deepEqual(Array.from(g.attributes.position.array),model.pos.flat())
    assert.deepEqual(Array.from(g.attributes.normal.array),model.normals.flat())
    assert.equal(m.vertexColors,false)
  }
  finishCast(id,file,g,m,'vendor3')
  compare()
  finishCast(id,'older/'+id+'.glb',g,m)
  compare()
  finishCast(id,file,g,m)
  assert.ok(m.vertexColors&&g.attributes.color.array.every(n=>Number.isFinite(n)&&n>0))
  const changed=(a,b)=>Array.from(a).filter((n,i)=>n!==b[i]).length
  assert.equal(changed(g.index.array,model.indices),id==='neon_box'?64:0)
  const edits=model.uv.filter(([u,v],i)=>u!==g.attributes.uv.getX(i)||v!==g.attributes.uv.getY(i))
  // Eighteen vertices on the top edge of the two short tentacle strips stay in place.
  assert.equal(edits.length,({jelly_ballerina:226,jet_knuckle:24})[id]??0)
  const posed=['porthole_golem','pipkin_wisp','jet_knuckle'].includes(id)
  assert.equal(changed(g.attributes.position.array,model.pos.flat())>0,posed)
  assert.equal(changed(g.attributes.normal.array,model.normals.flat())>0,posed||id==='neon_box')
})

test('Pluvia and Driftbell each replace and restore both packed parts independent of part order',async t=>{
  const models={rain_belle:'attic',jelly_ballerina:'loop'}
  const ids=Object.keys(models),packs={}
  for(const [id,pack] of Object.entries(models)){
    const b=read('../scenery/'+pack+'.glb')
    const {scene}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
    const parts=[scene.getObjectByName(id),scene.getObjectByName(id+'_shell')]
    packs[pack]=id==='jelly_ballerina'?parts.reverse():parts
  }
  const {accents}=buildFloor()
  const requests=[],warnings=[]
  let installed=ids,missing=null
  globalThis.document={querySelector:key=>({content:key.includes('lab-toys')?installed.join(','):''})}
  t.after(()=>{delete globalThis.document})
  t.mock.method(console,'warn',msg=>warnings.push(msg))
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1,height:1}))
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    const scene=new T.Scene()
    const pack=Object.keys(packs).find(p=>url.includes('/scenery/'+p+'.glb'))
    if(pack)for(const part of packs[pack])scene.add(part.clone())
    const id=ids.find(name=>url.endsWith(vendorSculpts3[name]))
    if(id){
      requests.push(id)
      if(id===missing)throw Error('Missing after installation')
      scene.add(load(id).mesh)
    }
    return {scene}
  })
  async function check(cast){
    const copies=[]
    requests.length=warnings.length=0
    const inspection={register(mesh,id){if(ids.includes(id))copies.push({mesh,id})}}
    await addCollectibles(new T.Scene(),accents,()=>{},null,[],inspection,cast)
    assert.deepEqual(requests.sort(),cast==='original'?[]:[...installed].sort())
    for(const id of ids){
      const replacement=cast!=='original'&&installed.includes(id)&&id!==missing
      const parts=copies.filter(item=>item.id===id).map(item=>item.mesh)
      const count=accents.filter(p=>p.model===id).length
      const sum=items=>items.reduce((n,m)=>n+m.count,0)
      const solid=parts.filter(m=>!m.material.transparent)
      assert.equal(sum(solid),count)
      assert.equal(sum(parts)-count,replacement?0:count)
      for(const m of solid){
        assert.equal(!!m.material.isMeshStandardMaterial,replacement)
        assert.equal(m.geometry,solid[0].geometry)
      }
      if(replacement)assert.equal(solid[0].material.vertexColors,true)
      else for(const m of parts)assert.ok(packs[models[id]].some(p=>p.geometry===m.geometry))
    }
  }
  assert.deepEqual(cabinetPair('vendor3',false),vendorSculpts3)
  await check(null)
  await check('original')
  for(const id of ids){
    missing=id
    await check(null)
    assert.deepEqual(warnings,['Using packed figure for '+id])
  }
  missing=null
  installed=['rain_belle']
  await check(null)
})
