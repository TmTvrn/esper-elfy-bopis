// Run directly or import from verify.mjs. Never mutate the live floor or its stops.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildFloor} from '../../../art-source/shelf-atlas/display-lab/floor/plan.js'
import {walls} from '../../../art-source/shelf-atlas/display-lab/floor/walls.js'
import {exhibits} from '../../../art-source/shelf-atlas/display-lab/floor/islands.js'
import {features} from '../../../art-source/shelf-atlas/display-lab/floor/features.js'
import {sitePlaces} from '../../../art-source/shelf-atlas/display-lab/floor/site.js'
import {rows,sketch} from './sketch.mjs'

const ledger=rows('sets'), sets=new Map(ledger.map(r=>[r.set_id,r]))
const rooms=new Map(rows('zones').map(r=>[r.zone,r.name]))
assert.equal(sets.size,ledger.length,'Duplicate set ID')
assert.deepEqual(new Set(ledger.map(r=>r.zone)),new Set(rooms.keys()))
for(const r of ledger) {
  assert.ok(r.set_id.startsWith(r.kind+'-') && r.title && r.fit,r.set_id)
  assert.ok(['keep','move','cameo','retire'].includes(r.decision),r.set_id)
  assert.equal(r.target_room,rooms.get(r.zone),r.set_id)
  assert.equal(r.target_y,String('SLA'.indexOf(r.zone[0])*5.4),r.set_id)
  assert.ok([r.source_x,r.source_y,r.source_z].every(v=>v && Number.isFinite(+v)),r.set_id)
}
const visits=[...Object.keys(features),'show','snacks','checkout','tasting','listening','solweft','patchbay','salvage']
function source(id,title,x,y,z) {
  const r=sets.get(id)
  assert.ok(r,id)
  assert.deepEqual([r.title,+r.source_x,+r.source_y,+r.source_z],
    [title,...[x,y,z].map(n=>+n.toFixed(3))],id)
}
for(const w of walls) source('wall-'+w.key,w.name,w.x??w.side*(w.side<0?29.83:29.98),w.level*5.4,w.z)
for(const e of exhibits) source('island-'+e.name,e.title,e.x,e.y,e.z)
for(const key of visits) {
  const s=sitePlaces[key]
  source('visit-'+key,s.name,s.x,s.y??0,s.z)
}
assert.equal(ledger.length,walls.length+exhibits.length+visits.length+23)
assert.equal(ledger.filter(r=>r.kind==='set').length,23)
for(const p of rows('products')) {
  const id=p.product_id==='packier-expedition-pack'?'set-pack':'visit-'+p.current_stop
  assert.equal(sets.get(id)?.zone,p.zone,p.product_id)
}

const {world,job}=buildFloor(), solids=sketch(world.solids), plan=job.routePlanner({solids})
const lifts=rows('amenities').filter(r=>r.name==='Lantern Lift')
function route({x,y=0,z},blocked=false) {
  const lift=lifts.find(r=>+r.y===y), start={x:+lift.approach_x,y,z:+lift.approach_z}
  const path=plan(start,{x,y,z})
  if(blocked) return assert.equal(path.length,0,'Revisit stale stop at '+[x,y,z])
  const end=path.at(-1)
  assert.ok(end && Math.hypot(end.x-x,end.z-z)<.001,'Unreachable '+[x,y,z])
  let length=0, prev=start
  for(const p of path) {
    length+=Math.hypot(p.x-prev.x,p.z-prev.z)
    prev=p
  }
  const clear=Math.min(...solids.filter(s=>s.minY<y+1.8 && s.maxY>y+.05).map(s=>
    Math.hypot(Math.max(0,s.minX-x,x-s.maxX),Math.max(0,s.minZ-z,z-s.maxZ))))
  return [lift.floor,length.toFixed(2),clear.toFixed(3)]
}
for(const key of ['solweft','keepsake','seedgames']) route(sitePlaces[key],true)
assert.equal(sets.get('visit-solweft').zone,sets.get('visit-orbitloom').zone)
route(sitePlaces.orbitloom)

// Check the actual published coordinates and rounded measurements, not a second copy.
const notes=readFileSync(new URL('sets.md',import.meta.url),'utf8')
const points=notes.split('\n').filter(line=>/^\| [^|]+ \| (Attic|Station|Loop) \|/.test(line))
const expected=new Map([['Seed Games','seedgames'],['Spring Seed press','keepsake'],['SipZip','sipzip'],
  ['Gunkworks','gunkworks'],['Riftwick','riftwick']])
for(const line of points) {
  const [,name,floor,coords,length,clear]=line.split('|').map(s=>s.trim())
  const key=expected.get(name)
  assert.ok(expected.delete(name),name)
  const [x,z]=coords.replaceAll('−','-').split(',').map(Number)
  assert.deepEqual(route({x,z,y:+sets.get('visit-'+key).target_y}),[floor,length,clear],name)
}
assert.equal(expected.size,0,'Missing replacement visit')
console.log(ledger.length,'set records,',rooms.size,'rooms, 3 stale visits, 5 replacement routes and loom verified')
