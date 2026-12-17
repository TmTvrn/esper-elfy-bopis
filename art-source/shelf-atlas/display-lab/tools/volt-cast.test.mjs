import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {castStudy} from './loft-check.mjs'
import {castContacts} from './cast-contacts.mjs'
import {buildFloor} from '../floor/plan.js'

const {dimensions,shells,supports,surface,points,indices}=castStudy('voltkin','collectibles')
test('Voltkin keeps the packed stance with fewer triangles',dimensions)
test('the charging sphere, electrodes, coils and fists are solid',shells)
test('all of the knuckle pads sit on the ring, bleachers, cards and podium',supports)
test('the windings and etched curls touch without folding through themselves',()=>{
  const {groups,crossings}=castContacts({pos:points.map(v=>v.toArray()),indices})
  assert.equal(groups.length,1)
  assert.deepEqual(crossings,[])
})
test('both eyes, all three bolts and the grin remain visible from the aisle',()=>{
  for(const [x,y] of [[-.1,.64],[.1,.64],[0,.74],[-.35,.194],[.35,.194]]){
    const {color}=surface(x,y)
    assert.ok(color.r>.68&&color.g>.46&&color.b<.26)
  }
  for(const x of [-.085,.085])assert.ok(surface(x,.63).color.r<.08)
  for(const x of [-.075,.068])assert.ok(surface(x,.525).color.g>.45)
})

function packedHeight(id,pack){
  const data=readFileSync(new URL('../scenery/'+pack+'.glb',import.meta.url))
  const doc=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)))
  const node=doc.nodes.find(p=>p.extras?.model===id)
  const prim=doc.meshes[node.mesh].primitives[0],a=doc.accessors[prim.attributes.POSITION]
  return a.max[1]/(a.normalized?32767:1)
}

test('the three miniature Voltkin figures and Knuckle Vesper clear the ring above',t=>{
  const {accents,decorate}=buildFloor()
  const hero=accents.find(m=>m.model==='voltkin'&&m.size>1)
  const card=accents.filter(m=>m.display===hero.display&&m.y<hero.y&&
    ['voltkin','knuckle_vesper'].includes(m.model))
  assert.equal(card.filter(m=>m.model==='voltkin').length,3)
  assert.equal(card.filter(m=>m.model==='knuckle_vesper').length,1)
  const heights={knuckle_vesper:packedHeight('knuckle_vesper','loop'),
    voltkin:Math.max(packedHeight('voltkin','collectibles'),...points.map(p=>p.y))}
  const overhead=[]
  function put(type,x,y,z,w,h,d,c,rx,ry=0,rz){
    if(type==='box'&&!rx&&!rz&&y<hero.y)overhead.push({x,z,w,d,ry,base:y-h/2})
  }
  decorate({put,box:(...args)=>put('box',...args),label(){},ball(){}})
  for(const m of card){
    let top=Infinity
    for(const {x,z,w,d,ry,base} of overhead){
      const u=(m.x-x)*Math.cos(ry)-(m.z-z)*Math.sin(ry)
      const v=(m.x-x)*Math.sin(ry)+(m.z-z)*Math.cos(ry)
      if(Math.abs(u)<w/2&&Math.abs(v)<d/2&&base>m.y)top=Math.min(top,base)
    }
    const gap=top-m.y-heights[m.model]*m.size
    assert.ok(Number.isFinite(gap)&&gap>0,m.model+' headroom '+gap)
    t.diagnostic(m.model+' headroom '+(gap*1000).toFixed(2)+' mm')
  }
})
