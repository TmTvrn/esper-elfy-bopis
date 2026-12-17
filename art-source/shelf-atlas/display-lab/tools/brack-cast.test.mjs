import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {abyssWall} from '../floor/abyss-wall.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Mesh,MeshBasicMaterial,Vector3,Raycaster}=await import('three')
const {brackCast}=await import('../floor/brack-cast.js')
const {castGeometry}=await import('../floor/drippet.js')
hook.deregister()

const g=brackCast(),{position,color}=g.attributes,up=new Vector3(0,1,0)
const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
const mounts=[],stands=[],boxes=[],noop=()=>{}
abyssWall.build({
  ball:noop,art:noop,logo:noop,label:noop,
  figure(id,x,y,z,size,yaw){
    if(id==='brack')mounts.push({center:new Vector3(x,y,z),size,yaw})
  },
  box(x,y,z,w,h,d){
    boxes.push(new Box3().setFromCenterAndSize(new Vector3(x,y,z),new Vector3(w,h,d)))
  },
  put(kind,x,y,z,w,h,d,c,rx,ry,rz){
    if(kind==='rod'&&!rx&&!ry&&!rz)stands.push({x,z,w,d,top:y+h/2})
  }
})

test('Gallery 755 retains its original scale and a lighter cast in both Abyss Club sets',()=>{
  const file=readFileSync(new URL('../scenery/loop.glb',import.meta.url))
  const src=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
  const node=src.nodes.find(t=>t.extras?.model==='brack')
  const primitive=src.meshes[node.mesh].primitives[0]
  const packed=src.accessors[primitive.attributes.POSITION]
  const toy={userData:node.extras,geometry:{}}
  assert.equal(castGeometry(toy,true),toy.geometry)
  assert.deepEqual(castGeometry(toy).index.array,g.index.array)
  assert.ok(g.index.count<.75*src.accessors[primitive.indices].count)
  assert.ok(position.count<.35*packed.count)
  assert.equal(position.count,color.count)
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(color.array.every(c=>c>=0&&c<=1))
  const {min,max}=g.boundingBox
  assert.equal(min.y,0)
  assert.ok(Math.abs(max.y-packed.max[1]/32767)<.01)
  assert.equal(min.x,-.5)
  assert.equal(max.x,.5)
  assert.equal(min.z,-max.z)
  assert.ok(max.z<=packed.max[2]/32767)
})

test('each foot fits on both the big reef plinth and the smaller boxed stand',()=>{
  assert.equal(mounts.length,2)
  const feet=points.filter(p=>p.y===0)
  for(const x of [-1,1])for(const z of [-1,1]){
    assert.ok(feet.filter(p=>x*p.x>.09&&z*p.z>.09).length>=3)
  }
  for(const {center,size,yaw} of mounts){
    const place=p=>p.clone().multiplyScalar(size).applyAxisAngle(up,yaw).add(center)
    const bounds=new Box3().setFromPoints(points.map(place))
    for(const box of boxes)assert.ok(!box.intersectsBox(bounds),'frame at '+JSON.stringify(box))
    const base=stands.find(t=>Math.abs(t.x-center.x)<.04&&center.y>=t.top&&center.y-t.top<.007)
    assert.ok(base)
    for(const p of feet.map(place)){
      assert.ok(Math.hypot((p.x-base.x)/base.w,(p.z-base.z)/base.d)<.5)
    }
  }
})

test('the waterline leaves both eyes and smile visible from the aisle and in hand',()=>{
  const toy=new Mesh(g,new MeshBasicMaterial()),ray=new Raycaster()
  // The walking camera is 1.62 m above this floor, centered on the reef.
  // Bring each view into Brack's local space before tracing to his face.
  for(const {center,size,yaw} of [...mounts,{}]){
    const eye=center?new Vector3(0,1.62,6.99).sub(center).applyAxisAngle(up,-yaw).divideScalar(size):null
    for(const x of [-.114,0,.114]){
      const target=new Vector3(x,x?.517:.447,x?0:.095)
      const start=eye??target.clone().add(new Vector3(.32,.11,1))
      ray.set(start,target.clone().sub(start).normalize())
      const [hit]=ray.intersectObject(toy)
      assert.ok(hit&&hit.point.distanceTo(target)<.03,'hidden feature at '+x)
      const {a,b,c}=hit.face
      for(const i of [a,b,c]){
        assert.ok(color.getX(i)<.02&&color.getZ(i)>color.getY(i))
        assert.ok(x?color.getY(i)<.08:color.getY(i)>.06)
      }
    }
  }
})

test('the basin, crest and fittings have closed, outward-facing surfaces',()=>{
  const neighbors=points.map(()=>new Set()),volume=points.map(()=>0)
  for(let k=0;k<g.index.count;k+=3){
    const [a,b,c]=g.index.array.subarray(k,k+3)
    assert.ok(Math.max(a,b,c)<position.count)
    const n=points[b].clone().sub(points[a]).cross(points[c].clone().sub(points[a]))
    assert.ok(n.lengthSq()>1e-17,'collapsed triangle '+k/3)
    volume[a]+=points[a].dot(n)/6
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      assert.ok(!neighbors[u].has(v),'repeated edge '+[u,v])
      neighbors[u].add(v)
    }
  }
  const seen=new Set()
  for(const start of points.keys()){
    if(seen.has(start))continue
    const part=new Set([start])
    let total=0
    for(const u of part){
      seen.add(u)
      total+=volume[u]
      for(const v of neighbors[u]){
        assert.ok(neighbors[v].has(u),'open edge '+[u,v])
        part.add(v)
      }
    }
    assert.ok(total>0,'inward piece at vertex '+start)
  }
})
