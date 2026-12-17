import test from 'node:test'
import assert from 'node:assert/strict'
import { CollisionWorld } from '../../../../game/src/game/collision-world.js'
import { PLAYER } from '../../../../game/src/game/player-state.js'
import { buildFloor } from '../floor/plan.js'
import { checkout, lanes } from '../floor/checkout.js'
import { circuits } from '../floor/shopper-route.js'
import { expressInlay } from '../floor/express-inlay.js'

const {cos,sin,hypot,abs,max}=Math
const {world}=buildFloor()
const path=circuits.find(c=>c.lane===lanes[0])
const parts=[],installed=[]
const stock=list=>({
  box(x,y,z,w,h,d,color,rx=0,yaw=0){list.push({x,y,z,w,h,d,color,yaw})},
  put(type,x,y,z,w,h,d,color){list.push({type,x,y,z,w,h,d,color})}
})
expressInlay(stock(parts),lanes[0])
checkout({...stock(installed),solid(){},ball(){},label(){}})
const spine=parts.filter(p=>!p.type&&p.w>1)
const point=({x,z,d,yaw},t)=>({x:x+t*d*sin(yaw),z:z+t*d*cos(yaw)})

test('the Express inlay leaves the correct queue and stays flush past the column',()=>{
  const paint=new Set(installed.map(p=>JSON.stringify(p)))
  for(const p of parts){
    assert.ok(p.y-p.h/2>=0 && p.y+p.h/2<.05)
    assert.ok(paint.has(JSON.stringify(p)))
  }
  const start=point(spine[0],-.5),end=point(spine.at(-1),.5)
  const lane=installed.find(p=>!p.type&&p.x===lanes[0].x&&p.d>2)
  assert.ok(abs(start.x-lane.x)<.01&&abs(start.z-(lane.z-lane.d/2))<.03)
  assert.ok(end.x<start.x-.8&&end.z<5)
})

// Test every painted segment against the actual shopper circuit. Steer
// a 70 × 120 cm cart down the middle of the paint using its tangent.
test('the painted jog follows the live cart and a walker can stay on it',()=>{
  const solids=world.solids.filter(s=>s.minY<1.66&&s.maxY>.05)
  const collision=new CollisionWorld(world.solids.map(s=>({...s})))
  const walker={...point(spine[0],-.5),y:0}
  let along=.4
  for(const part of spine){
    const n=Math.ceil(part.d/.01)
    for(let i=0;i<=n;i++){
      const {x,z}=point(part,i/n-.5)
      const p=path.at(along+part.d*i/n)
      assert.ok(hypot(x-p.x,z-p.z)<.01,'Paint is off the cart line at '+[x,z])
      collision.slide(walker,x-walker.x,z-walker.z,PLAYER.halfWidth,PLAYER.height)
      assert.ok(hypot(walker.x-x,walker.z-z)<1e-6)
      const c=abs(p.fz),s=abs(p.fx)
      for(const b of solids){
        // Include the visible 790 mm round plinth in hall.js, which
        // projects beyond the square blocker at wheel height.
        const base=b.area==='Column'?.395:0
        const w=max(base,(b.maxX-b.minX)/2),h=max(base,(b.maxZ-b.minZ)/2)
        const a=x-(b.minX+b.maxX)/2,v=z-(b.minZ+b.maxZ)/2
        const gap=max(abs(a)-w-.35*c-.6*s,abs(v)-h-.35*s-.6*c,
          abs(a*p.fz-v*p.fx)-.35-w*c-h*s,abs(a*p.fx+v*p.fz)-.6-w*s-h*c)
        const minimum=b.area==='Column'?.32:.095
        if(gap<minimum)assert.fail(b.area+' leaves '+gap+' m at '+[x,z])
      }
    }
    along+=part.d
  }
  assert.ok(along>4)
})

function luminance(color){
  const [r,g,b]=color.slice(1).match(/../g).map(hex=>parseInt(hex,16)/255)
    .map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
}
test('the first two high-contrast paper arrows point west before the obstruction',()=>{
  const arrows=parts.filter(p=>!p.type&&p.w>.3&&p.w<.5)
  const steps=[1,1.8,2.4,3.23,4.2]
  assert.equal(arrows.length,2*steps.length)
  const dark=luminance(spine[0].color)+.05
  assert.ok((luminance(lanes[0].light)+.05)/dark>4.5)
  for(let i=0;i<arrows.length;i+=2){
    const a=arrows[i],b=arrows[i+1]
    const x=(a.x+b.x)/2,z=(a.z+b.z)/2,yaw=(a.yaw+b.yaw)/2
    const p=path.at(steps[i/2])
    assert.ok(hypot(x-p.x,z-p.z)<.01)
    assert.ok(sin(yaw)*p.fx+cos(yaw)*p.fz>.995,'Arrow off course at '+[x,z])
    if(i<4)assert.ok(sin(yaw)<-.4&&z>7)
    assert.ok((luminance(a.color)+.05)/dark>7)
  }
})
