import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import {waveBeat,wavePhrase} from '../floor/echo-pulse.js'
import feature,{lights} from '../floor/lampstudio-feature.js'
import room from '../floor/readingroom-feature.js'
import {tour} from '../floor/tour.js'
import {basket,shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {default:live}=await import('../floor/lampstudio-live.js')
const {editions}=await import('../floor/lampstudio-art.js')
const {default:reading}=await import('../floor/readingroom-live.js')
const {canopyView}=await import('../floor/garden-canopy.js')
hooks.deregister()

const {stop}=feature
function setup(reduced=false,fixed=false){
  const scene=new Group(),cart=basket(),sounds=[]
  let bank
  const shop={register(b,items,show,place){
    bank=b
    assert.equal(place,stop)
    for(const p of items)cart.stock(p.id,p,n=>show(p.id,n))
  }}
  const tick=live({scene,track(){},bus:{emit:(...a)=>sounds.push(a)},shop,reduced,cameras:{fixed}})
  const get=name=>scene.getObjectByName(name)
  scene.updateMatrixWorld(true)
  return {get,scene,root:get(stop.name),cart,sounds,bank,tick,actions:bank.slots.filter(s=>s.demo)}
}

test('the easel, trellis and chair leave the two approaches and Pocket Pals clear',()=>{
  const {world}=buildFloor()
  const solids=world.solids.filter(s=>s.maxY>stop.y&&s.minY<stop.y+PLAYER.height)
  assert.equal(solids.filter(s=>s.area===stop.name).length,1)
  const front=tour.find(p=>p.key==='front43')
  for(const p of [stop,front,room.stop]){
    for(const s of solids){
      const dx=Math.max(0,s.minX-p.x,p.x-s.maxX),dz=Math.max(0,s.minZ-p.z,p.z-s.maxZ)
      assert(Math.hypot(dx,dz)>(p===front?.72:1.05),s.area)
    }
  }
  const {scene}=setup(true,true)
  reading({scene,track(){},cameras:{fixed:true}})
  scene.updateMatrixWorld(true)
  function clear(a,b){
    const line=b.clone().sub(a),length=line.length()
    const hits=new Raycaster(a,line.normalize(),0,length).intersectObject(scene,true)
    assert.equal(hits.length,0,hits[0]?.object.name)
  }
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const y=stop.y+eye
    for(const height of [.4,1.55,2.65])for(let i=-5;i<=5;i++)
      clear(new Vector3(front.x,y,front.z),new Vector3(28.14,stop.y+height,front.z+i*.601))
    const {from,to}=canopyView
    clear(new Vector3(from[0],y,from[2]),new Vector3(to[0],y+to[1]-from[1],to[2]))
  }
})

test('both sizes of Halo turn, their projections move and all fifteen crystal tips snap into place',()=>{
  const {root,get,tick,actions:[turn,snap]}=setup()
  const big=get('Halo discs'),small=get('Halo wall colors')
  const leaves=get('Snap leaves')
  assert.equal(leaves.count,15)
  assert(big.material.transparent&&leaves.material.transparent)
  const before=new Matrix4(),after=new Matrix4()
  big.getMatrixAt(0,before)
  turn.demo()
  snap.demo()
  let triangles=0
  for(const o of root.children)triangles+=o.geometry.index.count/3*(o.isInstancedMesh?o.count:1)
  assert(triangles<21000)
  const v=new Vector3(),at=new Matrix4()
  for(let i=1;i<=34;i++){
    tick(i/30)
    for(const o of root.children){
      const p=o.geometry.attributes.position
      for(let n=0;n<(o.isInstancedMesh?o.count:1);n++){
        if(o.isInstancedMesh)o.getMatrixAt(n,at)
        else {o.updateMatrix();at.copy(o.matrix)}
        for(let j=0;j<p.count;j++){
          v.fromBufferAttribute(p,j).applyMatrix4(at)
          assert(Math.abs(v.x)<690&&v.z>=0&&v.z<750&&v.y>=0&&v.y<2807,o.name)
          if(o===big&&n<3)assert(v.x>-638,'projecting sign')
        }
      }
    }
  }
  big.getMatrixAt(0,after)
  assert.notEqual(before.elements[12],after.elements[12])
  for(let i=0;i<6;i++){
    big.getMatrixAt(i,after)
    small.getMatrixAt(i,at)
    assert(at.elements[12]>after.elements[12]&&at.elements[13]<after.elements[13])
  }
  for(let i=0;i<15;i++){
    leaves.getMatrixAt(i,at)
    // Aim back along each leaf to find the gold tenon inside it.
    assert(at.elements[13]>1100)
    at.premultiply(root.matrixWorld)
    const from=new Vector3(0,47,0).applyMatrix4(at)
    const ray=new Vector3(0,-1,0).transformDirection(at)
    const contact=new Raycaster(from,ray,0,.047).intersectObject(get('Lamp bench'))
    assert(contact.length,'leaf '+i)
  }
  snap.demo()
  tick(3)
  leaves.getMatrixAt(0,at)
  assert.equal(at.elements[13],913)
})

test('the lit arcs and three key presses use the shared Echo Pulse score',()=>{
  const {get,tick,sounds,actions:[,,tap]}=setup()
  const lamps=get('Climbing lights'),key=get('Pulse key')
  const still=Array.from(lamps.instanceColor.array)
  tap.demo()
  for(let i=0;i<3;i++){
    tick(waveBeat*i+.048)
    assert(key.position.y<1010)
    assert.notDeepEqual(Array.from(lamps.instanceColor.array),still)
    tap.demo()
    tick(waveBeat*i+.27)
    assert.equal(key.position.y,1028)
  }
  tick(2)
  assert.deepEqual(Array.from(lamps.instanceColor.array),still)
  assert.deepEqual(sounds,[['sound',wavePhrase()]])
  const calm=setup(true)
  calm.actions[2].demo()
  calm.tick(.048)
  assert.equal(calm.get('Pulse key').position.y,1028)
  assert.deepEqual(calm.sounds,sounds)
})

test('all seven plates match their approved game prints and each boxed light comes off its own shelf',()=>{
  for(const [job,kind,crop] of editions){
    const path='../studies/claude/vendor-production/derivatives/game/faces/'+job+'/'+kind+'.json'
    const {status,job_id,outputs}=JSON.parse(readFileSync(new URL(path,import.meta.url)))
    assert.equal(status,'ready')
    assert(lights.some(g=>g.job===job_id))
    assert.deepEqual(outputs.find(p=>p.file===kind+'-512.webp').content_px,crop)
  }
  const {bank,get,actions,cart}=setup(true)
  assert.equal(shopTarget([bank],stop,PLAYER.eyeHeight).label,actions[1].label)
  for(const slot of bank.slots){
    const eye=PLAYER.eyeHeight,pose={...stop,...guideAim({bank,slot,stop},eye)}
    const pitch=shelfPitch([bank],pose,eye,cartEye)
    const field=slot.demo?'label':'id'
    assert.equal(shopTarget([bank],pose,eye)?.[field],slot[field])
    assert.equal(shopTarget([bank],{...pose,pitch},cartEye)?.[field],slot[field])
    assert.equal(shopTarget([bank],{...pose,y:0},eye),undefined)
  }
  for(const {id,name,capacity} of lights){
    const lane=get(name),bounds=new Box3().setFromObject(lane)
    assert(bounds.min.y>=stop.y+.1379&&bounds.max.y<stop.y+.622)
    for(let j=0;j<capacity;j++){
      assert(cart.take(id))
      assert.equal(lane.count,capacity-j-1)
    }
  }
  assert.equal(cart.undo().id,lights[2].id)
  assert(cart.take(lights[2].id))
  assert.equal(cart.pay().total,164)
  cart.restock()
  for(const item of lights)assert.equal(get(item.name).count,item.capacity)
})
