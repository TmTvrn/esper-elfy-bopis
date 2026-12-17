import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import { CollisionWorld } from '../../../../game/src/game/collision-world.js'
import { PLAYER, PlayerState } from '../../../../game/src/game/player-state.js'
import { floorPlanner } from '../floor/levels.js'
import { goal } from '../floor/pickup-route.js'
import { distance, guide } from '../floor/pickup-walk.js'
import { buildFloor } from '../floor/plan.js'
import { buildSite, stops } from '../floor/site.js'
import pickup from '../staging/model.js'

const {world,props}=buildFloor()
const labels=[]
buildSite({label:(text,x,y,z,ry)=>labels.push({text,x,y,z,ry})})
function anchor(name){
  const p=stops.find(p=>p.name===name)
  assert.ok(p,'Missing stop: '+name)
  return p
}
const snackStop=anchor('Snack Express'), holdingStop=anchor('Pickup room')
const fixture=name=>world.solids.find(s=>s.area===name)

test('operations viewpoints and the through lane clear the installed fixtures',()=>{
  assert.ok(fixture(snackStop.name))
  const collision=new CollisionWorld(world.solids.map(s=>({...s})))
  for(const p of [snackStop,holdingStop,anchor('Picking'),anchor('Packing'),anchor('Dispatch office')]){
    const here={x:p.x,y:0,z:p.z}
    collision.slide(here,0,0,PLAYER.halfWidth,PLAYER.height)
    assert.deepEqual(here,{x:p.x,y:0,z:p.z},p.name)
  }
  // A successful detour would not guarantee clearance for the trolley.
  for(const s of world.solids){
    if(s.minY>=PLAYER.height || s.maxY<=.05 || s.maxZ<=6.7 || s.minZ>=23.45)continue
    assert.ok(s.maxX<=-34.2-1.29 || s.minX>=-34.2+1.29,s.area+' obstructs the cart lane')
  }
})

test('walk from Snack Express through Stage 03 and pickup to the dock and back to dispatch',()=>{
  const player=new PlayerState(world.spawn), route=floorPlanner(world), walker=guide(world)
  const cabinet=fixture('Chilled and frozen')
  const cold={name:'Cold storage',x:cabinet.maxX+1,z:(cabinet.minZ+cabinet.maxZ)/2,yaw:Math.PI/2,pitch:0}
  for(const stop of [snackStop,{...goal('stage'),name:'Stage 03'},holdingStop,anchor('Shipping dock'),
    anchor('Dispatch office'),cold,anchor('Packing'),anchor('Picking'),anchor('Break room')]){
    const path=route(player,stop)
    assert.ok(path.length,'No route to '+stop.name)
    walker.start(player,path,stop)
    for(let i=0;walker.active;i++){
      assert.ok(i<1800,'Stuck walking to '+stop.name)
      assert.equal(walker.step(player,1/60),undefined,stop.name)
    }
    assert.ok(distance(player,stop)<.005,stop.name)
  }
})

test('every Ready parcel faces the aisle at its assigned storage address',()=>{
  const {units}=pickup.snapshot(pickup.orders[0].id,pickup.steps.indexOf('Ready'))
  assert.equal(units.length,6)
  // Exclude the example ticket on the training board behind the pack bench.
  for(const {tag,place,zone} of units){
    const cold=zone==='Chilled'||zone==='Frozen'
    const s=fixture(cold?'Chilled and frozen':'Dry storage')
    function read(text){
      const matches=labels.filter(p=>p.text===text && p.x>=s.minX && p.x<=s.maxX && p.z>=s.minZ && p.z<=s.maxZ)
      assert.equal(matches.length,1,text+' on '+s.area)
      assert.ok((holdingStop.x-matches[0].x)*Math.sin(matches[0].ry)>0,text+' faces the aisle')
      return matches[0]
    }
    const bag=read(tag), address=read(place)
    if(zone==='Oversize'){
      assert.ok(Math.max(bag.y,address.y)<.65 && Math.abs(bag.z-address.z)<1.25,tag)
    }else{
      assert.ok(Math.abs(bag.z-address.z)<.1,tag+' aligned with '+place)
      if(cold)assert.ok(Math.abs(read(zone.toUpperCase()).z-bag.z)<.1,tag+' in '+zone)
      const gap=cold ? address.y-bag.y : bag.y-address.y
      assert.ok(gap>0 && gap<.8,tag+' at the correct tier')
    }
  }
})

test('the ready board gives each customer the same holding addresses as the handheld',()=>{
  for(const {id,name} of pickup.orders){
    const {units}=pickup.snapshot(id,pickup.steps.indexOf('Ready'))
    const entry=labels.find(p=>p.text===String(id))
    assert.ok(entry)
    const row=labels.filter(p=>p.x< -30 && Math.abs(p.x-entry.x)<.01 && p.y===entry.y)
    assert.ok(row.some(p=>p.text===name.toUpperCase()))
    const addresses=row.filter(p=>/^[ACFX]\d\d$/.test(p.text)).map(p=>p.text)
    assert.deepEqual(addresses.sort(),units.filter(u=>u.orderId===id).map(u=>u.place).sort())
  }
})

test('all SimReady placements have credited, bottom-centred meshes in the private pack',()=>{
  const read=path=>readFileSync(new URL(path,import.meta.url))
  const bytes=read('../scenery/operations.glb')
  assert.equal(bytes.toString('ascii',0,4),'glTF','Fetch operations.glb with Git LFS')
  const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
  const credits=read('../scenery/operations.md').toString()
  const inventory=read('../../../nvidia.csv').toString()
  assert.deepEqual(new Set(doc.nodes.map(n=>n.name)),new Set(props.map(p=>p.id)))
  for(const {name,mesh,extras} of doc.nodes){
    const folder=inventory.split('\n').find(line=>line.includes(','+extras.package+',CC-BY-4.0,'))?.split(',')[1]
    assert.ok(folder,name)
    assert.ok(credits.includes('`'+name+'` | `'+folder+'`'))
    const [primitive]=doc.meshes[mesh].primitives
    const position=doc.accessors[primitive.attributes.POSITION]
    assert.deepEqual(position.min,[-.5,0,-.5],name)
    assert.deepEqual(position.max,[.5,1,.5],name)
  }
  for(const {id,x,y,z,w,h,d,ry} of props){
    assert.ok([x,y,z,w,h,d,ry].every(Number.isFinite) && Math.min(w,h,d)>0,id)
  }
})
