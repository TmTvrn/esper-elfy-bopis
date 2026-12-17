import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {buildFloor} from '../floor/plan.js'
import {exhibits} from '../floor/islands.js'
import {charmsWall} from '../floor/charms-wall.js'
import {fashion} from '../floor/jewel-fronts.js'
import {mirrorEnd} from '../floor/gloss-ends.js'
import {tour} from '../floor/tour.js'
import {cartEye} from '../floor/shot-framing.js'
import {toyHomes} from './toy-homes.mjs'

const {extras,accents}=buildFloor()
const shapes={
  box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,12),
  bead:new T.SphereGeometry(.5,12,8),bulb:new T.SphereGeometry(.5,8,5),
  spire:new T.CylinderGeometry(.04,.5,1,12),gem:new T.OctahedronGeometry(.5)
}
function sample(key,build){
  const stop=tour.find(s=>s.key===key)
  const shelf=extras.find(f=>f.title===stop.name&&f.level===stop.level)
  const local=new T.Matrix4().makeRotationY(shelf.ry).setPosition(shelf.x,shelf.y,shelf.z).invert()
  const parts=[]
  function put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    const mesh=new T.Mesh(shapes[type])
    mesh.userData={type,color}
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    mesh.rotation.set(rx,ry,rz,'YXZ')
    mesh.updateMatrixWorld()
    parts.push(mesh)
  }
  build({put,box:(...p)=>put('box',...p),ball:(x,y,z,d,c)=>put('bulb',x,y,z,d,d,d,c),
    bead:(...p)=>put('bead',...p),disk:(...p)=>put('rod',...p),
    hero(){},rack:(x,z,w,d,n,h)=>.18+n*h,label(){},logo(){},figure(){},art(){}})
  return {stop,shelf,local,parts}
}
const compact=sample('island-compact',exhibits.find(e=>e.name==='compact').build)
const bows=sample('front6',fashion),mirror=sample('vanity',mirrorEnd)

test('the bow window previews two real perfume counters and the heart mirror owns both halves',()=>{
  const homes=new Map(toyHomes().ledger.map(row=>[row.id,row]))
  for(const [id,home] of [['perfumoan','runway'],['sillage','island-compact']]){
    const {home:primary,secondary}=homes.get(id)
    assert.equal(primary.key,home)
    assert.ok(primary.pickable>0)
    assert.deepEqual(secondary.map(s=>[s.key,s.role,s.pickable]),[['front6','preview',1]])
  }
  for(const id of ['lady_gloss_3d','lady_gloss_glass_3d','tide_contessa_3d']){
    const {home,secondary}=homes.get(id)
    assert.equal(home.key,'vanity')
    assert.equal(home.pickable,1)
    assert.deepEqual(secondary,[])
  }
  assert.equal(compact.shelf.prims.filter(p=>p.source?.startsWith('044-')).length,86)
  assert.equal(mirror.shelf.prims.filter(p=>p.source?.startsWith('036-')).length,5)
})

test('the compact supports the glass point and all three mirror figures stay clear of their backing',async()=>{
  const bytes=await readFile(new URL('../scenery/attic.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  for(const [show,id,base,top,back,front] of [
    [compact,'sillage',1.697,2.64,.07,.605],
    [mirror,'lady_gloss_3d',.758,1.58,.1,.54],
    [mirror,'lady_gloss_glass_3d',.966,1.5,.111,.384],
    [mirror,'tide_contessa_3d',.758,1.58,.1,.54]
  ]){
    const {shelf,local}=show
    const {x,y,z,ry,size}=accents.find(p=>p.model===id&&p.display===[shelf.level,shelf.x,shelf.z].join('/'))
    const bounds=new T.Box3(),meshes=scene.children.filter(p=>p.userData.model===id)
    if(id==='sillage')assert.ok(meshes.some(p=>p.userData.glass))
    for(const {geometry} of meshes){
      const figure=new T.Mesh(geometry)
      figure.position.set(x,y,z)
      figure.rotation.y=ry
      figure.scale.setScalar(size)
      figure.applyMatrix4(local)
      bounds.expandByObject(figure,true)
    }
    assert.ok(Math.abs(bounds.min.y-base)<.001&&bounds.max.y<top,id)
    assert.ok(bounds.min.z>back&&bounds.max.z<front,id)
  }
})

test('the window and counter labels stay visible at both eye heights',()=>{
  for(const [{shelf,local,parts,stop},names] of [
    [compact,['SILLAGE']],[bows,['PERFUMOAN','SILLAGE']],[mirror,['LADY GLOSS','TIDE COUNTESS']]
  ]){
    const labels=shelf.prims.filter(p=>p.kind==='label')
    for(const name of names){
      const {x,y,z,ry,w,h}=labels.find(p=>p.text===name)
      for(const height of [cartEye,1.62]){
        const from=new T.Vector3(stop.x,stop.y+height,stop.z).applyMatrix4(local)
        for(const t of [-.42,0,.42]){
          const to=new T.Vector3(x+t*w*Math.cos(ry),y+h/2,z-t*w*Math.sin(ry))
          const ray=new T.Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to)-.001)
          const hit=ray.intersectObjects(parts,false)[0]
          if(hit)assert.fail(name+' at '+height+' m obscured by '+hit.object.position.toArray())
        }
      }
    }
  }
})

test('the Jewel Stair pendant alternates over and under all six threads',()=>{
  const {parts}=sample('charms',charmsWall.build)
  const silk=parts.filter(p=>p.userData.type==='box'&&p.scale.x===.064&&Math.abs(p.rotation.z)===Math.PI/4)
  const threads=silk.filter(p=>p.scale.y===.379)
  assert.equal(new Set(threads.map(p=>p.userData.color)).size,6)
  const stitches=silk.filter(p=>p.scale.y===.095)
  assert.equal(stitches.length,5)
  for(const thread of threads.filter(p=>p.rotation.z<0)){
    const matches=stitches.filter(p=>p.userData.color===thread.userData.color)
    assert.equal(matches.length,thread.position.x===-2.855?1:2)
    for(const part of matches)assert.ok(part.position.z>thread.position.z)
  }
})
