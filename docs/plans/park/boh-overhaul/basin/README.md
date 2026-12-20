# Freight basin (seat: basin)

Source: `docs/plans/park/spring-arcade/basin.mjs`. Group names: `Basin` (day, cuts away with floors) and `nightBasin` (night only).

Before and after, same camera: `before.jpg`, `after.jpg`, `after-night.jpg`.

## What it is

A working harbour tucked under the ridge at `ANCHOR.basin` (x -150, z 80, 36 x 32 m), where the Tanglefin lands on water at `ANCHOR.water`. It reads in three layers (guide §7, 60/30/10): soft planted banks and rock (60%), a stone-and-timber working quay (30%), and coral, amber and mint in lamps, buoys and the lighthouse (10%). Value contrast carries the grayscale read: dark stone wall, light timber deck, mid water.

- **Water (§6).** Two glossy teal layers (shallow rim, deeper middle), wavelet strips, a darker shade under the hull and four ripple rings (inner ring near closed, outer rings broken) centred on `ANCHOR.water`. An entrance channel runs north through a sea arch.
- **Quay (§9, §11, §15).** Stone block wall with a dressed coping, timber fender piles and waling rail, bollards in coral and mint on a 6 m pitch, amber mooring rings, recessed ladders, a painted keep-back line, timber deck with a gentle slope up from the freight road (the tugger lane), a slipway for pod skiffs, a service pontoon with two gangways, a davit crane, a tugger train, pallets of cartons, rope coils, lamp posts and planters. A "Freight basin" sign faces the road.
- **Quay link.** A short ramp at x -114..-112, z 80..84 steps down to the apron, with rails and a coral-and-cream run-out.
- **Harbour office.** A round shell house with a coral dome, lookout drum, striped awning and benches, plus a signal mast on the quay edge (port coral, starboard mint, pennant, stays to the roof). It reads from the apron and arrival road.
- **Breakwater and lighthouse (§2, §3).** A west mole of angular strata ledges on the park's dip, with a boardwalk and rope rail, ending in a striped lighthouse as the secondary landmark. A short east arm carries a mint light. A rock arch across the channel is a squeeze-and-reveal.
- **Planting (§5).** Landform: berms. Canopy: tide-parasols and spray-palms. Middle: bushes. Ground: reed tufts, with some glowing tips. Edge: rock and reeds at the waterline. Hero plant: the tide-lily on the west bank. A grove behind the office and a planted shelf behind the mole.
- **Navigation.** Eight buoys: four berth corners and two channel gates, each with a lit top.
- **Night (§12).** Warm pools on the deck and on the water, a mint pool under the hull, lit office panes, glowing buoy tops and reed tips, and two faint lighthouse sweeps.

## Integrator notes (not fixed here, because they live in `model.mjs`)

1. **Ground buries the surface.** `site()` ground boxes top out at y -0.10 and -0.15, so a -0.6 surface would be invisible. The basin uses `WY=-0.02` and `QY=0.4`. If the ground boxes are cut over x -150..-114, z 80..112 (and the channel x -125..-116, z 112..139), set `WY=-0.6` and `QY=0` in `basin.mjs` and everything follows. The Tanglefin at y -0.6 then sits about 0.6 m low in this water, which is not noticeable.
2. **The hedge row crosses the water.** `site()` plants `plant(-137+i*2.3, 0, 88+2 sin i, …)` for i < 42. Eleven of them (i = 0..10, x -137..-114) stand in the basin as 5-7 m trees at the hull's south edge and hide the water from the south. I put a rock islet and reeds under each, so it reads as a mangrove reef, but the clean fix is to start that loop at x > -112 (for example `if(i<42&&-137+i*2.3>-112)`).
3. The ridge spires and the train track clear the basin (track is at least 17 m away).

## Open ideas

- Animate the ripple rings, the lighthouse sweep, flags and reed tips (§14: constant, periodic and rare motion).
- A rare event: lantern jellies rising from the channel at dusk.
- Hang pallet nets from the crane once the Tanglefin seat fixes its tentacle reach.
- A second, longer ramp from the quay to the apron, if the apron canopy leaves room east of x -112 (the 2 m link is steep, about 20%).
