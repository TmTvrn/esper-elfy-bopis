import assert from 'node:assert/strict'
import test from 'node:test'
import {buildFloor} from '../floor/plan.js'
import {presentStock} from '../floor/presentation.js'

test('archive mode retains its museum order and rejects the live Stadium Set at the same spot',async()=>{
  const saved=globalThis.location
  try{
    globalThis.location=new URL('http://localhost/floor/?archive=1')
    const {items,scan,goal}=await import('../floor/pickup-route.js?test=archive')
    const floor=buildFloor(), live=presentStock(floor)
    assert.equal(items[2].label,'Dinosaur Museum Set')
    const hit=(plan,turn)=>scan(goal('17'),plan.world.solids,[...plan.bays,...plan.extras],turn)
    for(const turn of [true,false]){
      assert.equal(hit(floor,turn),'17')
      assert.equal(hit(live,turn),'wrongItem')
    }
  }finally{
    if(saved===undefined)delete globalThis.location
    else globalThis.location=saved
  }
})
