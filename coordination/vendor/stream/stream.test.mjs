import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {createServer,request} from 'node:http'
import {registerHooks} from 'node:module'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {zstdDecompressSync} from 'node:zlib'
import {GLTFLoader} from '../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {approved} from '../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js'
import {build,installedFiles} from './build.mjs'
import {openModelCache} from '../../../art-source/shelf-atlas/display-lab/tools/model-cache.mjs'
import {verify,unpack} from './model.mjs'

const rel='studies/neon/'+approved.arc_welder
const file=resolve(import.meta.dirname,'../../../art-source/shelf-atlas/display-lab',rel)

test('the model list follows approved sculpt editions and original scenery',()=>{
  const paths=installedFiles()
  assert(paths.includes(rel)&&paths.includes('scenery/station.glb'))
  assert.equal(paths.length,new Set(paths).size)
  assert(!paths.some(p=>p.includes('normal-recess-check')))
  assert.equal(openModelCache()(null,null,null),false)
})

test('the default build skips missing files and leaves original JPEG scenery in place',t=>{
  const dir=mkdtempSync(join(tmpdir(),'wonder-stream-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const out=join(dir,'cache')
  const result=build(out,['scenery/operations.glb','scenery/missing-test.glb'])
  assert.deepEqual(result.skipped,['scenery/missing-test.glb'])
  assert.equal(result.summary.original,result.summary.identity)
  assert.equal(result.summary.wire,result.summary.identity)
  assert.deepEqual(readdirSync(out),['index.json'])
  assert.throws(()=>build(out,[]),{code:'EEXIST'})
})

test('a real cast keeps the same geometry, material maps, attachments and fallback',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'wonder-stream-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const out=join(dir,'cache')
  const {entries}=build(out,[rel],{http:true})
  const entry=entries[rel]
  assert.equal(entry.converted,4)
  assert(entry.webp.size<entry.source.size)
  const master=readFileSync(file)
  const target=join(out,entry.webp.sha256+'.glb')
  const delivery=readFileSync(target)
  assert.equal(verify(master,delivery),4)
  const damaged=Buffer.from(delivery)
  unpack(damaged).views[0][0]^=1
  assert.throws(()=>verify(master,damaged),/Changed binary view/)
  const altered=Buffer.from(delivery)
  const name=altered.indexOf('arc_welder')
  assert(name>0)
  altered[name]=65
  assert.throws(()=>verify(master,altered),/deep-equal/)

  // Use the game's actual loader and post-processing. Supply a native
  // decoder for Node's missing browser bitmap API, including alpha.
  const hooks=registerHooks({resolve(id,ctx,next){
    if(id==='three')return {url:new URL('../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
    return next(id,ctx)
  }})
  t.after(()=>hooks.deregister())
  const {finishCast}=await import('../../../art-source/shelf-atlas/display-lab/floor/cast-finish.js')
  const previous={self:globalThis.self,createImageBitmap:globalThis.createImageBitmap}
  t.after(()=>Object.assign(globalThis,previous))
  globalThis.self=globalThis
  globalThis.createImageBitmap=async blob=>{
    assert(['image/png','image/webp'].includes(blob.type))
    const rgba=execFileSync('magick',[blob.type.slice(6)+':-','-depth','8','rgba:-'],
      {input:Buffer.from(await blob.arrayBuffer()),maxBuffer:5*1024*1024})
    assert.equal(rgba.length,1024*1024*4)
    return {width:1024,height:1024,rgba}
  }
  async function parse(bytes){
    const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
    const model=scene.getObjectByName('arc_welder')
    finishCast('arc_welder',approved.arc_welder,model.geometry,model.material)
    return model
  }
  const a=await parse(master),b=await parse(delivery)
  assert.deepEqual(a.geometry.index.array,b.geometry.index.array)
  const {doc}=unpack(master)
  const index=doc.meshes[0].primitives[0].indices
  assert(b.geometry.index.count>doc.accessors[index].count,'Arc sparks are attached')
  for(const key of Object.keys(a.geometry.attributes)){
    assert.deepEqual(a.geometry.attributes[key].array,b.geometry.attributes[key].array)
  }
  for(const key of ['map','normalMap','metalnessMap','roughnessMap','aoMap','emissiveMap']){
    const left=a.material[key],right=b.material[key]
    assert(left.image.rgba.equals(right.image.rgba),key)
    for(const prop of ['name','flipY','colorSpace','minFilter','magFilter','wrapS','wrapT']){
      assert.equal(left[prop],right[prop])
    }
  }

  const serve=openModelCache(out)
  const server=createServer((req,res)=>{
    if(!serve(req,res,file))res.end(master)
  })
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  function get(method='GET',headers={}){
    return new Promise((resolve,reject)=>{
      request({host:'127.0.0.1',port:server.address().port,method,headers},res=>{
        const chunks=[]
        res.on('data',b=>chunks.push(b))
        res.on('end',()=>resolve({code:res.statusCode,headers:res.headers,body:Buffer.concat(chunks)}))
      }).on('error',reject).end()
    })
  }
  const plain=await get('GET',{'accept-encoding':'br, zstd;q=0'})
  assert(plain.body.equals(delivery))
  assert.equal(plain.headers.vary,'Accept-Encoding')
  assert.equal(plain.headers['content-encoding'],undefined)
  const head=await get('HEAD')
  assert.equal(head.body.length,0)
  assert.equal(Number(head.headers['content-length']),delivery.length)
  const accept={'accept-encoding':'gzip, br, zstd'}
  const compressed=await get('GET',accept)
  assert.equal(compressed.headers['content-encoding'],'zstd')
  assert.notEqual(compressed.headers.etag,plain.headers.etag)
  assert(zstdDecompressSync(compressed.body).equals(delivery))
  assert.equal((await get('GET',{...accept,'if-none-match':compressed.headers.etag})).code,304)
  writeFileSync(target,damaged)
  assert((await get()).body.equals(master),'changed derivative falls back to original')
  entry.source.sha256='0'.repeat(64)
  writeFileSync(join(out,'index.json'),JSON.stringify({version:1,entries}))
  const stale=openModelCache(out)
  assert.equal(stale({headers:accept},{setHeader(){}},file),false,'outdated cache misses')
  assert(readFileSync(file).equals(master))
})
