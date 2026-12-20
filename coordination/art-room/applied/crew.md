# Art Room applied: crew seat (back of house)

Owned file: `docs/plans/park/spring-arcade/art-crew.mjs`. Rough blockout only: flat colours and primitives, no tests beyond `node build.mjs` and one clean open of `Sixth-Berth.html`. Coordinates are x, height, north in plan metres. Screenshots sit in [`crew/`](crew/), each a before and after pair taken with the same camera.

## What the blockout already had

| Item | Already present |
|---|---|
| Forklift | None. `dock.mjs` has toy-scale tuggers with carts and a hand pallet jack. No lift truck and no forklift charge point (the tugger rank on the dock north wall only has charge bollards). |
| SweepVolt / floor care | None at the dock or in the Underway. Dock has a waste bay and stream bins; the Underway has break niches with a water cooler and wardrobe/prop carts. No sink, mop or machine station. |
| Tea | CAFE annex (`crew.mjs`) has a micro-kitchen, a "Coffee" bar and a Water station. The crew briefing room (`crewfit.mjs`) has a small "Tea and coffee" drinks counter. No tea dispenser. |
| Icespore | Nothing. Slush is only a catalog line for Sky Canteen. |

## Decisions applied

### 1. Stack Shift #31, full-size dock forklift (Vehicles 31 to 33)
Verdict: use #31 for the full-size working forklift, keep toy proportions. The packaging idea from #32 is not included; #33 skipped.

I read the toy as: oversized grippy wheels with blue hubs and bolts, yellow hood and fenders over a grey chassis, rounded glass cab with a dark roof, tall dark mast with a yellow edge and three amber lamps, blue fuel-cap knob on the flank, navy pallet with silver slabs, purple corner caps, red strap and an orange pull loop. "Stack Shift" and a lift number sit on both flanks. Three trucks, all in group `Site` like the rest of the apron:

- **Carrying a pallet near the scan stations:** (-74.1, 77.0) heading east, just past the `2 · Scan` arch on the pallet road, forks at 0.82 m, four layers of slabs. Before and after: `forklift-scan-road-*`.
- **Parked at a charge point:** new taped bay at x -96.2..-91.4, z 57.1..59.8 on the apron's south margin, west of the dock face and clear of the lamp mast at (-97.5, 60.4). Truck nose west at (-93.95, 58.45), forks on the ground. Charge post at (-91.0, 57.75) with a yellow cable into the rear, wheel stop, green charge strip, "Lift charge" floor label and a "Charge · lifts" pole sign. Before and after: `forklift-charge-bay-*`.
- **Third truck, bringing a frost-class pallet to door 4:** (-75.0, 80.6) heading east-north-east on berth 4, forks at 1.2 m, two layers with violet strap. Before and after: `forklift-berth4-*`.

### 2. SweepVolt #35, cleaning stations (Vehicles 34 to 38)
Verdict: use scene #35 to guide the cleaning station and equipment; #37 and #38 are weaker references.

The machine is a charcoal scrubber-dryer with a yellow swoosh, "SV" lettering and a "SweepVolt SV-42" plate, amber headlight, push handle, corrugated hose and a yellow-bristle brush deck. Each station adds a yellow-taped parking bay with a wheel stop, a steel utility sink with a gooseneck spring faucet and a yellow sprayer, a bin shelf, a towel, wall-hung mops, a yellow mop bucket, a wet-floor A-frame and a "Floor care · SV-42" plate with tube lights.

- **Dock:** north-west corner of the receiving hall (group `shell0`), machine at (-63.4, 83.0), sink centred x -61.0 on the north wall (face z 84.0), mops at x -59.85, bucket (-59.75, 82.85). Clear of the inbound aisle (x -59.3 edge) and the quarantine cage. The existing pallets at (-62.4, 81.6) and (-60.6, 80.8) sit just in front of it, so the station reads as tucked behind receiving. Before and after: `sweepvolt-dock-*` (taken with roof and apron hidden for clarity).
- **Underway:** the dock lobby pocket behind the freight lifts, level B, north wall (face z 63.67), x -48..-38, z 57..64. This is a dead-end pocket with no lane, niche or lift opening; its two wall pilasters at x -48 and x -42 frame the machine bay and sink (machine (-46.15, 62.3), sink x -43.5), then a second bay east with mops (x -40.4), bucket, wet-floor sign, shelf, extinguisher. Yellow hazard column guards on the pilasters. Tube lights in `lidB`. Before and after: `sweepvolt-underway-*`.

### 3. Crew tea, Studio #74 (rock-platform tea dispenser)
Verdict: rock-platform tea dispenser in the employee area, own identity without Sapstone branding, jug on a broad rock-textured platform, room under the spout, translucent yellow cups.

Placed in the CAFE free-kitchen annex on the west wall (group `crew1`): timber counter x -52.4..-51.5, z 14.1..16.27, top at y 6.99. Teal base and cream top with gold trim carry grey rock lumps with moss patches; a large amber jug with a wood-ring lid, cream label and bubbles sits on a rock cradle; a brass tap with a green leaf lever reaches over a ringed wooden coaster with 0.12 m clear under the spout; a translucent yellow cup with a handle, a pearly wisp, a sprout, a brass lever on a slide, and a stack of yellow cups. Wall sign "Crew tea · slush", a pendant lantern and an amber under-strip. No Sapstone name or logo. Before and after: `crew-tea-close-*` and `crew-tea-icespore-annex-*`.

### 4. Icespore, Products #16 (glowing slush machine)
Verdict: preferred slush machine design; keep handle, reservoir, logo and branded cups; make logo and dispensed slush glow.

Employee machine beside the tea at (-52.0, 15.9), same counter, y 6.99. Midnight-indigo lacquer body, "ICESPORE" on the base, fluted pale-blue reservoir with steel collars and ice heap, a frosted droplet pull handle with a violet rim and a lit cyan cutout holding a mushroom glyph, steel yoke and nozzle, a cup of glowing violet and cyan slush, steel drip tray and a cyan glow pool on the counter.

The customer Icespore is not in this file. Per the coordinator it is placed by the products seat in `art-products.mjs` at the Sky Canteen (-19.95, 11.0). I removed my duplicate; this seat keeps only the employee machine. I also kept clear of the products seat's Star Post items around x -10..-9, z 2..6.

## Open questions for Steven

- Dock cleaning station is partly screened by the landed pallets in front of it. Say if you want those pallets moved (they belong to `dock.mjs`) so the sink and machine read from the aisle.
- The forklift brand plate says "Stack Shift" and a lift number, not the "Bolt Crew" mark from the toy image. Confirm you do not want that name in park signage.
- Third forklift is an extra beyond "two or three" being strictly needed; easy to drop if the apron feels busy.
- The Sapstone image shows a ghost-shaped wisp over the cup. I used a plain pearly wisp with two eyes. Confirm you want it kept.
