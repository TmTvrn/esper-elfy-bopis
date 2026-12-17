import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {jawbox,stageFile} from '../floor/jawbox-site.js'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hook=registerHooks({resolve:(id,ctx,next)=>{
  if(id==='three')return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
  if(id.startsWith('three/addons/'))return {url:new URL('examples/jsm/'+id.slice(13),three).href,shortCircuit:true}
  return next(id,ctx)
}})
const {Box3,Scene,Vector3}=await import('three')
const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
const {installStage}=await import('../floor/jawbox.js')
hook.deregister()

// Use the actual rig, geometry buffers, timeline and transforms. Decode
// images only in the browser. Keep three distinct materials for batching.
function geometryOnly(){
  const glb=readFileSync(new URL('../studies/neon/'+stageFile,import.meta.url))
  assert.equal(glb.toString('ascii',0,4),'glTF','pull the Jawbox GLB from Git LFS')
  const end=20+glb.readUInt32LE(12)
  const doc=JSON.parse(glb.toString('utf8',20,end))
  assert.equal(doc.buffers.length,1)
  assert.equal(doc.buffers[0].uri,undefined)
  assert.equal(doc.images.length,10)
  for(const img of doc.images){
    assert.equal(img.uri,undefined)
    assert.equal(img.mimeType,'image/png')
  }
  for(const n of doc.nodes.filter(n=>n.mesh!==undefined)){
    assert.deepEqual(Object.keys(n).sort(),['mesh','name'])
  }
  doc.materials=doc.materials.map(({name})=>({name}))
  delete doc.textures
  delete doc.images
  const chunk=Buffer.from(JSON.stringify(doc))
  const size=Math.ceil(chunk.length/4)*4
  const input=Buffer.alloc(20+size+glb.length-end,32)
  glb.copy(input,0,0,20)
  input.writeUInt32LE(input.length,8)
  input.writeUInt32LE(size,12)
  chunk.copy(input,20)
  glb.copy(input,20+size,end)
  return new GLTFLoader().parseAsync(input.buffer,'')
}

test('the animated puppet and six-draw case stay inside their measured shell',async()=>{
  const hall=new Scene(),source=await geometryOnly()
  let stage
  const pose=installStage(source,hall,s=>{stage=s})
  assert.equal(hall.children[0],stage)
  const parts=[]
  stage.traverse(m=>{if(m.isMesh)parts.push(m)})
  const prop=parts.filter(m=>m.name.startsWith('Third Voice'))
  const souvenir=parts.filter(m=>m.name==='Jawbox souvenirs')
  assert.equal(souvenir.length,1)
  const shell=parts.filter(m=>!prop.includes(m)&&m!==souvenir[0])
  const triangles=pieces=>pieces.reduce((n,p)=>n+p.geometry.index.count/3,0)
  assert.equal(shell.length,6)
  assert.equal(triangles(shell),29296)
  assert.ok(triangles(souvenir)>0&&triangles(souvenir)<6200)
  assert.equal(prop.length,2)
  assert.ok(triangles(prop)<4800,triangles(prop)+' puppet triangles')
  const left=stage.getObjectByName('Shutter_Left'),right=stage.getObjectByName('Shutter_Right')
  const puppet=stage.getObjectByName('Stage_Turntable')
  const head=stage.getObjectByName('Third Voice • masks')
  const start=head.quaternion.clone()
  const initial=puppet.quaternion.clone()
  const aperture=()=>right.position.x-left.position.x
  const open=aperture()
  assert.ok(open>1.5)
  const {x,y,z,width,depth,height}=jawbox
  const room=new Box3(new Vector3(x-width/2,y,z),new Vector3(x+width/2,y+height,z+depth)).expandByScalar(.001)
  let narrow=open,turn=0
  for(let i=0;i<=240;i++){
    pose(i/48)
    hall.updateMatrixWorld(true)
    // Spin clearance includes the night sky at local z=.197 and
    // the moving door backs at z=.93, even between shutter keys.
    for(const piece of prop){
      const b=new Box3().setFromObject(piece,true)
      assert.ok(b.min.z>jawbox.z+.207 && b.max.z<jawbox.z+.776)
    }
    const bounds=new Box3().setFromObject(stage,true)
    assert.ok(room.containsBox(bounds),'outside the mapped case at frame '+i)
    narrow=Math.min(narrow,aperture())
    turn=Math.max(turn,initial.angleTo(puppet.quaternion))
  }
  assert.ok(narrow<.001)
  assert.ok(turn>1)
  assert.ok(Math.abs(open-aperture())<1e-6)
  for(const cycle of [1,2,3]){
    pose(5*cycle)
    assert.ok(Math.abs(open-aperture())<1e-6)
    assert.ok(Math.abs(start.angleTo(head.quaternion)-(cycle===3?0:Math.PI*2/3))<.0001)
  }
  stage.visible=false
  pose(2.5)
  assert.ok(Math.abs(open-aperture())<1e-6)
})
