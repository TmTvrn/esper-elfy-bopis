import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {casting} from './casting.mjs'
import {toyHomes} from './toy-homes.mjs'

const rows=casting()
const {summary,ledger,substitutions,proposals,stopsLosingAllModels,differences}=toyHomes(rows)
const byId=new Map(ledger.map(r=>[r.id,r]))
const use=(id,key)=>byId.get(id).secondary.find(s=>s.key===key)

test('each placed model has one live home and every copy is accounted for once',()=>{
  assert.equal(ledger.length,summary.placed)
  assert.equal(byId.size,ledger.length)
  for(const row of rows){
    const result=byId.get(row.id)
    if(!row.sites.length){
      assert.equal(result,undefined)
      continue
    }
    assert.ok(row.sites.some(s=>s.key===result.home.key),row.id)
    const counts=sites=>sites.map(s=>[s.key,s.count]).sort()
    assert.deepEqual(counts([result.home,...result.secondary]),counts(row.sites),row.id)
    assert.ok(result.reason.length>10)
  }
  assert.equal(ledger.reduce((n,r)=>n+r.copies,0),summary.copies)
  assert.equal(summary.multipleStops,rows.filter(r=>r.sites.length>1).length)
})

test('a shared department cannot hide a second game, and a missing code does not imply a second product',()=>{
  const fighter=byId.get('vertex_bruiser')
  assert.deepEqual(fighter.local,['island-gamepad ×2'])
  assert.deepEqual(fighter.secondary,[])
  assert.ok(!differences.reviewBeyondRecordedDepartments.includes('vertex_bruiser'))
  // Restore the former loan in memory to check the classifier without
  // requiring a duplicate on the real shelf.
  const replay=byId.get('grin_sack').home
  assert.equal(replay.key,'replay')
  assert.equal(replay.department,fighter.home.department)
  const again=toyHomes([{...rows.find(r=>r.id===fighter.id),sites:[fighter.home,replay]}])
  assert.equal(again.ledger[0].secondary[0].role,'retail overlap')
  assert.ok(again.differences.reviewBeyondRecordedDepartments.includes(fighter.id))
  assert.equal(use('patchgrowl','studio').family,'same line')
  assert.equal(use('crinkleton','prize-acts').family,'same line')
  assert.equal(use('gauge_boiler','front29').role,'preview')
  assert.equal(use('gauge_boiler','front13'),undefined)
  for(const [id,stop] of [['stock_still','front21'],['ash_cartographer_3d','front13'],['scrivenfang','front14'],['quakewright_3d','front22']]){
    assert.equal(use(id,stop).role,'preview',id)
  }
  assert.equal(use('nacrelle','charms').family,'same line')
  assert.deepEqual(byId.get('mab_milktooth').local,['cabinet ×2'])
  assert.equal(byId.get('mab_milktooth').secondary.length,0)
})

test('every figure for sale stays in one product line and previews match their displays',()=>{
  assert.deepEqual(ledger.filter(r=>r.review==='cross-line review').map(r=>r.id),[])
  for(const [id,home,front] of [
    ['redline_lurker','glitch','front10'],['keening_slab','glitch','front10'],
    ['neon_box','bit','front11'],['stringfellow','marionettes','front18'],
    ['festival_herald','prize-acts','front19'],['orbitot','moonport','front43'],
    ['galaxy_stirrer','starline','front43'],['cinderling','island-hatch','front1'],
    ['sillage','island-compact','front6'],['plumb_deepwell','guild','front28'],
    ['midas_jinn_3d','vaultgame','front44'],['tundra_belle','runway','front46']
  ]){
    assert.equal(byId.get(id).home.key,home,id)
    assert.equal(use(id,front).role,'preview',id)
  }
})

test('the podium, pawn, fitted parts and crane load stay separate from retail stock',()=>{
  for(const id of ['voltkin','pipkin_wisp','scoreblaze'])assert.equal(use(id,'kiosk').role,'winner')
  for(const id of ['globbo_prime','springjeer'])assert.equal(use(id,'games').role,'pawn')
  assert.equal(use('pilot_quib_3d','robotShop').role,'cockpit part')
  assert.equal(use('hazard_ogre','lift').role,'moving load')
  assert.equal(byId.get('hazard_ogre').home.key,'rampart')
  assert.equal(use('busling','island-claw').role,'track demonstration')
  assert.equal(use('quillbreach','front4').role,'capsule sample')
  assert.deepEqual(byId.get('garden_sentry').local,['garden ×3'])
  assert.deepEqual(byId.get('garden_sentry').secondary,[])
  assert.deepEqual(byId.get('hushkeeper').local,['dollhouse ×2'])
})

test('proposed changes leave every window stocked',()=>{
  for(const {id,stop,home} of proposals){
    assert.notEqual(stop,home)
    assert.equal(use(id,stop).family,'different line')
  }
  assert.deepEqual(stopsLosingAllModels,[])
  assert.equal(use('tidebauble','front11'),undefined)
  assert.equal(use('crinkleton','front14'),undefined)
  assert.equal(use('rollergeist','island-claw'),undefined)
})

test('a new multi-stop toy requires explicit review instead of a size-based guess',()=>{
  assert.throws(()=>toyHomes([{id:'new',sites:[{key:'big',max:2},{key:'small',max:1}]}]),/Review primary shelf for new/)
})

test('the private pilot log stays separate from pending proposals and retains each proposed home',()=>{
  const homes={slate_porter:'quarry',quakewright_3d:'quarry',globbo_prime:'titans',snickerling:'circus',tidebauble:'tide',
    chromadrift:'island-skycity',chandelurk:'dollhouse',encore:'choir',orbitot:'moonport',
    drip_harpist:'splash',copycat_marcel_3d:'tricks',bubblepox:'goo'}
  assert.deepEqual(Object.fromEntries(substitutions.map(s=>[s.id,s.home])),homes)
  assert.deepEqual(substitutions.map(s=>s.stop).sort(),[
    'caps','caps','front17','front21','front24','front3','front31','front34','front39','front7','lift','lift'
  ])
  for(const {id,removed,prop} of substitutions){
    assert.ok(removed&&prop,id)
    assert.ok(!proposals.some(p=>p.id===id),id)
  }
})

test('losing the reviewed shelf cannot turn a crane load into the primary toy',()=>{
  const ogre=rows.find(r=>r.id==='hazard_ogre')
  const sites=ogre.sites.filter(s=>s.key==='lift')
  assert.throws(()=>toyHomes([{...ogre,sites}]),/Review primary shelf for hazard_ogre: lift/)
})

test('both controller samples now preview Signal Club, leaving the high scores at the arcade',()=>{
  const script=fileURLToPath(new URL('./toy-homes.mjs',import.meta.url))
  for(const id of ['tracewalker','ion_gremlin_3d']){
    assert.equal(byId.get(id).home.key,'signal')
    assert.equal(use(id,'front9').role,'preview')
  }
  for(const id of ['voltkin','scoreblaze']){
    assert.equal(use(id,'front9'),undefined)
    assert.equal(use(id,'kiosk').role,'winner')
  }
  const log=execFileSync(process.execPath,[script,'--props'],{encoding:'utf8'})
  assert.doesNotMatch(log,/front9|Hold for recasting.*front9/)
  if(!proposals.length)assert.doesNotMatch(log,/Pending prop studies/)
})

test('a moving crane load cannot replace the last inspectable figure on a shelf',()=>{
  const whole=toyHomes(rows)
  assert.deepEqual(whole.stopsWithoutPickable,[])
  assert.equal(use('hazard_ogre','lift').pickable,0)
  const onlyLoad=rows.filter(row=>row.id==='hazard_ogre')
  assert.deepEqual(toyHomes(onlyLoad).stopsWithoutPickable,['lift'])
  for(const row of rows)for(const site of row.sites){
    assert.ok(Number.isInteger(site.pickable) && site.pickable>=0 && site.pickable<=site.count,row.id)
  }
})
