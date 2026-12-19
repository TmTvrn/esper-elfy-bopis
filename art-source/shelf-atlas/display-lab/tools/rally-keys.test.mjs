// W0 M03 · Pin saved keys, rally stop keys and the visit aliases.
// Players keep these names in localStorage and in shared links. If a rename
// is intended, add a read-old/write-new migration and update these tests.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import vm from 'node:vm'
import {tour,tourKey} from '../floor/tour.js'
import {visitRooms} from '../floor/site.js'
import {rally} from '../floor/rally-route.js'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const stops=JSON.parse(read('../../../../coordination/vendor/rally/stops.json'))
// cards.js is a classic script that declares `const rounds=[...]`.
const rounds=JSON.parse(vm.runInNewContext(read('../rally/cards.js')+';JSON.stringify(rounds)'))
const rallySource=read('../rally/rally.js')
const KEYS=['pitlane','salvage','patchbay','listening','goo','solweft','tasting','pour','garden','terrain','orbitloom','zipper','milktooth','chill']

test('rally cards.js and floor/rally-route.js keep the stops.json keys in order',()=>{
  const source=stops.map(s=>s.key)
  assert.deepEqual(source,KEYS)
  assert.deepEqual(rounds.map(r=>r.key),source)
  assert.deepEqual(rally.map(r=>r.key),source)
  assert.equal(new Set(source).size,source.length)
})

test('every rally key still opens a stop with ?visit=<key>&rally=1',()=>{
  const tourKeys=new Set(tour.map(s=>s.key))
  for(const key of KEYS){
    assert.ok(tourKeys.has(tourKey(key))||Object.hasOwn(visitRooms,key),'unreachable rally stop '+key)
  }
  assert.match(rallySource,/'\.\.\/floor\/\?visit='\+r\.key\+'&rally=1'/)
})

test('the stamp passport saves under bopis.rally.1 as a JSON array of rally keys',()=>{
  // Static pins: rally.js runs only in a browser page.
  assert.match(rallySource,/const saveKey='bopis\.rally\.1'/)
  assert.match(rallySource,/JSON\.parse\(localStorage\.getItem\(saveKey\)\)/)
  assert.match(rallySource,/if\(Array\.isArray\(saved\)\)stamps=new Set\(saved\.filter\(key=>idForKey\(key\)>=0\)\)/)
  assert.match(rallySource,/localStorage\.setItem\(saveKey,JSON\.stringify\(\[\.\.\.stamps\]\)\)/)
  // Unknown keys are dropped on load, so a renamed key loses its stamp.
  assert.match(rallySource,/const idForKey=key=>rounds\.findIndex\(r=>r\.key===key\)/)
})

test('the Blueberry Current toy keeps its best score under blueberry.best',()=>{
  const toy=read('../../../../coordination/vendor/boatyard/toy.js')
  assert.match(toy,/Number\(localStorage\.getItem\('blueberry\.best'\)\)\|\|0/)
  assert.match(toy,/localStorage\.setItem\('blueberry\.best',String\(stashedBest\)\)/)
})

test('visit aliases resolve as today: canopy→garden, mix→goo',()=>{
  assert.equal(tourKey('canopy'),'garden')
  assert.equal(tourKey('mix'),'goo')
  for(const key of ['garden','goo','lanternLift','cabinet','',null])assert.equal(tourKey(key),key)
  const keys=new Set(tour.map(s=>s.key))
  assert.ok(keys.has('garden')&&keys.has('goo'))
  // start-banner.js menuView (split out of play.js by M33) maps a visit back
  // to its fixed view. M25 moves this map next to tourKey; update this pin then.
  const banner=read('../floor/start-banner.js').replace(/\s+/g,'')
  assert.ok(banner.includes("views[({lanternLift:'balconyLift',garden:'canopy',goo:'mix'})[key]||key]"))
})

test('only the rally passport touches browser storage in the lab',()=>{
  // A new saved key needs a pin above. Explore itself persists nothing.
  const users=[]
  for(const dir of ['floor','lab','rally','casting','staging']){
    for(const name of readdirSync(new URL('../'+dir+'/',import.meta.url))){
      if(!/\.(js|mjs)$/.test(name))continue
      if(/localStorage|sessionStorage|indexedDB|document\.cookie/.test(read('../'+dir+'/'+name)))users.push(dir+'/'+name)
    }
  }
  assert.deepEqual(users,['rally/rally.js'])
})
