import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import {buildFloor} from '../floor/plan.js'
import {guideAim} from '../floor/product-guide.js'
import {shelfPitch,shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import feature,{access,returnAir} from '../floor/climatehatch-feature.js'
import {bank as garden} from '../floor/sproutlab-feature.js'
import {bank as terrain} from '../floor/terrain-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Matrix4,Raycaster,Vector3}=await import('three')
const {default:live,editions}=await import('../floor/climatehatch-live.js')
const {canopyView}=await import('../floor/garden-canopy.js')
hooks.deregister()

const {stop}=feature
function setup(reduced=false){
  const scene=new Group(),sounds=[]
  let bank
  const shop={register(b,items,show,place){
    bank=b
    assert.equal(place,stop)
    assert.deepEqual(items,[])
  }}
  const tick=live({scene,track(){},shop,reduced,bus:{emit:(...a)=>sounds.push(a)}})
  const get=name=>scene.getObjectByName(name)
  scene.updateMatrixWorld(true)
  return {get,tick,sounds,bank,slot:bank.slots[0],root:get(stop.name)}
}

test('the maker plate uses the RH mark alone, at eleven percent of the working door width',()=>{
  assert.equal(editions.length,1)
  const [[job,kind,crop]]=editions
  const file='../studies/claude/vendor-production/derivatives/game/faces/'+job+'/'+kind+'.json'
  const {status,job_id,outputs}=JSON.parse(readFileSync(new URL(file,import.meta.url)))
  assert.equal(status,'ready')
  assert.equal(job_id,'retail/rh-hvac-access-panel')
  assert.equal(kind,'mark')
  assert.deepEqual(outputs.find(p=>p.file===kind+'-512.webp').content_px,crop)
  const {position,glaze}=setup().get('Filter cover').geometry.attributes
  const mark=new Box3(),p=new Vector3(),cover=new Box3().setFromBufferAttribute(position)
  for(let i=0;i<position.count;i++)if(glaze.getX(i)===2)mark.expandByPoint(p.fromBufferAttribute(position,i))
  const ratio=(mark.max.x-mark.min.x)/(cover.max.x-cover.min.x)
  assert(ratio>.096&&ratio<.115&&mark.max.x<0&&mark.max.y<0)
})

test('the two fasteners turn before the cover clears the grille and the dial appears',()=>{
  const {root,slot,get,tick,sounds}=setup()
  root.scale.setScalar(1)
  root.position.set(0,0,0)
  root.updateMatrixWorld(true)
  const cover=get('Filter cover'),dial=get('Temperature selector'),grille=get('Return louvers')
  const read=new Raycaster(new Vector3(178,-283,500),new Vector3(0,0,-1),0,290)
  const first=()=>read.intersectObject(root,true)[0].object
  const at=new Matrix4(),before=new Matrix4()
  grille.getMatrixAt(4,before)
  assert.equal(first(),cover)
  assert.equal(cover.children.length,2)
  slot.demo()
  for(let i=1;i<=33;i++){
    tick(i/30)
    if(i===12)slot.demo()
    root.updateMatrixWorld(true)
    if(cover.position.x<178){
      for(const cam of cover.children)assert.equal(cam.rotation.z,Math.PI/2)
      const b=new Box3().setFromObject(cover,true)
      assert(b.min.z>357&&b.max.z<420)
    }
  }
  assert.equal(first(),dial)
  assert.equal(sounds.length,1)
  assert.match(slot.label,/snowflake/)
  slot.demo()
  tick(2)
  assert.equal(dial.rotation.z,-Math.PI/2)
  grille.getMatrixAt(4,at)
  assert(!at.equals(before))
  slot.demo()
  tick(3)
  root.updateMatrixWorld(true)
  assert.equal(first(),cover)
  assert.equal(cover.position.z,338)
  assert(cover.children.every(cam=>cam.rotation.z===0))
  assert.match(slot.label,/Release/)
})

test('the closed and open handler stay inside the side wall strip, above people and clear of the canopy',()=>{
  const {root,slot,bank}=setup(true)
  const banks=[terrain,bank,garden]
  const standing={...stop,...guideAim({bank,slot,stop},PLAYER.eyeHeight)}
  const pitch=shelfPitch(banks,standing,PLAYER.eyeHeight,cartEye)
  assert.equal(shopTarget(banks,stop,PLAYER.eyeHeight).bank,bank)
  assert.equal(shopTarget(banks,{...standing,pitch},cartEye).bank,bank)
  assert.equal(shopTarget(banks,{...stop,y:0},PLAYER.eyeHeight),undefined)
  const {world}=buildFloor()
  for(const s of world.solids){
    if(s.minY>=stop.y+PLAYER.height||s.maxY<=stop.y)continue
    assert(Math.hypot(Math.max(0,s.minX-stop.x,stop.x-s.maxX),Math.max(0,s.minZ-stop.z,stop.z-s.maxZ))>.82,s.area)
  }
  const {from,to}=canopyView
  for(let j=0;j<4;j++){
    root.updateMatrixWorld(true)
    const b=new Box3().setFromObject(root,true)
    assert(b.min.x>26.22&&b.max.x<27.91&&b.min.z>=0&&b.max.z<.42)
    assert(b.min.y>stop.y+PLAYER.height+.16)
    for(const eye of [PLAYER.eyeHeight,cartEye]){
      const a=new Vector3(from[0],stop.y+eye,from[2])
      const dir=new Vector3(...to).sub(a)
      assert.equal(new Raycaster(a,dir.normalize(),0,7).intersectObject(root,true).length,0)
    }
    slot.demo()
  }
  assert.equal(access.u+returnAir.x,stop.x)
})
