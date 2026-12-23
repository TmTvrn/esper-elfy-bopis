import assert from 'node:assert/strict'
import test from 'node:test'
import { PLAYER } from '../../../../archive/gray-store/src/game/player-state.js'
import { rampPoint } from '../floor/curve.js'
import { STEP, ramps, run } from '../floor/levels.js'
import { hiddenByBuilding, shelfScreens } from '../floor/visibility.js'
import { cartEye } from '../floor/shot-framing.js'

const point=(x,y,z)=>({x,y,z})
const bounds=(min,max=min)=>({min,max})
const hidden=(eye,target)=>hiddenByBuilding(eye,bounds(target))
const eye=PLAYER.eyeHeight

test('the atrium is open in both directions through two floors',()=>{
  const low=point(3,eye,9), high=point(-7,2*STEP+eye,24)
  assert.equal(hidden(low,high),false)
  assert.equal(hidden(high,low),false)
  // A same-level sightline crossing the void is not a floor crossing.
  assert.equal(hidden(point(-20,STEP+eye,16),point(25,STEP+eye,16)),false)
  // Check both slabs independently. From the atrium to this outer wing,
  // only the upper slab blocks the ray.
  const wing=point(18,high.y,low.z)
  assert.equal(hidden(low,wing),true)
  assert.equal(hidden(wing,low),true)
})

test('each ramp keeps both landings in sight before, during and after the level transition',()=>{
  for(const r of ramps) {
    const landings=[r.low,r.high].map(p=>point(p.x,p.y+eye,p.z))
    for(const offset of [-1.3,0,1.3]) for(let step=0;step<=80;step++) {
      const t=step/80
      const stepPoint=rampPoint(r.i,t*run,offset)
      const p=point(stepPoint.x,stepPoint.y+eye,stepPoint.z)
      for(const end of landings) {
        assert.equal(hidden(p,end),false,'ramp '+r.i+' at '+step+' to '+end.z)
        assert.equal(hidden(end,p),false,'ramp '+r.i+' from '+end.z+' to '+step)
      }
    }
  }
})

test('the side balconies and both end decks block adjacent floors, not a box spanning the slab',()=>{
  for(const level of [1,2]) for(const [x,z] of [[-19,16],[19,16],[0,3],[0,36]]) {
    const y=level*STEP, lower=point(x,y-STEP+eye,z), upper=point(x,y+eye,z)
    assert.equal(hidden(lower,upper),true)
    assert.equal(hidden(upper,lower),true)
    const post=bounds(point(x-.1,y-.85,z-.1),point(x+.1,y+.8,z+.1))
    assert.equal(hiddenByBuilding(lower,post),false)
    assert.equal(hiddenByBuilding(upper,post),false)
  }
})

test('crew and shipping doors pass sightlines both ways, the separating wall and upper floor do not',()=>{
  for(const z of [4.7,40.7,20]) {
    const shop=point(-25,eye,z), crew=point(-35,eye,z)
    assert.equal(hidden(shop,crew),z===20)
    assert.equal(hidden(crew,shop),z===20)
    assert.equal(hidden(point(-25,2*STEP+eye,z),crew),true)
    assert.equal(hidden(crew,point(-25,2*STEP+eye,z)),true)
  }
  const wall=point(-30,eye,20)
  const crossing=bounds(point(-30.5,1,19),point(-29.5,2,21))
  assert.equal(hiddenByBuilding(point(-35,eye,20),crossing),false)
  assert.equal(hiddenByBuilding(point(-25,eye,20),crossing),false)
  assert.equal(hidden(wall,point(-35,eye,20)),false)
})

test('the front balcony screens deep stock from the lot but preserves the view out',()=>{
  const attic=point(-19,2*STEP+eye,22),lot=point(0,eye,-12)
  // The ray passes x=-16.0, z=16.7 in the west slab. The city and
  // parking batches on the other side never enter the storefront test.
  assert.equal(hidden(lot,attic),true)
  assert.equal(hidden(attic,lot),false)
  assert.equal(hidden(lot,point(-8,2*STEP+eye,.4)),false,'through the Attic window')
  for(const p of [point(-37,eye,-7),point(-40,eye,51),point(35,eye,12)]) {
    assert.equal(hidden(p,attic),false)
    assert.equal(hidden(attic,p),false)
  }
  assert.equal(hiddenByBuilding(attic,bounds(point(-20,.3,-.8),point(-17,1.8,.4))),false)
  assert.equal(hiddenByBuilding(attic,bounds(point(-44,.2,44),point(-37,2,47))),false)
})

test('every storefront opening passes both eye heights and solid walls screen all three levels',()=>{
  for(const y of [cartEye,eye]){
    for(let l=0;l<3;l++){
      const h=l*STEP+y
      for(let i=l===2?-4:-3;i<=[1,0,4][l];i++){
        const x=i*4.4
        assert.equal(hidden(point(x,h,-2.37),point(x,h,19)),false,'window '+i+' level '+l)
      }
      for(const x of [-24,24])assert.equal(hidden(point(x,h,-2.37),point(x,h,19)),true)
    }
    // From under the open entrance the upper target clears both lips.
    const entry=point(0,y,-1.16)
    assert.equal(hidden(entry,point(0,2*STEP+y,25.5)),false)
    assert.equal(hidden(entry,point(0,STEP+y,5.5)),true)
    // Equal heights behind solid wall and open glass can share a batch.
    const a=point(-29,y,.4),b=point(29,y,1),p=point(0,y,-2)
    for(const x of [a.x,b.x])for(const z of [a.z,b.z])assert.equal(hidden(p,point(x,y,z)),true)
    assert.equal(hiddenByBuilding(p,bounds(a,b)),false,'central doorway')
  }
})

test('a glimpse over a floor reached outside the store preserves the whole batch',()=>{
  const p=point(-8.8,eye,-4)
  const a=point(-8.9,6.5,.4),b=point(-8.7,7.05,4)
  // The distant edge is behind the front slab. The top of the near
  // edge has already cleared the slab before it reaches the window.
  assert.equal(hidden(p,b),true)
  assert.equal(hidden(p,point(a.x,b.y,a.z)),false)
  assert.equal(hiddenByBuilding(p,bounds(a,b)),false)
  const side=point(18,eye,-1)
  assert.equal(hiddenByBuilding(side,bounds(point(17,1,-.1),point(19,2,.14))),false,'straddling the facade')
})

test('a visible corner keeps the entire box, even when its center is occluded',()=>{
  const cases=[
    // Up and down through the east side of the atrium.
    [point(18,eye,16),point(3,6.1,15),point(16,9.4,17)],
    [point(18,9,16),point(3,.2,15),point(15,4.7,17)],
    // Through the rear edge of the opening.
    [point(0,eye,34),point(-1,6.1,18),point(1,9.4,33)],
    // Only the near end of each crew-side batch projects into a door.
    [point(-25,eye,9),point(-43,1,1.1),point(-33,2,7)],
    [point(-25,eye,36),point(-43,1,37),point(-33,2,44)]
  ]
  for(const [p,a,b] of cases) {
    const center=point((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)
    assert.equal(hidden(p,center),true,'fixture center '+JSON.stringify(center))
    const corners=[]
    for(const x of [a.x,b.x]) for(const y of [a.y,b.y]) for(const z of [a.z,b.z])
      corners.push(point(x,y,z))
    assert.ok(corners.some(c=>!hidden(p,c)),'a corner must be in view')
    assert.equal(hiddenByBuilding(p,bounds(a,b)),false)
  }
})

test('a diagonal glimpse through the atrium keeps a box with exactly one exposed corner',()=>{
  const p=point(18,eye,34), a=point(3,6.1,18), b=point(16,9.4,33)
  for(const x of [a.x,b.x]) for(const y of [a.y,b.y]) for(const z of [a.z,b.z])
    assert.equal(hidden(p,point(x,y,z)),x!==a.x||y!==a.y||z!==a.z)
  assert.equal(hiddenByBuilding(p,bounds(a,b)),false)
})

test('an opening can intersect the middle of a box even if all corners are hidden',()=>{
  const p=point(-25,eye,4.7), a=point(-35,1,.1), b=point(-34,2,20)
  for(const x of [a.x,b.x]) for(const y of [a.y,b.y]) for(const z of [a.z,b.z])
    assert.equal(hidden(p,point(x,y,z)),true)
  assert.equal(hidden(p,point(-34.5,1.5,4.7)),false)
  assert.equal(hiddenByBuilding(p,bounds(a,b)),false)
})

test('a gondola only hides stock when the whole box projects strictly onto the spine',()=>{
  for(const ry of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    const across=Math.abs(Math.sin(ry))>.9
    const c=Math.round(Math.cos(ry)),s=Math.round(Math.sin(ry))
    const screen=shelfScreens([{x:s,y:0,z:c,ry,prims:[
      {kind:'box',x:0,y:.12,z:-1,w:6.09,h:2.68,d:.08},
    ]}])
    const local=(u,h,d)=>across?point(d,h,u):point(u,h,d)
    for(const side of [-1,1]){
      const camera=local(0,eye,side*3)
      screen.prepare(camera)
      const hidden=(u,v,lo,hi,d,D)=>screen.hides(camera,bounds(local(u,lo,d),local(v,hi,D)))
      assert.ok(hidden(-3,3,.1,3,-side*5-1,-side*5+1))
      assert.ok(!hidden(-3,3,.1,3,-.01,.01),'straddles board')
      assert.ok(!hidden(-1,1,.3,2,side*2-.1,side*2+.1),'near side')
      assert.ok(!hidden(-7.6,1,.3,2,-side*5-1,-side*5+1),'one side exposed')
      assert.ok(!hidden(-1,1,.3,4.5,-side*5-1,-side*5+1),'top exposed')
      assert.ok(!hidden(-1,1,-2.1,2,-side*5-1,-side*5+1),'feet exposed')
      camera.y=5.3
      screen.prepare(camera)
      assert.ok(!hidden(-1,1,0,2,-side*5-1,-side*5+1),'upper floor')
    }
  }
})

test('across the atrium, only the part inside the far spine can disappear',()=>{
  const screen=shelfScreens([{x:0,y:5.4,z:26,ry:0,prims:[
    {kind:'box',x:0,y:.12,z:0,w:6.09,h:2.68,d:.08}
  ]}])
  const camera=point(0,1.62,0)
  screen.prepare(camera)
  assert.ok(screen.hides(camera,bounds(point(-1,8,36),point(1,9,38))))
  assert.ok(!screen.hides(camera,bounds(point(-1,7,36),point(1,9,38))),'bottom exposed')
  assert.ok(!screen.hides(camera,bounds(point(-1,8,36),point(1,11,38))),'top exposed')
  assert.ok(!screen.hides(camera,bounds(point(-1,7,22),point(1,8,24))),'in front of spine')
  assert.ok(!screen.hides(camera,bounds(point(-1,7,24),point(1,9,29))),'through spine')
})

test('the underside of the balcony screens a grazing ray that clears the top edge',()=>{
  const shopper=point(14.8,1.62,16)
  // At the underside it crosses x≈11.1, just inside the balcony.
  // At the upper surface it would pass through the open atrium.
  const target=point(8.6,7.12,16)
  assert.equal(hidden(shopper,target),true)
  assert.equal(hidden(target,shopper),true)
  assert.equal(hidden(shopper,point(7.52,7.12,16)),false)
})
