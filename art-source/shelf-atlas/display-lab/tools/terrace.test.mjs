import test from 'node:test'
import assert from 'node:assert/strict'
import { terrace, terraceStop } from '../floor/terrace.js'
import { STEP } from '../floor/levels.js'
import { buildFloor } from '../floor/plan.js'

const solids=[],parts=[]
terrace({
  solid:(area,minX,maxX,minZ,maxZ,minY,maxY)=>solids.push({area,minX,maxX,minY,maxY,minZ,maxZ}),
  box:(...p)=>parts.push(p),put:(_, ...p)=>parts.push(p),
  label:()=>{},prop:(_,x,y,z,w,h,d)=>parts.push([x,y+h/2,z,w,h,d])
})
const shop=buildFloor().world.solids
const installed=shop.filter(b=>b.area===terraceStop.name)
const existing=shop.filter(b=>b.area!==terraceStop.name && b.minY<STEP+2.2 && b.maxY>STEP+.04)
const clear=(list,minX,maxX,minZ,maxZ)=>{
  for(const b of list)assert.ok(b.maxX<=minX || b.minX>=maxX || b.maxZ<=minZ || b.minZ>=maxZ,
    b.area+' obstructs '+JSON.stringify([minX,maxX,minZ,maxZ]))
}

test('Loop terrace fits between the windows and promenade',()=>{
  if(installed.length)assert.deepEqual(installed,solids)
  assert.equal(terraceStop.y,STEP)
  assert.equal(solids.length,5)
  for(const b of solids){
    assert.equal(b.minY,STEP)
    clear(existing,b.minX,b.maxX,b.minZ,b.maxZ)
  }
  for(const [x,y,z,w,h,d] of parts){
    assert.ok(x-w/2>=-4 && x+w/2<=3.6 && z-d/2>=.2 && z+d/2<=3.5)
    assert.ok(y-h/2>=STEP-1e-5 && y+h/2<=STEP+4.91)
  }
})

test('parked carts and a snack queue leave the rail clear',()=>{
  const busy=[...existing,...solids]
  for(const x of [-2.81,2.41]){
    // A 70 × 120 cm cart can rotate in a 1.44 m square and nose up
    // directly beside a second parked cart or seated companion.
    clear(busy,x-.72,x+.72,2.06,5.65)
    for(const s of [-1,1]){
      const u=x+s*.41
      clear(busy,u-.35,u+.35,2.06,5.65)
      busy.push({area:'parked',minX:u-.35,maxX:u+.35,minZ:2.06,maxZ:3.26})
    }
  }
  clear(busy,-1.14,.74,1.19,5.65)
  busy.push({area:'line',minX:-1.14,maxX:.74,minZ:1.19,maxZ:3.5})
  clear(busy,-4,3.6,3.51,5.9)
  const {x,z}=terraceStop
  clear(busy,x-.35,x+.35,z-.35,z+.35)
})
