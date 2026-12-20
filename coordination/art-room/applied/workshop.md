# Art Room seat: workshop (Bolt Crew toy line)

Module: `docs/plans/park/spring-arcade/art-workshop.mjs`. Rough blockout, flat colours, primitives only. Steven's commentary files were not touched.

## Where it lives

Understone (S5, level 0), the geology wing, which is the catalog zone for Link Kit, Clickle and Mobile Mechanic (Gear Bench, S5/I island, S5/W and S5/E runs). The display runs along the east face of the west screen (x -3.9, z 60 to 69), facing east.

- Seven demo tables, each 1.04 m wide by 1.0 m deep and 0.78 m high, centred x -3.38, z 60.95 + 1.15 n (n 0 to 6), so z 60.43 to 68.38.
- Each table has a back panel on the screen (y 0.86 to 1.86) with a colour-keyed header bar and a name plate.
- Wordmark banner (Vehicles #41) at x -3.83, z 62.75 to 66.05, y 2.38 to 3.48.
- Yellow and black floor dashes along x -2.72, z 60.5 to 68.5 mark the front of the run.
- Clearances: table fronts are at x -2.88. The Gear Bench island starts at x -1.0, so the aisle is 1.88 m. The N run (S5/W) starts at x -2.0, z 69.05, and the last table ends at z 68.38, so nothing blocks it. Nothing was placed on layout.json items.
- Toys are at toy scale: Scrap Snap 0.74 m wide, Twin Claws 0.62 m, Mobile Mechanic about 0.55 m including the bay, Link Kit 0.32 m.
- The Stack Shift forklifts (#31, #135) were not touched; the crew seat already built them on the dock.

## Per image

| # | Verdict | What was there | What I built (table z) |
|---|---|---|---|
| Studio 129 / Vehicles 47 Scrap Snap | keep | nothing | Table 1 (z 60.95). Cobalt base with lime arrows on the lip, articulated yellow crane with cobalt joints and lime magnet, clear press with yellow palm lever and folding silver panels, dark pallet with finished silver cube, violet corners and orange pull-loops, "Bolt Crew" badge and yellow "Scrap Snap" tab. |
| Studio 130 / Vehicles 39 Twin Claws | keep truck and arms, rework the purple object | nothing | Table 2 (z 62.10). Yellow six-wheel truck with glass cab, silver name plate, orange turntable and boom, two articulated yellow arms with grey claw housings. Reworked grip object: a violet star coupler with a glowing cyan core and three orange lugs, replacing the hex nut. |
| Studio 131 / Vehicles 50 Salvage Truck | keep | nothing | Table 3 (z 63.25). White cab on a blue chassis, lime dump bed raised on a hydraulic ram, three axles, orange beacons, wooden ramp, and the same reworked coupler sliding down it. Title tab on the front of the table. |
| Vehicles 41 Bolt Crew | keep the logo | nothing | Canvas wordmark banner: yellow BOLT with a tyre for the O, ivory CREW, cobalt outline, hazard bars, two gears, a bucket. Also the small "Bolt Crew" badges on the toys. |
| Studio 141 / Vehicles 43, 44 Mobile Mechanic | rework (keep the opening truck side with equipment, rework the yellow part, more alien) | nothing | Table 4 (z 64.40). Alien pod van: wedge nose, bubble canopy, fat orb wheels with orange glow, glowing underside, tendril antenna. Raised teal roof lid, interior lamps, socket shelf, red drawers. Fold-out service bay deck (Vehicles #44) with a hazard-striped edge, legs and a name plate. The yellow part is reworked as a three-legged clamp holding a glowing lime orb. Wrench clipped to the cab. |
| Vehicles 45 Mobile Mechanic logo | keep, starting point | nothing | Canvas plate on the table 4 back panel: THE MOBILE MECHANIC in ivory with a yellow outline, hazard bars, a wrench, and an original pod-van silhouette. |
| Studio 139 / Vehicles 55, 56 Link Kit | 55 rework, 56 keep-preferred | nothing | Table 5 (z 65.55). Follows #56: navy hex shield case, bronze bevel, silver mountain peaks, nameplate, piston at the point, bronze clasps. New product, no L or K: a red slotted link, a silver link and a bronze crank with an orange knob form a working linkage. |
| Vehicles 58 Clickle, Studio 138 | keep-preferred, card base from 138 | nothing | Table 6 (z 66.70). C-shaped clear tray (pale tiles) with cobalt rails, coloured bars and pink and orange balls, on a blue card base with CLICKLE, LAB and GRABBER tabs. A built two-finger grabber with a pink ball stands beside the pack. |
| Studio 142 / Vehicles 63 Bedrock Lift Bridge | rework | nothing | Table 7 (z 67.85). Same strata colours (ivory, olive, terracotta, sand, slate) and cream deck on an olive base with a river. New toy with no B: a tall stratified tower with an arched door, a stepped pier, a lifting deck on a bronze hinge, and a floating lime keystone counterweight on cables. |

## Shots (this folder, `workshop/`)

- Before: `before-overview.jpg`, `before-cart-height.jpg`, `before-closeup.jpg` (same cameras as the after shots, empty floor).
- After: `after-overview.jpg`, `after-cart-height.jpg`, `after-scrap-snap.jpg`, `after-twin-claws.jpg`, `after-salvage-truck.jpg`, `after-mobile-mechanic.jpg`, `after-link-kit.jpg`, `after-clickle.jpg`, `after-bedrock.jpg`.
- `node build.mjs` passes and the viewer loads with 0 page errors.

## Flags for Steven

1. Cast niches (S5-CAST-NICHE, Products B05 to C03) may be planned for the same west screen. The cast seat has not placed any yet. The tables use y 0 to 1.86 and the wordmark sits at y 2.4 to 3.5, so niches above 3.6 m or on other walls will not collide, but low niches on this wall would.
2. The Bolt Crew logo (#41) and the Salvage Truck art (#50) use tyres. I kept a tyre for the O in the wordmark, but the toys' wheels are also Earth-style tyres. Say if you want VEYR-style pads on them as you asked for Dirt Angel.
3. The #45 logo shows a real van with a maker's badge. I did not copy it; the logo plate draws an original alien pod van.
4. The Twin Claws and Salvage Truck cargo is a new violet star coupler rather than a hex nut. Salvage Truck's verdict was only "has potential", so reworking its nut to match is my call.
5. The tables hold decorative toys only. The packaged stock for Link Kit, Clickle and Mobile Mechanic stays on the Gear Bench runs.
