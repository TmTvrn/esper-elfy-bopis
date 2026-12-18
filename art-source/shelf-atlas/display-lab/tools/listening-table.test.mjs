import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {buildFloor} from '../floor/plan.js'
import {listeningStop} from '../floor/listening-table.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hooks=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const {Box3,Group}=await import('three')
const {listeningSong}=await import('../floor/listening-table-song.js')
hooks.deregister()

test('the listening table has two metres of free floor on all sides',()=>{
  const {world}=buildFloor()
  const table=world.solids.find(s=>s.area===listeningStop.name)
  assert.ok(table)
  for(const s of world.solids){
    if(s===table||s.maxY<=0||s.minY>=2)continue
    const dx=Math.max(0,s.minX-table.maxX,table.minX-s.maxX)
    const dz=Math.max(0,s.minZ-table.maxZ,table.minZ-s.maxZ)
    assert.ok(Math.hypot(dx,dz)>=2,s.area)
  }
})

test('the reversible wand writes and lifts alternating notes for nearby listeners',()=>{
  const scene=new Group(),eyes={},events={},notes=[]
  const bus={on:(name,f)=>{events[name]=f},emit:(name,cue)=>notes.push(cue[0][0])}
  const player={...listeningStop,y:0}
  const frame=listeningSong({scene,track(){},bus,player,
    controls:{active:true},cameras:{active:eyes,eyes},reduced:false})
  events.start({mode:'browse'})
  const table=scene.children[0],wand=table.children[1]
  wand.geometry.computeBoundingBox()
  const size=wand.geometry.boundingBox
  assert.ok(size.max.x-size.min.x>.68&&size.max.y-size.min.y<.14)
  const bounds=new Box3()
  for(let tick=0;tick<=480;tick++){
    frame(tick/40)
    table.updateMatrixWorld(true)
    bounds.setFromObject(wand,true)
    assert.ok(bounds.min.y>.854&&bounds.max.y<2.22)
  }
  assert.deepEqual(notes,[3,10,15,3,15,3,10,15,3,10])
  player.yaw=0
  for(let tick=481;tick<=600;tick++)frame(tick/40)
  assert.equal(notes.length,10)
})
