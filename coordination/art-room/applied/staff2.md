# Art Room applied: staff2 seat (back-of-house and staff-route keepers)

Owned file: `docs/plans/park/spring-arcade/art-staff2.mjs`. Rough blockout only: flat colours and primitives, checked with `node build.mjs` and one clean open of `Sixth-Berth.html` (no page errors). Coordinates are x, height, north in plan metres. Screenshots sit in [`staff2/`](staff2/), each a before and after pair from the same camera. Nothing in `coordination/art-room/` outside `applied/` was touched.

## What the blockout already had

| Item | Already present |
|---|---|
| HVAC access | None. `underway.mjs` has overhead trunks, `dock.mjs` has three coloured service runs and a cable tray, but no wall-mounted air handler or access door anywhere. |
| Janitorial | The two SweepVolt #35 stations from `art-crew.mjs`: dock north-west corner (machine (-63.4, 83.0)) and the Underway dock-lobby pocket (machine (-46.15, 62.3)). Each has a taped bay, sink, mops, bucket and wet-floor sign. They were not touched. |
| Stack Shift stock | None. `placement-schedule.tsv` has only design and vendor rows for Stack Shift (`master nb3/playsets/08-stack-shift`, `vendor toys/lift-load-stack-shift`, catalog zone S8, family Playsets). The S8 / Skyway wall run (`S8/W`, x 34.55, z 42.9 to 49.1) carries the Playsets (03), Build & Rescue (22) and Cloud Racers (26) headers. |

## Decisions applied

### 1. Studio #88, RH access panel (keep, use consistently across HVAC access points)
Verdict: keep, one design everywhere the blockout has HVAC access.

I read the image as a shallow, powder-coated, warm grey-green wall enclosure, about 1.1 x 0.58 x 0.2 m (the reference is roughly 2:1). Left half: a recessed return grille with six deep louvres, a dark cavity and a trace of dust in the bottom lip, then a ribbed brass thumb lever riding a short curved slot. Right half: a flush filter door with one narrow shadow reveal, two barrel hinges on the right, two slotted quarter-turn fasteners (a worn crescent round the upper one) and the small RH enamel badge at the lower corner next to the hinge (orange R snug against blue H, half sun above, snowflake below, HVAC on a dark crossbar). Two angle brackets under the case and a galvanised duct dropping into the top left. One function (`accessPanel`) draws every panel, so they cannot drift apart. Close-up: `02-access-panel-closeup-*`.

Placed on 29 walls, always where the wall is solid and clear of dressing:

- **Underway (level B, group `shellB`), 19 panels, bottom edge 2.15 m above the floor** (clear of the 1.6 m wall band, tuggers and heads, under the 3.12 m frieze, duct kept to 0.2 m). The module re-derives the same wall edges as `underway.mjs`, puts one panel mid-bay (between pilasters, which sit every 6 m) at least about 11.5 m apart along each run, and skips niches, portals, "You are here" boards, mirror domes, gate posts, lift and stair cores and the SweepVolt pocket's own wall. Wall face inset is 0.17 m.
  - Tide Way south wall (face north, z 9.17): x -3, 15, 27.
  - Tide Way north wall (face south, z 17.83): x -3, 9, 21.
  - Works Walk south wall (face north, z 43.17 and 47.17): (-15, 43.17), (15, 43.17), (-21, 47.17), (3, 47.17).
  - Spine and Crew sector: (-45, 11.17) north-facing, (-63, 17.17) and (-51, 17.17) north-facing, (-69.83, 24) east-facing, (-21, 27.83) south-facing, (-8.17, 24) west-facing, (-51, 50.17) north-facing.
  - Dock lobby: (-51, 63.83) south-facing, above the new equipment bay, and (8.17, 60) east-facing on the Seed spur.
  - Before and after: `01-access-panel-underway-*`, `03-underway-run-*`.
- **Dock hall (level 0, group `shell0`), 8 panels at 2.25 m** so tuggers, pallets and cages pass under. North wall (inner face z 84.0): x -57.7, -51.4, -46.1, above the tugger rank. West wall (inner face x -65.0): z 68.0 (beside the quarantine cage) and z 77.0 (between doors 3 and 4). East wall (inner face x -44.4): z 62.2, 66.0, 68.9, above the roll cages and carts. The BACK service opening (z 70 to 78, east wall) and the door mouths are left open. Before and after: `07-dock-east-wall-*`, `08-dock-west-wall-*`.
- **Crew campus (level 1, group `crew1`), 2 panels**, high on the solid end returns of the rooms, above the planting and bouldering: HUSH north return (-62.6, 17.82) facing south, bottom at 9.83 m, above the moss wall and the reading nook shelves; PLAY north return (-63.0, 55.8) facing south, bottom at 10.42 m, built at 0.8 scale because only about 0.47 m of wall is free above the bouldering crag. Before and after: `09-hush-return-*`, `10-play-return-*`.

### 2. Studio #89 / Vehicles #34, Gritvow Plate (keep): wheeled janitorial equipment
Verdict: keep the yellow stripes, panel, tubes, brushes, wheels and handles; refine the S and V lettering; leave space for the wheeled cleaning equipment in the dock blockout.

Image #89 / #34 is the same file: a close view of the SweepVolt SV-42 scrubber's side tank, plate and hose. The crew seat already built the full SweepVolt scrubber from #35 and #90, so I did not build a second scrubber. I built the part of #89 that was left, the equipment around it: a **Gritvow plate unit**, a 1.0 x 0.55 x 0.95 m wheeled SV caddy. Charcoal housing with a rounded lid, the angular yellow stripe on both flanks, a bolted maker's plate ("SV | SweepVolt", SV-42 strip), black corrugated hose looped on the rear flank, a yellow disc brush at the nose (and a spare on the rear), a squeegee blade, four wheels (chrome hubs) and a black push handle with a yellow grip and a green status lamp. The S and V are refined and redrawn from shapes: a heavy italic block S in brushed silver with a dark inset edge, and a signal-yellow V whose rising right stroke folds sideways into a thin angular stripe.

Each station gets a taped **"Wheeled equipment" bay** (yellow outline, wheel-stop bar on the wall side, floor label) with two units parked nose-in:

- **Dock:** north wall, x -59.2..-56.1, z 82.95..83.9, units at (-58.2, 83.45) and (-56.85, 83.45). It uses only the wall-side 0.95 m, so the inbound aisle terminus (x -59.3..-57.4) and the tugger rank (tugger centre x -54.8) stay clear. Right beside the existing SweepVolt bay, sink and mops. Shots: `06-dock-nw-bay-*` (taken with the roof, apron and the rear `Facade` hidden, see flags).
- **Underway:** dock lobby pocket, north wall (face z 63.67), x -52.3..-48.7, z 62.55..63.55, units at (-51.2, 63.05) and (-49.7, 63.05), west of the first pilaster (x -48) and clear of the SweepVolt bay-1 machine. Shots: `04-gritvow-bay-underway-*`, `05-gritvow-bay-wide-*`.

The Gritvow name is kept off the 3D plates (see flags).

### 3. Vehicles #32, Stack Shift (salvage-element: the packaging idea only)
Verdict: keep the packaging idea from #32, pass on its forklift (the forklift is #31, built by the crew seat).

I read the packaging as: a charcoal window carton with a dark header, yellow hazard edging and keylines, twin dark uprights framing a clear window, a yellow toy lift truck seated inside beside a red-strapped crate, and three amber dots for the three shelf heights. One carton is 0.36 x 0.46 x 0.22 m, the same footprint as the boxed stock already on the S8 run. Header text is "BOLT CREW" over "STACK SHIFT".

Placed as boxed toy stock on the retail floor, **never at the dock**: a floor shipper in Skyway (S8, level 0, group `shell0`) at the south end of the wall run that carries the Playsets and Build & Rescue headers. Pallet centre (33.95, 42.1), 0.78 x 1.22 m, fronts facing west into the room. Nine cartons (3 x 3), a hazard-edged header card on top, and a toy-scale display truck holding a crate on raised forks. Clear: the E run ends at x 31.75 (z 40.7..41.3) and the room's walking space beside the shipper is over 2.4 m; the W run begins 0.3 m north of the shipper. Shots: `11-skyway-shipper-*`, `12-skyway-shipper-close-*`.

## Flags for Steven and the director

- **Naming: Gritvow Plate or SweepVolt?** Studio #89 and Vehicles #34 (Gritvow Plate) are the same file, a close view of the machine whose plate reads SweepVolt SV-42. The one catalogue title (Gritvow Plate) and the equipment name on every plate and sign (SweepVolt) disagree, and the Gritvow logo reference reads "Gritvow Commercial Cleaning LLC", which looks like a company mark. I kept the 3D plates and signs on SweepVolt / SV-42 and put no Gritvow word or GV mark in the scene. Steven to confirm which name stands.
- **Daily Pour naming: open.** Not mine. Daily Pour is already in Pantry Row (`art-products.mjs`), so I left it alone.
- **Existing conflict (not mine): the rear elevation slabs cut through the dock hall.** `model.mjs` line 355 draws dark Facade slabs at z 81.85 for x -70..0 (10 m tall for x<0), 6 m wide each. They wall off the hall's north strip (z 81.85 to 84.0) in every view with the `Facade` group visible, which hides the SweepVolt dock station, the tugger rank, my three north-wall panels and my dock Gritvow bay. The dock-hall shots hide `Facade` to show them. Director may want those slabs cut out between x -65 and -44.
- **Stack Shift has no stock row.** `placement-schedule.tsv` has no `stock` row or fixture face for Stack Shift, only design files (catalog zone S8, family Playsets, bay 22 Build & Rescue nearby). The shipper is an endcap by the S8/W run, not a run face. If the director adds a stock row, the shipper could be replaced by facings on that run.
- **Crew campus coverage is partial.** The crew rooms in `crew.mjs` are open frontages with lounge dressing, so only the HUSH and PLAY north returns are plain solid walls. I did not add panels to CAFE, the Locker hall, or the `crewfit.mjs` working rooms (MEP, Maintenance, Laundry, Stock control, Show control); those need a seat that owns `crewfit.mjs`, or a second pass once the director names the walls.
- **Badge scale.** The prompt for #88 asks for the badge at one tenth of the door width, and the visual note says the image shows one fifth. I built it at about one fifth (0.1 m on a 0.5 m door) so it still reads at cart height. Easy to shrink.
- **Dock panels sit behind the Facade slabs** unless the director fixes the above, so the visible dock set is the east and west walls (5 panels).
