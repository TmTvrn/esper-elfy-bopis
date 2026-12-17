# BOPIS Display Lab

Run `node art-source/shelf-atlas/display-lab/tools/serve.mjs` from the repo root. On a fresh checkout, install the game's dependencies once with `npm --prefix game ci`. The server runs on loopback and uses local assets.

**Private reference only.** The [collector photos](../research/README.md) stay in their original folders. The viewer and photos are excluded from Git archives and live outside the game. Keep both out of any public repository, game build or CC0 release. Prices are sample text. A few stand-ins use catalog photos or loose toys on boxes.

## [Play the Wonder Wheel](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/)

**Explore store** · **Q** visits [Star Post Checkout](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=checkout) under the upper ramp. **U** visits the [pickup room](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=holding). **X** visits [Snack Express](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=snacks). On foot, enter the crew door beside Tumble Yard and turn left for holding. The snack train sits at the front windows across from the ramp. Both are scenery. [NVIDIA placeholder credits and rebuild](scenery/operations.md)

**[Where the toys live](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/casting/)** · Compare original Gallery references with the current floor. Search names, IDs, stops or Gallery numbers. Use **Review** for possible duplicates and **Inspect** to start beside a toy. The [casting notes](casting/README.md) cover alternatives and roles.

**[Jawbox Theater](floor/?visit=jawbox)** · On the Loop, stay through three openings of the shutters to see a full turn of the [masks](floor/?shot=thirdVoice). The fifteen-second act is silent. Fetch the optional stage with `git lfs pull --include="art-source/shelf-atlas/display-lab/studies/neon/round-2/jawbox-theater/*.glb"` from the repository root, then restart the server. Selective checkouts without the model omit the stop and its collision box. Run `node --test tools/jawbox*.test.mjs` in this folder.

**Neon figures** · The lab can use eleven of the thirteen [reviewed sculpts](../../../coordination/vendor/sculpt-review/). Fetch the optional studies from the repository root with `git lfs pull --include="art-source/shelf-atlas/display-lab/studies/neon/**/*.glb"` and restart the server. If a study is missing, the regular floor keeps the corresponding packed figure. The stage, carton and hand inspection all show the same edition. Press **E** to pick up a figure, **,** or **.** to turn it and **E** again to put it down.

**Cabinet 13** · [Mab Milktooth](floor/?visit=cabinet&toy=mab_milktooth) and [Hushlurk](floor/?visit=cabinet&toy=seam_stalker) use the [two repaired meshes](floor/?shot=cabinet&cast=zero&eye=cart) together. If either is missing, the lab tries the [previous matched pair](floor/?shot=cabinet&cast=neon3) and then the [packed originals](floor/?shot=cabinet&cast=original). The [first studies](floor/?shot=cabinet&cast=neon) and [second studies](floor/?shot=cabinet&cast=neon2) remain available. The second pair corrected Mab’s 28 overlapping UV pairs. The next pass repaired the normals on twelve faces. The latest pair removes self-intersections and preserves the [carton fit](studies/astra/fit-review/).

| Stop | Figures on the regular floor with the studies installed |
| --- | --- |
| Afterlight and Motor Pool | [Lullabane](floor/?visit=afterlight&toy=moon_harlequin), [Sporelight Drifter](floor/?visit=island-bookhouse&toy=sporelight_drifter) and [Crushbin](floor/?visit=pit&toy=bin_brawler) retain their reviewed editions. |
| Midnight Market and Witching Hour | Look for the repaired cloak on [Hush-Behind](floor/?visit=market&toy=hush_behind) and the sharp folds of [Skewshade](floor/?visit=witching&toy=stripe_grinner). |
| Paper Works and Goo Crew | [Lodecone](floor/?visit=paper&toy=cone_tusker) fits under the carton lid. Turn [Galltank](floor/?visit=goo&toy=spout_tortoise) to see the spout. |
| Color Lab and Otherself Manor | [Vitreel](floor/?visit=optics&toy=vitreel) has seven floating shards beneath its stained-glass eye. [Thornwail](floor/?visit=dollhouse&toy=thornwail) wears a stitched mask between the bramble hedges. |

**Comparisons** · The packed Moplurk and Crinkleton stay on the floor. Try the studies with `&cast=gallery` to review [Moplurk’s grin](floor/?visit=expedition&toy=ranger_gecko&cast=gallery) and Crinkleton’s foil [under the claw](floor/?visit=island-clawbox&toy=crinkleton&cast=gallery) or [on the prize shelf](floor/?visit=prize-acts&toy=crinkleton&cast=gallery). This mode loads all eight Gallery studies. The [first group](floor/?visit=market&toy=hush_behind&cast=batch2), [earlier cloak](floor/?visit=market&toy=hush_behind&cast=polish) and [earlier third group](floor/?visit=paper&toy=cone_tusker&cast=batch3) remain available. Use `&cast=original` for the packed figures. Explicit study comparisons require the corresponding GLBs.

The [casting guide](casting/) also links to the comparisons. Run `node --test tools/{neon,cast-contacts,batch-casts}.test.mjs` in Bash from this folder to check assemblies, shelf and carton fit, partial installations and pickups at walking and cart height.

**At the wheel** · Find the three eyes and clasped hands of [Thumbsquish](floor/?visit=odd&toy=thumbsquish) on two cars on each face. The lift carries [two open Twill harps](floor/?shot=liftCrest) over the spool. Upstairs the Masquerade crest has five panes of folded glass. Visit the [café clock](floor/?shot=cometClock) and the [parcel balance](floor/?shot=tare) to see the moving weights. Reduced motion holds both mechanisms in place.

**Two more Gallery studies** · [Settee Snarl](floor/?visit=dollhouse&toy=settee_snarl) curls a velvet tongue between gold feet. [Drainspout](floor/?visit=divers&toy=wave_sprite) has two bubble eyes in a crest of water. Both comparison pages in [the casting room](casting/) link back to the original shapes. Append `&cast=original` to either floor link to switch back.

**Little Inventors** · The [Gaugewright display](floor/?visit=invent&toy=gauge_boiler) uses an angled cog, brass flanges and a pair of valve hands based on [Gallery 9](casting/refs/gauge_boiler.jpg). Its 4,524 triangles replace 5,337.

**Sky Forge** · Turn [Scoria Dipp](floor/?visit=forge&toy=magma_ladler) around to see the suspended pour, linked collar and open furnace. Compare the [original](floor/?visit=forge&toy=magma_ladler&cast=original) with [Gallery 51](casting/refs/magma_ladler.jpg). The sculpt uses 7,658 triangles, down from 10,503. Run `node --test tools/scoria-cast.test.mjs` to check the closed forms, triangle budget and fit.

**Drippet study** · Compare the [new wax figure](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=witching&toy=wax_wailer) and [original casting](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=witching&toy=wax_wailer&cast=original). Choose Explore, press **E** to inspect, then **,** and **.** to turn the toy and **E** to put it back. [Gallery 14](casting/refs/wax_wailer.jpg) guided the [hand-built mesh](floor/drippet.js). The replacement uses 7,462 triangles and the existing vertex-color material. The original 23,189-triangle figure stays in `scenery/loop.glb`, so the download size is unchanged. The face cups join the candle surface, the puddle has an underside and the wax strands overlap as separate closed forms. Run `node --test tools/drippet.test.mjs tools/figure-aim.test.mjs` to check edges, face coverage and selection. This is a display model, with no manufacturing or self-intersection check.

**Wheel promenade** · Enter the red ramp beside Alpine Express, follow the cream arrows around [the bend](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=bend) and pause above the wheel at [the lookout](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=lookout). Step onto the Loop for [a wider view](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=sweep) or cross the gold compass to take the purple ramp up to the Attic. **Tab** shows the two bends and the landing. Return by the same route or use the glass lift near the front.

From the [compass](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=compass), watch two mint lights meet above a rider at the top. Each rider leaves a different jewel on the hub. The eighth finishes the compass, which fades for another 54-second turn. Reduced motion holds the completed compass.

Each 2.7 m wide leg rises 5.4 m in 24.09 m of horizontal travel down the middle. The deck climbs more slowly around each turn so the inner edge stays at or below the 24.6% grade of the straights. This is a steep game route. For step-free travel on a level platform use the lift. Check both directions, guardrails, mid-turn reversals and order guidance with `node --test tools/curve.test.mjs tools/route.test.mjs`.

**[Lantern Lift](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=lanternLift)** · Choose Explore store, press **O** or follow the gap between Bolt Crew and Alpine Express. Walk into the glass cabin. Press **1** for the Station, **2** for the Loop or **3** for the Attic. Turn toward the wheel during the ride. Walk out on the opposite side for the balcony. The [three-lens guide](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=moth) points left to lunch. The [Attic signs](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=atticExit) hang above the skyline.

The car comes to the floor you occupy. Outside the cabin, **1–3** still jump to the landings in Explore. Timed orders use the ramps and the original race clock. Run `node --test tools/lift-*.test.mjs` in the lab for six journeys, cart clearance, the upper bridges, reduced motion and routing. Compare [the wheel through the glass](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=lanternView&eye=cart) with [the landing](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=balconyLift). The existing `?visit=lift` link goes to the Lift Crew toys.

[Try the mixed shelf](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=chill). In **Explore store**, aim at a pack, tin or can and press **E** to take it. **Backspace** returns the last item. **Q** takes a loaded basket to the Family register. Either lane works on foot. Press **E** to pay with play money, **Page Up / Page Down** for longer receipts, then **E** to shop again. Checkout is local to this visit. It has no effect on pickup orders.

At [Star Post](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=checkout), choose **Explore store** and follow the shoppers out under the winged parcel. Pellune, Vellu and the Lumae ride to Luna Line and back. Watch the [Folds](floor/?shot=folds) spring from their ink wells to read a parcel, then compress to stamp it. Meet [the visitors](casting/local-life.md). Walk into the lane to see the queue yield, or pass on the Family side. **0** hides or restores shoppers. For a quiet visit start with `?shoppers=0`. Reduced motion parks the carts. The timed orders keep the original clear floor.

Compare the [counter from the exit](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=rush), [the waiting families](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=post) and [the turn toward the doors](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=departures). Add `&shoppers=1` for traffic on another fixed shot. Register service is automatic for the visiting families. The player walks and can inspect the toys. From the lab, run `node --test tools/{checkout,shopper-route,shopper-service,star-shoppers}.test.mjs` to check both lanes, passing a full queue with a 70 × 120 cm cart, gift clearance, and the guided pickup.

**Family visit** · Follow the marked crossing from the [Luna Line airship](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=shuttle) to the main entrance. At Snack Express look for three young Chimepuffs above the [family restroom](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=guest). Walk up to the water lilies to open the sliding doors. The Sun and Moon crew rooms have their own matching doors. Try [Chimepuff Picnic](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=terrace) on the front balcony of The Loop. Find the three steam pipes on the chef and see if you can spot their shape baked into the Chime Buns. Watch Veyro draw in a spiral of air above the cabin at Luna Line. The airship remains moored, the vehicles stay parked and food service is scenic.

**Grounds and freight** · The west annex brings the lot to 44 spaces including 4 crew, 2 accessible and 2 pickup bays. Crew can walk from their own row to the lockers. The [freight gate](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=freightRoad) opens onto a separate straight approach. At the [tail lift](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=tailLift), follow the marked route through the widened dock to receiving. In the lab run `node --test tools/{forecourt,crew-space,guest,terrace}.test.mjs` for clearance checks. The truck sweep assumes a stowed lift, and the jack test excludes its operator and oversized loads. These dimensions are gameplay studies.

**Two galleries** · At [the brass porthole](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=porthole), follow [Twill](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=glider) past the hatchling medallions. Its six harps gather light on a 22-second circuit. Reduced motion holds the initial pose. Upstairs, look for the [moon window](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=moonPalace) and the [banners over Palace Charms](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=court).

**Freight Lift** · Start at [receiving](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=cargo) in Explore. Approach the striped shutter, walk toward the [Lockstep lifting a parcel](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=cargoRide) and press **2** or **3** inside. Back out through the same door. The two galleries over the crew wing house [Abyss Club](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=abyss) and [Palace Charms](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=charms). Follow the dotted lane back into the shop. **O** still goes to the Lantern Lift. Both lifts are for exploration. Timed routes stay on the promenade.

The car measures 3.1 × 2.8 m inside with a 2.4 m clear doorway. Run `node --test tools/gallery.test.mjs tools/freight-*.test.mjs` in the lab to check the aisle sweep, shutters, six rides, map and return to the sales floor. The study reserves space for freight. It has no load simulation, access controls or moving pallet jack.

**[Pickup room study](staging/index.html)** pairs a read-only employee handheld with the holding aisle. Open the file directly to compare dry, mixed and oversize orders. [Scope and field evidence](PICKUP.md#pickup-room-study)

**[Three-stop pickup](PICKUP.md)** runs a practice shift through Tumble Yard, Discovery Lab and Try Me. Scan the packages and tote, pack one bag, stage it, then bring it to the gold car outside. **F** guides you to the next stop. **Tab** opens the route map.

**Explore store** starts between the Bolt Crew crane and wheel bar. **8** tours 38 walls. **9** tours 14 islands. **G** tours 160 displays, including the backs of the gondolas, the claw machine and the storybook. Hold **Shift** with any tour key to go back. **H** pins or hides the source picture while you walk. Visits also work without the local [scene library](../README.md#storage). If a scene is missing, the menu keeps its order artwork and H reports the missing scene number. **E**, **Space** or click inspects a package or a Save Sparky figure. Turn a figure with **,** and **.**. Move or repeat the inspection key to put it back.

Try a short walk through [Teeth after dark](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?walk=grins&toy=mab_milktooth), [Crystal hunters](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?walk=rocks&toy=amethyst_crawler) or [Heroes & rivals](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?walk=duels&toy=jet_knuckle). In **Explore store**, **G** and **Shift G** cycle through that collection. Press any of **1–9** to return to normal browsing. The [eight walks](floor/tour.js) reuse the same inspection spots and concept images.

Walk between the [Splashworks canal table and waterwheel](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=splashAisle) or the [Orbit League flick court and ball corral](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=orbitAisle). These are display models. The tables are scenery.

On The Loop, [Cabinet 13](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=cabinet) frames Countess Carbuncle with thirteen rubies. Mab Milktooth stands between Hushlurk and Tallowgob under Split Grins. Across the hall, [Metal & Moss](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=metal) pairs robot and plant figures with matching poses. Look for the [mineral case](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=minerals) by the crew door and [Cloud Choir](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=choir) upstairs.

Walk around the racks to find the [Icebox family](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=icebox), [Hero Hall duels](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=heroes) and a [working Starclock](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=starclock). [Rear displays](floor/rear-shelves.js) name the source images and walkable camera stops.

The [crystal quarry](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=quarry), [bubble tricks](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=bubble-tricks), [embroidery hoop](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=stitches) and [night nursery](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=nursery) use the same [endcap mounts](floor/endcaps.js). Each mount reserves the aisle clearance before placing the shelf.

Jump directly to [Mab Milktooth](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?visit=cabinet&toy=mab_milktooth) and choose **Explore store**. The [Save Sparky roster](casting/README.md) links the character review and the placement report. Run `node tools/casting.mjs --unused` to see what remains in reserve.

The [logo gallery](prints/logos/README.md) pairs each sign with its prompt, its toys and a camera link. Keep a same-name `.txt` beside every new logo and sheet.

| Atlas | Arrangement to compare |
|---|---|
| 023 | The crane and four samples sit above two rows of kits. The tire faces them across the aisle with two rows of loose wheels. |
| 046, 007, 035 | A track loops over Motor Pool. Marbles follow the Loopworks rails above boxed kits and scoop bins. Bubbleform has a pearl arch and wand racks. |
| 003 | A giant keyboard, boxed synths, mechanical orchestra and hanging instruments frame the stage. |
| 045, 030, 067 | Three demo screens with tethered pads, rows of cases, clamshells and an oversized controller. The demos are props. |
| 124, 134, 025 | A flying carousel hangs over curved plush shelves. The neighboring rover has its own showcase. Soft Studio has loose samples over kits and a suspended spool. |
| 047 | Stacked game boxes share an endcap with the tabletop demonstration and two electronic toys on the return. |
| 002, 016 | Follow the crystal arch around the crawler, then see a locomotive coming out of the mountains above the railway sets. |
| 030, 133 | Pocket Arcade repeats its wind-up racer on the marquee and cabinets. A robot reaches across the figure packs opposite. |
| 060, 079 | Virtual pets step out of a handheld screen. Tiny Titans puts its collectible figures in the bleachers, in the ring and in open trays. |
| 042, 043, 020 | The Blockhead Bullies climb out of window cartons. Vinyl Vault hangs little casts by header cards. Odd Squad springs out of an open box. |
| 044, 026 | Otherself Manor puts six rooms between fashion racks. Moss & Moon has a village in the branches and rows of tiny creatures below. |
| 022, 032, 020 | Try the print bench with its three-color roller, the brass wind-up cabinet and the escaped slime sample. |
| 016, 042 | Walk under the train or through Brick Gate between racks of matching kits. |
| 023, 001 | A workbench crane lifts an assembly above blister packs. A diver pilots the submarine over a reef of smaller toys. |
| 008, 009, 015 | A creature hatches beside the adoption counter. A storybook unfolds into a theater. Circus acts balance above the boxed sets. |
| 027, 038 | A turning paddle wheel and kaleidoscope mark the canal kits and light toys. Both follow the reduced-motion preference. |
| 017, 031 | Find a snowcat over a field station and the diving catch above a ball cage. |
| 005, 010 | A rooftop garden and a working-height noodle bar have tiny boxed versions of the samples. |
| 030, 042, 134 | Follow the curling prize tickets to the claw, walk under the crane and find the galaxy counter beside the rover. |
| 004, 019 | The house of cards over the magic kits hints at the combination for the vault beside it. |

Walk the ramps or press **1–3** for the three floors. **[ ]** visits the 47 departments. **4** goes to Wander Stage, where **E** plays Pip and the Pocket Orchestra. **5** opens the forecourt, **6** the crew wing and **7** the dock. **N** cycles through the stage, grounds and staff stops. **Tab** shows the [directory](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=overview) or grounds map. The support rooms and vehicles are walkthrough scenery.

To compare sightlines, add `&eye=cart` to a named `?shot=` link. This lowers the camera to 0.95 m above that floor and keeps the viewing angle, except that numbered bays and front and rear views tilt up as needed to fit the sign. The oblique rear view in Fold City also steps back 55 cm for the closest rack. Try [the Signal Club aisle](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=signalAisle), [the same aisle at cart height](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=signalAisle&eye=cart) and [checkout in grayscale](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=checkout&eye=cart&look=gray). Use **C** in Explore for a live comparison.

**F** rides the train. **E** rings Ollo near the entrance. **C** changes eye height, **B** compares turning fronts with solid cartons, and **V** checks grayscale. Mounted artwork stays on its physical support.

**Start order** races a shopper up to aisle 23 in the Attic. Scan the last [Cosmic Sprout Night kit](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=hatchwood) within 44 seconds or pick a spare from R1. Follow the gold trail down to staging and [Tumbo at pickup 03](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=pickup). The directory leaves the race clock running. Practice removes the shopper and timers. Travel shortcuts and shelf inspection are exclusive to Explore.

**Controls** · WASD to move, Shift to run, Z for fine movement and aim. Move the mouse to look freely, pan with two fingers or use IJKL. For continuous rotation open the floor directly in Chrome. Use Full screen or Enter and press P to retry mouse capture. When capture is blocked, moving outside the window stops the camera. R levels the view. Use + and − to adjust look speed, M to mute and Esc to pause.

The [inventory](catalog/README.md) covers all 530 saved [collector photos](http://127.0.0.1:5199/art-source/shelf-atlas/research/index.html), 1,032 product crops and 50 new artwork studies including the order exclusive. Another 186 research records lack saved pictures. The [other 380 crops](catalog/index.html) stay in a separate searchable gallery that needs the local media folder.

The private WebGL 2 floor streams detailed shelf art over a distant preview. Individual images default to 512 px. Use `?detail` for 1024 px. The separate WebGPU game opens order 4471. Try `?shot=bolt`, `wheel`, `crane`, `marbles`, `bubbles`, `show`, `parade`, `kiosk`, `studio`, `plush`, `games`, `lot`, `mountain`, `crew`, `dock`, `gate`, `midway`, `loop`, `attic`, `skyline`, `toys`, `cart` or `bay01` through `bay47`. Append `&look=gray` for a value study.

[Compare rendering modes](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?perf) from the same position with **Y**. Three.js keeps its native frustum checks in both modes. The extra pass skips batches outside the view or fully behind shelf backs, floor slabs or the staff wall, keeps openings visible, simplifies distant round parts and merges distant package fronts onto one preview sheet per group. The counter reports draw calls and triangles per frame.

For a fixed view try [Summit Line](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=summit), [Otherself Manor](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=dollhouse) or [Ink Parade](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/?shot=island-crayons). The source numbers identify the concept behind each arrangement. The new demos are scenery.

## Walk the reference aisle

Open the [low-memory walkthrough](http://127.0.0.1:5199/) or [full-resolution preview](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/). Both arrange the 20 reference displays along one straight aisle.

- **B** toggles ordinary upright packs between camera-facing cards and solid boxes. Cards pivot up to 35° at the printed face. Stacked lids and tilted stock stay on their supports. Free-standing cutouts can turn in either mode.
- **WASD** walks, **Shift** runs, dragging looks around, and the wheel steps forward or back. The arrow keys move and turn.
- **M** shows or hides the bay list. **[** and **]** change bays. Use 1–9 and 0 for bays 1–10, with Alt for 11–20.
- **F** faces the display, **O** alternates angles, **H** moves to the shelf, **C** moves to cart height, **G** looks down and **R** returns to the first bay.

Try the [game wall from an angle](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/?lowmem&bay=10&view=oblique) or [plush theater from the cart](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/?lowmem&bay=18&view=cart&boxes). Low-memory mode limits photo textures to 512 px and loads three at a time. The preview redraws when you move, resize, switch modes or receive a texture.

## Verify or change a bay

The packed [figures](scenery/collectibles.glb) and three additional [floor packs](floor/cast-packs.js) work without sibling repositories. To rebuild them, run `node tools/collectibles.mjs` with Node 24 or newer and sibling checkouts of `blockhead-bullies` at `cc7c4ff` and `esper-elfy-save-sparky` at `1dd77aad`. The [Sparky adapter](tools/sparky.mjs) captures the posed mesh before projection and bakes its painted details into vertex colors. [Shardling](floor/shardling.js) is a separate cast from `tools/art/gallery/amethyst_crawler_draw.mjs` at `cd3f11e5`. After changing placements, run `for pack in station loop attic; do node tools/collectibles.mjs "$pack" || break; done` from this folder. A character shared by two floors ships once, in the lower floor’s pack. Positions use normalized shorts and colours use normalized bytes. Store figures use posed geometry. The Rail Rally engine rides its own loop. Distant views cull the small Sparky toys beyond 16 m while retaining the large displays.

From this folder, `node --test tools/*.test.mjs` checks all 47 displays, the ramps, both walk-through arches, the tour, culling, shelf inspection and both deliveries. Run `node tools/catalog.mjs --check --files` with the original media and `node tools/scenery.mjs --check` for the 15 lightweight models. Rebuild shelf textures on macOS with `node tools/print.mjs` (Swift and cwebp). Add `--preview-only` to update the distant artwork alone.

Run `node tools/smoke.mjs` to check all 20 reference modules, their file references, crops, geometry and photo reuse. Pass a two-digit bay number to narrow the check.

Each file under `displays/` builds one bay using [the shared contract](CONTRACT.md). Photo assignments in `lab/items.js` are pinned to the studied catalog. Some builds rely on their exact order. Review changes to those lists and crops together before regenerating.
