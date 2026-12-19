// Build from a hydrated private checkout. Outputs contain embedded artwork.
import {readFileSync,writeFileSync} from 'node:fs'
import {rows} from '../sketch.mjs'
import assert from 'node:assert/strict'
const read=f=>readFileSync(new URL(f,import.meta.url))
const sheets=[
 ['cover','Mountain Park','The sixth boat','Five boats circle the stream. Follow the missing one from a tiny basin to a whole village.'],
 ['site','Arrival','Across the stream','Approach on foot from Luna or the motor court. Staff and freight enter from the west.'],
 ['section','Atrium','A face in the water','The Tidekeeper replaces the central wheel. The sixth boat is the little pink nursery on its palm.'],
 ['station','Station','Follow the water','Enter at the bottom. Follow brass around the park or cut left for the tills. Take the east ramp up.'],
 ['pond','Pond','Under the pond','The family room sits just east of the entrance. The same boat appears at three scales.'],
 ['post','Star Post','One shelf for two lines','One-off products share a destination. Look across all the makers before choosing a register.'],
 ['loop','Loop','Choose a performance','From the rail, choose music or theatre. A quiet bypass leads to the seven collectors’ cases.'],
 ['attic','Attic','A village comes to life','Cross from a wardrobe into a dollhouse. Find the same rooms lit on the floating island.']
]
// Sheet, short key, source filename, title, transfer from image to design.
const refs=[
 ['site','01','front-garden','A door in a mountain','Carry the painting’s two layers of leaves over the entry as a low visor. Keep foliage out of the door and leave the sign bright against violet stone. The new parking garden would add ten visitor spaces and eight crew spaces above the west rows.'],
 ['site','02','orbit','A gap in the orbit','The painting brings the orbit close to the shop. Place it across the stream at (34, −68) instead. A mint edge on each hull separates five boats from dark rock. Keep tall planting outside the 18 m radius.'],
 ['section','03','tidekeeper','What the door conceals','The low garden masks the eyes at first. Walk 2.60 m forward and the spiral becomes a face. Keep shelf lighting steady as a droplet climbs the 15 m show. The roof train pauses while the seed opens.'],
 ['section','04','sixth-boat','A landing made of light','The boat stays 1.08 m behind the rail. Two fine lines on the Loop glazing finish the shape of its cradle. On the Attic, the same light appears in one tiny window, then spreads along a street.'],
 ['station','S1','star-post','Post before payment','Keep the arch of brass tubes above both queues. Lead a single parcel over the mixed shelf. Its star is repeated on the package below. The cutaway opens the tills to the front for clarity. Both lanes sit west of the entrance in plan.'],
 ['station','S2','ink-arcade','A page folds itself','Pull a printed ribbon between giant rollers overhead. At the far corner it folds into a game board. Keep ink, paper and stamps together. Leave a continuous service path behind the folding wall.'],
 ['station','S3','goo-falls','Follow the lime bead','Drop a lime bead upward from a wet well into a branching canopy. Route it behind the five shells. Pair a dry bead counter with the wet side. The one-way path comes in from the south and leaves to the east.'],
 ['station','S4','vinyl-vault','Five downstairs, seven upstairs','Borrow the seven vaulted bays upstairs for a five-shell silhouette below. Each downstairs blister is 1.24 m wide. The key flashes in the gap behind them. Leave the sales stock upstairs so there is only one place to buy the figure.'],
 ['station','S5','understone','A garage in a giant’s elbow','Pull the rock ledge down to a 2.40 m shutter. Through the narrow mouth see the mint sensors first. Inside, the mech’s arm becomes the ceiling. Its knuckle demonstrates the same snap joint as the little kit. Hide a teacup beside the pilot.'],
 ['station','S6','tumble-yard','Build the doorway','Turn the chunky forms in the painting into nested play arches and a crawl-through pocket. Keep a parallel adult path in sight. Stage 03, Try Me and Discovery stay together. Brickworks faces the kit aisle at the back.'],
 ['station','S7','tideworks','A wave with a passenger','Use the blue SipZip alien as the host at the water lab. Its hand sends a racer along the translucent ribbon above the ice arch. Make the ribbon a continuous ceiling landmark. Drinks stay at checkout.'],
 ['station','S8','skyway','The track becomes a window','A glider banks through the rock above the oval. Let visitors peek through a pit opening from the side. Keep the full-size ride-ons inside the curb. The Motor Pool stop still needs to move out of the family room.'],
 ['station','S9','falls-terrace','The still side of the spring','Recess two seats into the island ends. A child seated on the east side can find a little pink boat through the drop. Keep the middle of the promenade clear of observers. Light the water from within.'],
 ['station','S5b','listening-bench','A bench inside a geode','Carry the crystal cave around the bench as a faceted hood. The gold ring in the picture becomes the working cradle. A touch lights one specimen at a time. Keep the 3.10 m pinch free of carts and observers.'],
 ['pond','A–C','pond','From tap to sky','Lower the lit mirror rim to 0.95 m. Carry bubbles from the tap to a flush 2.96 × 1.70 m ceiling light box. Fold the side rail up. The south elevation reverses the painting so the WC stays west and the changing bed east.'],
 ['pond','↑','high-orchard','One voyage in three rooms','Station looks up through water. On Loop, the same boat noses between two reed arches. At the top, frame its hull in a nest of orchard roots. Keep the upper rooms stacked by the front glass, with their doors facing west.'],
 ['post','C1','study/post/shelf.jpg','Close enough to compare','Four rows of five. Group bakery over crunch and chocolate over chews. The shelf is 2.40 m long and only 0.45 m deep. Two extra Void shapes tuck into a tray. Chilled drinks and frozen treats stay in their own cases.'],
 ['post','06','study/post/delivered.jpg','A souvenir without a sale','Six sample packs carry the journey in stamps. Turn each one around to reveal a different moment. Keep these six out of stock and price counts. Stop both lines for pedestrians and keep the fourth cart out of the crossing.'],
 ['loop','L1','grin-theatre','A stage with two smiles','Take the optional turn behind the neutral screen. A brass palm lifts the enamel curtain to a second smaller mouth. Group Tessel Morrow with Mab Milktooth. Keep the other 26 curios in a steadily lit side gallery. No faces point into the main route.'],
 ['loop','L2','pulse-arcade','A sound you step into','Bend the violet ribs into listening shells at the windows. Run a silent trail of keys through the arch to the co-op tables. Each headset carries its own sound. The horror show stays out of sight from the neutral passage.'],
 ['loop','L3','clock-garden','From pocket to ceiling','Enlarge a wind-up escapement to room height. A marble disappears into the teeth and returns along a suspended brass run. Repeat the same move on a low tabletop so a seated visitor can try it.'],
 ['loop','L4','sky-canteen','Dine at the waterline','Suspend the sandwich layers as a lantern over ordering. Bring the brook down into the picnic tables facing the atrium. Keep collection separate from ordering and protect the clear path along the glass to the stacked family rooms.'],
 ['loop','L5','cast-parade','Step into the silhouette','The moving shadow sweeps above the still hero cases. Match its pose at a low parts bench. Put frightening variants behind the theatre turn. Each figure keeps one home even when its shadow visits another room.'],
 ['loop','L6','vinyl-vault','The collection opens out','Turn the patterned ceiling into seven collectors’ windows with a quiet comparison ledge. Bring Soft Vinyl, Odd Squad, Collectors and Vinyl Vault together. Compare paint and scale here without duplicating the downstairs wall.'],
 ['attic','A1','opal-atelier','A pearl opens into a runway','Six lacquer wardrobes read as one pearl from below. Walk past and a separate outfit appears in each. Follow the thread to the east-facing couture case between 06 and 47. Keep 1.50 m clear in front.'],
 ['attic','A2','crystal-choir','Unlock a room with light','Hang a faceted comb in a long arc. Its projected lines fall on a rotating lock table. Open the miniature hideout here. Keep the actual mineral cradle in Understone so the two crystal experiences have different jobs.'],
 ['attic','A3','cloud-room','A room at two scales','Start with a miniature bedroom. Step through translucent fins into the same room at full size. A crescent moon moves behind the fabric while a separate reading nook stays still. Continue to the quiet room without crossing the stage.'],
 ['attic','A4','high-orchard','A mountain behind the glass','The friendly rock gardener parts its canopy to reveal the actual ridge. Float a seed lantern toward the roof village. Keep the quiet room against Reserve and leave 1.74 m clear in front of Adventure Club at bay 37.']
]
const art=f=>f.includes('.')?'../'+f:'../'+f+'.png'
const data=f=>'data:image/'+(f.endsWith('.jpg')?'jpeg':'png')+';base64,'+read(f).toString('base64')
const images={cover:data('cutaway.png')}
for(const [,,f] of refs)images[f]??=data(art(f))
const plans=Object.fromEntries(sheets.slice(1).map(([slug])=>[slug,read(slug+'.svg').toString()]))
const bays=rows('bays'),zones=rows('zones')
assert.equal(zones.filter(z=>refs.some(r=>r[1]===z.zone)).length,19)
assert.equal(new Set(refs.map(r=>r[2]).filter(x=>!x.includes('/'))).size,24)
const out=process.argv[2]
if(!out)throw Error('Provide the output path for the offline HTML file')
const inline=JSON.stringify({sheets,refs,plans,bays,zones,images}).replaceAll('<','\\u003c')
writeFileSync(out,read('reader.html.in').toString().replace('/*DATA*/',()=>inline))
console.log('Seven plans,',refs.length,'image comparisons,',bays.length,'families,',Math.round(inline.length/1048576),'MiB')
