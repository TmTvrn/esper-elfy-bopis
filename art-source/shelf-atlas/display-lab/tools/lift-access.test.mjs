import assert from 'node:assert/strict'
import test from 'node:test'
import { CollisionWorld } from '../../../../archive/gray-store/src/game/collision-world.js'
import { PLAYER } from '../../../../archive/gray-store/src/game/player-state.js'
import { buildFloor } from '../floor/plan.js'
import { STEP, ramps } from '../floor/levels.js'
import { liftTower, inCar } from '../floor/lift.js'

const {world}=buildFloor()
const collision=new CollisionWorld(world.solids.map(s=>({...s})))
const cabin=[6.35,7.42], apron=[6.35,4.68]
const halfWidth=.35, halfLength=.60, pivot=Math.hypot(halfWidth,halfLength)

// A swivel-wheel cart can pivot in place. Cover every heading at each
// bend with a square enclosing the diagonal, and sweep the rectangle
// continuously between bends. The exact same space serves the return.
function trip(level,...route){
  const y=level*STEP
  const obstacles=world.solids.filter(b=>b.maxY>y+.05 && b.minY<y+PLAYER.height)
  assert.ok(obstacles.some(b=>b.area==='Lantern Lift'),'missing lift on level '+level)
  function clear(x,z,X,Z,w,d){
    for(const b of obstacles){
      if(Math.min(x,X)-w<b.maxX && Math.max(x,X)+w>b.minX &&
         Math.min(z,Z)-d<b.maxZ && Math.max(z,Z)+d>b.minZ)
        assert.fail('level '+level+' '+b.area+' blocks '+[x,z]+' to '+[X,Z])
    }
  }
  const body={x:route[0][0],y,z:route[0][1]}
  for(const [i,[x,z]] of route.entries()){
    clear(x,z,x,z,pivot,pivot)
    if(!i)continue
    const [X,Z]=route[i-1]
    assert.ok(X===x || Z===z)
    clear(x,z,X,Z,X===x?halfWidth:halfLength,X===x?halfLength:halfWidth)
  }
  // Exercise the game's actual slide solver both ways in short strides.
  for(const [x,z] of [...route,...route.slice(0,-1).reverse()]){
    const n=Math.max(1,Math.ceil(Math.hypot(body.x-x,body.z-z)/.05))
    const dx=(x-body.x)/n,dz=(z-body.z)/n
    for(let j=0;j<n;j++)collision.slide(body,dx,dz,PLAYER.halfWidth,PLAYER.height)
    assert.ok(Math.hypot(body.x-x,body.z-z)<1e-6,'blocked at '+[body.x,y,body.z])
  }
}

test('ground lift serves the entrance and the east ramp via Alpine Express',()=>{
  const {x,z}=ramps[0].low
  trip(0,[x,z],[x,2.65],[0,2.65],[0,9.38],[6.35,9.38],cabin)
  trip(0,[0,1.6],[0,9.38],[6.35,9.38],cabin)
})

test('two carts can turn past each other at the Station lift landing',()=>{
  const jamb=world.solids.filter(b=>b.area==='Lantern Lift'&&b.minY<1)
  const rail=world.solids.filter(b=>b.area==='Alpine Express'&&b.minY<1)
  assert.ok(jamb.length&&rail.length)
  const lip=Math.max(...jamb.map(b=>b.maxZ)), face=Math.min(...rail.map(b=>b.minZ))
  assert.ok(face-lip>=2.68-1e-6,'Alpine Express intrudes into the waiting area')
  // Both turning circles must fit side by side across the landing.
  const mid=(face+lip)/2, x=cabin[0]
  trip(0,[x-1.5,mid],[x-1.5,lip+.72])
  trip(0,[x,mid],cabin)
  assert.ok(1.5>2*pivot)
})

test('upper lift serves both front galleries, the picnic tables and the ramp landings',()=>{
  for(const level of [1,2]){
    for(const x of [-11.61,11.61])trip(level,[x,4.68],apron,cabin)
  }
  for(const x of [-2.81,2.41])trip(1,[x,2.84],[x,4.68],apron,cabin)
  for(const {x,z} of [ramps[0].high,ramps[1].low]){
    trip(1,[x,z],[x,27.5],[-11.61,27.5],[-11.61,4.68],apron,cabin)
  }
  const {x,z}=ramps[1].high
  trip(2,[x,z],[x,4.68],apron,cabin)
})

// The slide solver uses a square player. Expand each barrier by its
// half-width and union the intervals on each potential escape line.
// This checks the entire edge including seams between rail and shaft.
function guarded(level,axis,at,from,to){
  const w=PLAYER.halfWidth,y=level*STEP
  const along=axis==='X'?'Z':'X'
  const spans=world.solids.filter(b=>b.maxY>y && b.minY<y+PLAYER.height &&
    b['min'+axis]-w<at && b['max'+axis]+w>at)
    .map(b=>[b['min'+along]-w,b['max'+along]+w]).sort((a,b)=>a[0]-b[0])
  let covered=from
  for(const [lo,hi] of spans){
    if(lo>=covered)break
    covered=Math.max(covered,hi)
  }
  assert.ok(covered>to,'unguarded level '+level+' '+axis+'='+at+' near '+covered)
}

test('bridge and cabin sides join the gallery rail without a path into the void',()=>{
  guarded(0,'Z',6.36,5.4,7.3)
  for(const level of [1,2]){
    guarded(level,'Z',6,-7.5,5.4)
    guarded(level,'Z',6,7.3,10.8)
    for(const x of [5.4,7.3])guarded(level,'X',x,6,8.48)
    guarded(level,'Z',8.48,5.4,7.3)
  }
})

test('upper thresholds have a level deck from the balcony edge into the shaft',()=>{
  const slabs=[]
  liftTower({put:()=>{},label:()=>{},box:(x,y,z,w,h,d)=>{
    slabs.push({left:x-w/2,right:x+w/2,front:z-d/2,back:z+d/2,top:y+h/2})
  }})
  for(const level of [1,2]){
    assert.ok(slabs.some(s=>Math.abs(s.top-level*STEP)<.025 &&
      s.left<=5.55 && s.right>=7.15 && s.front<=6 && s.back>=6.30),'missing bridge on '+level)
  }
  assert.ok(inCar({x:cabin[0],z:cabin[1]}))
})
