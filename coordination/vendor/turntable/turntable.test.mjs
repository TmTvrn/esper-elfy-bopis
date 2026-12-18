import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {collection,neonCollection,page} from './build.mjs'
import {approved,studyPath} from '../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js'

const list=JSON.parse(readFileSync(new URL('selection.json',import.meta.url),'utf8'))
const selected=await collection()

test('selection order is preserved with the original, complete Gallery portraits',()=>{
  assert.deepEqual(selected.figures.map(f=>f.id),list.map(row=>row.id??row))
  for(const {id,image} of selected.figures){
    const file=new URL('../../../art-source/shelf-atlas/display-lab/casting/refs/'+id+'.jpg',import.meta.url)
    assert.equal(image,'data:image/jpeg;base64,'+readFileSync(file).toString('base64'))
  }
})

test('packed and recast draw data have matching counts and complete indices',()=>{
  const types={Float32Array,Int16Array,Uint8Array,Uint16Array,Uint32Array}
  const decode=([key,,,data])=>new types[key](Uint8Array.from(Buffer.from(data,'base64')).buffer)
  for(const {id,original,recast} of selected.figures){
    assert.notEqual(original.position[3],recast.position[3],id)
    for(const {position,color,index,vertices,triangles} of [original,recast]){
      const p=decode(position),c=decode(color),ix=decode(index)
      assert.equal(p.length,vertices*3)
      assert.equal(c.length,vertices*color[1])
      assert.equal(ix.length,triangles*3)
      assert.ok(ix.every(i=>i<vertices))
      assert.ok(p.every(Number.isFinite)&&c.every(Number.isFinite))
    }
  }
})

test('standalone output runs from one inline script with no remote data path',async()=>{
  const html=await page(selected)
  assert.match(html,/Copyright © 2010-\d{4} three\.js authors/)
  assert.match(html,/default-src 'none'; img-src data:/)
  assert.doesNotMatch(html,/<script[^>]* src=|(?:src|href)=["']https?:|research\/photos|media\/scenes/)
  const data=JSON.parse(html.match(/<script id="data" type="application\/json">(.+?)<\/script>/)[1])
  assert.deepEqual(data,selected)
  const code=html.match(/<script>([\s\S]+?)<\/script>/)[1]
  assert.doesNotThrow(()=>new Function(code))
})

test('invalid or unregistered selections fail instead of showing a duplicate original',async()=>{
  await assert.rejects(collection(['../photos']),/Unknown Gallery ID/)
  await assert.rejects(collection(['bubblepox','bubblepox']),/Repeated Gallery ID/)
  await assert.rejects(collection([{id:'bubblepox',pitch:90}]),/Invalid color or viewing angle/)
  await assert.rejects(collection(['flesh_cabinet']),/No custom cast registered/)
})

test('the full tray starts with the same picks and shows the main display for repeat guests',async()=>{
  const {figures,logos}=await collection(undefined,true)
  assert.deepEqual(figures.slice(0,list.length).map(f=>f.id),selected.figures.map(f=>f.id))
  const rows=new Map(figures.map(f=>[f.id,f]))
  for(const [id,mark] of [['garden_sentry','little-wild'],['voltkin','tiny-titans'],
    ['settee_snarl','otherself'],['ragebark','metal-and-moss']]){
    assert.equal(rows.get(id).logo,mark)
    assert.ok(logos[mark].startsWith('data:image/webp;base64,'))
  }
  assert.equal(rows.get('lode_bristle').yaw,43)
  assert.ok(figures.every(r=>!Object.hasOwn(approved,r.id)))
})

test('Neon mode embeds only the selected sources and counts the complete floor and packed casts',async()=>{
  const tray=JSON.parse(readFileSync(new URL('neon.json',import.meta.url)))
  const data=await neonCollection(tray)
  assert.deepEqual(data.figures.map(r=>r.id),tray)
  const html=await page(data)
  assert.match(html,/img-src data: blob:; connect-src blob:;/)
  const metadata=JSON.parse(html.match(/<script id="data" type="application\/json">(.+?)<\/script>/)[1])
  assert.equal(metadata.glbs,undefined)
  assert.equal(metadata.environment.sun,data.environment.sun)
  const glbs=Object.fromEntries([...html.matchAll(/<script type="application\/octet-stream" id="model-([\w-]+)">([\w+/=]+)<\/script>/g)]
    .map(([,id,bytes])=>[id,bytes]))
  assert.deepEqual(glbs,data.glbs)
  assert.equal(Object.keys(glbs).length,tray.length)
  for(const {id,image} of metadata.figures){
    const lab=new URL('../../../art-source/shelf-atlas/display-lab/',import.meta.url)
    const bytes=path=>readFileSync(new URL(path,lab)).toString('base64')
    assert.equal(glbs[id],bytes(studyPath(approved[id])))
    assert.equal(image,'data:image/jpeg;base64,'+bytes('casting/refs/'+id+'.jpg'))
  }
  const {original}=metadata.figures.find(r=>r.id==='orbitot')
  assert.equal(original.shell.color[1],4)
  assert.equal(original.triangles,5236+560)
  assert.equal(original.vertices,5646+405)
  assert.equal(metadata.figures.find(r=>r.id==='chrome_splat').recast.triangles,1924+5*80)
})

test('Neon trays reject unapproved, duplicate or missing IDs',async()=>{
  await assert.rejects(neonCollection(['bubblepox']),/No approved Neon cast/)
  await assert.rejects(neonCollection(['orbitot','orbitot']),/Repeated Gallery ID/)
  await assert.rejects(neonCollection([]),/Select at least one figure/)
})

test('the real GLTF loader opens all approved Neon models and closes each bitmap once',async t=>{
  const root=new URL('../../../game/node_modules/three/',import.meta.url)
  const hooks=registerHooks({resolve(id,ctx,next){
    const file=id==='three'?'build/three.module.js':id.startsWith('three/addons/')?id.replace('three/addons/','examples/jsm/'):null
    if(file)return {url:new URL(file,root).href,shortCircuit:true}
    return next(id,ctx)
  }})
  const {release,readStudy}=await import('./studies.js')
  hooks.deregister()
  const {glbs,figures}=await neonCollection()
  assert.deepEqual(figures.map(f=>f.id).sort(),Object.keys(approved).sort())
  assert.ok(figures.every(f=>f.original.position&&f.recast.vertices>0&&f.recast.triangles>0))
  const fetch=globalThis.fetch,images=[]
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    assert.match(url,/^blob:/)
    return fetch(url,options)
  })
  globalThis.self=globalThis
  globalThis.document={getElementById:key=>({textContent:glbs[key.slice('model-'.length)]})}
  // Substitute just the browser's bitmap decoder. GLTFLoader, texture
  // sharing, finish dispatch and the disposal path are the viewer's own.
  globalThis.createImageBitmap=async blob=>{
    assert.equal(blob.type,'image/png')
    const image={width:1024,height:1024,closed:0,close(){this.closed++}}
    images.push(image)
    return image
  }
  t.after(()=>{
    delete globalThis.self
    delete globalThis.document
    delete globalThis.createImageBitmap
  })
  for(const row of figures){
    const before=images.length
    const mesh=await readStudy(row)
    assert.equal(mesh.name,row.id)
    assert.equal(mesh.geometry.index.count/3,row.recast.triangles)
    assert.equal(images.length-before,mesh.material.emissiveMap?4:3,row.id)
    if(row.id==='orbitot')assert.equal(mesh.material.vertexColors,true)
    if(row.id==='chrome_splat'){
      assert.equal(mesh.material.vertexColors,false)
      assert.equal(mesh.material.metalness,.55)
    }
    assert.equal(mesh.material.roughnessMap.image,mesh.material.metalnessMap.image)
    assert.equal(mesh.material.roughnessMap.image,mesh.material.aoMap.image)
    release(mesh)
    assert.ok(images.every(image=>image.closed===1),row.id)
  }
})
