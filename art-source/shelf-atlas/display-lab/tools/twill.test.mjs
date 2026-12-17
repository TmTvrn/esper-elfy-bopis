import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Scene,Vector3}=await import('three')
const {skyRay}=await import('../floor/sky-ray.js')
hooks.deregister()

function twill(){
  const scene=new Scene(),tick=skyRay(scene)
  const mesh=scene.getObjectByName('Abyss sky ray')
  assert.equal(scene.children.length,1)
  assert.ok(mesh.isMesh&&!Array.isArray(mesh.material))
  const {position,color}=mesh.geometry.attributes
  const point=i=>new Vector3().fromBufferAttribute(position,i)
  return {mesh,tick,position,color,point}
}

test('Twill parks in a complete initial pose and repeats without drift after 22 seconds',()=>{
  const {mesh,tick,position,color}=twill()
  assert.ok(mesh.geometry.index.count<6000*3)
  assert.equal(mesh.geometry.groups.length,0)
  assert.equal(color.count,position.count)
  const snapshot=()=>[mesh.position.clone(),mesh.quaternion.clone(),position.array.slice(),color.array.slice()]
  const parked=snapshot()
  tick(2.25)
  assert.notDeepEqual(color.array,parked[3])
  tick(22)
  assert.deepEqual(snapshot(),parked)
  tick(1.25)
  const motion=snapshot()
  tick(12.7)
  tick(23.25)
  assert.deepEqual(snapshot(),motion)
})

test('each harp swings about its own shoulder and the three pairs stroke in order',()=>{
  const {tick,position,point}=twill()
  const tips=[]
  for(const side of [-1,1]){
    for(const [x,z,region] of [[.27,.254,t=>t>.54],[.328,-.12,t=>Math.abs(t)<.38],[.23,-.464,t=>t<-.74]]){
      const shoulder=new Vector3(side*x,0,z)
      let tip
      for(let i=0;i<position.count;i++){
        if(!region(position.getZ(i))||side*position.getX(i)<.84)continue
        if(tip===undefined||side*(position.getX(i)-position.getX(tip))>0)tip=i
      }
      assert.notEqual(tip,undefined)
      tips.push({tip,shoulder,length:point(tip).distanceTo(shoulder),low:Infinity,high:-Infinity})
    }
  }
  for(let frame=0;frame<=88;frame++){
    const time=frame*.05
    tick(time)
    for(const t of tips){
      const p=point(t.tip)
      assert.ok(Math.abs(p.distanceTo(t.shoulder)-t.length)<1e-5)
      t.low=Math.min(t.low,p.y)
      if(p.y>t.high){t.high=p.y;t.peak=time}
    }
  }
  for(const [i,t] of tips.entries()){
    assert.ok(t.high-t.low>.55)
    if(i%3)assert.ok(t.peak-tips[i-1].peak>.45&&t.peak-tips[i-1].peak<.8)
  }
})

test('the moving harps and tail stay inside the culling sphere, with solid outward shells',()=>{
  const {mesh,tick,position,color,point}=twill()
  const {index,boundingSphere}=mesh.geometry
  const neighbors=Array.from({length:position.count},()=>new Set())
  for(let j=0;j<index.count;j+=3){
    const [a,b,c]=index.array.subarray(j,j+3)
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      assert.ok(!neighbors[u].has(v),'repeated edge '+[u,v])
      neighbors[u].add(v)
    }
  }
  for(const [u,list] of neighbors.entries())for(const v of list){
    assert.ok(neighbors[v].has(u),'open edge '+[u,v])
  }
  for(const t of [0,1.6,2.57,3.29,13.25,16.7]){
    tick(t)
    assert.ok(color.array.every(n=>n>=0&&n<=1))
    const vertices=Array.from(neighbors.keys(),point)
    assert.ok(vertices.every(p=>boundingSphere.containsPoint(p)))
    const volume=vertices.map(()=>0)
    for(let i=0;i<index.count;i+=3){
      const [a,b,c]=index.array.subarray(i,i+3)
      const normal=vertices[b].clone().sub(vertices[a]).cross(vertices[c].clone().sub(vertices[a]))
      assert.ok(normal.lengthSq()>1e-13,'collapsed triangle '+i/3)
      volume[a]+=vertices[a].dot(normal)/6
    }
    const seen=new Set()
    for(const start of vertices.keys()){
      if(seen.has(start))continue
      const part=new Set([start])
      let total=0
      for(const i of part){
        seen.add(i)
        total+=volume[i]
        for(const v of neighbors[i])part.add(v)
      }
      assert.ok(total>0,'inward piece at '+start)
    }
  }
})
