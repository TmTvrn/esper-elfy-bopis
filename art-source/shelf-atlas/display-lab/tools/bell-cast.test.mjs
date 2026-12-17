import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {midnightEnd} from '../floor/haunt-ends.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Vector3,Box3}=await import('three')
const {bellCast}=await import('../floor/bell-cast.js')
const {castGeometry}=await import('../floor/drippet.js')
hooks.deregister()

const g=bellCast(),{position,color}=g.attributes
const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))

test('Gallery 4 retains its original pack and uses less than half its submitted faces',()=>{
  const file=readFileSync(new URL('../scenery/loop.glb',import.meta.url))
  const src=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
  const node=src.nodes.find(t=>t.extras?.model==='bell_crawler')
  const primitive=src.meshes[node.mesh].primitives[0]
  const toy={userData:node.extras,geometry:{}}
  assert.equal(castGeometry(toy,true),toy.geometry)
  assert.deepEqual(castGeometry(toy).index.array,g.index.array)
  assert.ok(g.index.count*2<src.accessors[primitive.indices].count)
  assert.equal(position.count,color.count)
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(color.array.every(c=>c>=0&&c<=1))
  const {min,max}=g.boundingBox
  assert.equal(min.y,0)
  assert.equal(min.x,-.5)
  assert.equal(max.x,.5)
  assert.equal(min.z,-max.z)
  assert.ok(max.z<=.3604)
  assert.ok(max.y>.8&&max.y<.95)
})

test('the taller bell fits between the real lantern shelves and all four hands rest level',()=>{
  const boxes=[]
  let mount
  const noop=()=>{}
  midnightEnd({
    art:noop,put:noop,logo:noop,ball:noop,
    box(x,y,z,w,h,d){boxes.push(new Box3().setFromCenterAndSize(new Vector3(x,y,z),new Vector3(w,h,d)))},
    figure(id,x,y,z,size,yaw){if(id==='bell_crawler')mount={center:new Vector3(x,y,z),size,yaw}}
  })
  const {center,size,yaw}=mount
  const bounds=new Box3().setFromPoints(points.map(p=>
    p.clone().multiplyScalar(size).applyAxisAngle(new Vector3(0,1,0),yaw).add(center)))
  for(const box of boxes)assert.ok(!box.intersectsBox(bounds),'intersects '+JSON.stringify(box))
  const [base,lid]=boxes.filter(b=>b.min.x<bounds.min.x&&b.max.x>bounds.max.x&&
    b.min.z<bounds.min.z&&b.max.z>bounds.max.z&&b.min.y>.49)
  assert.ok(bounds.min.y>=base.max.y&&bounds.min.y-base.max.y<.002)
  assert.ok(lid.min.y-bounds.max.y>.03)
  for(const x of [-1,1])for(const z of [-1,1]){
    assert.ok(points.some(p=>p.y===0&&x*p.x>.12&&z*p.z>.10),'foot at '+[x,z])
  }
})

test('each closed piece has consistently wound faces, nonzero area and positive volume',()=>{
  const edges=new Map(),groups=points.map((_,i)=>i),volume=new Map()
  function root(i){
    while(i!==groups[i])i=groups[i]
    return i
  }
  const faces=[]
  for(let k=0;k<g.index.count;k+=3){
    const [a,b,c]=g.index.array.subarray(k,k+3)
    assert.ok(Math.max(a,b,c)<position.count)
    const cross=points[b].clone().sub(points[a]).cross(points[c].clone().sub(points[a]))
    assert.ok(cross.lengthSq()>1e-17,'collapsed face '+k/3)
    faces.push([a,points[a].dot(cross)/6])
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      const key=Math.min(u,v)+'/'+Math.max(u,v)
      if(!edges.has(key))edges.set(key,[])
      edges.get(key).push(u<v?1:-1)
      groups[root(v)]=root(u)
    }
  }
  for(const [key,list] of edges)assert.ok(list.length===2&&list[0]!==list[1],key)
  for(const [a,v] of faces)volume.set(root(a),(volume.get(root(a))??0)+v)
  for(const [id,v] of volume)assert.ok(v>0,'inward shell at vertex '+id)
})

// Check the physical gesture of the chains. Each link has a five-sided
// wire around eight corners. Its centerline must pass through the disk
// of the next ring once. Two crossings in opposite directions cancel.
test('the crown carries two chains of eight interlocking rings',()=>{
  const neighbors=points.map(()=>[])
  for(let i=0;i<g.index.count;i+=3){
    const [a,b,c]=g.index.array.subarray(i,i+3)
    neighbors[a].push(b)
    neighbors[b].push(c)
    neighbors[c].push(a)
  }
  const seen=new Set(),loops=[]
  for(const start of points.keys()){
    if(seen.has(start))continue
    const shell=new Set([start])
    for(const i of shell){
      seen.add(i)
      for(const v of neighbors[i])shell.add(v)
    }
    const ids=[...shell].sort((a,b)=>a-b)
    const faces=ids.reduce((n,i)=>n+neighbors[i].length,0)/3
    if(ids.length-faces/2!==0)continue // Euler characteristic of a torus
    assert.equal(ids.length,40)
    loops.push(Array.from({length:8},(_,j)=>
      ids.slice(5*j,5*j+5).reduce((p,i)=>p.add(points[i]),new Vector3()).multiplyScalar(.2)))
  }
  assert.equal(loops.length,16)
  function linked(a,b){
    const normal=a[2].clone().sub(a[0]).cross(a[6].clone().sub(a[0])).normalize()
    const dist=p=>normal.dot(p.clone().sub(a[0]))
    let turns=0
    for(const [i,p] of b.entries()){
      const q=b[(i+1)%b.length],s=dist(p),t=dist(q)
      if(s*t>=0)continue
      const hit=p.clone().lerp(q,s/(s-t))
      if(a.every((u,j)=>a[(j+1)%a.length].clone().sub(u).cross(hit.clone().sub(u)).dot(normal)>0))
        turns+=Math.sign(s)
    }
    return Math.abs(turns)
  }
  for(let i=0;i<loops.length;i++)for(let j=i+1;j<loops.length;j++){
    assert.equal(linked(loops[i],loops[j]),+(j===i+1&&j!==8),'links '+[i,j])
  }
})
