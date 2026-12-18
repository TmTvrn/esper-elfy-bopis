// Read the queue after its own refresh. All media stay under the two production folders.
// The portable copy includes previews and prompt records, never source photography.
import {readFileSync, writeFileSync, existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve, dirname, relative} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {prints} from '../nano/surfaces/prints.mjs'
import {sourceHash} from '../nano/surfaces/briefs.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here,'../../..')
const read = path => readFileSync(resolve(root,path),'utf8')
const queue = JSON.parse(read('coordination/vendor/queue/queue.json'))
const base = 'art-source/shelf-atlas/display-lab/'
const astra = base+'studies/astra/production/'
const finishing=base+'studies/astra/finishing/'
const neon = base+'studies/neon/vendor-art/'
const boards = new Map(queue.boards.map(b=>[b.id,b.title]))
const desks = new Map(queue.studios.map(s=>[s.id,s.name]))

// A floor visit is a view into the lab. It has no image-generation job.
const rooms = [
  ["shuttle","The Luna Line • Last approach","Watch the airship descend over the west rail at the Luna Line terminal."],
  ["mountain","Starfall Pass • The falling river","Twelve shutters turn to reveal the upward river inside the left arch."],
  ["arcadePickup","Pickup Arcade • Curbside regatta","Look behind the third pickup bay for a whole fleet of racing cars."],
  ["checkout","Star Post • The midnight mail","Follow the letters across the postal wheel above the tills."],
  ["lanternLift","Lantern Lift • Above the cloud shelf","The seam of the illustrated tower follows the opening of the lift."],
  ["terrace","Chimepuff Picnic • Whistle country","Steam whistles over the springs beside the picnic counter."],
  ["guest","Pearl Pond • The singing springs","Pink lanterns lead to a quiet room under the Pearl Pond arch."],
  ["lounge","Comet Café • Off the clock","The clock turns above the crew’s favorite table, beside the Fizz machine."],
  ["receiving","Receiving • Parcel skyway","A little cargo line crosses the packages on the way to Receiving."],
  ['milktooth','Cabinet 13','Sidestep to find a third shoe behind Mab in the open-backed blister.'],
  ['zipper','Soft Apocalypse','Press E to squeeze the letters. Listen for four different answers.'],
  ['pitlane','Veyr Twin Circuit','Step to either side of the Veyr to boost the racer in that eye.'],
  ['moonfilm','Moonmilk balcony cinema','Little Dipper pours a night shake on the double-sided screen over the picnic rail.'],
  ['jarbar','Six Spoons','Six numbered spoons fan out above the six tastes at one shared counter.'],
  ['moonmilk','Moonmilk','Pour a night shake and look for a strip of stars unfolding from the sleeve.'],
  ['foodline','Sprout Riot','Stack a plant burger under the clipped menu, twist the Cinderpip tin and shake the Jelly Milk cup.'],
  ['pour','Café in the Loop','Choose a Melt House flavor, pour blue coffee and carry away a hollow-handled cup.'],
  ['windveil','Windveil and Virelight','Unfold a turquoise spiral on the silk and turn a pin to light the paired rings.'],
  ['orbitloom','Orbit Loom','Press E to change the weave. Find the clasp on the other side.'],
  ['fieldclub','Field Club','Unfold the amber shelter, twist the nesting mug and catch a falling jar with a three-eyed camp cook.'],
  ['trailmap','Trail Map','Unzip the river on the daypack and follow the blue shards in the Vitreel guide.'],
  ['terrain','Archways','Steer the scout to camp or the grove, pitch a tent and light the lantern terrace.'],
  ['chill','Star Post','Pick up a can in Explore. Walk to a register or use Q, then press E to pay with play money.'],
  ['sipzip', 'SipZip', 'Play the rain song on the blue creature or pick up one of three bottles.'],
  ['rainfilm', 'The Rain Catcher', 'Walk under the silent two-sided film above the water aisle. Reduced motion shows the still poster.'],
  ['boatyard', 'Blueberry Current', 'Squeeze the air bulb to sail. Look for six boxed and hanging toys on either side of the pool.'],
  ['pondpals', 'Pond Pals', 'Pick up the figure to see it close up, or take a boxed set from the price rail. Each little drop counts one set.'],
  ['deepglow', 'Deep Glow', 'Crack the geode to unfold the turquoise fan. The folded Plume Shard pin hangs beside the four boxed residents.'],
  ['gunkworks', 'Gunkworks', 'Press the Bubblepox pump and stir the cup. Look for both pieces through the window of each take-home kit.'],
  ['grins', 'The Split Grins collection', 'Read all six secret instructions under the windows. A claim card at each price rail pairs a boxed figure with its print.'],
  ['goowells', 'Sludge Wink', 'Try the lime and pink wells on the demo deck. A row of sealed kits sits behind the samples.'],
  ['canal', 'Canal Races', 'Start with the red lever. Press the matching button to back a skiff before the second gate opens.'],
  ['cradle', 'Crystal Cradle', 'Turn three jewels toward their moons, then fold the listening flower into a ring.'],
  ['assortment','The checkout shelf','One stop for ribbon chews, crisps, cookies, mints, three shapes of puffs and cold drinks.'],
  ['salvage','Bolt Crew salvage yard','Follow the violet loop as a toy crane, press and forklift send folded panels around the recovery line.'],
  ['mix','Goo Crew','Follow the overhead drops from Gunkworks through Slime Division to the dark tins of Black Lagoon.'],
  ['pocketjam','Noise Parade pocket ensemble','Start a phrase on Crown Chimes and play it back with a ribbon vase, drums and a bead sampler.'],
  ['patchloop','Patchbay Loop','Four bright cables connect the pocket sampler to a grid of sixteen steps. The drums and synth share the counter below.'],
  ['patchjam','Noise Parade wave studio','Tap three drum notes, mix the echo and try a pocket synth below the full-size Patchbay.'],
  ['coatroom','Painted Rooms','Swap the wall finish, airbrush a resonator and turn two stained tiles until the bands cross.'],
  ['waxworks','Waxworks','Three ways to make a mark share the second half of the craft bench.'],
  ['inkmaze','Puzzle Palace maker table','Choose a direction for Think Drip or turn each Tideform ring separately.'],
  ['patchbay','Bend the beat','Face the synth and press E for a chord. Move sideways to change the high note.'],
  ['sproutlab','Little Wild','Bury the little trowel, lift the Pod Guard shield and move the blue spout.'],
  ['gardenbench','Garden bench','Till a spiral, fold a terrace out of a pot, stamp a sign and comb a path through the flock.'],
  ['lunarvine','Lunar Vine','Turn the wheel to unfurl a canopy of hanging lights above the path to Seed Games.'],
  ['seedgames','Seed games','Tip the gold tree toward a seed or pull the heart to start a race up two coils.'],
  ['readingroom','Stillgrove reading room','Take the amber lantern, spiral puzzle or play rug home from a furnished corner of Stillgrove.'],
  ['lampstudio','Stillgrove lamp studio','Turn the wheel on the color mobile, snap glass leaves onto the branches and tap a rhythm into the lamp.'],
  ['stillgrove','Specimen house','Light the stones, turn three brass collars, unfold a sprout and mist the tiled arch.'],
  ['canopy','Stem & Soil','Look under the three hanging lanterns to find the greenhouse miniature opening its matching seed pod.'],
  ['zoomkin','Kickturn Circuit','Light eight gates on a banked oval, then put the scooter back on its cradle.'],
  ['glidebay','Glide Bay','Tilt the board, clip the guards around both ends and lift the scooter off the ground.'],
  ['softcourse','Soft courses','Peel the track, match the stepping stones and roll a ball down the foam channel.'],
  ['climatehatch','Canopy climate hatch','Two quarter-turn fasteners reveal a recessed weather dial beside the return grille.'],
  ['sweepvolt','SweepVolt wash station','Run the floor scrubber and work the rinse basin, wringer and mop clips at the staff sink.'],
  ['ridecharge','Power Pro’s scooter dock','Use two padded forks to park a Zoomkin under the blue and yellow plug.'],
  ['vitratrack','Vitra track','A polished line runs through navy glass tiles to both bays of the ride dock.'],
  ['turboshift','Turbo Shift','A tiny halfpipe follows the contour of the Orbit League stand.'],
  ['powerbay','Power bay','Turn the Phase Core, flip the pair of pocket batteries and return a sample to RESET.'],
  ['pocketduo','Pocket Arcade','Tap out a rhythm to unlock the heart. Turn the glowing dial to catch the wisp next door.'],
  ['monstermaker','Monster Maker','Snap on the crest of an A, press the spiral and catch four marsh riders.'],
  ['cooler','Cold drinks','Count the nested drops on the four returnable bottles or pick one of five tiny Sporesip expressions.'],
  ['treats','Sweets and crisps','Pull a ribbon roll out of the big lime mouth. Follow the gold tickets to four more tiny working samples.'],
  ['frostbox','Ghost Cream','Turn the center sample through four flavors. Try the little green terminal to pay for your basket.'],
  ['curiopacks','Cabinet 13','Spring a claw, complete a pixel heart and compare a mystery pouch with the same toy in a clear blister.'],
  ['workshop','The hidden workshop','An amber trail threads between the mine cart and a tiny copy of the workshop. Four glowing panes mark the way in.'],
  ['riftwick','Riftwick','Four amber eyes and a star key rise on a copper spring. The dials below the locksmith open the heart of the mountain.'],
  ['reelroom','Rooms on a Reel','Turn two brass wheels to match a miniature chair to the world outside its window.'],
  ['keepsake','Nine Worlds','A brass crank curls around a spring-loaded seed. Eight more presses hide on shop counters across the store.'],
  ['finders','Finders and Keepers','Lift the lens and find nine missing objects. Each one lights a token beneath the book.'],
  ['lockworks','Three little locks','Open the shutter, dial 13 on the striped wheels, then turn a stone arch into a forest.'],
  ['traildeck','Trail deck','Load the transporter, launch a pull-back racer and pedal the bike under the yellow stripe.'],
  ['gearbench','Little Inventors','Try the tipper, grab a ball, lift the beam and unfold a mechanic’s van at the pegboard.'],
  ['pillowforts','Pillow Forts','Five samples share a wall with the six-piece sofa and four Cozy Construct boxes.'],
  ['pogoform','Pogoform','Move all six cushions on the play mat, then take a claim card from the rack.'],
  ['firstcrack','The First Crack','Tuck the plush, shake the rattle, slide a ring along the big N and coax tiny residents out of the letter board.'],
  ['updraft','Moon Buddies','Choose a seed, lift it up the spiral and send both pilots around the loop.'],
  ['tasting','The tasting counter','Look for the nectar collector with three wings. Its clear reservoir inspired the little amber jars below.'],
  ['listening','The listening table','The violet tip writes a note. The pearl tip lifts it away. Listen for the tone as the satellite reaches each lit petal.'],
  ['charmbar','Palace Charms','Six small accessory brands share three shelves on the back of Palace Charms.'],
  ['knitrail','Dress Circle knit rail','Trigger a shower over a rain cape, pull the sweater cords and fasten a trail pack on the Attic rail.'],
  ['atomizers','Four atomizers','Press a leaf, tip a pink bottle, turn a collar and open an amber arch.'],
  ['scentbar','Fragrance bar','Join two caps into a wave, turn a mist valve and pull the velvet heart to open three miniatures.'],
  ['solweft','The reading nook','Find the sunrise across the cushion seam. Step sideways until the three rings of the Glowcurl puzzle line up.'],
  ['solweftReturn','The textile wall','From the opposite aisle, match the paired cushions and the woven throw in the framed prints to the stock below.']
]
const plates = rooms.map(([shot,title,caption]) => ({
  shot,title,caption,image:astra+'store/'+shot+'.webp',section:'Inside the store'
})).filter(plate=>existsSync(resolve(root,plate.image)))

// One preview per finished family. Link back to the separable artwork.
const finishes=[
  ['grins','split-grins','Split Grins · coral enamel','split-grins','A zipper between the words. The single-ink version has closed cut contours.'],
  ['wink','wink-front','Sludge Wink · ooze kit','wink-card','One violet eye hides in the W. The three seals each have a separate line for tearing.'],
  ['duet','proof','Aster Duet × Calyx Orbit','aster-duet','Read the pair of gift tags in both directions. The reverse sides carry the six-beat melody.'],
  ['pour','cup-carton','The Daily Pour · ring cup','cup-carton','Four faces and two tuck ends share one sheet. Use the folding room to inspect the carton from any side.'],
  ['packier','packier-card','Packier · stitched nameplate','packier-card','Seven letters built from webbing, sliders, hardware and folded tabs.']
]
for(const [dir,file,title,vector,caption] of finishes){
  const folder=finishing+dir+'/'
  const image=folder+file+'.webp',svg=folder+vector+'.svg',meta=folder+'README.md'
  if([image,svg,meta].every(p=>existsSync(resolve(root,p))))
    plates.push({image,title,caption,svg,meta,studio:'Astra',board:'Packaging',section:'Print workshop'})
}

function shelf(task){
  if (task.owner !== 'Astra') return desks.get(task.owner)
  if (task.board === 'grove') return 'Solweft'
  if (task.board === 'duet') return 'Core Pulse'
  if (task.board === 'orbit') return 'Calyx Orbit'
  return 'The tasting counter'
}
const surfaceSeries=prints()
const surfaceNames=[...new Set(surfaceSeries.map(p=>'Second prints · '+p.board))]
const sections = ['Inside the store','Meet the makers',...surfaceNames,'Print workshop','The tasting counter','Core Pulse','Calyx Orbit','Solweft',
  ...queue.studios.slice(1).map(s=>s.name)]
function productionFile(path) {
  const normalized = relative(root,resolve(root,path)).replaceAll('\\','/')
  assert(normalized.startsWith(astra)||normalized.startsWith(neon)||normalized.startsWith(finishing),'Unexpected path '+path)
  return resolve(root,path)
}
for(const task of queue.tasks){
  for(const master of task.masters ?? []){
    const {studio,image,prompt,meta} = master
    const record = read(productionFile(prompt))
    const details = meta && JSON.parse(read(productionFile(meta)))
    const text = details?.prompt ?? record.split('\nPrompt\n').at(-1).split('\nOriginal master ·')[0].trim()
    const prefix=record.includes('Reference material from repository root')?'':record.includes('Reference material in '+base)?base:queue.references
    const refs = details?.reference_relpaths ??
      record.split('\nPrompt\n')[0].split('\n').filter(s=>/\.(?:jpg|jpeg|png|webp)$/i.test(s)).map(r=>prefix+r)
    const caption = queue.cards.find(c=>c.job===task.id)?.hook || task.condition || ''
    plates.push({id:task.id,title:master.edition || task.title,section:shelf(task),board:boards.get(task.board),
      studio,lane:master.lane,caption,image,prompt,meta,text,refs})
  }
}
// These portraits became sculptures. Preserve their relationship to the
// original brief without counting another job in the 214-item queue.
for(const [name,title] of [
  ['workshop/riftwick','Riftwick · the spring locksmith'],
  ['moonmilk/little-dipper','Little Dipper · night shakes'],
  ['six-spoons/sipfruit','Sipfruit · Six Spoons']
]){
  const path=astra+name,image=path+'.png',meta=path+'.json',prompt=path+'.txt'
  const m=JSON.parse(read(productionFile(meta)))
  assert.equal(sourceHash(image),m.sha256,title)
  assert(queue.tasks.some(t=>t.id===m.parent),m.parent)
  const text=read(productionFile(prompt)).split('\nPrompt\n').at(-1).split('\nOriginal master ·')[0].trim()
  const refs=m.references.map(({path,sha256})=>{
    productionFile(path)
    assert.equal(sourceHash(path),sha256,path)
    return path
  })
  plates.push({id:'portraits/'+name.split('/')[1],title,studio:'Astra',parent:m.parent,
    section:'Meet the makers',board:'Character studio',caption:m.application,image,meta,prompt,text,refs})
}
for(const paper of surfaceSeries){
  const parent=queue.tasks.find(t=>t.id===paper.parent)
  const title=parent?parent.title.split(' · ')[0]+' · '+paper.application:paper.application
  plates.push({...paper,id:'surfaces/'+paper.slug,title,studio:'Neon',section:'Second prints · '+paper.board})
}
assert(plates.some(p=>p.id),'Refresh coordination/vendor/queue/build.mjs with the production trees present first.')
plates.sort((a,b)=>sections.indexOf(a.section)-sections.indexOf(b.section))
for(const item of plates){
  const image = productionFile(item.image)
  if(item.width&&item.height)continue
  const dims = execFileSync('magick',['identify','-ping','-format','%w %h',image],{encoding:'utf8'})
  const [width,height] = dims.split(' ').map(Number)
  Object.assign(item,{width,height})
}
function data(portable) {
  const rows = plates.map(plate=>JSON.stringify(plate).replaceAll('<','\\u003c'))
  return 'const portable = '+portable+', plates = [\n'+rows.join(',\n')+'\n]\n'
}
writeFileSync(resolve(here,'plates.js'),data(false))
console.log(plates.length+' plates including '+plates.filter(p=>p.shot).length+' store views.')

if(process.argv[2]){
  assert(process.argv[2]==='--portable' && process.argv[3]?.endsWith('.html'),
    'Use --portable /path/to/export.html')
  const output = resolve(process.argv[3])
  assert(output!==resolve(here,'index.html'),'Export the portable edition to a separate file.')
  for(const plate of plates){
    const bytes = execFileSync('magick',[productionFile(plate.image),
      '-thumbnail',plate.shot?'1200x1200>':'820x820>','-quality','83','webp:-'],{maxBuffer:8*1024*1024})
    plate.preview = 'data:image/webp;base64,'+bytes.toString('base64')
  }
  const source = read(resolve(here,'index.html'))
  const token = '<script src="plates.js"></script>'
  assert(source.includes(token))
  writeFileSync(output,source.replace(token,()=>'<script>'+data(true)+'</script>'))
  console.log('Portable gallery saved to '+output)
}
