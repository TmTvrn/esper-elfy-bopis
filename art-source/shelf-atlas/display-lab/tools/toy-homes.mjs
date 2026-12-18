// Noncanonical proposals for human review. Nothing on the floor imports these choices.
// Run node tools/toy-homes.mjs [--json | --all | --props | MODEL_ID].
// Stop keys are the ?shot= values. Counts always come from the live floor.
import {pathToFileURL} from 'node:url'
import {casting,totals} from './casting.mjs'

// A family here means a shared toy line. It may span several fixtures.
// Start with the one-home review, then account for changed displays,
// compound toys and secondary appearances that do not offer separate stock.
const choices={
  neon_box:['bit','The handheld counter pairs the Buzzglow model with its pixel sprite. The complete kit is at Bit Parade.'],
  stringfellow:['marionettes','Stringfellow operates the trapeze puppets in the Shadow Show window.'],
  redline_lurker:['glitch','One end of the game shelf shows Redline Lurker from the boss battle at this same bay.'],
  keening_slab:['glitch','The speaker tower from the boss battle marks the opposite end of the same games.'],
  galaxy_stirrer:['starline','The Starline plush rack previews Eddy Spiral in a zipped pocket.'],
  festival_herald:['prize-acts','The jumping sun advertises the matching act in the Prize Claw.'],
  stumbleshanks:['circus','The hat act demonstrates the Pocket Circus figure and its matching carton.'],
  stock_still:['optics','The weather apparatus previews the optical range at Prism Play.'],
  ash_cartographer_3d:['forge','The survey crew previews the Sky Forge building set.'],
  tracewalker:['signal','The copper circuit board previews its Signal Club set on the wired controller.'],
  ion_gremlin_3d:['signal','The controller previews the goggle-eyed gremlin from Signal Club.'],
  chrome_splat:['island-crayons','The chrome splash from the foil print acts as a coin in Coin Chase.'],
  gauge_boiler:['invent','The boiler and pressure gauge belong beside the Steam lab kits.'],
  hazard_ogre:['rampart','Keep the inspectable boxed Snorkmaw and standing sample. The moving crane load cannot be picked up.'],
  moon_harlequin:['afterlight','The crescent jester is the large Night Lights sample.'],
  dome_mech:['robotShop','The cockpit belongs beside the complete robot kits.'],
  clown_stack:['circus','The stacked balancing act belongs in the circus ring.'],
  storm_imp:['heroes','Galeherd Oss guides the flight school and comes in a Hero Hall carton.'],
  bubble_wisp:['bubbles','Hoop tricks demonstrates the same Bubbleform line.'],
  arc_welder:['forge','The sparks illustrate the forge tools.'],
  drip_harpist:['splash','Splashworks has the full set. Keep the harp hardware at the window.'],
  slate_porter:['quarry','The stone carrier belongs with the quarry equipment.'],
  orbit_raver:['sports','The small court demonstrates the full Orbit League set.'],
  jet_knuckle:['heroes','Brainstorm is the Hero Hall window for the champion.'],
  vertex_bruiser:['island-gamepad','The collector double pack establishes a home. Replay Royale is a separate game.'],
  rollergeist:['motor','The speaker hubs match the Pit Lane racers. Ladder Track already retired its copy.'],
  pipkin_wisp:['theater','The ghost is stocked with the lantern stage. Preserve the Pixel Play prize.'],
  chromadrift:['island-skycity','The dart belongs above the miniature airfield.'],
  vitreel:['optics','The stained glass shows colored light at the optics bench.'],
  patchgrowl:['patchwork','The large basket sample and the kit rack are both Soft Studio.'],
  rivet_warden:['robotShop','The workshop pairs the complete robot with the kit.'],
  globbo_prime:['titans','The purple spiked champion anchors the bleachers. Game Night uses the little copy as a pawn.'],
  sporelight_drifter:['island-bookhouse','The two faces of the storybook share a cast. The glowing hood fits bedtime reading.'],
  crinkleton:['island-clawbox','The rear prize lane belongs to the same claw case. Fold City now has a pendulum.'],
  zippermaw:['vinyl','The upper Monster City packet at Vinyl Vault holds Zippermaw.'],
  orbitot:['moonport','The dome robot sells the Moon Buddies launch set. The plush rack carries the same line.'],
  nightgrin:['afterlight','A luminous grin suits the night lights.'],
  scoreblaze:['synth','The LED body echoes the keyboard. Sound check previews Noise Parade and Pixel Play awards a prize.'],
  tidebauble:['tide','The shell and bottle snout identify the named Bubbleform display. Charm pets now uses a Buzzglow pixel sprite.'],
  nacrelle:['front8','The shell belongs with pearl lockets. The charm bar shows the same jewelry line.'],
  nebulurk:['starline','The Starline mobile shows Nebulurk among the stars. The orbital game previews this design.'],
  springjeer:['odd','The left-hand riser at Odd Squad shows Springjeer above two small copies. Game Night uses the little jester as a pawn.'],
  twitchbit:['bit','The handheld window demonstrates the Bit Parade pet.'],
  smoulderjaw:['vinyl','The lower Monster City packet holds Smoulderjaw.'],
  snickerling:['circus','The mirror act is another performance by the same circus cast.'],
  bubblepox:['goo','The slime sample belongs beside the goo kits.'],
  scrivenfang:['fold','The folded-paper body explains the building material.'],
  voltkin:['titans','The wrestler belongs with the ring stock. Preserve the prize above the cartridges.'],
  perfumoan:['runway','The Perfume bows window previews the runway line.'],
  chandelurk:['dollhouse','The chandelier hangs in the furnished manor.'],
  peacekeeper:['robotShop','The docking window demonstrates the workshop robots.'],
  dispensary_kiosk:['caps','The capsule dispenser explains how the capsule prizes work.'],
  lampstalker:['afterlight','The walking lamp fits the Night Lights assortment.'],
  garden_sentry:['garden','The statue in the Little Wild greenhouse has two matching cartons. A pair of horns lifts the lid of the pink orchard egg.'],
  busling:['motor','Pit Lane sells the bus. Ladder Track now has a fitted carriage and a numbered bus route. Preserve the demonstration.'],
  windup_envoy:['island-windup','The key matches the clockwork island and clock tower.'],
  collarvent:['metal','The vent collar pairs with the matching plant in Metal & Moss.'],
  static_prefect:['metal','The pointed arm mirrors Puffprefect in the paired city sets.'],
  loungelev:['front7','The armchair belongs in the miniature parlor.'],
  keybrat:['puzzle','A living key belongs with the vault puzzles.'],
  nod_corker:['oddle','The two boxed night lights at the Oddle nursery match the flask in the department 40 window.'],
  mendmoss:['oddle','Oddle sells the pair. The fort uses Mendmoss as the lookout on a fitted cushion.'],
  encore:['choir','The ribbon dancer belongs in Cloud Choir.'],
  dozer:['patchwork','The blanket fort shows the dream bubble on the Soft Studio mini.'],
  meridian_ask:['rally','Rail Rally sells the cartographer beside the Adventure Club lantern.'],
  deepvein_kol:['minerals','The miner belongs with the specimens. Crystal couriers is the Deep Glow window.'],
  sillage:['island-compact','The diamond stopper echoes the perfume atomizers on the Dress Circle compact. The bow display shows the same scent.'],
  plumb_deepwell:['guild','The orbiting ball in Marble Guild explains the matching window lift.'],
  lustre_wane:['oddle','Oddle stocks the moon pair. The new crescent pennant echoes the gatekeeper’s fleece mitt.'],
  knuckle_vesper:['titans','The final champion carton holds the fighter in the Power Punch window.'],
  dame_clast:['geode','The crystal courier sits beside the Shardling prototype in Deep Glow.'],
  mitt_bolide:['sports','The small court demonstrates the Orbit League catcher.'],
  silt_mender:['front27','The brick press needs its mortar worker.'],
  gloaming_daub:['island-crayons','The palette window previews the printing press.'],
  lumi_velvet:['patchwork','The drum float previews the winged Lumi Velvet mini at Soft Studio.'],
  tundra_belle:['runway','The carousel clockwork repeats the snowflakes of the last doll on the runway.'],
  dewdrop_minnow:['splash','The fish belongs to the canal race and Splashworks stock.'],
  blot:['island-crayons','The paint palette previews the same Ink Parade line.'],
  cinderling:['island-hatch','The ember in the Fire and Foam window hatches from the gold egg in Orchard Dragons.'],
  selene:['afterlight','The crescent head fits the night lights.'],
  papier:['afterlight','The lantern suits Night Lights.'],
  verdigris:['robotShop','The docking window previews the workshop.'],
  spume:['tide','Spume stands on the pearl crest at Bubbleform and pairs with Cinderling in the window.'],
  cerebrax_3d:['trial','Provisional. Time Trial stocks three copies but Brainstorm also fits. No Gallery JPEG. Review both.'],
  pilot_quib_3d:['front24','The orbital game shows the whole pilot. The tiny cockpit copy is part of a robot.'],
  quakewright_3d:['quarry','The quake theme and stone porter belong together at the quarry.'],
  thunderbell_3d:['orchestraKits','The bell belongs with the instrument sets.'],
  tolling_hollow_small_3d:['organ','The small bell is a component shared by two instrument assemblies.'],
  copycat_marcel_3d:['tricks','The mirror act is built around the mimic.'],
  lady_gloss_3d:['vanity','The Heart mirror keeps Lady Gloss beside her matching reflection.'],
  midas_jinn_3d:['vaultgame','The prize pawn at Vault Quest grants the wish in Roll for a Wish.'],
  // Shelf homes for nine former window-only figures. Each window previews its toy.
  drowned_bather_3d:['splash','The last Pond Pals tray seats the bather. The Sky & Water basin previews it.'],
  el_dorado_hat_3d:['orchestraKits','The El Dorado kit includes the Ring-Moon Hat. The pearl locket case previews it.'],
  four_phases_3d:['plush','The Moon Buddies plush ring shelves The Four Phases. The starfield game previews it.'],
  longsight:['expedition','Longsight scouts from the Adventure Club pack, above eye level. The radar game previews it.'],
  palmseer:['puzzle','A Keepers of the Vault case holds Palmseer. The jewel-pairs window previews the game.'],
  quillbreach:['odd','The spined tripod stands above its own box on the right-hand Odd Squad riser. The capsule machine shows a smaller one in a sample pod.'],
  sommelier_3d:['bake','Tiny Batch boxes The Decanter beside Dinner Server. Tea for two previews it.'],
  swarmhusk:['goo','The fifth Gloop Lab tank holds Swarmhusk. The capsule machine shows it in a sample pod.'],
  yolk:['nursery','Hatchwood sells the Enchanted Egg and shows Yolk above it. First hatch previews the reveal.'],
  // Declared window guests (see windowGuests): intentional, not sold separately.
  drain_wyrm_3d:['front30','The giant pipe shows the Drain Wyrm hiding in its drain. The head is one part of the Splashworks drain playset.'],
  grinning_pyrocumulus_3d:['front16','The ash cloud is the weather inside the Sky & Water storm column. The Sky Science kits are the product.'],
  rimebellow:['front39','The frosted trumpet mouth is the bell of the Bubble trouble trumpet.'],
  lurkgrin:['front20','The sun fool of the Cabinet 13 stage pair.'],
  stitchmirth:['front20','The moon fool of the Cabinet 13 stage pair, opposite Lurkgrin.']
}

// Window-only on purpose. recheck can report these as guests, not gaps.
export const windowGuests={
  drain_wyrm_3d:'set part',grinning_pyrocumulus_3d:'demonstration',rimebellow:'demonstration',
  lurkgrin:'stage act',stitchmirth:'stage act'
}

// These associations are deliberate. Department IDs alone conflate
// Two Player with Replay Royale and omit attractions like the Soft Studio rack.
const related={
  marionettes:['front18'],glitch:['front10'],'prize-acts':['front19'],guild:['front28'],vaultgame:['front44'],
  'island-compact':['front6'],
  titans:['front36'],vinyl:['front38'],starline:['front24','front43'],rally:['front37'],geode:['front2'],
  oddle:['front40'],signal:['front9'],optics:['front21'],forge:['front13'],fold:['front14'],quarry:['front22'],
  invent:['front29'],bubbles:['bubble-tricks'],sports:['orbitAisle'],heroes:['front35','front26'],
  'island-hatch':['front1'],
  motor:['front25','front3'],patchwork:['studio','front41','front42'],'island-bookhouse':['story-end'],
  'island-clawbox':['prize-acts'],moonport:['plush','front43'],synth:['front17','orchestra'],tide:['front31','front1'],
  front8:['island-harp','charms'],bit:['front33','front11'],circus:['tricks'],runway:['front6','front46'],robotShop:['front5'],
  'island-windup':['front32'],minerals:['front2'],splash:['splashAisle'],'island-crayons':['front15','front34'],
  nursery:['front23'],puzzle:['front45'],bake:['front47']
}
const special={
  'pipkin_wisp/kiosk':'winner','scoreblaze/kiosk':'winner','voltkin/kiosk':'winner',
  'globbo_prime/games':'pawn','springjeer/games':'pawn',
  'hazard_ogre/lift':'moving load','pilot_quib_3d/robotShop':'cockpit part',
  'tolling_hollow_small_3d/orchestraKits':'instrument part',
  'busling/island-claw':'track demonstration',
  'mendmoss/island-drums':'lookout','lustre_wane/island-drums':'gatekeeper',
  'cerebrax_3d/front35':'undecided window',
  // Windows in another department that preview a toy sold on its own shelf.
  'drowned_bather_3d/front16':'window preview','el_dorado_hat_3d/front8':'accessory preview',
  'four_phases_3d/front12':'window preview','longsight/front12':'window preview',
  'quillbreach/front4':'capsule sample','swarmhusk/front4':'capsule sample'
}

// This pilot log is separate from the proposed assignments. Check the
// former pickup against the live ledger so a restored figure is visible.
const pilot=[
  ['slate_porter','lift','Strapped stone pallet'],
  ['quakewright_3d','lift','Striped lifting hook'],
  ['globbo_prime','caps','Purple star capsule'],
  ['snickerling','caps','Striped capsule'],
  ['tidebauble','front21','Copper-hulled sailboat'],
  ['chromadrift','front3','Skyline rocket'],
  ['chandelurk','front7','Loungelev nursery rocker'],
  ['encore','front17','Flower gramophone'],
  ['orbitot','front24','Crescent pinball target'],
  ['drip_harpist','front31','Golden bubble lyre'],
  ['copycat_marcel_3d','front34','Pixel springboard'],
  ['bubblepox','front39','Soap-film wand']
]

// Register only proposed removals here. Keep a window pickable while a
// replacement is still under study.
const props={}

const localNotes={
  mab_milktooth:'Split Grins stage and matching box.',
  seam_stalker:'Split Grins stage and matching box.',
  apron_ghoul:'Split Grins stage and matching box.',
  countess_carbuncle:'Cabinet 13 doorway and matching box.',
  hushkeeper:'The night mirror and its matching carton share one usher. The ticket punch stands at the stair instead.',
  ouroboros_engine_3d:'Boxed train, operating loop and viaduct use the same engine design.',
  idol_hand_3d:'The mirrored pair belongs to one idol assembly.',
  maw_chest:'Puzzle Palace sample and boxed stock.'
}
const windowSite=s=>/^front\d+$/.test(s.key)
function classify(id,home,site){
  const key=id+'/'+site.key
  const role=special[key]
  const sameLine=related[home]?.includes(site.key)
  const type=windowSite(site)?'window':'display'
  const family=role?'guest':sameLine?'same line':'different line'
  return {...site,type,family,role:role??(sameLine?(type==='window'?'preview':'same-line display'):
    type==='window'?'borrowed window':'retail overlap'),prop:props[key]}
}

export function toyHomes(rows=casting()){
  const ledger=[]
  for(const row of rows){
    const {id,name,sites}=row
    if(!sites.length)continue
    const [selected,note]=choices[id]??[]
    const home=selected?sites.find(s=>s.key===selected):sites.length===1?sites[0]:null
    if(!home)throw Error('Review primary shelf for '+id+': '+sites.map(s=>s.key).join(', '))
    const secondary=sites.filter(s=>s!==home).map(s=>classify(id,home.key,s))
    const duplicates=secondary.filter(s=>s.family==='different line')
    const copies=sites.reduce((n,s)=>n+s.count,0)
    const local=sites.filter(s=>s.count>1).map(s=>s.key+' ×'+s.count)
    const reason=note??localNotes[id]??(row.review==='part'?'Component of the local set.':
      copies>1?'One stop. Check stock and samples together before treating copies as separate products.':'Only recorded stop.')
    ledger.push({id,name,home,secondary,local,copies,reason,
      departments:[...new Set(sites.map(s=>s.department).filter(Boolean))],
      review:duplicates.length?'cross-line review':secondary.length?'linked uses':copies>1?'local copies':'single'})
  }
  ledger.sort((a,b)=>a.id.localeCompare(b.id,'en'))
  const substitutions=pilot.map(([id,stop,prop])=>{
    const row=ledger.find(r=>r.id===id)
    const removed=row&&row.home.key!==stop&&!row.secondary.some(s=>s.key===stop)
    return {id,stop,prop,home:row?.home.key,removed:!!removed}
  })
  const proposals=ledger.flatMap(r=>r.secondary.filter(s=>s.prop).map(s=>({id:r.id,home:r.home.key,stop:s.key,prop:s.prop})))
  // Check the whole stop after removals. A crane that still has a load
  // can nonetheless have lost its last inspectable model on the shelf.
  const retained=ledger.flatMap(r=>[r.home,...r.secondary.filter(s=>!s.prop)])
  const occupied=new Set(retained.map(s=>s.key))
  const pickable=new Set(retained.filter(s=>s.pickable>0).map(s=>s.key))
  const stopsWithoutPickable=[...new Set(rows.flatMap(r=>r.sites.map(s=>s.key)))].filter(k=>!pickable.has(k)).sort()
  const count=test=>ledger.filter(test).length
  const recorded=r=>r.departments.length>1
  const review=r=>r.review==='cross-line review'
  const differences={
    reviewBeyondRecordedDepartments:ledger.filter(r=>review(r)&&!recorded(r)).map(r=>r.id),
    linkedAcrossDepartments:ledger.filter(r=>recorded(r)&&!review(r)).map(r=>r.id)
  }
  return {status:'Noncanonical home proposals. Substitutions record the private pilot.',summary:{...totals(rows),repeated:count(r=>r.copies>1),
    multipleStops:count(r=>r.secondary.length),multipleRecordedDepartments:count(recorded),
    crossLine:count(review),
    retailOverlap:count(r=>r.secondary.some(s=>s.role==='retail overlap')),
    borrowedWindow:count(r=>r.secondary.some(s=>s.role==='borrowed window'))},
    differences,windowGuests,substitutions,proposals,stopsWithoutPickable,stopsLosingAllModels:[...new Set(proposals.map(p=>p.stop).filter(k=>!occupied.has(k)))],ledger}
}

function print(report,arg){
  if(arg==='--json')return console.log(JSON.stringify(report,null,2))
  const {summary:s,proposals,stopsLosingAllModels,ledger}=report
  console.log('NONCANONICAL HOME PROPOSALS | '+s.placed+' models in '+s.copies+' placements | '+s.repeated+' repeated | '+s.multipleStops+' at several stops | '+s.multipleRecordedDepartments+' in several recorded departments')
  console.log(s.crossLine+' IDs to review across toy lines | '+s.retailOverlap+' with retail overlap | '+s.borrowedWindow+' with borrowed windows (counts may overlap)')
  if(report.stopsWithoutPickable.length)console.log('No inspectable model left at '+report.stopsWithoutPickable.join(', '))
  if(!arg||arg==='--all'){
    console.log('Extra reviews from shared or missing department codes: '+report.differences.reviewBeyondRecordedDepartments.join(', '))
    console.log('Linked roles across departments, including provisional choices: '+report.differences.linkedAcrossDepartments.join(', '))
  }
  for(const change of report.substitutions){
    if(!arg||arg==='--all'||arg==='--props'||arg===change.id){
      const status=change.removed?'Pilot substitution':'Check pilot ledger'
      console.log(status+' | '+change.stop+' / '+change.id+' → '+change.prop+' | proposed home '+change.home)
    }
  }
  if(!arg||arg==='--props'||arg==='--all'||proposals.some(p=>p.id===arg)){
    if(proposals.length)console.log('\nPending prop studies.')
    for(const key of Object.keys(props)){
      const p=proposals.find(p=>p.id+'/'+p.stop===key)
      if(p)console.log(p.stop+' / '+p.id+' → keep '+p.home+' | '+p.prop)
    }
    if(stopsLosingAllModels.length)console.log('Hold for recasting. These stops would lose every roster model: '+stopsLosingAllModels.join(', '))
    if(arg==='--props')return
  }
  const show=ledger.filter(r=>!arg?r.copies>1:arg==='--all'||arg===r.id)
  if(!show.length)throw Error('Use --all, --props, --json or a placed model ID')
  const site=s=>s.key+' ('+s.name+', dept '+(s.department??'unassigned')+') ×'+s.count
  console.log('\nID\tToy\tProposed home\tSecondary roles\tLocal copies incl. home (stock or stage)\tReview\tWhy')
  for(const r of show)console.log([r.id,r.name,site(r.home),r.secondary.map(s=>s.role+' — '+site(s)).join(' | '),
    r.local.join(', '),r.review,r.reason].join('\t'))
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)print(toyHomes(),process.argv[2])
