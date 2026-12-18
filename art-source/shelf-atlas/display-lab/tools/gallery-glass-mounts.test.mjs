import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BoxGeometry,CylinderGeometry,Matrix4,Mesh,MeshBasicMaterial,OctahedronGeometry,
  Raycaster,SphereGeometry,Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {galleryGlass} from '../floor/companion-casts.js'
import {buildFloor} from '../floor/plan.js'
import {buildSite} from '../floor/site.js'
import {tour} from '../floor/tour.js'
import {cartEye} from '../floor/shot-framing.js'
import {checkMounts} from './loft-mount.mjs'

const floor=buildFloor()
const figures=[
  ['stock_still','station',[['optics',.785],['front21',.535]]],
  ['forecaster','attic',[['choir',.523]]],
  ['mira_shoal','attic',[['charms',.701]]],
  ['lumen_dabb','station',[['minerals',.67]]],
  ['hatchlantern','attic',[['market',.417]]],
  ['proctor_ashlar','loop',[['heroes',.409]]]
]

// The trim can mask a raised hand or a bubble without touching it. Cast
// from both approach heights to the top and sides of each separate layer.
const shapes={
  box:new BoxGeometry(),rod:new CylinderGeometry(.5,.5,1,12),
  bead:new SphereGeometry(.5,12,8),bulb:new SphereGeometry(.5,8,5),
  gem:new OctahedronGeometry(.5),spire:new CylinderGeometry(.04,.5,1,12)
}
const material=new MeshBasicMaterial()
const mounts=floor.accents.filter(p=>galleryGlass[p.model]),trim=[]
function put(kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
  if(!shapes[kind])return
  const radius=Math.hypot(w,h,d)/2
  if(!mounts.some(p=>Math.hypot(x-p.x,y-p.y,z-p.z)<p.size+radius+1))return
  const part=new Mesh(shapes[kind],material)
  part.position.set(x,y,z)
  part.scale.set(w,h,d)
  part.rotation.set(rx,ry,rz,'YXZ')
  part.updateMatrixWorld()
  trim.push(part)
}
const api={put,box:(...args)=>put('box',...args),ball:(x,y,z,r,c)=>put('bulb',x,y,z,r,r,r,c),label(){},face(){}}
floor.decorate(api)
buildSite(api)

function checkView(id,key,size,layers){
  const {x,y,z,ry}=mounts.find(p=>p.model===id&&p.size===size)
  const stop=tour.find(s=>s.key===key)
  const matrix=new Matrix4().makeRotationY(ry).scale(new Vector3().setScalar(size)).setPosition(x,y,z)
  const right=new Vector3(stop.z-z,0,x-stop.x).normalize()
  for(const [pass,points] of layers){
    const world=points.map(p=>p.clone().applyMatrix4(matrix))
    for(const direction of [right,right.clone().negate(),new Vector3(0,1,0)]){
      const target=world.reduce((a,b)=>a.dot(direction)>b.dot(direction)?a:b)
      for(const height of [PLAYER.eyeHeight,cartEye]){
        const eye=new Vector3(stop.x,stop.y+height,stop.z)
        const ray=new Raycaster(eye,target.clone().sub(eye).normalize(),0,eye.distanceTo(target)-1e-5)
        const [hit]=ray.intersectObjects(trim,false)
        assert.ok(!hit,key+' '+pass+' at '+height+' m hidden behind '+hit?.object.position.toArray())
      }
    }
  }
}

for(const [id,pack,sites] of figures){
  const file=readFileSync(new URL('../'+galleryGlass[id].shelf,import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length),'')
  const layers=new Map(),study={points:[],indices:[],includeGlass:true}
  for(const {name,geometry:g} of scene.children){
    const start=study.points.length,pos=g.attributes.position
    const points=Array.from({length:pos.count},(_,i)=>new Vector3().fromBufferAttribute(pos,i))
    layers.set(name,points)
    study.points.push(...points)
    for(const i of g.index.array)study.indices.push(start+i)
  }
  test('both editions of '+id+' touch the base and clear the case',()=>{
    assert.equal(layers.size,2)
    assert.equal(mounts.filter(p=>p.model===id).length,sites.length)
    // Forecaster balances on a pointed boot and Hatchlantern on a single claw.
    const minimumAnchors=['forecaster','hatchlantern'].includes(id)?1:2
    return checkMounts(id,pack,study,{minimumAnchors})
  })
  for(const [key,size] of sites)test(id+' clears the trim at '+key+' when standing or riding',
    ()=>checkView(id,key,size,layers))
}
