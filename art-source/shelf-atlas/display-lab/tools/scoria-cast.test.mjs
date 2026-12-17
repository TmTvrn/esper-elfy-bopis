import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {forgeWall} from '../floor/forge-wall.js'
import {tour} from '../floor/tour.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Mesh,MeshBasicMaterial,Raycaster,Vector3}=await import('three')
const {castGeometry}=await import('../floor/drippet.js')
hook.deregister()

const file=readFileSync(new URL('../scenery/station.glb',import.meta.url))
const src=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
const node=src.nodes.find(n=>n.extras?.model==='magma_ladler')
const toy={userData:node.extras,geometry:{}}
const g=castGeometry(toy),{position,color}=g.attributes
const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
const up=new Vector3(0,1,0),noop=()=>{},mounts=[],parts=[]
function put(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
  if(!rx&&!ry&&!rz)parts.push({kind,x,y,z,w,h,d,top:y+h/2})
}
forgeWall.build({put,box:(...p)=>put('box',...p),art:noop,logo:noop,label:noop,ball:noop,
  figure(id,x,y,z,size,yaw){
    if(id===node.extras.model)mounts.push({center:new Vector3(x,y,z),size,yaw})
  }
})

test('Gallery 51 keeps its packed fallback, height and span at a lower mesh cost',()=>{
  const primitive=src.meshes[node.mesh].primitives[0]
  const original=src.accessors[primitive.attributes.POSITION]
  assert.equal(castGeometry(toy,true),toy.geometry)
  assert.ok(g.index.count<.75*src.accessors[primitive.indices].count)
  assert.ok(position.count<.4*original.count)
  assert.equal(color.count,position.count)
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(color.array.every(c=>c>=0&&c<=1))
  const {min,max}=g.boundingBox
  assert.equal(min.y,0)
  assert.ok(Math.abs(max.y-original.max[1]/32767)<.005)
  assert.equal(min.x,-.5)
  assert.equal(max.x,.5)
  assert.equal(min.z,-max.z)
  assert.ok(max.z<=original.max[2]/32767)
})

test('both feet fit on each mount and the outstretched ladle feeds the existing stream',()=>{
  assert.equal(mounts.length,2)
  const feet=points.filter(p=>p.y===0)
  for(const side of [-1,1])assert.ok(feet.filter(p=>side*(p.x+.125)>.1).length>4)
  const stream=parts.find(p=>p.kind==='bulb'&&p.h>.7&&p.w<.1)
  assert.ok(stream)
  for(const {center,size,yaw} of mounts){
    const local=p=>p.clone().multiplyScalar(size).applyAxisAngle(up,yaw).add(center)
    const cast=points.map(local),bounds=new Box3().setFromPoints(cast)
    assert.ok(bounds.min.z>0&&bounds.max.z<forgeWall.depth)
    const stand=parts.find(p=>Math.abs(center.y-p.top)<.001&&Math.abs(center.x-p.x)<p.w/2)
    assert.ok(stand)
    for(const p of feet.map(local)){
      const x=Math.abs(p.x-stand.x)/stand.w,z=Math.abs(p.z-stand.z)/stand.d
      assert.ok((stand.kind==='rod'?Math.hypot(x,z):Math.max(x,z))<.5)
    }
    if(size<1){
      // The boxed ladle must fit between the tray cheeks and below the shelf.
      assert.ok(bounds.min.x>stand.x-stand.w/2+.055&&bounds.max.x<stand.x+stand.w/2-.055)
      assert.ok(bounds.max.y<1.373)
    }else{
      const tip=new Vector3(stream.x,stream.top-.02,stream.z)
      assert.ok(cast.some(p=>p.distanceTo(tip)<.008),'gap between pour and pot')
    }
  }
})

test('the white-hot throat shows between the teeth from the aisle, cart and first held view',()=>{
  const hero=mounts.find(m=>m.size>1)
  const stop=tour.find(t=>t.key===forgeWall.key)
  const eyes=[cartEye,1.65].map(y=>new Vector3(forgeWall.x-stop.x,y,forgeWall.z-stop.z)
    .sub(hero.center).applyAxisAngle(up,-hero.yaw).divideScalar(hero.size))
  const core=new Vector3(-.097,.734,.135)
  eyes.push(new Vector3(0,0,1).applyAxisAngle(new Vector3(1,0,0),-.105).applyAxisAngle(up,.31).add(core))
  const mesh=new Mesh(g,new MeshBasicMaterial())
  for(const eye of eyes){
    const ray=new Raycaster(eye,core.clone().sub(eye).normalize())
    const [hit]=ray.intersectObject(mesh)
    assert.ok(hit&&hit.point.distanceTo(core)<.015)
    assert.ok(color.getX(hit.face.a)>.95&&color.getY(hit.face.a)>.8)
  }
})

test('all basalt plates, iron links, pleats and lava strands are closed outward shells',()=>{
  const edges=points.map(()=>new Set()),volume=points.map(()=>0)
  for(let i=0;i<g.index.count;i+=3){
    const [a,b,c]=g.index.array.subarray(i,i+3)
    const normal=points[b].clone().sub(points[a]).cross(points[c].clone().sub(points[a]))
    assert.ok(normal.lengthSq()>1e-16,'degenerate triangle '+i/3)
    volume[a]+=points[a].dot(normal)/6
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      assert.ok(!edges[u].has(v),'repeated oriented edge')
      edges[u].add(v)
    }
  }
  const visited=new Set()
  for(const i of edges.keys()){
    if(visited.has(i))continue
    const shell=new Set([i])
    let sum=0
    for(const u of shell){
      visited.add(u)
      sum+=volume[u]
      for(const v of edges[u]){
        assert.ok(edges[v].has(u),'open seam at '+u)
        shell.add(v)
      }
    }
    assert.ok(sum>0,'inward shell at '+i)
  }
})
