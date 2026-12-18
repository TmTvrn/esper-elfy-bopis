import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {batchMesh,checkMesh} from './batch-mesh.mjs'
import {approved,cabinetPair,vendors,vendorSculpts5} from '../floor/cabinet-casts.js'

const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {finishCast}=await import('../floor/cast-finish.js')
hook.deregister()

const hashes={
  ring_matron:'baef8f287389d515',redline_lurker:'e88bea2562e3d76a',viper_diva:'71ed229957224998',
  jelly_gardener:'72de16594c82700f',wickerwight:'333d2afa42d5180d',jelly_diva:'f7cb2007d2cf8a7f',
  palm_sentinel:'cce3fda20f99f4f3',apron_ghoul:'0151551cd8efbafb',grin_wraith:'93b36a954041841d'
}

test('vendor groups are disjoint and each comparison leaves other installed casts alone',()=>{
  const ids=Object.values(vendors).flatMap(files=>Object.keys(files))
  assert.equal(new Set(ids).size,ids.length)
  assert.deepEqual(Object.keys(vendorSculpts5).sort(),Object.keys(hashes).sort())
  for(const [query,files] of Object.entries(vendors)){
    assert.deepEqual(cabinetPair(query,false),files)
    assert.deepEqual(cabinetPair(query,false,['roe']),{...files,roe:approved.roe})
  }
  assert.deepEqual(cabinetPair(null,false,['apron_ghoul']),{apron_ghoul:vendorSculpts5.apron_ghoul})
})

for(const [id,file] of Object.entries(vendorSculpts5))test(id+' keeps its raw study, UVs and triangle count',()=>{
  assert.equal(approved[id],file)
  const data=readFileSync(new URL('../studies/neon/'+file,import.meta.url))
  assert.equal(createHash('sha256').update(data).digest('hex').slice(0,16),hashes[id])
  const model=batchMesh(data,id)
  if(id==='ring_matron')assert.throws(()=>checkMesh(model),/duplicate directed edge at triangle 3068/)
  else checkMesh(model)
  const g=new T.BufferGeometry().setIndex(model.indices)
  g.setAttribute('position',new T.Float32BufferAttribute(model.pos.flat(),3))
  g.setAttribute('normal',new T.Float32BufferAttribute(model.normals.flat(),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(model.uv.flat(),2))
  const m=new T.MeshStandardMaterial()
  finishCast(id,file,g,m,'vendor5')
  assert.equal(m.vertexColors,false)
  assert.deepEqual(Array.from(g.attributes.position.array),model.pos.flat())
  assert.deepEqual(Array.from(g.index.array),model.indices)
  finishCast(id,file,g,m,'vendor4')
  assert.equal(m.vertexColors,true)
  const {color,position,uv}=g.attributes
  assert.equal(color.count,position.count)
  assert.ok(color.array.every(v=>v>0&&Number.isFinite(v)))
  assert.deepEqual(Array.from(uv.array),model.uv.flat())
  assert.equal(g.index.count,model.indices.length)
  let reversed=0
  for(let k=0;k<g.index.count;k+=3)if(g.index.getX(k)!==model.indices[k])reversed++
  assert.equal(reversed,id==='apron_ghoul'?2854:id==='ring_matron'?32:0)
  const points=Array.from(position.array)
  const range=(lo,hi,axis)=>Array.from({length:hi-lo},(_,i)=>position.getComponent(lo+i,axis))
  if(id==='apron_ghoul'){
    // Raised hand at the left, one foot on the base, the other in midstep.
    assert.ok(Math.max(...range(3006,3198,0))<-.21)
    assert.ok(Math.abs(Math.min(...range(3634,3792,1)))<1e-6)
    assert.ok(Math.min(...range(3901,4061,1))>.045)
  }else if(id==='jelly_diva'){
    // Five bubbles swing with the bell. The circumference around the torso
    // is unchanged and so are all pairwise distances inside the sleeve.
    const point=i=>new T.Vector3().fromBufferAttribute(position,i)
    for(const [a,b] of [[869,1002],[2138,2650],[2436,2479],[2522,2565],[2565,2608]]){
      const before=new T.Vector3(...model.pos[a]).distanceTo(new T.Vector3(...model.pos[b]))
      assert.ok(Math.abs(point(a).distanceTo(point(b))-before)<1e-6)
    }
    assert.notDeepEqual(points,model.pos.flat())
  }else assert.deepEqual(points,model.pos.flat())
})
