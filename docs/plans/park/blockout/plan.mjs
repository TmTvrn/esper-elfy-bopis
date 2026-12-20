// Study 03. Public decks, service underpass, and waypoints, in metres.
// Each room's local +z faces the entrance (-world z).
export const levels=['Station','Loop','Attic','Underway']
export const floors=[0,8,16,-6]
export const rooms=[
 // id, title, level, x, z, house, light, established logo, experience
 ['S9','The spring',0,0,28,'392068','71e8fd','','Look up for the Tidekeeper. The sixth boat catches a ride to the village.'],
 ['S3','Goo Falls',0,-35,46,'163e35','bdff32','goo-crew','A hand reaches over the sluice. Find Glopod among the small desk toys.'],
 ['L1','Grin Theatre',1,-35,92,'561124','ffbd72','split-grins','A tooth in a curtain becomes a mouth. Watch Mab turn on her brass spindle.'],
 ['G1','Relay Works',0,-35,92,'18266e','38efff','robot-commander','Robots, consoles and handhelds. The adjacent playable kiosk and tabletop bay share this gate.'],
 ['GX','Game Night',0,-12,92,'2e1b63','fc76d8','game-night','Tabletop, controllers and a kiosk trial. Find the brass button to play a memory round.'],
 ['R1','Trail cycles',0,12,92,'75361d','ffda62','orbit-league','Bikes, wheel toys and trikes. Follow the frames along the trial lane.'],
 ['R2','Crawler canyon',0,35,92,'6b271d','ff8955','motor-pool','Ride-in four-wheelers, trail trucks and Ladder Track.'],
 ['R3','Skiff works',0,35,69,'11545f','7bf2f0','cloud-racers','Hovercraft and kickboards below the wings of a floating racer.'],
 ['S8','Skyway',0,12,69,'184665','fdab35','rail-rally','Die-cast racers and the rescue line circle a double loop.'],
 ['S5','Understone',0,-35,69,'55302f','ffbd4b','deep-glow','Matt’s hidden garage, geology and model kits under the rock lip.'],
 ['SD','Fossil dig',0,-12,69,'423626','ffd276','brickworks','Dinosaurs, excavation and construction. The neck forms a bridge above the dig.'],
 ['S2','Print shop',0,-12,46,'6e245a','ffa1cf','ink-parade','Screen prints, craft stamps and a twisting paper canopy.'],
 ['S4','Vinyl arches',0,12,46,'472955','cf91ff','vinyl-vault','The silhouettes point upstairs. Collector stock lives at L6.'],
 ['S7','Agate Lagoon',0,35,46,'0f485c','4cffda','bubbleform','Water experiments and a SipZip motion panel behind the reef.'],
 ['S6','Tumble Yard',0,35,22,'1c515f','ffc457','tumble-yard','Soft construction, infant play, stepping stones and climbing trials.'],
 ['S1','Star Post',0,-30,17,'693452','ffbc62','starline','Six hosted tills and four self-checks share an impulse rack. Cold drinks and frozen treats use separate faces.'],
 ['HELP','Guest help',0,14,9,'135873','ffe59b','','Returns, lost guests, lost property, mobility hire, first aid and a quiet waiting chair.'],
 ['WC','The Pond',0,35,4,'116060','fea5c9','','Family change, accessible stalls and a quiet room behind a screen of reeds.'],
 ['L2','Listening Room',1,-35,46,'243255','89e8bb','noise-parade','Drums, synths and a pair of isolated listening seats.'],
 ['L3','Clock Garden',1,35,46,'642d26','ffdd73','marble-falls','Wind-up figures and marble runs under orbiting gears.'],
 ['L4','Sky Canteen',1,35,70,'873324','ffd587','tiny-batch','All plant and cultivated food. No animal ingredients. Allergen desk, wash and tray return.'],
 ['DIN','Canopy dining',1,35,87,'633528','ffda98','','Shared tables, washing and tray return behind Sky Canteen. Follow the west side of the kitchen.'],
 ['L5','Cast Parade',1,-35,69,'402c69','ff758d','hero-hall','Original action figures. Legacy licensed shapes are marked for recasting.'],
 ['L6','Vinyl Vault',1,12,70,'381d50','e795ff','vinyl-vault','Soft vinyl, figures, blisters and made-up heroes behind seven windows.'],
 ['SHOW','The midway',1,35,22,'751b4a','ffd645','pocket-circus','A family show band, token games and a walking costume performer with an escort.'],
 ['REST','Sensory retreat',1,-35,22,'254454','aee0d4','','Low light, recliners, no show sound, family WC and nursing.'],
 ['A1','Opal Atelier',2,-35,22,'803969','ffbfe3','dress-circle','Fashion dolls, couture, mini homes, charms and a turning runway.'],
 ['A2','Crystal Choir',2,-35,46,'382b81','8cf8fa','puzzle-palace','Crystal locks, puzzles and optical toys. Walk through the broken geode.'],
 ['A3','Cloud Room',2,35,22,'6d4865','ffdaaa','cuddle-corner','Oversize plush, pocket friends, and a reading den.'],
 ['A4','High Orchard',2,35,46,'154236','cdf96d','hatchwood','Hatchwood, garden toys and camping. Replace this familiar dragon silhouette with a native flier.'],
 ['DUG','Drive Up & Go',0,-70,15,'144863','66f8ed','','Pick, scan, split by temperature and match to one of eight numbered handoff bays.'],
 ['LOCK','Change rooms',0,-95,15,'233b54','a4e6ff','','144 personal lockers in three sizes. Private wash, WC, showers and a step-free changing bench.'],
 ['CAFE','Crew kitchen',0,-95,39,'2e5741','f7df83','','Free food bar, drinking water, coffee, plant kitchen and dish return.'],
 ['PLAY','Off the clock',0,-71,39,'38296e','fd7ed2','two-player','Table tennis, staff-only games and acoustic high-back seats.'],
 ['HUSH','Sleep garden',0,-95,60,'204452','79dabb','','Quiet pods, private care space and a low-light garden.'],
 ['OPS','Stock control',0,-71,60,'3a3952','ffb85e','','Damages, returns hold, clean supplies, radios and freight dispatch.'],
 ['DOCK','Air freight',0,-81,91,'233954','ffd553','','Oversized loading apron. Watch a hover tug unload, an unboxing bench and pallet runs.'],
 ['TUBE','Crew tunnel',3,-71,57,'193e4c','51edd3','','Freight shuttles below the guest aisles connect the dock, pickup staging and shelf lifts.'],
 ['RAIL','Night Circuit',0,0,-10,'201d54','73deff','','Board the hovering three-car train. It climbs through all three decks and returns over the stream.'],
 ['SKY','North platform',1,0,96,'201d54','73deff','','The rim of the Loop opens onto the canopy line.'],
 ['TREE','Orchard platform',2,0,58,'201d54','73deff','','Look down through the treetops on the way back to Luna.']
].map(([id,name,level,x,z,base,accent,logo,story])=>({id,name,level,x,z,y:floors[level],base:'#'+base,accent:'#'+accent,logo,story}))
export const byID=Object.fromEntries(rooms.map(r=>[r.id,r]))
export const lifted=[[-20,31],[20,31]]
export const service=[[-71,57,'OPS'],[-71,27,'DUG'],[-23.5,57,'S3'],[23.5,57,'S7']]
export const platforms=['RAIL','SKY','TREE']
export function assign(row) {
  const [kind,key,name,z,state,detail]=row
  const title=name.toLowerCase()
  let id=z,role='design',slot=''
  if (kind==='research'||state==='sighting · real')role='replace IP'
  else if (/hold|legacy|retire|archive only|reserve|^part /.test(state)) role='hold'
  else if (kind==='atlas'||state==='reference only')role='reference'
  else if(kind==='stock')role='stock'
  else if(kind==='cast')role='cast'
  else if(kind==='bay')role='family'
  else if(kind==='scene')role='scene'
  if(z==='G1' && (/board game|tabletop|game night|holographic board/i.test(name+' '+detail)||/target 44\b/.test(detail)))id='GX'
  // Separate product types from the room in which a reference was photographed.
  if(['research','atlas'].includes(kind)&&z!=='REF'&&z!=='-'){
    const families=[
      [/plush|stuffed animal/,'A3'],[/barbie|fashion dolls?/,'A1'],
      [/hot wheels|die.cast|matchbox cars/,'S8'],[/marvel|mego figures|action figures?/,'L5'],
      [/board games?|tabletop game/,'GX'],[/video game|hand.held game|playstation/,'G1'],
      [/lego technic|bionicle/,'S5'],[/dinosaur|fossil|bone & stone|building sets?|\blego\b/,'SD']
    ]
    id=families.find(([pattern])=>pattern.test(title))?.[1]||id
    if(/jurassic world|hot wheels|marvel|mego|barbie|\blego\b/.test(title))role='replace IP'
  }
  if(z==='REF' && /^Customer candidate/.test(detail)){id='SHOW';role='guest study'}
  if(z==='REF' && /^Panorama/.test(detail))id='RAIL'
  if(/dragon|\bbunny\b|\brabbit\b|\bowl\b|\bhare\b|\bfox\b/.test(title) && !['hold','replace IP'].includes(role))role='alien pass'
  if(z==='-'||z==='REF'&&id==='REF')id=''
  if(id && !byID[id])throw Error('Unknown destination '+id)
  return {kind,key,name,id,role,state,detail,slot}
}
