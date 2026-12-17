import assert from 'node:assert/strict'
import test from 'node:test'
import {Vector3} from '../../../../game/node_modules/three/build/three.module.js'
import {PLAYER,PlayerState} from '../../../../game/src/game/player-state.js'
import {makeShotCamera,resizeCamera} from '../../../../game/src/render/cameras.js'
import {jawbox} from '../floor/jawbox-site.js'
import {STEP,floorPlanner} from '../floor/levels.js'
import {guide,distance} from '../floor/pickup-walk.js'
import {buildFloor} from '../floor/plan.js'
import {cartEye} from '../floor/shot-framing.js'
import {tour,walks} from '../floor/tour.js'

const {world,extras,accents}=buildFloor()
const stage=world.solids.find(s=>s.area===jawbox.name)
const loop=world.solids.filter(s=>s.maxY>STEP+.05&&s.minY<STEP+PLAYER.height)
const stop=tour.find(s=>s.key===jawbox.key)

test('one freestanding stage covers the entire moving case without recasting its toy cartons',()=>{
  assert.equal(loop.filter(s=>s.area===jawbox.name).length,1)
  // Measured envelope over 120 keys. The source origin is at the rear.
  assert.deepEqual([jawbox.ry,jawbox.scale],[0,1])
  assert.equal(stage.minY,STEP)
  assert.ok(stage.maxY>=STEP+4.5428&&stage.maxY<2*STEP-.475)
  assert.equal(stage.minX,jawbox.x-1.9)
  assert.equal(stage.maxX,jawbox.x+1.9)
  assert.equal(stage.minZ,jawbox.z)
  assert.equal(stage.maxZ,jawbox.z+1.478)
  assert.ok(!extras.some(e=>e.title===jawbox.name))
  assert.ok(!accents.some(a=>a.stop===jawbox.key))
})

test('visitors can see the full marquee and base from the same cart and adult stop',()=>{
  const {x,z,y,yaw,pitch}=stop
  assert.equal(y,STEP)
  // The entire sightline, including the full width of the stage, is
  // clear of other fixtures on both sides of the aisle.
  assert.ok(Math.abs(x-jawbox.x)<.001&&z>stage.maxZ)
  for(const b of world.solids){
    if(b===stage||b.minY>=stage.maxY||b.maxY<=y)continue
    if(b.minX<stage.maxX&&b.maxX>stage.minX&&b.minZ<z&&b.maxZ>stage.minZ)
      assert.fail(b.area+' blocks Jawbox Theater')
  }
  for(const eye of [cartEye,1.62,PLAYER.eyeHeight]){
    const from=[x,y+eye,z],to=[x-Math.sin(yaw),y+eye+Math.tan(pitch),z-Math.cos(yaw)]
    const camera=makeShotCamera({shot:{from,to}},'shot')
    resizeCamera(camera,16/10)
    camera.updateMatrixWorld(true)
    for(const a of [stage.minX,stage.maxX])for(const b of [stage.minY,stage.maxY]){
      for(const c of [stage.minZ,stage.maxZ]){
        const q=new Vector3(a,b,c).project(camera)
        assert.ok(Math.abs(q.x)<1&&Math.abs(q.y)<.95&&Math.abs(q.z)<1,'clipped at eye '+eye)
      }
    }
  }
})

test('a loaded cart can pivot anywhere on the four-sided circuit and at the viewing stop',()=>{
  const radius=Math.hypot(.35,.6)
  const path=[[-19.66,28.35],[-13.9,28.35],[-13.9,31.88],[-19.66,31.88],[-19.66,28.35]]
  function clear([x,z],[X,Z]){
    for(const s of loop){
      const dx=Math.max(0,s.minX-Math.max(x,X),Math.min(x,X)-s.maxX)
      const dz=Math.max(0,s.minZ-Math.max(z,Z),Math.min(z,Z)-s.maxZ)
      if(Math.hypot(dx,dz)<radius+.1)assert.fail(s.area+' crowds cart approaching '+[X,Z])
    }
  }
  for(let i=1;i<path.length;i++)clear(path[i-1],path[i])
  clear([stop.x,31.88],[stop.x,stop.z])
})

test('Teeth after dark walks from Split Grins through Jawbox to the Court of Fools',()=>{
  const keys=walks.grins[1].slice(0,3)
  assert.deepEqual(keys,['cabinet','jawbox','front20'])
  const [start,show,end]=keys.map(key=>tour.find(s=>s.key===key))
  const player=new PlayerState({spawn:[start.x,start.y,start.z],facing_degrees:180})
  const plan=floorPlanner(world),walker=guide(world)
  // The extra stop should not force a detour around the console island.
  const direct=plan(player,end)
  const length=direct.reduce((sum,p,i)=>sum+distance(i?direct[i-1]:start,p),0)
  let walked=0
  for(const target of [show,end]){
    const path=plan(player,target)
    assert.ok(path.length)
    walker.start(player,path,target)
    for(let tick=0;walker.active;tick++){
      assert.ok(tick<600,'stuck approaching '+target.name)
      const {x,z}=player
      assert.equal(walker.step(player,1/60),undefined)
      assert.equal(player.y,STEP)
      walked+=distance({x,z},player)
    }
    assert.ok(distance(player,target)<.005)
  }
  assert.ok(walked<=length+.5,'detour of '+(walked-length)+' m')
})
