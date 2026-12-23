// Give the print studio the actual packed shapes, including the bent hose.
// The floor keeps its live assembly. This GLB is a measuring tool only.
import {registerHooks} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {GLTFExporter} from '../../../archive/gray-store/node_modules/three/examples/jsm/exporters/GLTFExporter.js'
import {GLTFLoader} from '../../../archive/gray-store/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {Box3,Group,MeshStandardMaterial,Vector3} from '../../../archive/gray-store/node_modules/three/build/three.module.js'
import {deck,columns,rows,edges} from '../../../art-source/shelf-atlas/display-lab/floor/gunkworks-feature.js'

const lab=new URL('../../../art-source/shelf-atlas/display-lab/',import.meta.url)
const hook=registerHooks({resolve(id,ctx,next){
  return id==='three'?{url:new URL('../../../archive/gray-store/node_modules/three/build/three.module.js',import.meta.url).href,shortCircuit:true}:next(id,ctx)
}})
const {mixingSet}=await import(new URL('floor/gunkworks-pump.js',lab))
hook.deregister()
const checks=process.argv.includes('--check')
const folder=new URL('studies/astra/production/gunkworks/',lab)
const fit=JSON.parse(readFileSync(new URL('studies/claude/vendor-production/derivatives/flats/fits/gunkworks/fit.json',lab)))
const sha=buffer=>createHash('sha256').update(buffer).digest('hex')
const set=mixingSet(false)
const group=new Group()
group.name='Gunkworks'
const keys=['body','cup','whisk','collars','clear']
const written=(name,bytes)=>{
  const url=new URL(name,folder)
  if(checks)assert.equal(sha(readFileSync(url)),sha(bytes),name+' needs a refresh')
  else writeFileSync(url,bytes)
}
const round=n=>+n.toFixed(4)
const mm=list=>list.toArray().map(x=>round(1000*x))
function measure(mesh){
  const b=new Box3().setFromObject(mesh,true)
  return {min:mm(b.min),max:mm(b.max),size:mm(b.getSize(new Vector3()))}
}
const items={}
for(const key of keys){
  const mesh=set[key]
  const label=mesh.name
  mesh.name=key
  // glTF distances are metres. Bake just the unit conversion and leave
  // the five component pivots in the same place inside the front frame.
  mesh.geometry.scale(.001,.001,.001)
  mesh.position.multiplyScalar(.001)
  const m=mesh.material
  mesh.material=new MeshStandardMaterial({vertexColors:true,side:m.side,
    transparent:m.transparent,opacity:m.opacity,roughness:m.transparent?.22:.38})
  mesh.material.name=m.transparent?'Hose and graduated glass':'Printed parts'
  group.add(mesh)
  items[key]={label,...measure(mesh),triangles:mesh.geometry.index.count/3}
}

// The exporter uses FileReader only for Blob to ArrayBuffer conversion.
// No images or DOM canvas are needed for the five vertex-color meshes.
if(typeof FileReader==='undefined')globalThis.FileReader=class{
  async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}
}
const data=await new GLTFExporter().parseAsync(group,{binary:true,trs:true})
const {scene}=await new GLTFLoader().parseAsync(data,'')
scene.updateMatrixWorld()
group.updateMatrixWorld()
for(const key of keys){
  const current=group.getObjectByName(key)
  const copy=scene.getObjectByName(key)
  assert.deepEqual(measure(current),measure(copy),key)
  assert.deepEqual(current.geometry.index.array,copy.geometry.index.array)
  assert.deepEqual(current.geometry.attributes.color.array,copy.geometry.attributes.color.array)
  const a=new Vector3(),b=new Vector3()
  const pos=current.geometry.attributes.position
  for(let i=0;i<pos.count;i++){
    a.fromBufferAttribute(pos,i).applyMatrix4(current.matrixWorld)
    b.fromBufferAttribute(copy.geometry.attributes.position,i).applyMatrix4(copy.matrixWorld)
    assert.ok(a.distanceTo(b)<1e-7,key+' vertex '+i)
  }
}
const file='gunkworks-packed.glb'
const inventory={
  file,sha256:sha(Buffer.from(data)),pose:'packed',units:'GLB metres. Bounds below in mm.',
  datum:'Bottom center of the carton front. +X right, +Y up, +Z toward shopper.',
  carton_mm:fit.package.carton_mm,window_minx_miny_maxx_maxy_mm:edges.map(round),
  display_m:{shelf:deck,columns,rows,edges},hose_centerline_mm:round(set.line.getLength()),
  assembly:measure(group),items
}
const [x,y,z]=inventory.carton_mm
const {min,max}=inventory.assembly
const clearance=[min[0]+x/2,x/2-max[0],min[1],y-max[1],-max[2],z+min[2]].map(round)
assert.ok(clearance.every(n=>n>0),clearance)
inventory.clearance_mm=Object.fromEntries(['left','right','bottom','top','front','back'].map((name,i)=>[name,clearance[i]]))
written(file,Buffer.from(data))
written('measurements.json',JSON.stringify(inventory,null,2)+'\n')
console.log(checks?'Verified':'Exported',keys.length,'parts and',data.byteLength,'bytes',inventory.clearance_mm)
