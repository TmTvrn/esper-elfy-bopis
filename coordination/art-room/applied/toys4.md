# Applied · toys4 seat (Art Room review, issue #45, Products #371-400)

Scope: [Products-371-400.md](../Products-371-400.md) and Products.md rows 371-400. Scene file: `docs/plans/park/spring-arcade/art-toys4.mjs` (branch `claude/art-toys4`, base `origin/main` 2b3b4475, then rebased on 941ccfc8 for the image-pass proofs). Coordinates are plan metres (x east, z north, height above the floor). Groups are `toys40` (level 0) and `toys42` (level 2, floor y 12.08), plus `night0` / `night2` lamps. Shots are small JPEGs in [`toys4/`](toys4/): `before-*` is the empty stub, `after-*` is this branch. Nothing under `art-source/`, no commentary file, no other module, `layout.json`, schedule or ledger file and nothing in `game/` was touched. `node build.mjs` succeeds and `Sixth-Berth.html` loads with no page errors. Steven said "use your best judgment on the cool stuff and where to place it", so rooms were chosen by fit and free floor (occupancy was measured on the built scene).

Astra's proofs A5 (The Crossing) and A6 (telekinesis toy) from `Image-pass-45.md` were used as GEOMETRY references only: nothing from them is printed onto a backing. Brand rules kept: original designs, no humans or Earth animals, no real marks, no Esper Elfy logo, no food. The Fort Collins, Fuzion and Jireh wordmarks and place names appear nowhere.

## Where everything is

| Piece | Room (level) | Centre | Footprint (x, z) | Faces |
|---|---|---|---|---|
| #378 The Crossing, working name GYREWAY | A2 Crystal Choir (2) | -33.6, 47.0 | -34.1..-33.1 x 45.75..48.25 | both ways along x; arrivals from the NW stair see it face on |
| #379 MOTERAY vaporizer ray gun | A2 (2), north wall | -29.5, 51.15 | -31.8..-27.2 x 50.5..51.8 | south |
| #380-381 PHASE CORE | G1 Relay Works (0) | -6.2, 80.1 | -7.15..-5.25 x 79.6..80.6 | south |
| #386 GLIDEPRINTS hoverboard | R3 Skiff Works (0) | 33.0, 68.1 | 31.35..34.65 x 67.3..68.9 (print panel at z 69.78) | south |
| #400 TUGGLE | A4 High Orchard (2) | 33.0, 42.12 | 32.55..33.45 x 41.44..42.80 | east, toward the A4/W trail wall |

Aisle and clash checks (measured against `layout.json` runs and a bounding-box occupancy map of the built scene):

- **A2:** gate 1.4 m from the stair head (x -35.5), 2.0 m from the A2/I island (x -31.2). Ray-gun table 2.9 m from the island's north end (z 47.74) and 5.9 m from the A2/W run (x -26.95, z 40..48).
- **G1:** east end of the north-wall run G1/W (ends x -7, z 81.05..81.65). Plinth stays clear of it, 1.25 m to the east wall, 3.2 m from the island G1/I.
- **R3:** plinth 1.56 m north of the hover stage edge (z 65.74). Nothing else on the north side.
- **A4:** the toys3 seat is building its Cloud Stack sample table at about x 32.4..33.3, z 40.4..41.2. The TUGGLE plinth starts at z 41.44, so the two do not touch. Plinth east edge x 33.45 leaves 1.10 m to the A4/W run face (x 34.55) at floor level (see flag 4); the cannon bell stops at x 33.32 (1.23 m). The Updraft table (x 29.3..32.3, z 40.2..41.6) is the neighbour on the west.

## Verdicts

### #378 The Crossing (rework)

- **Already there:** schedule rows `renewal-portal` (A2/I stock) and briefs only. No geometry.
- **Built:** A2, centre (-33.6, 47.0), 2.1 m tall including a 0.3 m plinth. Kept from the old toy: the rusted riveted bezel (28 segments, a third rust coloured, brass fasteners with screw slots), the cool cyan LED rim, the tactile brass side wheel with a knurled rim on the lower right, a small dial (two cream gauge faces, both sides), the blank navy plaque. Changed per proof A5: the centre is genuinely OPEN, so you see the room through it. A violet sleeve of 24 slabs with clips lines the aperture. Three offset translucent violet fins spiral inward and away from the viewer (real ribbon meshes with lit edge lines, one edge cyan). A violet and a cyan orbit ring tilt round the hole, and a small gold token passes through with a short streak. No green anywhere. Both faces match, so it reads from the stair and from the island. Night: violet pool and lamp.
- **The old flat landscape and the word "Renewal" are gone.** The plaque is blank as instructed, so the working name lives only in this note: **GYREWAY** (a gyre is a swirl). Placeholder, easy to change.
- **Shots:** [before](toys4/before-gate-f.jpg) / [after, cart eye](toys4/after-gate-f.jpg) · [from the island side](toys4/after-gate-e.jpg) · [gray](toys4/after-gate-fg.jpg) · [night](toys4/after-gate-fn.jpg).

### #379 Fort Collins logo -> separate vaporizer ray gun (salvage-element)

- **Taken from the logo:** only the idea of a wave front sweeping through a thing, with the solid side breaking into blocks and then into particles. The couch, rubble, house, wordmark, banner, trash bin and the lime colour are NOT used.
- **Built:** MOTERAY, a chunky retro ray gun on a 4.6 m display table against the A2 north wall, level 2, centre (-29.5, 51.15). Ivory body with teal emitter rings, mustard grip, coral battery and fins, a clear dome with a magenta coil, scaled 1.4x so it reads at cart height. Frozen mid-fire: a hot core beam, four expanding shock rings in amber and pink, a cone of about 120 tiny cubes (motes), a wave-front disc at f 1.9 m, and a voxel boulder of alien stone. Voxels past the wave front are intact; voxels before it have shrunk, turned hot amber and pink and blown outward, so one boulder shows the "before" and "after" in a single frame. Header plate "MOTERAY / vaporizer ray / turns it to confetti" and a backdrop panel with echo arcs and confetti. Palette: ivory, teal, hot pink and amber on indigo. Night: pink lamp and floor pool.
- **Shots:** [before](toys4/before-mote-a.jpg) / [after](toys4/after-mote-a.jpg) · [gray](toys4/after-mote-g.jpg) · [night](toys4/after-mote-n.jpg).

### #380-381 Fuzion Phase Core (rework; #381 badge is a reference only)

- **Already there:** the `fuzion-core` stock row on G1/W. No art.
- **Built:** a hero Phase Core at the east end of the G1/W wall run, level 0, centre (-6.2, 80.1), 2.5 m tall. Black chunky panel on a gold-trimmed plinth with shoulders and gold zigzag side trim. The refinement is the dial: a bezel and dark recess, a split cog (rough dark half on the viewer's left, brushed silver half on the right, 18 teeth), a lit amber S-seam through the centre that continues as two lit channels up the panel to a pair of glowing amber eyes under a black roll arch with gold clamps, gold pointer triangles, four screws and a "PHASE CORE" plate (silver italic on black with a gold border). No wrench, no truck, no maker's name: the Fuzion badge stays a reference. Night: amber pool and lamp.
- **Shots:** [before](toys4/before-pc-a.jpg) / [after](toys4/after-pc-a.jpg) · [gray](toys4/after-pc-g.jpg) · [night](toys4/after-pc-n.jpg).

### #386 Glideprints (keep; filed with the hover scooter, Vehicles #21)

- **Already there:** the R3 hover gear stage from the vehicles seat: Arc Forge hoverboard (31.9, 1.4 up, 62.2), Zoomkin scooter (34.2, 0.9 up, 62.2), centre (33.0, 63.4). `art-vehicles.mjs` is untouched.
- **Built, in my own file, beside the stage:** a 3.3 x 1.6 m low plinth with a lit cyan edge at (33.0, 68.1), 1.56 m north of the stage. A 3.7 x 1.85 m drawn print panel on two posts behind it (a pale ring road round a star gap with an orange streak, drawn fresh, not the source image). A stemless hoverboard banked 22 degrees and hovering 0.92 m up: black carbon deck with a diamond nose and a kicked tail, orange edge lines, white nose lamp, two glowing blue hub rings with glow rings projected onto the plinth, and a trail of orange spikes. A blue and cream plate reads "GLIDEPRINTS / hover board".
- **Shots:** [before](toys4/before-gp-a.jpg) / [after](toys4/after-gp-a.jpg) · [with the stage](toys4/after-gp-st.jpg) (before: [stage](toys4/before-gp-st.jpg)) · [second angle](toys4/after-gp-b.jpg) · [gray](toys4/after-gp-g.jpg) · [night](toys4/after-gp-n.jpg).

### #397 RIFT Echo Drums (rework)

- Already done. The sound2 seat reworked RIFT into the Listening Room sound garden (three domed stone drums split by a lilac crack, "RI / FT" carved, pale plinth; applied/sound2.md). Studio #67 and #397 are the same line.
- A small music-toy-scale variant: offered only if there is a natural spot, and there is not. The one candidate, the Echo Mix snap dock on the Rift plinth, is built and occupied. Nothing built. If Steven wants one, the cleanest place is a counter-top version on the L2/W shelf face.

### #398 Updraft Sky Seeds (keep, grouped with Studio #145 and #400)

- Studio #145 is already built by the vehicles seat on the A4 table (x 29.3..32.3, z 40.2..41.6, level 2). I checked `applied/toys3.md` (not merged yet; its A4 sample table is the Cloud Stack one at about x 32.4..33.3, z 40.4..41.2) and polish2.md (table position and aisles unchanged). The toys3 seat's note says polish should remove the old Rock Drop half of that table, so the left half may free up later.
- **Grouping:** TUGGLE is the neighbouring display on the east side, which is the only spot beside Updraft with a clear 1.2 m aisle. No new Updraft geometry.

### #400 Jireh Logo Lift -> TUGGLE telekinesis shopping toy (rework, major redesign)

- **Emblem survives only as form and colour:** the navy disc and the orange arch. The junk-removal logo's saucer lift over rubble, wordmark, trash-bin badge, place names and banner are not used, so nothing resembles it. The original badge idea (a pebble and a crescent) was dropped in favour of the proof.
- **Built from Astra's proof A6:** a navy disc body with a stepped lid ring (20 ribs) and a lime clasp; two navy U-arms ending in fat ribbed orange rubber grips, one each side; an extended pull-back plunger out of the back (chrome rod, five orange bellows rings, an orange mushroom cap); two lime lamps with cyan strips; a clear emitter on the face with a lime lift helix (two strands) and a faint cone of light; a loose miniature carton (cream with a coral band and a violet swirl) floating in the curl 0.8 m out. Display: a 0.9 x 1.4 m navy plinth with an orange top and a header board "TUGGLE / telekinesis toy / PULL BACK, AIM, RELEASE" facing the aisle, a front plate "demo model, aim at the shelf". The disc faces the A4/W trail wall so the pose says "aiming at merchandise". Night: lime pool and lamp.
- **Shots:** [before](toys4/before-tg-a.jpg) / [after, cart eye](toys4/after-tg-a.jpg) · [front](toys4/after-tg-b.jpg) · [above, standing](toys4/after-tg-top.jpg) (before: [standing](toys4/before-tg-top.jpg)) · [gray](toys4/after-tg-g.jpg) · [night](toys4/after-tg-n.jpg).

## Proposed interaction for a later game seat (TUGGLE)

This is a proposal. No game code was touched. It is written against what is in `game/src/` now.

**What exists.**

- `input/bindings.js` has a `press` action `scan` on E and Space. `input/keyboard.js` emits it on key-down only (`bus.emit('action','scan')`, ignoring repeats); key-up only clears the held set. `input/pointer-look.js` emits the same `scan` action on a left-button `mousedown`. There is no release event anywhere.
- `game/systems/shift-system.js` listens for `scan`. If the shift is active, the player is in control and the directory is closed, it sets `pending`. In the next `fixedUpdate` it calls `scanTarget(player, solids, job.stations)` and passes the id to `Order.scan(id)` (`game/order.js`). That is the whole pickup: id `shelf` advances the order to `stage`, `decoy` is a mistake, `reserve`, `stage`, `bay` and `wrongBay` do the rest.
- `game/stations.js` `scanTarget` picks the station with the best bearing inside a 36 degree horizontal cone, up to 2.55 m away, within 0.6 m of the player's height, facing the player (`dx*nx+dz*nz < 0`) and not blocked by a solid at 1.2..1.65 m. Pitch is ignored. A close-range fallback (0.85 m, looser cone) exists.

**Proposal.** Keep one pickup command and give the toy a longer reach.

1. **Pick up the toy.** Add one station `tuggle` at the A4 display (position and a normal facing the aisle, like `reserve` in `pickSite`). Scanning it with the normal `scan` press sets `player.tool = 'tuggle'` (a new field in `game/player-state.js`, or a small `ToolSystem` wired in `src/run.js`). A second press of a new `drop` key (Q) or walking 8 m away puts it back. While a tool is held the HUD corner text (`hud-system.js`) shows `TUGGLE: hold E or the mouse, release to fire`.
2. **Pull back.** With the tool held, `scan` stops meaning "scan now" and starts a charge. Add a `release` section to `bindings.js` (`scan: ['KeyE','Space']`), emit `actionRelease` from `keyboard.js` on key-up and from a new `mouseup` in `pointer-look.js`. `ToolSystem.fixedUpdate(dt)` grows `charge` from 0 to 1 over about 0.6 s while held, with a meter in `order-hud.js` and the plunger drawn back by `render-system.js`.
3. **Release to fire.** On release the tool calls `scanTarget(player, solids, job.stations, {maxDistance: 2.55 + 3.5*charge, minDot: cos(PI/8)})` and, if it returns an id, emits the same thing the scan press emits today: `Order.scan(id)` through `ShiftSystem`. Add the optional fourth parameter to `scanTarget` with the current constants as defaults, so all existing callers and tests behave exactly as before. A full charge reaches 6 m and uses a tighter 22 degree cone, so you must aim; a short pull works at the old 2.55 m. The existing line-of-sight test (`blocked`) is reused, so a wall or a display still stops the pull.
4. **Draw the product into the cart.** The result is ordinary: `shelf` advances to staging, `decoy` counts a mistake with the existing message, nothing in range gives "Move closer and face the label". Cosmetically, `render-system.js` flies the carton from the station along the line to the cart (about 0.4 s, no simulation state). The order state does not depend on the animation.
5. **Free exploration and Practice.** In "Explore store" (shift system inactive) firing only plays the effect and shows the station label, so the toy is a demo. In "Practice" the toy is always on; in the timed race it is held back until the first reserve scan so the 12 s shelf race stays fair, or the charge needs the full 0.6 s.
6. **Checks.** `npm --prefix game test` order and route tests must pass unchanged, which holds because the new `scanTarget` argument is optional. Add one test: the same player pose resolves `shelf` at 4 m with a full charge and `null` with no charge. Re-run the layout check, and walk both shelf outcomes, after adding the station.

Open choices for Steven: (a) the shopping toy should be a held tool or a pad you stand on; (b) whether the race mode is allowed to use it; (c) the key for dropping the tool.

## Flags for Steven

1. **Names are placeholders.** GYREWAY (the Crossing), MOTERAY (ray gun), TUGGLE (telekinesis toy). The Crossing plaque is blank per Astra's A5, so GYREWAY is not written anywhere on the toy.
2. **Glideprints is a scooter in the art.** The source shows a T-stem scooter, and the Zoomkin scooter (#21) already stands on the stage. I built the stemless hoverboard in the same livery, as the verdict says "hoverboard". If you meant the scooter print, say so and I will add a stem.
3. **Glideprints placement.** The print and board sit on the north side of the stage against the north wall, outside every aisle, facing south toward the stage. Say if you would rather have them on the east side by the R3/W run.
4. **A4 aisle.** The pedestal edge is 1.10 m from the A4/W run face. The 1.2 m rule is met by the toy itself (1.23 m at the bell) but not by the plinth edge, because the toys3 sample table forces the plinth south and east. If you want a full 1.2 m, shave 0.1 m off the plinth width in `art-toys4.mjs` (the first `K('box',0,.23,0,.86,...)` line in the TUGGLE block) or wait for polish to free the Rock Drop half of the Updraft table.
5. **A4 clash risk with toys3.** Their table is not merged. If their final footprint moves south of z 41.4, TUGGLE needs a 0.3 m nudge.
6. **The carton floats 0.4 m beyond the plinth** at head-and-chest height. It is a small prop, not a collider.
7. **Lime and green.** TUGGLE uses lime, as the Updraft family and the A6 proof do. The Crossing and MOTERAY avoid green on purpose.
8. **Vehicles seat grouping.** Stage-adjacent hoverboard and the A4 TUGGLE are in my own file, so they can be moved by editing the placement constants at the top of each block.
9. **Not run:** the eye test (`study.eyeTest('grin')` still throws, as recorded in sound2.md). Overlaps were checked by occupancy map and shots only.

## Ledger rows #371-400

For the ledger seat to merge into `ledger.tsv` (same columns). Maybes are `unclear` per the ledger rules, references are `reference-only`, retirements are `reject`.

```tsv
batch	number	artwork_title	file_path	button_rating	spoken_verdict	status	applies_to	action	open_question	rating_vs_verdict_note
Products	371	Ember Glass · lantern	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/08-luxury-decor-gifts/ember-glass-grove/ember-glass-grove_master.jpg		Maybe. Preserve the logo and the idea of egg-shaped glasswork. Placement is open.	unclear	Glass and toys (Ember Glass)	Hold. Logo and egg-glass idea preserved in source; no placement. Not built by toys4.		
Products	372	Ember Glass Sign	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/ember-glass/ember-glass-sign.png		Maybe. Preserve the logo and the idea of egg-shaped glasswork. Placement is open.	unclear	Glass and toys (Ember Glass)	Hold. As #371.		
Products	373	Enamel Tide	art-source/shelf-atlas/display-lab/prints/vendors/enamel-tide.webp		Retire.	reject	Glass and toys (Enamel Tide)	Retire. Source stays in art-source.		
Products	374	Finders Shelf	art-source/shelf-atlas/display-lab/prints/vendors/finders-shelf.webp		Maybe. Keep both for the imagery within them.	unclear	Glass and toys (Finders Shelf, First Play)	Hold for the imagery inside; exploration only. Not built.		
Products	375	First Play	art-source/shelf-atlas/display-lab/prints/vendors/first-play.webp		Maybe. Keep both for the imagery within them.	unclear	Glass and toys (Finders Shelf, First Play)	Hold for the imagery inside; exploration only. Not built.		
Products	376	Foodline	art-source/shelf-atlas/display-lab/prints/vendors/foodline.webp		Retire both.	reject	Glass and toys (Foodline, Forecourt Post)	Retire. Source stays in art-source.		
Products	377	Forecourt Post	art-source/shelf-atlas/display-lab/prints/vendors/forecourt-post.webp		Retire both.	reject	Glass and toys (Foodline, Forecourt Post)	Retire. Source stays in art-source.		
Products	378	The crossing	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/01-split-grins-collectibles/fort-collins-turn-gate/fort-collins-turn-gate_master.jpg		Overhaul the portal toy with GPT Image. Keep the overall aesthetic but replace the flat illustration inside the gate with swirling energy that looks like an opening through space. Avoid the familiar green portal effect. Replace 'Renewal' with a new name.	rework	Toys (The Crossing portal)	Built by toys4: A2 Crystal Choir at (-33.6, 47.0), level 2. Open aperture, three violet fins, orbit rings, token. Working name GYREWAY; plaque left blank per Image-pass-45 A5.	Name: is GYREWAY acceptable as the new name?	
Products	379	Fort Collins Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/fort-collins/fort-collins-logo.png		Use the wave and particles as the visual reference for a separate vaporizer ray gun toy. Develop a fresh image prompt around the way the particles move.	salvage-element	Toys (vaporizer ray gun)	Built by toys4 as a separate toy, MOTERAY ray gun, A2 north wall (-29.5, 51.15). Only the wave and particle idea is taken; no logo, text, place name or lime.	Name: is MOTERAY acceptable?	
Products	380	Phase Core	art-source/shelf-atlas/display-lab/studies/astra/production/series/toys/fuzion-phase-core.png		Refine Phase Core around its dial and graphics. Keep the badge as a visual reference with no assigned use yet.	rework	Toys (Phase Core)	Built by toys4: Phase Core hero in G1 Relay Works at (-6.2, 80.1), level 0. Dial refined (bezel, split cog, amber seam, pointers).		
Products	381	Fuzion Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/fuzion/fuzion-logo.png		Refine Phase Core around its dial and graphics. Keep the badge as a visual reference with no assigned use yet.	reference-only	Toys (Phase Core)	Reference only. The Fuzion badge is not drawn; no maker name on the display.		
Products	382	Gearbench	art-source/shelf-atlas/display-lab/prints/vendors/gearbench.webp		Retire all four.	reject	Vehicle and graphic references	Retire. Source stays in art-source.		
Products	383	Geode Stair	art-source/shelf-atlas/display-lab/prints/vendors/riftwick/geode-stair.webp		Retire all four.	reject	Vehicle and graphic references	Retire. Source stays in art-source.		
Products	384	Glass Waltz	art-source/shelf-atlas/display-lab/prints/vendors/finders/glass-waltz.webp		Retire all four.	reject	Vehicle and graphic references	Retire. Source stays in art-source.		
Products	385	Glidebay	art-source/shelf-atlas/display-lab/prints/vendors/glidebay.webp		Retire all four.	reject	Vehicle and graphic references	Retire. Source stays in art-source.		
Products	386	Glideprints	art-source/shelf-atlas/display-lab/prints/vendors/glideprints.webp		File the hoverboard with the hover scooter (Vehicles #21).	keep	Hover gear (Glideprints)	Built by toys4: hoverboard in Glideprints livery north of the R3 hover gear stage at (33.0, 68.1), level 0, filed with the Zoomkin scooter (Vehicles #21). art-vehicles.mjs untouched.	The Glideprints art shows a stemmed scooter. Build a stemless hoverboard in its livery, or add a second stemmed scooter?	
Products	387	Clip-on deck guards	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/gloss-garage-shell-kit.png		Retire the clip-on deck guards.	reject	Gear (Gloss Garage)	Retire. Source stays in art-source.		
Products	388	Gloss Garage Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/gloss-garage/gloss-garage-logo.png		Keep the logo and scene together as image references alongside the Gloss Garage contact sheet.	reference-only	Gear (Gloss Garage)	Reference only, kept with #389 and the Gloss Garage contact sheet. Not built.		
Products	389	Gloss Garage Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/gloss-garage/gloss-garage-scene.png		Keep the logo and scene together as image references alongside the Gloss Garage contact sheet.	reference-only	Gear (Gloss Garage)	Reference only, kept with #388 and the Gloss Garage contact sheet. Not built.		
Products	390	Goowells Kit	art-source/shelf-atlas/display-lab/prints/vendors/goowells-kit.webp		Retire both.	reject	Vehicle and graphic references (Goowells, Grins Fit)	Retire. Source stays in art-source.		
Products	391	Grins Fit	art-source/shelf-atlas/display-lab/prints/vendors/grins-fit.webp		Retire both.	reject	Vehicle and graphic references (Goowells, Grins Fit)	Retire. Source stays in art-source.		
Products	392	Gritvow Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/gritvow/gritvow-logo.png		Keep the logo as a reference.	reference-only	Logo references (Gritvow)	Reference only. Not built.		
Products	393	Hammer Pulse	art-source/shelf-atlas/display-lab/prints/vendors/riftwick/hammer-pulse.webp		Retire.	reject	Vehicle and graphic references (Hammer Pulse)	Retire. Source stays in art-source.		
Products	394	Hidden Folds	art-source/shelf-atlas/display-lab/prints/vendors/hidden-folds.webp		Maybe as a style reference.	unclear	Style references (Hidden Folds)	Hold as a style reference only. Not built.		
Products	395	Jarbar	art-source/shelf-atlas/display-lab/prints/vendors/jarbar.webp		Retire both.	reject	Vehicle and graphic references (Jarbar, Jelly Parade)	Retire. Source stays in art-source.		
Products	396	Jelly Parade	art-source/shelf-atlas/display-lab/prints/vendors/finders/jelly-parade.webp		Retire both.	reject	Vehicle and graphic references (Jarbar, Jelly Parade)	Retire. Source stays in art-source.		
Products	397	RIFT Echo Drums	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/05-adventure-tools-music/jireh-rift-echo-drums/jireh-rift-echo-drums_master.jpg		Explore a reworked version for music toys alongside Studio Masters #67.	rework	Music toys (RIFT Echo Drums)	Already done by the sound2 seat (sound garden RIFT, applied/sound2.md). No new geometry from toys4; no natural spot for a second, music-toy-scale variant.	A small music-toy RIFT variant only if a natural spot appears.	
Products	398	Updraft · Sky Seeds	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/01-split-grins-collectibles/jireh-updraft/jireh-updraft_master.jpg		Group with Studio Masters #145 and #400.	keep	Toys (Updraft Sky Seeds)	Grouped with Studio #145 (built by the vehicles seat on the A4 table) and #400: TUGGLE sits beside it on its own plinth. toys4 built no new Updraft.		
Products	399	Jireh Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/jireh/jireh-logo.png		Retire.	reject	Logo references (Jireh)	Retire. Source stays in art-source. The source logo is from a junk-removal business, so #400 must not resemble it.		
Products	400	Jireh Logo Lift	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/jireh/jireh-logo-lift.png		Keep the emblem as a starting point for a major redesign. Explore a chunky, rubbery plastic telekinesis toy with side handles and a pull-back, release-to-fire action inspired by an air cannon. Let guests pick up the toy and aim at merchandise. Reuse the existing pickup command to draw a product into the cart. This is a proposed interaction.	rework	Toys (telekinesis shopping toy)	Built by toys4 as TUGGLE, a navy and orange rubber telekinesis toy with lime lift helix, A4 High Orchard at (33.0, 42.12), level 2. The old emblem survives only as disc and orange colour. Interaction is a proposal (see below).	Name TUGGLE is a placeholder. Approve the interaction proposal before any game seat starts.	
```
