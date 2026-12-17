import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from '../../../../game/node_modules/three/examples/jsm/loaders/GLTFLoader.js'
import {Vector3,Box3,Ray} from '../../../../game/node_modules/three/build/three.module.js'
import {railRally} from '../floor/rail-shelf.js'
import {relayWall} from '../floor/relay-wall.js'
import {casting} from './casting.mjs'
import {cartEye} from '../floor/shot-framing.js'

const packed=new Map()
for(const pack of ['station','loop']){
  const bytes=await readFile(new URL('../scenery/'+pack+'.glb',import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  for(const mesh of scene.children)packed.set(mesh.userData.model,mesh.geometry.attributes.position)
}

function display(build){
  const figures=[],labels=[],logos=[],boxes=[],rods=[]
  build({
    art(){},ball(){},
    logo(key,x,y,z,w,h){logos.push({key,x,y,z,w,h})},
    label(text,x,y,z,a,w,h){labels.push({text,x,y,z,w,h})},
    box(x,y,z,w,h,d,c,rx,ry,rz){
      if(!rx&&!ry&&!rz)boxes.push(new Box3().setFromCenterAndSize(new Vector3(x,y,z),new Vector3(w,h,d)))
    },
    put(kind,x,y,z,w,h,d,color,rx,ry,rz){
      if(kind==='rod')rods.push({x,y,z,w,h,d,color,rx,ry,rz})
    },
    figure(id,x,y,z,size,yaw=0,motion){
      const p=packed.get(id),up=new Vector3(0,1,0),base=new Vector3(x,y,z)
      const vertices=Array.from({length:p.count},(_,i)=>new Vector3().fromBufferAttribute(p,i)
        .multiplyScalar(size).applyAxisAngle(up,yaw).add(base))
      figures.push({id,x,y,z,size,motion,vertices,bounds:new Box3().setFromPoints(vertices)})
    }
  })
  return {figures,boxes,logos,labels,rods}
}
const rally=display(railRally),relay=display(relayWall.build)

test('the compass, mineral crew and marble lift keep their inspectable copies',()=>{
  const rows=casting()
  for(const [id,home] of [
    ['meridian_ask',{rally:1,front37:1}],['deepvein_kol',{minerals:1,front2:1}],
    ['plumb_deepwell',{front28:1,guild:1}],['lantern_jackal',{rally:2}],
    ['ouroboros_engine_3d',{rally:2}],['lode_bristle',{relay:2}]
  ]){
    const {sites}=rows.find(r=>r.id===id)
    assert.deepEqual(Object.fromEntries(sites.map(s=>[s.key,s.pickable])),home,id)
  }
})

test('the full engine sweep clears the lower shelf, hub, rail face and sign',()=>{
  const engine=rally.figures.find(f=>f.motion)
  const rail=rally.figures.find(f=>f.id==='ouroboros_engine_rail_3d')
  assert.equal(engine.id,'ouroboros_engine_3d')
  const deck=rally.boxes.find(b=>b.max.x-b.min.x>5&&b.max.y>.5&&b.max.y<1)
  const logo=rally.logos.find(l=>l.y>1)
  const hubs=rally.rods.filter(r=>r.x===engine.x&&r.y===engine.y&&r.z>rail.bounds.max.z)
  assert.ok(hubs.length)
  const hub=Math.max(...hubs.map(h=>h.w/2))
  assert.ok(rail.bounds.min.y>deck.max.y)
  assert.ok(engine.bounds.min.z>rail.bounds.max.z&&engine.bounds.max.z<.68)
  // Every vertex travels a full circle, measured from the hub with
  // the wheels at six o'clock. Includes extrema between rendered frames.
  for(const v of engine.vertices){
    const r=Math.hypot(v.x-engine.x,v.y-engine.y-engine.motion.radius)
    assert.ok(r>hub&&engine.y-r>deck.max.y&&engine.y+r<2.7)
    assert.ok(engine.x+r<3&&engine.x-r>logo.x+logo.w/2)
  }
})

test('the lamp guide and train stand on the viaduct below the Rail Rally sign',()=>{
  const samples=rally.figures.filter(f=>!f.motion&&f.y>1)
  assert.equal(samples.length,2)
  const logo=rally.logos.find(l=>l.y>1)
  for(const sample of samples){
    const {id,bounds,vertices}=sample
    const rail=rally.boxes.find(b=>Math.abs(b.max.y-bounds.min.y)<.002&&b.max.x-b.min.x>3)
    assert.ok(rail&&bounds.max.y<logo.y-logo.h/2,id)
    for(const p of vertices.filter(v=>v.y<bounds.min.y+.005)){
      assert.ok(p.x>=rail.min.x&&p.x<=rail.max.x&&p.z>=rail.min.z&&p.z<=rail.max.z,id)
    }
  }
})

test('six numbered boxes and three hang cards fit their tools and batons',()=>{
  const stock=relay.figures.filter(f=>f.size<1)
  const numbers=relay.labels.filter(l=>/^\d\d$/.test(l.text))
  assert.deepEqual(numbers.map(l=>l.text),['01','02','03','04','05','06','07','08','09'])
  assert.equal(stock.length,numbers.length)
  assert.equal(relay.logos.filter(l=>l.y<2).length,6)
  const cup=relay.labels.find(l=>l.text==='POLAR  CUP')
  assert.ok(relay.rods.some(r=>r.rz===-Math.PI/2&&r.x===cup.x&&r.y>cup.y))
  for(const {id,bounds} of stock){
    // The actual packed extent includes Dray's outstretched tongs.
    assert.ok(!relay.boxes.some(b=>bounds.intersectsBox(b)),id+' intersects the tray or clip')
    assert.ok(relay.boxes.some(b=>Math.abs(b.max.y-bounds.min.y)<.002&&
      b.min.x<bounds.min.x&&b.max.x>bounds.max.x&&b.min.z<bounds.min.z&&b.max.z>bounds.max.z),id+' overhang')
  }
})

test('carton sides and clips leave the six boxed figures visible from a nearby cart',()=>{
  // 2.33 m out from the front lip, just left of centre. Deep folds
  // otherwise hide most of Dray at the far end of this row.
  const eye=new Vector3(-.15,cartEye,3.81),hit=new Vector3(),ray=new Ray()
  const boxed=relay.figures.filter(f=>f.y<1)
  assert.equal(boxed.length,6)
  for(const {id,vertices} of boxed){
    let blocked=0
    for(const v of vertices){
      ray.set(eye,v.clone().sub(eye).normalize())
      if(relay.boxes.some(b=>ray.intersectBox(b,hit)&&eye.distanceToSquared(hit)<eye.distanceToSquared(v)))blocked++
    }
    assert.ok(blocked<vertices.length*.02,id+' hidden by a carton')
  }
})
