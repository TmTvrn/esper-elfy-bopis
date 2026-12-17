import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import * as T from '../../../../game/node_modules/three/build/three.module.js'
import { GLTFLoader } from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import { addBubbles } from '../floor/bubbles.js'
import { bubbleEnd } from '../floor/wet-ends.js'
import { glitchEnd } from '../floor/haunt-ends.js'
import { bubbleRetail } from '../floor/bubbles-retail.js'
import { exhibits } from '../floor/islands.js'
import { islandCasts } from '../floor/island-casts.js'
import { buildFloor } from '../floor/plan.js'
import { tour } from '../floor/tour.js'
import { cartEye } from '../floor/shot-framing.js'
import { casting } from './casting.mjs'

const shapes={
  box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,12),
  bulb:new T.SphereGeometry(.5,8,5),bead:new T.SphereGeometry(.5,12,8),
  gem:new T.OctahedronGeometry(.5)
}
function sample(draw){
  const parts=[],art=[],figures=[],logos=[],labels=[],tickets=[]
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
    rack:(x,z,w,d,n,dy)=>.18+n*dy,hero(){},disk:(...a)=>put('rod',...a),bead:(...a)=>put('bead',...a),
    solid(){},art:id=>art.push(id),logo:id=>logos.push(id),
    label(text,x,y,z,ry,w){labels.push(text);tickets.push({text,x,y,z,ry,w})},
    figure:(id,x,y,z,size,angle)=>figures.push({id,x,y,z,size,angle})})
  return {parts,art,figures,logos,labels,tickets}
}
const bar=sample(addBubbles),tray=sample(bubbleEnd),battle=sample(glitchEnd)

test('the canal, foam and coin figures keep their homes and all three displays keep pickable toys',()=>{
  const rows=casting()
  const sites=id=>rows.find(r=>r.id===id).sites
  for(const [id,homes] of [['dewdrop_minnow',{splash:4,splashAisle:1}],['spume',{front1:1,tide:1}],
    ['chrome_splat',{front34:1,'island-crayons':1}]]){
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

test('the foil swatch and the foam crest fit their stock and reveal the names and faces',async()=>{
  const {extras}=buildFloor()
  const inks=sample(kit=>{
    exhibits.find(e=>e.name==='crayons').build(kit)
    islandCasts.crayons(kit)
  })
  const pearls=sample(bubbleRetail)
  const mesh=new Map()
  for(const pack of ['loop','station','collectibles']){
    const bytes=await readFile(new URL('../scenery/'+pack+'.glb',import.meta.url))
    const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
    for(const m of scene.children)mesh.set(m.userData.model,m.geometry)
  }
  for(const [key,display,id,tag,prints] of [
    ['island-crayons',inks,'chrome_splat','MERCURIAL',56],
    ['tide',pearls,'spume','SPUME',29]
  ]){
    const stop=tour.find(t=>t.key===key)
    const shelf=extras.find(f=>f.title===stop.name&&f.level===stop.level)
    assert.equal(shelf.prims.filter(p=>p.source).length,prints)
    const local=new T.Matrix4().makeRotationY(shelf.ry).setPosition(shelf.x,shelf.y,shelf.z).invert()
    const name=display.tickets.find(t=>t.text===tag)
    const {x,y,z,size,angle}=display.figures.find(f=>f.id===id)
    const toy=new T.Mesh(mesh.get(id))
    toy.position.set(x,y,z)
    toy.rotation.y=angle
    toy.scale.setScalar(size)
    const bounds=new T.Box3().setFromObject(toy,true)
    const {min,max}=bounds
    const tray=display.parts.find(p=>p.userData.type==='box'&&
      Math.abs(p.position.y+p.scale.y/2-min.y)<.0001&&
      Math.abs(p.position.x-x)<.001&&p.scale.z>.2)
    const insert=new T.Box3().setFromObject(tray)
    assert.ok(min.x>insert.min.x&&max.x<insert.max.x,id)
    assert.ok(min.z>insert.min.z&&max.z<name.z&&max.y<(display===inks?1.613:1.684),id)
    const points=[bounds.getCenter(new T.Vector3())]
    for(const t of [-.4,0,.4])points.push(new T.Vector3(name.x+t*name.w,name.y,name.z))
    for(const eye of [cartEye,1.65]){
      const from=new T.Vector3(stop.x,stop.y+eye,stop.z).applyMatrix4(local)
      for(const point of points){
        const ray=new T.Raycaster(from,point.clone().sub(from).normalize(),0,from.distanceTo(point)-.001)
        const hit=ray.intersectObjects(display.parts,false)[0]
        if(hit)assert.fail(id+' at '+eye+' m blocked by '+hit.object.position.toArray())
      }
    }
  }
  // The large model's shell must also clear the wall behind the wave.
  const large=pearls.figures.find(f=>f.size>.8)
  const hero=new T.Mesh(mesh.get(large.id))
  hero.position.set(large.x,large.y,large.z)
  hero.rotation.y=large.angle
  hero.scale.setScalar(large.size)
  const bounds=new T.Box3().setFromObject(hero,true)
  assert.ok(bounds.min.z>.191&&bounds.max.z<1.12)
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
