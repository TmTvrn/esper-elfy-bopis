import assert from 'node:assert/strict'
import test from 'node:test'
import { buildFloor } from '../floor/plan.js'
import { buildSite } from '../floor/site.js'
import { STEP } from '../floor/levels.js'
import { hiddenByBuilding } from '../floor/visibility.js'

const {world}=buildFloor()

// Allow a 3 m square to turn at the aisle junctions. Test a narrower
// straight approach at the shutter, with the moving car omitted.
function clear(y,x,X,z,Z){
  const hit=world.solids.filter(s=>s.minY<y+2.5 && s.maxY>y+.05 &&
    s.minX<X && s.maxX>x && s.minZ<Z && s.maxZ>z)
  assert.deepEqual(hit,[],'Obstruction '+hit.map(s=>s.area)+' at '+[x,X,z,Z,y])
}
test('receiving to shaft leaves the shipping gate and pallet pocket clear',()=>{
  clear(0,-36.2,-33.2,29.9,42.2)
  clear(0,-40.75,-30.4,39.2,42.2)
  clear(0,-33.05,-30.75,40.7,45.55)
})
for(const level of [1,2]){
  const y=level*STEP
  test('gallery '+level+' pendants sit within the rear wall and outside the shaft',()=>{
    const back=world.solids.find(s=>s.area==='Gallery wall'&&s.minZ===45.8)
    const stones=[]
    buildSite({put(type,x,h,z,w,H,d){
      if(!['gem','bead'].includes(type)||x<-42.6||x>-30||h<y+1||h>y+3.5||z<45.5||z>46)return
      assert.ok(z-d/2>=back.minZ&&z+d/2<=back.maxZ)
      assert.ok(x-w/2>=back.minX&&x+w/2<=-33.65)
      if(type==='gem'&&H>.5)stones.push(x)
    }})
    assert.equal(new Set(stones).size,9)
  })
  test('gallery '+level+' opens onto the full rear aisle',()=>{
    clear(y,-33.05,-30.75,40.7,45.55)
    clear(y,-33.4,-24,39.2,42.2)
    clear(y,-27,-24,39.2,43.45)
    clear(y,-27,19,40.45,43.45)
    const shop={x:-25,y:y+1.62,z:40.7}
    const gallery={x:-35,y:y+1.62,z:40.7}
    for(const [p,t] of [[shop,gallery],[gallery,shop]]){
      assert.equal(hiddenByBuilding(p,{min:t,max:t}),false)
      const blocked={...t,z:36}
      assert.equal(hiddenByBuilding({...p,z:36},{min:blocked,max:blocked}),true)
    }
  })
}
test('crew roof, beams and gallery decks never intrude into the car',()=>{
  const surfaces=[]
  buildSite({box(x,y,z,w,h,d){
    if(x-w/2 < -30.16 && x+w/2 > -33.64 && z-d/2 < 45.79 && z+d/2 > 42.61 &&
      y+h/2>.05 && y-h/2<15.6)surfaces.push([x,y,z,w,h,d])
  }})
  assert.deepEqual(surfaces,[])
})
