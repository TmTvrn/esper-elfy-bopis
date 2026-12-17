import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {registerHooks} from 'node:module'
import {buildFloor} from '../floor/plan.js'
import {tour} from '../floor/tour.js'
import {rearShelf} from '../floor/rear-shelves.js'
import {inspectionTarget,nearestExhibit} from '../floor/inspect.js'
import {cartEye} from '../floor/shot-framing.js'
import {casting} from './casting.mjs'

const three=new URL('../../../../game/node_modules/three/',import.meta.url)
const hook=registerHooks({resolve(id,ctx,next){
  if(id==='three')return {url:new URL('build/three.module.js',three).href,shortCircuit:true}
  return next(id,ctx)
}})
const {Box3,InstancedMesh,Matrix4,MeshBasicMaterial,Vector3}=await import('three')
const {GLTFLoader}=await import(new URL('examples/jsm/loaders/GLTFLoader.js',three))
const {createAim}=await import('../floor/figure-aim.js')
const {castGeometry}=await import('../floor/drippet.js')
hook.deregister()

const {accents,extras,bays}=buildFloor()
function display(key){
  const stop=tour.find(t=>t.key===key)
  const shelf=extras.find(f=>f.title===stop.name&&f.level===stop.level)
  const items=accents.filter(a=>a.model&&a.display===shelf.level+'/'+shelf.x+'/'+shelf.z)
  const labels=shelf.prims.filter(p=>p.kind==='label').map(p=>p.text)
  return {stop,shelf,items,labels}
}
const ring=display('ring'),tricks=display('tricks')

test('the champion pair and the circus boxes contain the advertised performers',()=>{
  const rows=casting()
  const sites=id=>rows.find(r=>r.id===id).sites.map(s=>s.key)
  assert.deepEqual(sites('midas_jinn_3d').sort(),['front44','vaultgame'])
  assert.deepEqual(sites('zippermaw').sort(),['front38','vinyl'])
  assert.ok(sites('stumbleshanks').includes('circus'))
  for(const [show,performers] of [[ring,['gorm_the_guzzler','lord_gullet']],
    [tricks,['stumbleshanks','snickerling','copycat_marcel_3d']]]){
    for(const id of performers){
      const name=rows.find(r=>r.id===id).name.toUpperCase()
      assert.ok(show.labels.includes(name),name)
      const copies=show.items.filter(p=>p.model===id)
      assert.equal(copies.length,2,name)
      assert.equal(copies.filter(p=>p.size>.5).length,1,name)
    }
  }
  for(const name of ['TRAINING KIT','CHAMPION PAIR','TONGUESLING','RICKETBACK'])
    assert.ok(ring.labels.includes(name),name)
  for(const name of ['HIGH WIRE','THREE CUPS','MIRROR ACT'])
    assert.ok(tricks.labels.includes(name),name)
})

// Collect actual flat shelves, pads and pedestals in world coordinates.
// A silhouette's centre can miss the balance point by several centimetres.
function platforms(shelf){
  const details=[],supports=[]
  const fixture=()=>({fixture:{},face(){},label(){}})
  rearShelf({details,accents:[],fixture,source:()=>({})},bays.find(b=>b.id===shelf.id))
  for(const draw of details)draw({put(type,x,y,z,w,h,d,c,rx,ry,rz){
    if(rx||rz||!['rod','box'].includes(type))return
    supports.push(point=>{
      if(Math.abs(point.y-y-h/2)>.002)return false
      const dx=point.x-x,dz=point.z-z
      const u=2*(dx*Math.cos(ry)-dz*Math.sin(ry))/w
      const v=2*(dx*Math.sin(ry)+dz*Math.cos(ry))/d
      return type==='box'?Math.max(Math.abs(u),Math.abs(v))<=1:Math.hypot(u,v)<=1
    })
  }})
  return supports
}

test('the installed casts clear the ropes and cards, balance on their mounts and remain inspectable',async()=>{
  const aim=createAim(extras),loader=new GLTFLoader()
  const models=new Map()
  for(const pack of ['collectibles','loop']){
    const bytes=await readFile(new URL('../scenery/'+pack+'.glb',import.meta.url))
    const {scene}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
    for(const toy of scene.children)if(!toy.userData.glass)models.set(toy.userData.model,toy)
  }
  const p=new Vector3(),material=new MeshBasicMaterial()
  for(const {shelf,items} of [ring,tricks]){
    const surfaces=platforms(shelf)
    const local=new Matrix4().makeRotationY(-shelf.ry)
      .multiply(new Matrix4().makeTranslation(-shelf.x,-shelf.y,-shelf.z))
    for(const item of items){
      const {model,x,y,z,size,ry}=item
      const geometry=castGeometry(models.get(model))
      const pose=new Matrix4().makeRotationY(ry).scale(p.setScalar(size)).setPosition(x,y,z)
      const mesh=new InstancedMesh(geometry,material,1)
      mesh.setMatrixAt(0,pose)
      aim.register(mesh,model,[item])
      const vertices=geometry.attributes.position,bounds=new Box3()
      const hanging=model==='tonguesling'||model==='ricketback'
      for(let j=0;j<vertices.count;j++){
        p.fromBufferAttribute(vertices,j).applyMatrix4(pose)
        if(!hanging&&p.y<=y+.0001)assert.ok(surfaces.some(on=>on(p)),model+' unsupported')
        bounds.expandByPoint(p.applyMatrix4(local))
      }
      const {min,max}=bounds
      assert.ok(min.z>.05&&max.z<.66&&max.y<2.7,model+' shelf')
      if(shelf===ring.shelf&&!hanging&&size>.5)
        assert.ok(min.z>.065&&max.z<.637,model+' ropes')
      if(model==='stumbleshanks'&&size>.5)assert.ok(min.z>.122,model+' playing cards')
    }
  }
  const displays=[...bays,...extras]
  for(const {stop,items} of [ring,tricks])for(const eye of [cartEye,1.65]){
    const visible=(pose,hit)=>nearestExhibit(inspectionTarget(displays,pose,eye,true),hit)===hit
    for(const id of new Set(items.map(p=>p.model)))
      assert.ok(aim.focus(stop,id,eye,visible),id+' at '+eye)
  }
})
