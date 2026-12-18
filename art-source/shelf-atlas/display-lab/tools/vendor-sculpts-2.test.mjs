// Direct audit of the second vendor exports, their local repairs, support
// surfaces and Orbitot’s two-part fallback. batch-casts covers the complete
// floor, pickup rays, closed meshes and self-intersection checks.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {batchMesh,checkMesh} from './batch-mesh.mjs'
import {cabinetPair,vendorSculpts2} from '../floor/cabinet-casts.js'
import {skyWalls} from '../floor/sky-walls.js'
import {inventWall} from '../floor/invent-wall.js'
import {puzzleWall} from '../floor/puzzle-wall.js'
import {splashWall} from '../floor/splash-wall.js'
import {prismWall} from '../floor/prism-wall.js'
import {theaterWall} from '../floor/theater-wall.js'

const hook=registerHooks({resolve(id,ctx,next){
  const file=id==='three'?'build/three.module.js':id==='three/addons/loaders/GLTFLoader.js'?'examples/jsm/loaders/GLTFLoader.js':null
  if(file)return {url:new URL('../../../../game/node_modules/three/'+file,import.meta.url).href,shortCircuit:true}
  return next(id,ctx)
}})
const {finishVendorSculpt2:finish}=await import('../floor/vendor-sculpt-2-finish.js')
const {addCollectibles}=await import('../floor/collectibles.js')
hook.deregister()

// The edits rely on exact vertex ranges and UV coordinates. Recheck these
// with the Gallery and at each mount whenever an artist revises the files.
const hashes={
  goggle_strider:'d405152b669e2a2c',maw_chest:'ac6783670cdd7521',patchgrowl:'f8762302c596a30f',
  drip_harpist:'20c3a95c1534f185',prism_titan:'60ddc701fdb7aed1',lanterngrin:'d6c5110c99f4b571',
  orbitot:'b3108ed34478e659'
}
const faults={
  maw_chest:/duplicate directed edge at triangle 18$/,
  prism_titan:/duplicate directed edge at triangle 2520$/,
  drip_harpist:/UV overlap at triangles 2039, 2364$/
}
const read=path=>readFileSync(new URL(path,import.meta.url))
const raw=new Map()
function load(id){
  const {indices,pos,normals,uv}=raw.get(id)
  const geometry=new T.BufferGeometry().setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos.flat(),3))
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals.flat(),3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv.flat(),2))
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial())
  mesh.name=id
  return mesh
}
for(const [id,hash] of Object.entries(hashes)){
  const data=read('../studies/neon/'+vendorSculpts2[id])
  raw.set(id,batchMesh(data,id,{unlitEmission:id==='patchgrowl'}))
  test(id+' preserves the reviewed GLB and repairs only the affected faces and UVs',()=>{
    assert.equal(createHash('sha256').update(data).digest('hex').slice(0,16),hash)
    const original=raw.get(id),{geometry:g,material}=load(id)
    if(faults[id])assert.throws(()=>checkMesh(original),faults[id])
    else checkMesh(original)
    finish(id,g,material)
    const {uv,position,normal,color}=g.attributes
    assert.equal(color.count,position.count)
    assert.ok(material.vertexColors&&color.array.every(k=>Number.isFinite(k)&&k>0))
    const rows=a=>Array.from({length:a.count},(_,i)=>Array.from(a.array.slice(i*a.itemSize,(i+1)*a.itemSize)))
    const adjusted={indices:Array.from(g.index.array),pos:rows(position),normals:rows(normal),uv:rows(uv)}
    assert.equal(checkMesh(adjusted).triangles,original.indices.length/3)
    const reversed=adjusted.indices.filter((v,i)=>v!==original.indices[i]).length/2
    assert.equal(reversed,({maw_chest:8,prism_titan:16})[id]??0)
    const moved=adjusted.uv.filter(([u,v],i)=>u!==original.uv[i][0]||v!==original.uv[i][1])
    assert.equal(moved.length,id==='drip_harpist'?3:0)
    if(faults[id])assert.throws(()=>finish(id,g,material),/Unexpected/)
  })
}

const pack=read('../scenery/collectibles.glb')
const {scene:packed}=await new GLTFLoader().parseAsync(pack.buffer.slice(pack.byteOffset,pack.byteOffset+pack.byteLength),'')
const walls={goggle_strider:inventWall,maw_chest:puzzleWall,drip_harpist:splashWall,prism_titan:prismWall,
  patchgrowl:skyWalls.find(w=>w.key==='patchwork'),orbitot:skyWalls.find(w=>w.key==='moonport'),lanterngrin:theaterWall}
for(const [id,wall] of Object.entries(walls))test(id+' rests on a single level support at '+wall.name,()=>{
  const pieces=[],poses=[]
  function put(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
    if(!rx&&!ry&&!rz)pieces.push({type,x,y,z,w,h,d,top:y+h/2})
  }
  wall.build({put,box:(...p)=>put('box',...p),art(){},logo(){},ball(){},rotor(){},label(){},
    figure(model,x,y,z,size,ry=0){if(model===id)poses.push({x,y,z,size,ry})}})
  assert.ok(poses.length)
  const mesh=load(id),up=new T.Vector3(0,1,0)
  finish(id,mesh.geometry,mesh.material)
  for(const p of poses)for(const toy of [packed.getObjectByName(id),mesh]){
    const attr=toy.geometry.attributes.position
    const points=Array.from({length:attr.count},(_,i)=>new T.Vector3().fromBufferAttribute(attr,i)
      .multiplyScalar(p.size).applyAxisAngle(up,p.ry).add(new T.Vector3(p.x,p.y,p.z)))
    const {min,max}=new T.Box3().setFromPoints(points)
    assert.ok(Math.abs(min.y-p.y)<1e-5)
    const supports=pieces.filter(q=>['box','rod'].includes(q.type)&&Math.abs(q.top-min.y)<.0031)
    for(const v of points.filter(v=>v.y<=min.y+.001)){
      const under=supports.filter(q=>{
        const x=2*(v.x-q.x)/q.w,z=2*(v.z-q.z)/q.d
        // All edge points of a regular twelve-sided disk are outside this circle.
        return q.type==='rod'?Math.hypot(x,z)<Math.cos(Math.PI/12):Math.max(Math.abs(x),Math.abs(z))<1
      })
      assert.equal(under.length,1,'missing or coplanar support at '+v.toArray())
    }
    if(id==='maw_chest'&&p.size<1){
      const lip=pieces.find(q=>q.type==='box'&&q.x===p.x&&q.y>p.y&&q.y<p.y+.13)
      assert.ok(max.z<lip.z-lip.d/2-.01)
    }
    if(id==='patchgrowl'){
      const rim=pieces.filter(q=>q.type==='bead'&&Math.abs(q.y-p.y)<.05)
      assert.equal(rim.length,17)
      assert.ok(max.z<Math.min(...rim.map(q=>q.z-q.d/2)))
    }
  }
})

test('Orbitot replaces both packed parts once and recovers both if the study disappears',async t=>{
  const id='orbitot',file=vendorSculpts2[id]
  assert.deepEqual(cabinetPair('vendor2',false),vendorSculpts2)
  assert.deepEqual(cabinetPair(null,false,[id]),{[id]:file})
  const place={model:id,display:'moonport',size:1,x:0,y:0,z:0,ry:0}
  const accents=[place,{...place,size:.6,display:'plush'},{...place,model:'shardling'}]
  let requests=0,missing=false
  globalThis.document={querySelector:key=>({content:key.includes('lab-toys')?id:''})}
  t.after(()=>{delete globalThis.document})
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture({width:1,height:1}))
  t.mock.method(GLTFLoader.prototype,'loadAsync',async url=>{
    const scene=new T.Scene()
    if(url.endsWith(file)){
      requests++
      if(missing)throw Error('Local file no longer available')
      scene.add(load(id))
    }else if(url.includes('/collectibles.glb')){
      scene.add(packed.getObjectByName(id+'_shell').clone(),packed.getObjectByName(id).clone())
    }
    return {scene}
  })
  async function check(cast,study){
    requests=0
    const meshes=[]
    const inspection={register(mesh,model){if(model===id)meshes.push(mesh)}}
    await addCollectibles(new T.Scene(),accents,()=>{},null,[],inspection,cast)
    assert.equal(requests,cast==='original'?0:1)
    assert.equal(meshes.length,study?2:4)
    assert.equal(meshes.filter(m=>m.material.transparent).length,study?0:2)
    if(study){
      assert.equal(meshes[0].geometry,meshes[1].geometry)
      assert.equal(meshes[0].material.vertexColors,cast!=='vendor2')
    }
  }
  await check(null,true)
  await check('vendor2',true)
  await check('original',false)
  missing=true
  const warn=t.mock.method(console,'warn',()=>{})
  await check(null,false)
  assert.equal(warn.mock.callCount(),1)
})
