import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve(id,ctx,next){
  return id==='three'?{url,shortCircuit:true}:next(id,ctx)
}})
const {PerspectiveCamera}=await import('three')
const {studyQueue}=await import('../floor/study-queue.js')
hooks.deregister()

function fixture(){
  const camera=new PerspectiveCamera(65,1.6,.1,150)
  const place=(z,size=.6)=>({x:0,y:0,z,size})
  const sites=new Map([
    ['rear',[place(6)]],['next',[place(2)]],['another',[place(4)]],
    ['small',[place(-24)]],['landmark',[place(-30,1.7)]],
    ['hero',[place(31)]],['partner',[place(-6)]],['twice',[place(33),place(-3)]],
    ['close',[place(-2)]],['third',[place(-4)]]
  ])
  const groups=[...sites.keys()].filter(k=>k!=='partner').map(k=>k==='hero'?[k,'partner']:[k])
  return {groups,sites,camera}
}

test('rank every copy with the full-size landmark and keep paired jobs atomic',async()=>{
  const {groups,sites,camera}=fixture()
  const calls=[],refresh=[]
  await studyQueue(groups,sites,()=>camera,async ids=>calls.push(ids),()=>refresh.push(calls.length))
  assert.deepEqual(calls.slice(0,5),[['close'],['twice'],['third'],['hero','partner'],['landmark']])
  assert.ok(calls.findIndex(ids=>ids[0]==='small')>5)
  assert.deepEqual(calls.flat().sort(),[...sites.keys()].sort())
  assert.equal(refresh.length,1)
})

test('turning the camera reprioritizes waiting studies without cancelling or duplicating requests',async()=>{
  const {groups,sites,camera}=fixture()
  const requests=[],waiting=[]
  let active=0,peak=0
  const jobs=studyQueue(groups,sites,()=>camera,async ids=>{
    requests.push(ids)
    peak=Math.max(peak,++active)
    await new Promise(resolve=>waiting.push(resolve))
    active--
  })
  assert.equal(requests.length,3)
  camera.lookAt(0,0,1)
  for(let i=0;i<groups.length;i++){
    waiting.shift()()
    await new Promise(resolve=>setImmediate(resolve))
  }
  await jobs
  assert.deepEqual(requests.slice(3,6),[['next'],['another'],['rear']])
  assert.equal(peak,3)
  assert.deepEqual(requests.flat().sort(),[...sites.keys()].sort())
})

test('an empty or camera-free install resolves, and explicit study failures propagate',async()=>{
  const noop=()=>assert.fail('no load when nothing is installed')
  await studyQueue([],new Map(),undefined,noop)
  const {groups,sites}=fixture()
  const calls=[]
  await studyQueue(groups,sites,undefined,async ids=>calls.push(ids))
  assert.deepEqual(calls,groups)
  await assert.rejects(studyQueue([['next']],sites,null,async()=>{throw Error('Missing study')}),/Missing study/)
})
