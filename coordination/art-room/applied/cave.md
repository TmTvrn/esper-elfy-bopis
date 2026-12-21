# Art Room seat: cave (Products #422-423, the rocky tunnel into the hidden workshop)

Module: `docs/plans/park/spring-arcade/art-cave.mjs` (rough blockout, flat colours, primitives, one canvas badge). Steven's commentary files were not touched. `layout.json` was not edited.

## Verdict

| # | Verdict | Spoken note |
|---|---|---|
| 422 Walk-through rock entrance | reference only | "Use the walk-through rock entrance and logo together as references for the rocky tunnel into the hidden workshop. Aim for the feeling of discovering a secret cave." |
| 423 Mike's Garage logo | reference only (same note) | Use for form only. The name and the logo text are not used. |

What I took from them, as form only:

- From #422: leaning charcoal slabs forming a wide, irregular arch with a heavy stone lintel on top; a recessed opening with a segmented lintel carrying four slim amber lights; two small black barn lamps washing the jambs with warm light; the lit floor running straight on into the passage; a warm bench and tools glimpsed beyond.
- From #423: the layered, stacked-slab rock arch that overhangs and frames a lit opening; the tall badge outline with chamfered shoulders; the four amber slots in a dark door; the pair of lamps; dusk-warm light against dark stone.
- Left out: the name, all of the lettering, the garage door, the mountains and pines, the vehicles, the display case with the tiny model (that case is not part of this brief).

## Which room is the "hidden workshop"

**Understone (S5, level 0, room x -4..7, z 57..70).** Evidence:

- `theme-park-visual-design.md` line 44 (Fossil Dig and Understone): "Follow a long neck overhead to the dig. Slip under the rock lip at Matt's Garage into a hidden workshop."
- `blockout/plan.mjs` S5: "Matt's hidden garage, geology and model kits under the rock lip." The neon floorplan agents (`agent-03-adjacencies.md` lines 193-195, `agent-04-themed-walks.md` line 350) tell the same story: follow the long neck of Fossil Dig (SD) west to east "under the fractured slate lip" into "Matt's hidden workshop (S5)", with the half-built mech and the bench inside.
- The Bolt Crew workshop tables (`art-workshop.mjs`, x -3.9..-2.86, z 60.4..68.4) are the workshop that lies behind the lip.
- G1 Relay Works is a separate model-kit shop with a robot study, so it is not the "hidden" one. Skiff Works (R3, x 15..40) is the ride-on vehicle court, which has no rock or tunnel story.

**The doorway.** The scene is open plan: rooms are floor pads with fascias, and the only physical dividers are `screen` items. SD and S5 meet at x -4, where the west screen (x -4.1..-3.9, z 60..69, 4.7 m tall) closes the seam. The one gap in that seam is **x -4, z 57.0 to 60.0, a 3.0 m opening** between the south frontage and the screen end. That gap sits at the head of the long neck, which makes it the natural place to "slip under the lip". The tunnel runs east through it (axis z 58.5).

## What I built (all coordinates are plan x, height, north; group `cave0`, night lights in `night0`)

Clear lane kept: **z 57.0..60.0 from x -7 to -1** (3.0 m at the door line), headroom of at least 2.4 m everywhere (lowest are the hanging lamp's bulb at y 2.48 at the lane edge and the lintel bar at y 2.62; deck surface is y 0.08, so measure from there). Nothing is in the lane except flat floor pools.

| Piece | Where | What |
|---|---|---|
| South jamb | x -6.4..-1.0, z 56.15..56.95, y 0.08..2.80 | Six stacked strata (0.35 to 0.55 m thick), each with a slight tilt and yaw, dark seam lines between them, and west faces that step outwards as they rise. Every third band is a warm sandstone tone. Toe boulders at the foot. It fills the 0.9 m strip between the S4 back wall (z 56) and the lane. |
| Roof lip (overhang) | y 2.80..4.47, x -7.2..-1.0, z 56.15..61.3 | Four strata, each cut into three segments with ragged west edges, so the lip juts out over the mouth. West of the screen it reaches z 61.3 and swallows the SD/E shelf run. East of the screen it stops at z 60.0, closed by the screen itself. Crest boulders on top, kept under 5.05 m (the S5 ceiling is 5.1). |
| Throat | x -6.1, -5.0, -4.0 | Two dark ribs (bottom 2.66 and 2.66) and a lintel bar at the screen line (bottom 2.62) carrying **four slim lit amber slots**. Roof height drops from 2.80 to 2.62 at the screen line and the passage then opens into S5, where the roof ends in a ragged lip with short stalactite cones (0.34 m over the lane, 0.75 m only south of z 56.75, outside it). |
| North cliff | x -5.3..-4.1, z 61.35..65.6, y 0.08..4.7 | Rock cladding on the west face of the screen, leaning out as it rises, with three leaning slabs and toe boulders (the reference's tilted blocks). It stays east of x -4.9 above 3 m so it clears the Fossil Dig head. |
| Floor | x -6.95..-3.95, z 57.05..60.0 | Dark flagstones in the passage, plus warm light pools (lit discs, 1 cm high) that run out of the mouth onto the Fossil Dig floor and in to the bend. |
| Work lamps | (-6.1, 2.28, 57.14), (-6.2, 2.62, 59.7), (-2.1, 2.36, 57.4) | Black barn lamps with lit bulbs, a warm glow patch on the jamb beside the first one. The hanging one has its bulb bottom at 2.48 m. |
| The bend | fin at x -1.46..-0.84, z 58.5..60.0 (centre -1.15, 59.25, turned 0.4 rad), y 0.08..2.83 | A rock fin whose west face is lit in warm bands (glow round a corner). It hides the north half of the view straight through, so the passage seems to turn. It leaves z 57.0..58.5 open beside it, and it is inside S5, east of the door line. |
| The glimpse | south wall, x -3.3..-1.0, z 57.0..57.75 | A lit amber tool board with dark silhouettes (spanner, hammer, saw, pliers, gear ring), a bench, an anvil with a glowing work-piece, a vise and a small half-built mech hand, a hanging work lamp, and a dozen tiny lit sparks. |
| Emblem | face of the roof lip at x -6.55, z 57.9..59.1, y 3.3..4.4 | An original tall badge on a dark slab, with a warm halo behind it. It shows a layered rock arch, a lit door with four slots, two lamps, and our own words "CLEFT BENCH" and "WORK ROOM · UNDER THE LIP". No mountains, pines or garage lettering. |
| Night | `night0` | Three warm point lights (jamb lamp, bench, outside the mouth) and three additive floor pools. |

## Reads at cart eye

- **Day:** a dark stratified mass with an overhanging lip and a small badge above, a dark mouth, and a pale warm floor and four lit slots leading to a banded lit rock face at the bend. The approach is along the Fossil Dig floor from the west, with the long neck's head overhead.
- **Grayscale:** the rock sits at about L* 25, the Fossil Dig floor and the screen are lighter, and the pools, slots and the banded fin are the brightest things in the picture, so dark rock frames a bright opening. See `after-02-approach-grayscale.jpg`.
- **Night:** the pools and the lit fin burn against dark stone, and the jamb lamps and slots give a cave-mouth glow. See `after-03-approach-night.jpg` and `after-05-mouth-night.jpg`.

## Shots (this folder, `cave/`)

Camera heights are cart eye (floor + 1.03 m). Before shots are the empty stub build from `origin/main` at 7012971b.

- Approach, along the Fossil Dig floor: [before](cave/before-01-approach.jpg), [after](cave/after-01-approach.jpg), [grayscale](cave/after-02-approach-grayscale.jpg), [night](cave/after-03-approach-night.jpg).
- Mouth: [before](cave/before-04-mouth.jpg), [after](cave/after-04-mouth.jpg), [night](cave/after-05-mouth-night.jpg).
- Throat and the bend: [before](cave/before-06-throat.jpg), [after](cave/after-06-throat.jpg).
- Lobby looking back out to the mouth: [after](cave/after-07-lobby-looking-out.jpg). The glimpse at the bench: [after](cave/after-08-glimpse-bench.jpg).
- The cliff from the north: [before](cave/before-09-cliff-from-north.jpg), [after](cave/after-09-cliff-from-north.jpg). From the south-east: [after](cave/after-11-from-south-east.jpg).
- Cutaway plan: [before](cave/before-deckPlan.jpg), [after](cave/after-deckPlan.jpg).
- `node build.mjs` passes and the viewer loads with 0 page errors.

## Checks against other geometry

- `layout.json` items on level 0 near the doorway: only the screen (x -4.1..-3.9, z 60..69), the SD/E run (x -5.2..-4.6, z 59.25..61.25), the S5/I island (z 63..64) and the S4 back wall (z 55.8..56.0, x -7..-3.85). I stay clear of every one of them (jamb starts at z 56.15).
- A browser audit of every mesh box in the lane (x -7.2..-0.6, z 57..60, y 0.12..2.62) found **only the SD/E shelf run** (fit0). No other seat's geometry is in the lane. Around the cliff, the Fossil Dig head (details0, x -8.2..-4.95, y 3.3..4.6) is the nearest, and I kept east of x -4.9.
- The Bolt Crew tables (workshop0) start at z 60.43, and the roof east of the screen stops at z 60.0, so it does not hang over them.
- The Understone and Fossil Dig fascias (y 4.66 and 4.96 at z 57.0..57.4) sit above my rock, which tops out at y 4.47 at the jamb.

## Flags for Steven

1. **The SD/E shelf run narrows the west mouth.** It stands at x -5.2..-4.6, z 59.25..61.25 (1.8 m tall, pegs to 2.26 m), so for that 0.6 m of the passage the walkable width is 2.25 m, not 3.0 m. The 3.0 m door at x -4 is clear. I did not move it (not my file). If you want the full 3.0 m all the way out, shift that run 0.75 m north or let the director take it.
2. **Name and badge.** "CLEFT BENCH" and "WORK ROOM · UNDER THE LIP" are my own placeholder words. The plan calls the exit shutter "Matt's Garage Door"; I did not use "Matt's" or "Mike's" anywhere. Rename freely.
3. **The bench narrows the lobby inside S5.** It sits at x -3.1..-1.1, z 57.0..57.75, so the passage there is 2.68 m wide (the door is 3.0 m). The bench is outside the doorway, but it is the one fitting that cuts into the lane's width. It is easy to drop or shorten.
4. **Roof over the SD/E run.** The lip reaches over that shelf run at y 2.80, above its pegs (2.26). If the run is raised, the roof must move too.
5. **The bend fin is a visual baffle.** It sits inside S5 and only hides the north part of the sightline. Delete the "The bend" block in `art-cave.mjs` if you want the passage to read straight through to the Deep Glow cradle.
6. **S5 south frontage.** The rock jamb fills the strip between the S4 back wall and the lane, x -6.4..-1.0. From the south cross aisle it reads as a rock corner on the Understone frontage (see `after-11-from-south-east.jpg`). The open gap beside it (x 0..2) is unchanged.
7. **Not done on purpose:** the half-built mech overhead and the miniature spring-pull shutter at the exit, which the floorplan agents describe, and the glass display case with the tiny model of the workshop from #422. Both would be good follow-ups.

## Ledger rows (TSV, for the ledger seat; the column order is the one in `ledger.tsv`)

```tsv
batch	number	artwork_title	file_path	button_rating	spoken_verdict	status	applies_to	action	open_question	rating_vs_verdict_note
Products	422	Walk-through rock entrance	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/09-storefronts-signage-env/mikes-hidden-workshop/mikes-hidden-workshop_master.jpg		Use the walk-through rock entrance and logo together as references for the rocky tunnel into the hidden workshop. Aim for the feeling of discovering a secret cave.	reference-only	Understone S5 hidden workshop entrance	Built the rocky tunnel at the Fossil Dig / Understone doorway (x -4, z 57 to 60): layered stratified rock, an overhanging lip, a throat with four amber slots, warm work lights, a lit bend, tools and sparks, and an original badge. See cave.md. Name and logo text not used.	Name and badge wording are placeholders. The SD/E shelf run narrows the west mouth to 2.25 m.	
Products	423	Mikes Garage Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/mikes-garage/mikes-garage-logo.png		Use the walk-through rock entrance and logo together as references for the rocky tunnel into the hidden workshop. Aim for the feeling of discovering a secret cave.	reference-only	Understone S5 hidden workshop entrance	Used for form only (layered arch, chamfered badge, four-slot lit door, lamps). Not copied; the name and lettering are not used. Same build as #422.	Name and badge wording are placeholders.	Same decision as #422 (the two images are used together).
```
