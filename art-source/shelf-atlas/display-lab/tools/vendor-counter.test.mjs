import assert from 'node:assert/strict'
import test from 'node:test'
import {buildFloor} from '../floor/plan.js'
import {tastingCounter, tastingStop, vendorPrints, vendors} from '../floor/vendor-counter.js'

test('the tasting counter leaves an open cross aisle from Luna Line to Snack Express',()=>{
  const {world:{solids}}=buildFloor()
  const counter=solids.find(s=>s.area===tastingStop.name)
  assert.ok(counter)
  assert.ok(counter.maxX<solids.find(s=>s.area==='Snack Express').minX)
  const opposite=solids.filter(s=>s!==counter && s.minY<2 && s.maxZ>counter.minZ &&
    s.minX<counter.maxX && s.maxX>counter.minX)
  const edge=Math.min(...opposite.map(s=>s.minZ))
  assert.ok(edge-counter.maxZ>=3.3)
  assert.ok(tastingStop.z>counter.maxZ+.25 && tastingStop.z<edge-.25)
})

test('all 21 pack faces and 3 framed prints have physical supports',()=>{
  const backs=[]
  tastingCounter({solid(){},put(){},label(){},box(x,y,z,w,h,d){
    backs.push({x,y,z:z+d/2,w,h})
  }})
  for(const vendor of vendors){
    const prints=vendorPrints.filter(face=>face.vendor===vendor)
    assert.equal(prints.length,8)
    assert.equal(prints.filter(face=>face.y>1.7).length,1)
    for(const {x,y,z,size} of prints){
      assert.ok(backs.some(b=>Math.abs(b.x-x)+size/2<=b.w/2 &&
        Math.abs(b.y-y)+size/2<=b.h/2 && z>b.z && z-b.z<.005),vendor+' at '+[x,y,z])
    }
  }
})
