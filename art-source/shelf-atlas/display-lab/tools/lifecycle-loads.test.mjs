// W0-4 · Characterize how Explore recovers from interrupted loads (C4-L1..L3, N4-05, N4-06).
// One test per bug, each pinning the agreed wave-1 fix: M62 (L1), M60 (L2) and M61 (L3).
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {setImmediate} from 'node:timers/promises'
import * as T from '../../../../archive/gray-store/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../archive/gray-store/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {buildFloor} from '../floor/plan.js'

const hook=registerHooks({resolve(id,ctx,next){
  const file=id==='three'?'build/three.module.js':id==='three/addons/loaders/GLTFLoader.js'?'examples/jsm/loaders/GLTFLoader.js':null
  if(file)return {url:new URL('../../../../archive/gray-store/node_modules/three/'+file,import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {LabScene}=await import('../lab/render.js')
const {addCollectibles}=await import('../floor/collectibles.js')
const {cabinetCasts}=await import('../floor/cabinet-casts.js')
hook.deregister()

// ---------- L1 · LabScene stock images (lab/render.js LabScene.update/load) ----------

function stockFixture(t){
  const requests=[]
  const old=Object.getOwnPropertyDescriptor(globalThis,'createImageBitmap')
  t.after(()=>{
    if(old)Object.defineProperty(globalThis,'createImageBitmap',old)
    else delete globalThis.createImageBitmap
  })
  globalThis.createImageBitmap=async()=>({width:64,height:64,close(){}})
  // Each request is answered by the test: a network error, an HTTP status or a body.
  t.mock.method(globalThis,'fetch',(url,{signal}={})=>new Promise((resolve,reject)=>{
    signal?.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')))
    requests.push({id:url.pathname.split('/').at(-1),signal,
      drop:()=>reject(new TypeError('Failed to fetch')),
      status:code=>resolve({ok:code<400,status:code,blob:async()=>({})})})
  }))
  t.mock.method(console,'warn',()=>{})
  // Two prints on one bay: one whose request drops, one that answers 404.
  const bay={x:0,z:0,id:'bay',far:[]}
  const images=new Map(['dropped','missing'].map(id=>[id,{img:'display-lab/prints/'+id+'.webp',state:'none',locations:[bay],
    region:[0,0,1,1],side:[1,1,1],mat:new T.MeshBasicMaterial(),billMat:new T.MeshBasicMaterial()}]))
  const scene=Object.assign(Object.create(LabScene.prototype),
    {maxTex:512,range:10,loading:0,loadQueue:[],bays:[bay],images})
  // Walk away past the release range and back, as a floor round trip does.
  const revisit=async()=>{scene.update({x:40,z:0});await setImmediate();scene.update({x:0,z:0});await setImmediate()}
  const answer=(id,how)=>{const r=requests.findLast(r=>r.id===id+'.webp');how==='drop'?r.drop():r.status(how)}
  const count=id=>requests.filter(r=>r.id===id+'.webp').length
  const last=id=>requests.findLast(r=>r.id===id+'.webp')
  return {scene,images,answer,count,revisit,last}
}

test('L1 M62: a dropped request is retried after a cooldown; 4xx stays failed',async t=>{
  let now=0
  t.mock.method(performance,'now',()=>now)
  t.mock.timers.enable({apis:['Date','setTimeout']})
  const {scene,images,answer,count,revisit,last}=stockFixture(t)
  scene.update({x:0,z:0})
  answer('dropped','drop')
  answer('missing',404)
  await setImmediate()
  scene.update({x:0,z:0})
  assert.equal(count('dropped'),1,'no retry inside the cooldown')
  now+=6000;t.mock.timers.tick(6000)
  scene.update({x:0,z:0})
  assert.equal(count('dropped'),2,'retried nearby after the 5 s cooldown')
  // Walking past the release range aborts the request in flight; a revisit asks again.
  scene.update({x:40,z:0})
  assert.equal(last('dropped').signal?.aborted,true)
  await setImmediate()
  assert.equal(images.get('dropped').state,'none')
  assert.equal(scene.loading,0)
  await revisit()
  assert.equal(count('dropped'),3,'a revisit retries at once')
  assert.equal(count('missing'),1,'a missing file is permanent')
  assert.equal(images.get('missing').state,'failed')
  answer('dropped',200)
  await setImmediate()
  assert.equal(images.get('dropped').state,'ready')
})

// ---------- L2/L3 · figure packs and studies (floor/collectibles.js addCollectibles) ----------

const {accents}=buildFloor()
const pairModels=Object.keys(cabinetCasts.neon3) // mab_milktooth and seam_stalker live in scenery/loop.glb

// A stand-in server: each scenery pack holds one plain figure per listed model.
// `failPack` rejects that pack, `study` decides how hero studies answer.
function mockServer(t,{failPack=null,study='reject',toys=''}={}){
  const requests=[]
  globalThis.document={querySelector:key=>({content:key.includes('lab-cabinet')?'neon3':key.includes('lab-toys')?toys:''})}
  t.after(()=>{delete globalThis.document})
  t.mock.method(console,'warn',()=>{})
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:64,height:64}))
  // The Split Grins cartons around the Cabinet heroes press their labels synchronously.
  t.mock.method(T.TextureLoader.prototype,'load',()=>new T.Texture({width:64,height:64}))
  const contents={collectibles:['pincer',...toys.split(',').filter(Boolean)],station:['arc_welder'],loop:pairModels,attic:['bell_jester']}
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    requests.push(url)
    const pack=/scenery\/(\w+)\.glb/.exec(url)?.[1]
    if(pack){
      if(pack===failPack)throw new TypeError('Failed to fetch')
      const scene=new T.Scene()
      for(const model of contents[pack]??[]){
        const toy=new T.Mesh(new T.BoxGeometry(.1,.1,.1),new T.MeshBasicMaterial())
        toy.name=model
        toy.userData={model,baked:false}
        scene.add(toy)
      }
      return {scene}
    }
    // A hero study. Rejecting falls back to the packed figure (loadStudy's catch).
    if(study==='hang'||typeof study==='function'&&study(url))return new Promise(()=>{})
    throw Error('study unavailable in this fixture')
  })
  return requests
}
const placed=scene=>pairModels.filter(model=>scene.getObjectByName(model))
const run=(scene,toy)=>addCollectibles(scene,accents,()=>{},null,[],null,undefined,undefined,toy)

test('L2 M60: a rejected pack still installs the deferred heroes of the other packs',async t=>{
  mockServer(t,{failPack:'station'})
  const scene=new T.Scene()
  // floorQA must still see the failure, and the heroes are placed either way.
  await assert.rejects(run(scene),/Failed to fetch/)
  assert.deepEqual(placed(scene),pairModels)
  assert.ok(console.warn.mock.calls.some(c=>c.arguments[0]==='Figure pack failed'))
})

// L3: play.js disables Explore store on a ?visit=&toy= link until `figures.ready` (or 20 s).
// Three earlier studies stall every queue slot; the requested hero must still jump the queue.
test('L3 M61: the requested toy is installed ahead of stalled studies',async t=>{
  const stalled=['moon_harlequin','bin_brawler','sporelight_drifter']
  mockServer(t,{toys:stalled.join(','),study:url=>stalled.some(id=>url.includes(id))})
  const scene=new T.Scene()
  const figures=run(scene,pairModels[0])
  let settled=false
  figures.then(()=>{settled=true},()=>{settled=true})
  await Promise.race([figures.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('ready timed out')),2000))])
  assert.deepEqual(placed(scene),pairModels)
  assert.equal(settled,false,'the rest of the store is still loading')
})
