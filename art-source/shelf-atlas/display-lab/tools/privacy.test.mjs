import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { PLAYER } from '../../../../game/src/game/player-state.js'
import { buildFloor } from '../floor/plan.js'

const url=new URL('../../../../game/node_modules/three/build/three.module.js',import.meta.url).href
const hook=registerHooks({resolve:(id,ctx,next)=>id==='three'?{url,shortCircuit:true}:next(id,ctx)})
const { Scene, Box3, Vector3, Raycaster }=await import('three')
const { addPrivacy }=await import('../floor/privacy.js')
hook.deregister()

const {world}=buildFloor()
const cases=[
  ['Pond',15.25,4.26,'Family Restroom'],
  ['Sun',-47.75,4,'Washroom post'],
  ['Moon',-43.25,4,'Washroom post']
]
for(const [name,x,z,area] of cases){
  test(name+' screens the opening between the real jambs and clears a fast crossing',()=>{
    const scene=new Scene(),update=addPrivacy(scene)
    const frame=scene.getObjectByName(name+' privacy doors')
    assert.deepEqual(frame.position.toArray(),[x,0,z])
    const jambs=world.solids.filter(s=>s.area===area && s.minY===0 &&
      s.minZ<z && s.maxZ>z && s.maxX>=x-1 && s.minX<=x+1).sort((a,b)=>a.minX-b.minX)
    assert.equal(jambs.length,2)
    const [lo,hi]=[jambs[0].maxX,jambs[1].minX]
    const [left,right]=frame.children
    function observe(px,pz,y=PLAYER.eyeHeight){
      update({x:px,y,z:pz})
      scene.updateMatrixWorld(true)
      return [new Box3().setFromObject(left),new Box3().setFromObject(right)]
    }
    for(const p of [[x,z+1.2],[x,z-1.2],[x+2,z],[x,z,5.4]]){
      const [a,b]=observe(...p)
      assert.ok(a.min.x<lo && b.max.x>hi && a.max.x>=b.min.x)
      // A standing observer cannot see through the seam or either panel.
      for(const dx of [-.8,-.15,0,.15,.8]){
        const ray=new Raycaster(new Vector3(x+dx,1.65,z+1.2),new Vector3(0,-.37,-1).normalize())
        assert.ok(ray.intersectObject(frame).length)
      }
    }
    const [half]=observe(x,z+.8)
    assert.ok(Math.abs(half.max.x-(x-right.geometry.boundingBox.max.x/2))<.001)
    for(const px of [lo+PLAYER.halfWidth,x,hi-PLAYER.halfWidth]){
      for(const h of [0,PLAYER.eyeHeight]){
        // Start closed, land on the threshold in a single update, then reverse.
        for(const dz of [1.6,0,-.29,-.45,-1.5,.38,0,.45]){
          const [a,b]=observe(px,z+dz,h)
          if(Math.abs(dz)>1)continue
          assert.ok(a.max.x<=lo && b.min.x>=hi)
          assert.ok(a.max.x<=px-PLAYER.halfWidth && b.min.x>=px+PLAYER.halfWidth)
          for(const other of scene.children)if(other!==frame)assert.equal(other.children[1].position.x,0)
        }
      }
    }
  })
}
