import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {registerHooks} from 'node:module'
import test from 'node:test'
import {shopTarget} from '../floor/shop.js'
import {cartEye} from '../floor/shot-framing.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'
import stopAt from '../floor/firstcrack-feature.js'
import wear from '../floor/knitrail-feature.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group,Vector3}=await import('three')
const {swatches}=await import('../floor/finish-fibers.js')
const {default:nursery}=await import('../floor/firstcrack-live.js')
const {default:apparel}=await import('../floor/knitrail-live.js')
hooks.deregister()

const bounds=m=>new Box3().setFromObject(m,true)
function setup(live,reduced){
  const scene=new Group()
  let bank
  const shop={register:b=>{bank=b}}
  const play=live({scene,shop,track(){},bus:{emit(){}},reduced})
  const tick=t=>{play(t);scene.updateMatrixWorld(true)}
  tick(0)
  return {tick,bank,games:bank.slots.filter(s=>s.demo),get:name=>scene.getObjectByName(name)}
}
function aim(bank,game,node,stop){
  const p=bounds(node).getCenter(new Vector3())
  const x=stop.x-p.x,z=stop.z-p.z
  for(const eye of [PLAYER.eyeHeight,cartEye]){
    const yaw=Math.atan2(x,z),pitch=Math.atan2(p.y-stop.y-eye,Math.hypot(x,z))
    const hit=shopTarget([bank],{...stop,yaw,pitch},eye)
    assert.equal(hit?.demo,game.demo,node.name)
  }
}
test('three material swatches use the supplier cuts and keep complete UVs',()=>{
  const flock=setup(nursery,true),knit=setup(apparel,true)
  const meshes=[flock.get('Fuzzy Theory • orange flock'),flock.get('Fuzzy Theory • cobalt flock'),
    knit.get('Bohemian Blends • bouclé seam')]
  const base=new URL('../floor/finish-fibers.js',import.meta.url)
  assert.deepEqual(swatches.map(p=>p.kind),['face','face-2','face'])
  for(const [i,{path,square:[x,y,w,h]}] of swatches.entries()){
    assert(existsSync(new URL(path,base)),path)
    assert(x>=0&&x+w<=512&&y>=0&&y+h<=512)
    const {uv,position}=meshes[i].geometry.attributes
    assert.equal(uv.count,position.count)
    assert(uv.array.every(Number.isFinite))
  }
})
test('the two clip hinges close the soft seam and reopen without moving the plush',()=>{
  for(const reduced of [false,true]){
    const {tick,get,bank,games}=setup(nursery,reduced)
    const a=get('Fuzzy Theory • orange flock'),b=get('Fuzzy Theory • cobalt flock')
    const plush=get('Fuzzy Theory • plush'),base=bounds(plush)
    const gap=()=>bounds(b).min.z-bounds(a).max.z
    const apart=gap()
    assert(apart>.024)
    for(const p of [a,b])aim(bank,games[1],p,stopAt.stop)
    games[1].demo()
    tick(reduced?0:2)
    const closed=gap()
    assert(closed<0&&closed>-.012)
    assert.deepEqual(bounds(plush),base)
    for(const p of [a,b]){
      assert(!bounds(p).intersectsBox(base))
      aim(bank,games[1],p,stopAt.stop)
    }
    games[1].demo()
    tick(4)
    assert.equal(gap(),apart)
  }
})
test('the live cuff turns the enamel around the eyelet without changing the printed tag',()=>{
  const {get,tick,bank,games}=setup(apparel,false)
  const prism=get('Bohemian Blends • prism'),ring=get('Bohemian Blends • bound eyelet')
  const tag=get('Bohemian Blends • print'),uv=tag.geometry.attributes.uv.array.slice()
  assert.equal(prism.material.type,'MeshMatcapMaterial')
  const before=bounds(prism),mount=bounds(ring)
  aim(bank,games[4],prism,wear.stop)
  games[4].demo()
  tick(.49)
  assert(bounds(prism).max.z>before.max.z+.012)
  assert.deepEqual(bounds(ring),mount)
  aim(bank,games[4],prism,wear.stop)
  tick(1)
  assert.deepEqual(tag.geometry.attributes.uv.array,uv)
  games[4].demo()
  tick(2)
  assert.deepEqual(bounds(prism),before)
})
