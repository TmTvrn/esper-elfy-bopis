import test from 'node:test'
import assert from 'node:assert/strict'
import { CollisionWorld } from '../../../../game/src/game/collision-world.js'
import { PLAYER } from '../../../../game/src/game/player-state.js'
import { buildFloor } from '../floor/plan.js'
import { half, rampPoint, run, onCurve } from '../floor/curve.js'
import { STEP, floorPlanner, rampAt } from '../floor/levels.js'

const {world}=buildFloor()
const collision=new CollisionWorld(world.solids.map(s=>({...s})))
const stride=PLAYER.runSpeed/60
const legs=[0,1], sides=[-1,1]
const near=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)

// Check the full width, including the outside edge by the columns. These
// are horizontal separations to installed collision envelopes, not claims
// about overhead scenery or the clearance of a particular rider.
test('curved deck stays outside the wheel, columns, viaduct and lift',()=>{
  near(half,1.35)
  near(run,15.1+3.4*Math.PI/2+3.65)
  for(const [name,minimum] of [['Wonder Wheel',.65],['Column',.07],['Alpine Express',1.025],['Lantern Lift',.30]]){
    const objects=world.solids.filter(o=>o.area===name)
    assert.ok(objects.length,name)
    let gap=Infinity
    for(const i of legs)for(let n=0;n<=1000;n++)for(const offset of [-half,0,half]){
      const {x,z}=rampPoint(i,run*n/1000,offset)
      for(const b of objects)gap=Math.min(gap,Math.hypot(
        Math.max(0,b.minX-x,x-b.maxX),Math.max(0,b.minZ-z,z-b.maxZ)))
    }
    assert.ok(gap>=minimum-1e-6,name+' gap '+gap)
  }
})

function move(p,dx,dz){
  const y=p.y
  collision.slide(p,dx,dz,PLAYER.halfWidth,PLAYER.height)
  world.onMove(p)
  assert.ok(Math.abs(p.y-y)<.028,'height jump at '+[p.x,y,p.z,p.y])
}

function walk(p,q){
  const steps=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/stride))
  const dx=(q.x-p.x)/steps,dz=(q.z-p.z)/steps
  for(let j=0;j<steps;j++)move(p,dx,dz)
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y)<.002,
    'missed '+[q.x,q.y,q.z]+' at '+[p.x,p.y,p.z])
}

test('both edges of the walking lane follow the deck uphill and back',()=>{
  for(const i of legs)for(const offset of [-.6,0,.6]){
    const p={...rampPoint(i,0,offset)}
    for(const direction of [1,-1])for(let j=1;j<=400;j++){
      const s=run*(direction>0?j:400-j)/400
      const q=rampPoint(i,s,offset)
      walk(p,q)
      if(j<400)assert.equal(rampAt(p)?.i,i)
    }
  }
})

// Independently use each quarter-circle's centre to aim straight at a
// guard. A run lasts twice as long as it would take to leave the deck.
test('turns contain sideways running and allow backing away from either guard',()=>{
  for(const i of legs)for(const side of sides)for(let j=0;j<=24;j++){
    const angle=j*Math.PI/48
    const nx=(i?-1:1)*Math.cos(angle),nz=Math.sin(angle)
    const s=15.1+angle*3.4
    const goal=rampPoint(i,i?run-s:s)
    near(goal.x,(i?-5.65:5.65)+3.4*nx)
    near(goal.z,21.1+3.4*nz)
    const p={...goal}
    for(let k=0;k<25;k++){
      move(p,nx*side*stride,nz*side*stride)
      assert.equal(rampAt(p)?.i,i)
      const offset=(p.x-goal.x)*nx+(p.z-goal.z)*nz
      assert.ok(Math.abs(offset)<half,'escaped guard '+[i,side,j,offset])
    }
    walk(p,goal)
  }
})

test('replanning from a turn works toward either end and onto the Loop landing',()=>{
  const plan=floorPlanner(world)
  const goals=[{x:9.05,z:4.7,y:0},{x:0,z:27.35,y:STEP},{x:-9.05,z:4.7,y:2*STEP}]
  for(const i of legs)for(const side of sides)for(const goal of goals){
    const s=15.1+3.4*Math.PI/4
    const p={...rampPoint(i,i?run-s:s,.52*side)}
    const route=plan(p,goal)
    assert.ok(route.length,'missing route from leg '+i+' toward '+goal.y)
    for(const q of route)walk(p,q)
    near(p.x,goal.x)
    near(p.z,goal.z)
    near(p.y,goal.y)
  }
})

test('the inside edge never climbs faster than the straight sections',()=>{
  // The shortest line around the 90 degree bend has radius 2.05 m.
  const grade=STEP/(15.1+2.05*Math.PI/2+3.65)
  for(const i of legs)for(const offset of [-half,0,half]){
    let last=rampPoint(i,0,offset)
    near(last.y,i*STEP)
    for(let j=1;j<=1000;j++){
      const s=j*run/1000,p=rampPoint(i,s,offset)
      const sample=onCurve(p)
      assert.equal(sample?.i,i)
      near(sample.s,s)
      near(sample.y,p.y)
      near(sample.offset,offset)
      const rise=p.y-last.y,length=Math.hypot(p.x-last.x,p.z-last.z)
      assert.ok(rise>0 && rise/length<grade+.00001,'grade '+rise/length+' at '+[i,s,offset])
      last=p
    }
    near(last.y,(i+1)*STEP)
  }
})

test('mid-turn reversals and the level lookout remain traversable',()=>{
  for(const i of legs){
    const along=angle=>{
      const s=15.1+3.4*angle
      return rampPoint(i,i?run-s:s)
    }
    const p=along(0)
    let n=0
    for(const end of [18,6,24]){
      while(n!==end){
        n+=Math.sign(end-n)
        walk(p,along(n*Math.PI/48))
      }
    }
    walk(p,{x:0,y:STEP,z:24.5})
    for(let k=0;k<24;k++)move(p,0,-stride)
    assert.ok(p.z>23.15 && p.z<23.7,'lookout guard at '+p.z)
    walk(p,{x:0,y:STEP,z:27.35})
    walk(p,{x:0,y:STEP,z:24.5})
    walk(p,rampPoint(1-i,i?run:0))
  }
})

test('guidance continues across each ramp seam on the level lookout',()=>{
  const plan=floorPlanner(world)
  const goal={x:0,y:STEP,z:27.35}
  for(const side of sides)for(const x of [1.74,1.76,1.9,1.99,2,2.01]){
    const p={x:side*x,y:STEP,z:24.5}
    world.onMove(p)
    const route=plan(p,goal)
    assert.ok(route.length,'lost guidance at '+[p.x,p.y,p.z])
    for(const q of route)walk(p,q)
    near(p.z,goal.z)
  }
})

test('ground guidance survives contact with either side of the ramp base',()=>{
  const plan=floorPlanner(world)
  const goal={x:0,y:STEP,z:27.5}
  for(const [x,z,dx,dz,X,Z] of [
    [7.46,5.5,0,.1,7.46,6.049],
    [11.8,9,-.1,0,10.621,9],
  ]){
    const p={x,y:0,z}
    for(let i=0;i<16;i++)move(p,dx,dz)
    near(p.x,X)
    near(p.z,Z)
    const route=plan(p,goal)
    assert.ok(route.length,'lost guidance at '+[p.x,p.z])
    for(const q of route)walk(p,q)
    near(p.z,goal.z)
  }
})
