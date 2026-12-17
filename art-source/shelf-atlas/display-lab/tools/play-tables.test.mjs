import assert from 'node:assert/strict'
import test from 'node:test'
import { CollisionWorld } from '../../../../game/src/game/collision-world.js'
import { PLAYER } from '../../../../game/src/game/player-state.js'
import { buildFloor } from '../floor/plan.js'

const {world,extras}=buildFloor()
const collision=new CollisionWorld(world.solids.map(s=>({...s})))

// The through aisle and the narrow back of each table must both remain
// walkable. Walk directly along each line instead of letting a planner
// take a detour around an accidental obstruction.
for(const [name,wall,axis,scene] of [
  ['Splashworks · Canal races','Splashworks','X','027'],
  ['Orbit League · Flick court','Orbit League','Z','031'],
]){
  test(name+' faces its parent wall across a clear two-metre aisle',()=>{
    const table=world.solids.find(s=>s.area===name)
    const front=table['max'+axis], back=table['min'+axis]
    const gap=world.solids.find(s=>s.area===wall)['min'+axis]-front
    assert.ok(gap>=2)
    const along=axis==='X'?'Z':'X'
    const left=table['min'+along],right=table['max'+along]
    const point=(depth,u)=>axis==='X'?{x:depth,y:0,z:u}:{x:u,y:0,z:depth}
    for(const lane of [back-.44,front+gap/2]){
      const p=point(lane,left-.3)
      for(let i=0;i<45;i++){
        const d=point(0,.1)
        collision.slide(p,d.x,d.z,PLAYER.halfWidth,PLAYER.height)
      }
      const end=point(lane,left+4.2)
      assert.ok(Math.hypot(p.x-end.x,p.z-end.z)<.001)
    }
    const p=point(front+.61,(left+right)/2)
    const step=point(-.05,0)
    for(let i=0;i<20;i++)collision.slide(p,step.x,step.z,PLAYER.halfWidth,PLAYER.height)
    assert.ok(p[axis.toLowerCase()]>=front+PLAYER.halfWidth-.001)
    const tablePrints=extras.find(b=>b.title===name).prims.filter(p=>p.img)
    for(const s of [-1,1]){
      const ids=new Set(tablePrints.filter(p=>p.z*s>0).map(p=>p.source))
      assert.ok(ids.size>=4 && [...ids].every(id=>id.startsWith(scene+'-')))
    }
  })
}
