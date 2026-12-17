import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {thimbleWall} from '../floor/thimble-wall.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Mesh,MeshBasicMaterial,Raycaster,Vector3}=await import('three')
const {peonyCast}=await import('../floor/peony-cast.js')
const {castGeometry}=await import('../floor/drippet.js')
hooks.deregister()

const g=peonyCast(),{position,color}=g.attributes
const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))

test('Gallery 736 keeps its packed fallback, scale and a lower triangle and vertex count',()=>{
  const file=readFileSync(new URL('../scenery/attic.glb',import.meta.url))
  const src=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
  const node=src.nodes.find(t=>t.extras?.model==='peony')
  const primitive=src.meshes[node.mesh].primitives[0]
  const packed=src.accessors[primitive.attributes.POSITION]
  const toy={userData:node.extras,geometry:{}}
  assert.equal(castGeometry(toy,true),toy.geometry)
  assert.deepEqual(castGeometry(toy).index.array,g.index.array)
  assert.ok(g.index.count<src.accessors[primitive.indices].count)
  assert.ok(position.count<packed.count)
  assert.equal(position.count,color.count)
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(color.array.every(c=>c>=0&&c<=1))
  const {min,max}=g.boundingBox
  assert.equal(min.y,0)
  assert.equal(min.x,-.5)
  assert.equal(max.x,.5)
  assert.equal(min.z,-max.z)
  const span=g.boundingBox.getSize(new Vector3()).toArray()
  const original=packed.max.map((v,i)=>(v-packed.min[i])/32767)
  for(const [i,d] of span.entries())assert.ok(Math.abs(d-original[i])<.02)
})

test('both leaf arms and all six flying petals are visible from the front and back',()=>{
  // The packed cast lost these sheets to backface culling. Sample the
  // blade centers and the elbows with the standard single-sided material.
  const toy=new Mesh(g,new MeshBasicMaterial()),ray=new Raycaster()
  for(const side of [-1,1]){
    for(const [x,y] of [[.21,.36],[.31,.41],[.31,.94],[.43,.8],[.43,.565]]){
      for(const z of [-1,1]){
        ray.set(new Vector3(side*x,y,z),new Vector3(0,0,-z))
        const [hit]=ray.intersectObject(toy)
        assert.ok(hit,'missing at '+[x*side,y,z])
        if(y>.5)assert.ok(color.getX(hit.face.a)>color.getY(hit.face.a))
        else assert.ok(color.getY(hit.face.a)>color.getX(hit.face.a))
      }
    }
  }
})

test('the eight roots land on each of the actual Thimblewood display stands',()=>{
  const noop=()=>{},mounts=[],stands=[],boxes=[]
  thimbleWall.build({
    art:noop,logo:noop,label:noop,ball:noop,
    figure(id,x,y,z,size,yaw){
      if(id==='peony')mounts.push({center:new Vector3(x,y,z),size,yaw})
    },
    box(x,y,z,w,h,d){
      boxes.push(new Box3().setFromCenterAndSize(new Vector3(x,y,z),new Vector3(w,h,d)))
    },
    put(kind,x,y,z,w,h,d,c,rx,ry,rz){
      if(kind==='rod'&&!rx&&!ry&&!rz)stands.push({x,z,w,d,top:y+h/2})
    }
  })
  assert.equal(mounts.length,2)
  for(const {center,size,yaw} of mounts){
    const world=points.map(p=>p.clone().multiplyScalar(size)
      .applyAxisAngle(new Vector3(0,1,0),yaw).add(center))
    const bounds=new Box3().setFromPoints(world)
    for(const box of boxes)assert.ok(!box.intersectsBox(bounds),'shelf at '+JSON.stringify(box))
    const stand=stands.find(t=>t.x===center.x&&center.y>=t.top&&center.y-t.top<.006)
    assert.ok(stand)
    const roots=world.filter(p=>p.y===center.y)
    assert.equal(roots.length,8)
    for(const p of roots)assert.ok(Math.hypot((p.x-stand.x)/stand.w,(p.z-stand.z)/stand.d)<.5)
  }
})

test('every folded sheet and solid closes with consistent winding and positive volume',()=>{
  const edges=new Set(),groups=points.map((_,i)=>i),volume=new Map(),parts=[]
  function root(i){
    while(i!==groups[i])i=groups[i]
    return i
  }
  for(let k=0;k<g.index.count;k+=3){
    const [a,b,c]=g.index.array.subarray(k,k+3)
    assert.ok(Math.max(a,b,c)<position.count)
    const cross=points[b].clone().sub(points[a]).cross(points[c].clone().sub(points[a]))
    assert.ok(cross.lengthSq()>1e-17,'collapsed triangle '+k/3)
    parts.push([a,points[a].dot(cross)/6])
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      const edge=u*points.length+v
      assert.ok(!edges.has(edge),'repeated directed edge '+[u,v])
      edges.add(edge)
      groups[root(v)]=root(u)
    }
  }
  for(const edge of edges){
    const u=Math.floor(edge/points.length),v=edge%points.length
    assert.ok(edges.has(v*points.length+u),'open edge '+[u,v])
  }
  for(const [id,d] of parts)volume.set(root(id),(volume.get(root(id))??0)+d)
  for(const [id,v] of volume)assert.ok(v>0,'inward shell at vertex '+id)
})
