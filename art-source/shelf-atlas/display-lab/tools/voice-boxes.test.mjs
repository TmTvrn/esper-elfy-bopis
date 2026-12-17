import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {stageFile,jawbox} from '../floor/jawbox-site.js'
import {cartEye} from '../floor/shot-framing.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hook=registerHooks({resolve:(id,ctx,next)=>{
  if(id==='three')return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
  if(id.startsWith('three/addons/'))return {url:new URL('examples/jsm/'+id.slice(13),three).href,shortCircuit:true}
  return next(id,ctx)
}})
const {Color,Box3,Raycaster,Vector3}=await import('three')
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
const {voiceBoxes}=await import('../floor/voice-boxes.js')
hook.deregister()

// Keep the real shelf geometry and transforms. Drop texture references
// in memory to let Node parse the GLB without decoding PNGs.
const glb=readFileSync(new URL('../studies/neon/'+stageFile,import.meta.url))
assert.equal(glb.toString('ascii',0,4),'glTF','pull the Jawbox GLB from Git LFS')
const end=20+glb.readUInt32LE(12)
const doc=JSON.parse(glb.toString('utf8',20,end))
doc.materials=doc.materials.map(({name})=>({name}))
delete doc.textures
delete doc.images
glb.fill(32,20,end)
glb.write(JSON.stringify(doc),20)
const source=await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
const root=source.scene.getObjectByName('JawboxTheater_R2_Root')
const cartons=root.children.filter(n=>n.name.startsWith('Stock_'))
const original=cartons.map(c=>c.geometry.clone())
const relief=voiceBoxes(root)
root.updateMatrixWorld(true)

test('all twelve painted cases sit on the real shelves and retain their beveled edges',()=>{
  assert.equal(cartons.length,2)
  const deck=root.getObjectByName('lower_plinth')
  const ray=new Raycaster(),down=new Vector3(0,-1,0),point=new Vector3()
  const rows=[new Set(),new Set()]
  for(const [i,{geometry:g}] of cartons.entries()){
    const old=original[i]
    assert.deepEqual(g.attributes.uv.array,old.attributes.uv.array)
    assert.ok(g.attributes.normal.array.every((v,k)=>Math.abs(v-old.attributes.normal.array[k])<1e-6))
    const p=g.attributes.position,prior=old.attributes.position
    const count=i===0?8:4
    assert.equal(old.index.count-g.index.count,count*6)
    for(let j=0;j<p.count;j++){
      point.fromBufferAttribute(p,j)
      assert.equal(point.x,prior.getX(j))
      assert.equal(point.z,prior.getZ(j))
      assert.ok(Math.abs(prior.getY(j)-point.y-.004)<1e-6)
      const row=point.y>.9?1:0
      if(Math.abs(point.y-(row?.98:.18))>1e-6)continue
      rows[row].add(Math.floor(point.x/.6))
      ray.set(point.clone().addScaledVector(down,-.002),down)
      ray.far=.003
      const surface=ray.intersectObject(deck,false)[0]
      assert.ok(surface&&Math.abs(point.y-surface.point.y)<1e-6,'unsupported case at '+point.toArray())
    }
  }
  for(const row of rows)assert.equal(row.size,6)
})

test('one indexed mesh adds the miniature stages, spines and shelf numbering inside the protected case',()=>{
  assert.equal(relief.parent,root)
  assert.ok(!Array.isArray(relief.material)&&relief.material.vertexColors)
  const g=relief.geometry
  assert.ok(g.index.count/3<6000)
  const p=g.attributes.position
  assert.equal(p.count,g.attributes.color.count)
  const bounds=new Box3().setFromObject(relief,true)
  assert.ok(bounds.min.y>0&&bounds.max.y<1.66)
  assert.ok(bounds.min.x>-1.8&&bounds.max.x<1.8)
  assert.ok(bounds.min.z>.85&&bounds.max.z<=jawbox.depth)
  const a=new Vector3(),b=new Vector3(),c=new Vector3()
  for(let i=0;i<g.index.count;i+=3){
    a.fromBufferAttribute(p,g.index.getX(i))
    b.fromBufferAttribute(p,g.index.getX(i+1))
    c.fromBufferAttribute(p,g.index.getX(i+2))
    assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-15)
  }
})

test('both eye heights see the expressions, hearts and matching ticket numbers in every bay',()=>{
  const meshes=root.children.filter(m=>m.isMesh),ray=new Raycaster(),color=new Color()
  const x=[-1.455,-.945,-.255,.255,.945,1.455],yaw=[.025,-.025,0,0,-.025,.025]
  for(const h of [cartEye,1.62]){
    const eye=new Vector3(0,h,3.05)
    function visible(point,tint){
      ray.set(eye,point.clone().sub(eye).normalize())
      const hit=ray.intersectObjects(meshes,false)[0]
      const label=point.toArray().join('/')+' from height '+h
      assert.ok(hit?.object===relief,'hidden mark '+label)
      color.fromBufferAttribute(relief.geometry.attributes.color,hit.face.a)
      assert.equal(color.getHex(),tint,label)
    }
    for(let row=0;row<2;row++)for(const [i,cx] of x.entries()){
      const s=Math.sin(yaw[i]),c=Math.cos(yaw[i]),type=Math.floor(i/2)
      function mark(u,v,z,tint){
        const dx=u*.424/42,dz=.2+z*.01
        visible(new Vector3(cx+c*dx+s*dz,(row?1.29:.51)+v*(row?.604:.644)/64,1.06-s*dx+c*dz),tint)
      }
      for(const k of [-1,1])mark(k*(type?4.24:5.49),[9.52,9.56,9.36][type],3.45,type===1?0x4bffe7:0xfff2c1)
      mark(0,-12,1.34,0x4bffe7)
      for(let j=0;j<=type;j++){
        const u=(j-type/2)*2.77
        mark(u,-25.25,1.96,0x1c1133)
        visible(new Vector3((type-1)*1.2+u*.00656,row?.927:.098,row?1.4371:1.4771),0x1c1133)
      }
    }
  }
})
