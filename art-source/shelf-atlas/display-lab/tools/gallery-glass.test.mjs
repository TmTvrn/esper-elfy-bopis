import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {galleryGlass} from '../floor/companion-casts.js'
import {buildFloor} from '../floor/plan.js'
import {casting} from './casting.mjs'
import {tour} from '../floor/tour.js'
import {cartEye} from '../floor/shot-framing.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {inspectionTarget,nearestExhibit} from '../floor/inspect.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hooks=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
  if(id.startsWith('three/addons/'))return {url:new URL(id.replace('three/addons/','examples/jsm/'),three).href,shortCircuit:true}
  return next(id,ctx)
}})
const {Scene,TextureLoader,Texture}=await import('three')
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
const {addCollectibles}=await import('../floor/collectibles.js')
const {createAim}=await import('../floor/figure-aim.js')
hooks.deregister()

const {accents,extras}=buildFloor()
const roster=casting()
const data=new Map(),packs=new Map()
const read=file=>readFileSync(new URL('../'+file,import.meta.url))
const hash=bytes=>createHash('sha256').update(bytes).digest('hex')
const parse=bytes=>new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const regs=Object.entries(galleryGlass)
for(const [id,{shelf}] of regs){
  const report=JSON.parse(read(shelf.slice(0,shelf.lastIndexOf('/')+1)+'metrics.json'))
  const {pack,packSHA256}=report.source
  const bytes=read(shelf)
  if(!packs.has(pack)){
    const source=read('scenery/'+pack)
    assert.equal(hash(source),packSHA256)
    const scene=(await parse(source)).scene
    packs.set(pack,scene.children.filter(o=>galleryGlass[o.userData.model]))
  }
  const original=packs.get(pack).filter(o=>o.userData.model===id)
  const nodes=(await parse(bytes)).scene.children
  data.set(id,{original,nodes})
  test(id+' uses the square reference and preserves both source poses and the combined glass envelope',()=>{
    assert.equal(report.id,id)
    assert.equal(report.square,'casting/refs/'+id+'.jpg')
    assert.equal(hash(read(report.square)),report.referenceSHA256)
    assert.equal(hash(bytes),report.study.sha256)
    assert.deepEqual(nodes.map(o=>o.userData),original.map(o=>o.userData))
    assert.deepEqual(nodes.map(o=>o.userData.glass),[false,true])
    const lower=[Infinity,Infinity,Infinity],upper=lower.map(n=>-n)
    for(const [i,o] of nodes.entries()){
      assert.equal(o.name,original[i].name)
      assert.ok(o.matrix.equals(original[i].matrix))
      const {index,attributes:{position,color}}=o.geometry
      assert.ok(position.normalized&&position.array instanceof Int16Array)
      assert.ok(color.normalized&&color.array instanceof Uint8Array&&color.itemSize===4)
      assert.equal(index.count/3,i?report.study.glass:report.study.opaque)
      // Positions may be padded to four shorts per vertex.
      for(let j=0;j<position.count;j++)for(let axis=0;axis<3;axis++){
        const value=Math.round(position.getComponent(j,axis)*32767)
        lower[axis]=Math.min(lower[axis],value)
        upper[axis]=Math.max(upper[axis],value)
      }
    }
    assert.deepEqual([lower,upper],report.source.bounds)
  })
}

test('one request supplies both layers to every display and the hand, or both fall back together',async t=>{
  const requests=[]
  let bad
  t.mock.method(console,'warn',()=>{})
  t.mock.method(TextureLoader.prototype,'loadAsync',async()=>new Texture({width:1,height:1}))
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    const scene=new Scene()
    for(const [file,nodes] of packs)if(url.includes('/scenery/'+file)){
      for(const node of nodes)scene.add(node.clone())
    }
    for(const [id,{shelf}] of regs)if(url.endsWith(shelf)){
      requests.push(id)
      for(const part of data.get(id).nodes.toReversed())scene.add(part.clone())
      if(bad===id)scene.children.pop()
    }
    return {scene}
  })
  globalThis.document={querySelector:s=>({content:s.includes('lab-companions')?[...data.keys()].join(','):''})}
  t.after(()=>{delete globalThis.document})
  for(const mode of ['normal','partial','original']){
    const aim=createAim(extras),scene=new Scene(),pickups=new Set()
    bad=mode==='partial'?regs[0][0]:undefined
    requests.length=0
    await addCollectibles(scene,accents,()=>{},null,[],{
      register(node,id,items){
        if(!data.has(id))return
        pickups.add(node)
        aim.register(node,id,items)
      },
      detail:id=>assert.fail(id+' should use the same edition in hand')
    },mode)
    assert.deepEqual(requests.sort(),mode==='original'?[]:[...data.keys()].sort())
    for(const [id,{original,nodes}] of data){
      const expected=bad===id||mode==='original'?original:nodes
      const roots=scene.children.filter(child=>child.name===id+' display')
      const sites=accents.filter(item=>item.model===id)
      assert.equal(roots.reduce((n,r)=>n+r.children[0].count,0),sites.length)
      assert.ok(roots.length)
      for(const {children} of roots){
        assert.equal(children.length,2)
        assert.equal(children[0].instanceMatrix,children[1].instanceMatrix)
        for(const [i,m] of children.entries()){
          assert.ok(pickups.has(m))
          assert.equal(m.geometry,expected[i].geometry)
          assert.equal(m.material.transparent,i===1)
          assert.equal(m.material.depthWrite,i===0)
        }
      }
      const report=JSON.parse(read(galleryGlass[id].shelf.replace(/[^/]+$/,'metrics.json')))
      const keys=roster.find(r=>r.id===id).sites.filter(s=>s.pickable).map(s=>s.key)
      assert.ok(keys.length)
      for(const key of keys)for(const eye of [cartEye,PLAYER.eyeHeight]){
        const stop=tour.find(s=>s.key===key)
        assert.ok(stop,key)
        const ray=aim.focus(stop,id,eye,(view,hit)=>nearestExhibit(inspectionTarget(extras,view,eye,true),hit)===hit)
        assert.ok(ray,report.name+' @ '+stop.key)
        assert.equal(aim.hit({...stop,...ray},eye)?.model,id)
      }
    }
  }
})
