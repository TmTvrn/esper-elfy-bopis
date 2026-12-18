// Shared checks for the solid, vertex-painted Gallery sculpts. The pack is
// the dimensional reference even for figures normalized across the arms.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {buildFloor} from '../floor/plan.js'
import {buildSite} from '../floor/site.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Color,Mesh,MeshBasicMaterial,Raycaster,Vector3}=await import('three')
const {castGeometry}=await import('../floor/drippet.js')
hooks.deregister()

export function castStudy(id,pack,{maxTriangles,includeGlass=false}={}){
  const file=readFileSync(new URL('../scenery/'+pack+'.glb',import.meta.url))
  const doc=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)))
  const parts=doc.nodes.filter(t=>t.extras?.model===id)
  const body=parts.find(t=>!t.extras.glass),glass=parts.find(t=>t.extras.glass)
  const toy={userData:body.extras,geometry:{}}
  const g=castGeometry(toy),{position,color}=g.attributes
  const points=Array.from({length:position.count},(_,i)=>new Vector3().fromBufferAttribute(position,i))
  const mesh=new Mesh(g,new MeshBasicMaterial()),ray=new Raycaster()

  function dimensions(t){
    assert.equal(castGeometry(toy,true),toy.geometry)
    if(includeGlass){
      assert.ok(glass,id+' has no packed glass')
      const clear={userData:glass.extras,geometry:{}}
      assert.equal(castGeometry(clear),null)
      assert.equal(castGeometry(clear,true),clear.geometry)
    }
    // The clear part can supply the highest or lowest point. Measure
    // both parts in the original pivot frame before comparing spans.
    let triangles=0,vertices=0
    const original=new Box3()
    for(const part of includeGlass?parts:[body]){
      const prim=doc.meshes[part.mesh].primitives[0]
      const source=doc.accessors[prim.attributes.POSITION]
      const scale=source.normalized?32767:1
      for(const bound of [source.min,source.max]){
        original.expandByPoint(new Vector3().fromArray(bound).divideScalar(scale))
      }
      triangles+=doc.accessors[prim.indices].count/3
      vertices+=source.count
    }
    assert.ok(g.index.count/3<=(maxTriangles??triangles-1))
    assert.ok(points.length<vertices)
    assert.equal(position.count,color.count)
    assert.ok(position.array.every(Number.isFinite))
    assert.ok(color.array.every(c=>c>=0&&c<=1))
    const bb=new Box3().setFromPoints(points)
    const {x,z}=bb.getCenter(new Vector3())
    assert.ok(Math.hypot(x,z,bb.min.y)<1e-6)
    const span=bb.getSize(new Vector3()).toArray()
    const expected=original.getSize(new Vector3()).toArray()
    for(const [i,d] of span.entries())assert.ok(Math.abs(d-expected[i])<.002)
    t.diagnostic(triangles+' → '+g.index.count/3+' triangles, '+vertices+' → '+position.count+' vertices')
  }
  function shells(t){
    assert.equal(new Set(points.map(p=>p.toArray().join())).size,points.length,'duplicate pole across shells')
    const edges=new Set(),links=points.map(()=>[]),volumes=points.map(()=>0)
    for(let j=0;j<g.index.count;j+=3){
      const [a,b,c]=g.index.array.subarray(j,j+3)
      const cross=points[b].clone().sub(points[a]).cross(points[c].clone().sub(points[a]))
      assert.ok(cross.lengthSq()>1e-18,'degenerate triangle '+j/3)
      volumes[a]+=points[a].dot(cross)/6
      for(const [u,v] of [[a,b],[b,c],[c,a]]){
        const key=u*points.length+v
        assert.ok(!edges.has(key),'repeated directed edge '+u+'/'+v)
        edges.add(key)
        links[u].push(v)
      }
    }
    const seen=new Set()
    let count=0
    for(const i of points.keys()){
      if(seen.has(i))continue
      let volume=0
      const group=new Set([i])
      for(const u of group){
        seen.add(u)
        volume+=volumes[u]
        for(const v of links[u]){
          assert.ok(edges.has(v*points.length+u),'open edge '+u+'/'+v)
          group.add(v)
        }
      }
      assert.ok(volume>0,'flat or inverted part at vertex '+i)
      count++
    }
    t.diagnostic(count+' closed shells')
  }
  // Keep (x,y) on the z=0 plane when sighting an opening at an angle.
  function surface(x,y,side=1,dx=0,dy=0){
    ray.set(new Vector3(x+side*dx,y+side*dy,side),new Vector3(-side*dx,-side*dy,-side).normalize())
    const [hit]=ray.intersectObject(mesh)
    if(!hit)return
    const {a,b,c}=hit.face
    const rgb=new Color(0)
    for(const i of [a,b,c])rgb.add(new Color().fromBufferAttribute(color,i))
    return {point:hit.point,color:rgb.multiplyScalar(1/3)}
  }
  function supports(){
    const {accents,decorate}=buildFloor()
    const feet=points.filter(p=>p.y===0)
    assert.ok(feet.length>=2)
    const mounts=accents.filter(p=>p.model===id)
    assert.ok(mounts.length)
    const surfaces=[]
    function put(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
      if(rx||rz||!['rod','box'].includes(type))return
      surfaces.push({x,y:y+h/2,z,w,d,ry,type})
    }
    const api={put,box:(...a)=>put('box',...a),label(){},ball(){},face(){}}
    buildSite(api)
    decorate(api)
    for(const mount of mounts){
      const local=surfaces.filter(p=>Math.abs(p.y-mount.y)<.008)
      for(const foot of feet){
        const point=foot.clone().multiplyScalar(mount.size).applyAxisAngle(new Vector3(0,1,0),mount.ry)
        point.add(new Vector3(mount.x,mount.y,mount.z))
        assert.ok(local.some(({x,z,w,d,ry,type})=>{
          const u=((point.x-x)*Math.cos(ry)-(point.z-z)*Math.sin(ry))/w
          const v=((point.x-x)*Math.sin(ry)+(point.z-z)*Math.cos(ry))/d
          return (type==='rod'?Math.hypot(u,v):Math.max(Math.abs(u),Math.abs(v)))<=.5
        }),'unsupported at '+point.toArray())
      }
    }
  }
  return {dimensions,shells,surface,supports,points,indices:g.index.array,includeGlass}
}
