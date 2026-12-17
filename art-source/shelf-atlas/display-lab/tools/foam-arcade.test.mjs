import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import { GLTFLoader } from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import { addBubbles } from '../floor/bubbles.js'
import { bubbleEnd } from '../floor/wet-ends.js'
import { glitchEnd } from '../floor/haunt-ends.js'
import { cartEye } from '../floor/shot-framing.js'
import { casting } from './casting.mjs'

const shapes={
  box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,12),
  bulb:new T.SphereGeometry(.5,8,5),bead:new T.SphereGeometry(.5,12,8),
  gem:new T.OctahedronGeometry(.5)
}
function sample(draw){
  const parts=[],art=[],figures=[],logos=[],labels=[]
  function put(type,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    const piece=new T.Mesh(shapes[type])
    piece.userData={color,type}
    piece.position.set(x,y,z)
    piece.rotation.set(rx,ry,rz,'YXZ')
    piece.scale.set(w,h,d)
    piece.updateMatrixWorld()
    parts.push(piece)
  }
  draw({put,box:(...a)=>put('box',...a),ball:(x,y,z,d,color)=>put('bulb',x,y,z,d,d,d,color),
    solid(){},art:id=>art.push(id),logo:id=>logos.push(id),label:text=>labels.push(text),
    figure:(id,x,y,z,size,angle)=>figures.push({id,x,y,z,size,angle})})
  return {parts,art,figures,logos,labels}
}
const bar=sample(addBubbles),tray=sample(bubbleEnd),battle=sample(glitchEnd)

test('the canal, foam and coin figures keep their homes and all three displays keep pickable toys',()=>{
  const rows=casting()
  const sites=id=>rows.find(r=>r.id===id).sites
  for(const [id,homes] of [['dewdrop_minnow',{splash:4,splashAisle:1}],['spume',{front1:1}],['chrome_splat',{front34:1}]]){
    assert.deepEqual(Object.fromEntries(sites(id).map(s=>[s.key,s.pickable])),homes)
  }
  for(const [show,key,models,logos] of [
    [bar,'bubbles',['bubble_wisp'],['bubbles','bubbles']],
    [tray,'bubble-tricks',['polisher','bishop_bubblegulp_3d','bubble_wisp','lather'],['bubbles']],
    [battle,'glitch',['redline_lurker','keening_slab'],['arcadewall']]
  ]){
    assert.deepEqual(show.figures.map(f=>f.id),models)
    for(const id of models)assert.ok(sites(id).some(s=>s.key===key&&s.pickable===1),id)
    assert.deepEqual(show.logos,logos)
  }
  assert.deepEqual(bar.art,Array(2).fill([1,1,2,2,5,5,6,6,3,3,4,4,7,8]).flat().map(i=>'035-0'+i))
  assert.deepEqual(tray.art,['035-01','035-02','035-03','035-05'])
  assert.deepEqual(battle.art,['030-01','030-02','030-03','030-01','030-02','030-03'])
  assert.deepEqual(battle.labels,['REDLINE','1P','2P'])
})

test('the five-note organ and Polisher fit below the lid of each scooped carton',async()=>{
  const bytes=await readFile(new URL('../scenery/station.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const {geometry}=scene.children.find(m=>m.userData.model==='polisher')
  const {x,y,z,size,angle}=tray.figures.find(f=>f.id==='polisher')
  const brush=new T.Mesh(geometry)
  brush.position.set(x,y,z)
  brush.rotation.y=angle
  brush.scale.setScalar(size)
  const organ=tray.parts.filter(({position:p})=>
    Math.abs(p.x+.563)<.255&&p.y>.594&&p.y<.914&&p.z>.087)
  for(const [center,parts] of [[-.563,organ],[.563,[brush]]]){
    const bounds=new T.Box3()
    for(const piece of parts)bounds.expandByObject(piece,true)
    const {min,max}=bounds
    assert.ok(min.x>center-.255&&max.x<center+.255)
    assert.ok(min.z>.087&&max.z<.508)
    assert.ok(Math.abs(min.y-.594)<.001&&max.y<.914)
  }
})

test('the lenses and resonators can be seen from standing and cart height',()=>{
  const ray=new T.Raycaster()
  // World coordinates at the freestanding bar. Local +Z at the endcaps.
  for(const [show,x,z,targets] of [
    [bar,-18.71,20.48,bar.parts.filter(p=>p.userData.color==='#4f2068')],
    [tray,.27,2.35,tray.parts.filter(p=>p.userData.color==='#4f2068')],
    [battle,-.07,2.32,battle.parts.filter(p=>p.userData.type==='gem'&&p.scale.x===.034)]
  ]){
    assert.equal(targets.length,show===battle?6:5)
    for(const height of [cartEye,1.62]){
      const eye=new T.Vector3(x,height,z)
      for(const target of targets){
        ray.set(eye,target.position.clone().sub(eye).normalize())
        const hit=ray.intersectObjects(show.parts,false)[0]
        assert.equal(hit?.object.id,target.id,target.position.toArray()+' hidden from '+height+' m by '+hit?.object.position.toArray())
      }
    }
  }
})
