import assert from 'node:assert/strict'
import test from 'node:test'
import {buildFloor} from '../floor/plan.js'
import {circuits,shopperFlow,avoidShoppers} from '../floor/shopper-route.js'
import {lanes,till,checkoutStop} from '../floor/checkout.js'
import {PLAYER} from '../../../../game/src/game/player-state.js'

const walls=buildFloor().world.solids.filter(s=>s.minY<1.66&&s.maxY>.05)
const dt=1/60

// Separating axes of both rectangles test the actual 70 × 120 cm envelope,
// including the rear corners at the tight turn past the express column.
function separation({x,z,fx,fz},wall){
  const a=(wall.maxX-wall.minX)/2,b=(wall.maxZ-wall.minZ)/2
  const u=x-wall.minX-a,v=z-wall.minZ-b
  if(Math.abs(u)>a+1||Math.abs(v)>b+1)return Infinity
  const cos=Math.abs(fz),sin=Math.abs(fx)
  return Math.max(Math.abs(u)-a-.35*cos-.6*sin, Math.abs(v)-b-.35*sin-.6*cos,
    Math.abs(u*fx+v*fz)-.6-a*sin-b*cos,Math.abs(u*fz-v*fx)-.35-a*cos-b*sin)
}

for(const [i,path] of circuits.entries()){
  test(lanes[i].name+' clears the shop and the crossing all the way to Luna Line',()=>{
    const start=path.at(0)
    assert.equal(start.x,lanes[i].x)
    assert.ok(Math.abs(start.z-till.z)<.2)
    assert.deepEqual(path.at(path.length),start)
    let nearest=Infinity,previous=start,incoming=0,outgoing=0,platform=false
    for(let d=0;d<path.length;d+=.02){
      const p=path.at(d)
      assert.ok(Math.hypot(p.x-previous.x,p.z-previous.z)<.0201)
      assert.ok(p.fx*previous.fx+p.fz*previous.fz>.997,'turn too sharp at '+[p.x,p.z])
      for(const wall of walls)nearest=Math.min(nearest,separation(p,wall))
      if(p.z<0 && previous.z>=0)outgoing++
      if(p.z>=0 && previous.z<0)incoming++
      if(p.z<-33)platform=true
      previous=p
    }
    assert.ok(nearest>.095,'clearance '+nearest)
    assert.ok(platform && incoming===1 && outgoing===1)
  })
}

test('queues clear after shoppers stop for a visitor on the merging paths',()=>{
  const sim=shopperFlow()
  const seen=new Set()
  let minGap=Infinity
  // Reproduce the closely staggered arrivals that used to pinch a corner.
  for(let tick=0;tick<60*240;tick++){
    const frame=Math.floor(tick/483)
    const player=tick<60*95?{...circuits[(6+frame)%2].at((60.6+frame*6.334)%27-12),y:0}:undefined
    sim.step(dt,player)
    for(const c of sim.carts){
      if(c.service){
        seen.add(c.path.lane)
        assert.equal(c.velocity,0)
        assert.equal(c.pose.x,c.path.lane.x)
      }
      assert.ok(Math.hypot(c.pose.x-c.prev.x,c.pose.z-c.prev.z)<=1.521*dt)
      for(const other of sim.carts)if(other.id<c.id)
        minGap=Math.min(minGap,Math.hypot(c.pose.x-other.pose.x,c.pose.z-other.pose.z))
    }
  }
  assert.equal(seen.size,2)
  assert.ok(minGap>2*Math.hypot(.35,.60),'turning carts too close '+minGap)
  assert.ok(sim.carts.every(c=>c.served>=2))
})

test('a visitor in the express lane stops oncoming traffic, then releases it',()=>{
  const sim=shopperFlow(),cart=sim.carts[0],player={x:cart.pose.x,z:7.1,y:0}
  for(let i=0;i<600;i++)sim.step(dt,player)
  assert.ok(Math.hypot(player.x-cart.pose.x,player.z-cart.pose.z)>1)
  assert.equal(cart.velocity,0)
  for(let i=0;i<600;i++)sim.step(dt,checkoutStop)
  assert.ok(cart.distance>10)
})

test('a stride into a waiting cart is stopped but a customer can back away or pass above',()=>{
  const {carts}=shopperFlow()
  const {x,z}=carts[0].pose
  const p={x:x-1.12,y:0,z,prevX:x-1.12,prevZ:z}
  for(let i=0;i<15;i++){
    p.prevX=p.x
    p.x+=PLAYER.runSpeed*dt
    avoidShoppers(p,carts)
  }
  // The side rail is 35 cm from the centre. Pass beside it with the
  // entire player footprint clear and at least 5 cm of space left over.
  assert.ok(x-p.x>.35+PLAYER.halfWidth+.05)
  assert.ok(x-p.x<.8,'a side approach still uses the old turning circle')
  p.prevX=p.x
  p.x-=.1
  avoidShoppers(p,carts)
  assert.ok(p.x<p.prevX)
  // A tour jump is allowed to escape in any direction.
  Object.assign(p,{x:x+.04,prevX:x})
  avoidShoppers(p,carts)
  assert.equal(p.x,x+.04)
  Object.assign(p,{y:5.4,x,prevX:x-.1})
  avoidShoppers(p,carts)
  assert.equal(p.x,x)
})

test('a visitor near the doorway or pickup counter leaves room for both streams to pass',()=>{
  // Compare 3 minutes of traffic with a visitor arriving ten seconds in.
  // Include the extreme edge positions beside both door jambs.
  function services(x,z){
    const sim=shopperFlow()
    const visitor={x,z,y:0}
    const wall={minX:x-PLAYER.halfWidth,maxX:x+PLAYER.halfWidth,
      minZ:z-PLAYER.halfWidth,maxZ:z+PLAYER.halfWidth}
    let nearest=Infinity
    for(let i=0;i<60*180;i++){
      const active=i>=600&&Number.isFinite(x)
      sim.step(dt,active?visitor:undefined)
      if(active)for(const c of sim.carts)nearest=Math.min(nearest,separation(c.pose,wall))
    }
    assert.ok(nearest>.095,'cart came within '+nearest+' m at '+[x,z])
    return lanes.map(l=>sim.carts.reduce((n,c)=>n+(c.path.lane===l?c.served:0),0))
  }
  const baseline=services()
  assert.ok(baseline.every(n=>n>0))
  for(const point of [[0,-.2],[.1,-.2],[-.3,-.2],[.42,-.2],[1.9,-.2],[-1.9,-.2],[-8.85,1.6],[-8.85,1.8]]){
    assert.deepEqual(services(...point),baseline,'unexpected queue at '+point)
  }
})
