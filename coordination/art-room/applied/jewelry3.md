# Art Room applied: jewelry3 seat

Scope: make the Opal Atelier jewelry court (A1, level 2, x 26..40, z 23..35, floor y 12.08) one contiguous jewelry section, as Steven asked: "The core pulse stuff, that stuff goes with the jewelry section next to the wands and next to it goes in our jewelry section. The calyx, CALYX stuff." and earlier "The plume shard should be with the calyx and the wands and stuff." Plus two late additions from Products 331-370: the Eclipse Atelier cloak (#368-369) and the Static Bloom A+ version (#358). Plan metres: x east, z north, y up. Modules touched: `art-wands.mjs`, `art-jewelry2.mjs`, `art-curio.mjs` (A1 rows only), and nothing in `art-sound.mjs` (the Calyx Orbit demo and its dais did not move). No commentary file was touched; no source art was deleted. Shots are in [jewelry3/](jewelry3/).

## Final reading order of the section (west to east along the court)

The court now reads, from the walk aisle by the charm row: **Eclipse Atelier cloak alcove | Aster, the demonstrator | Core Pulse counter | Calyx Orbit dais | jewelry counter (Glass Grove, Virelight, Calyx prisms) with the Plume Shard spinner at its south end.** Calyx sits next to Core Pulse, Core Pulse next to Aster and the cloak, the Plume Shard pins beside the Calyx prisms bay. One plum and gold rug (x 33.55..39.1, z 29.9..33.6) runs under all of it, one widened hanging sign "Jewelry & Wands" spans it, and a new crystal mobile with bead garlands joins the wand pair to the Calyx chandelier.

| Piece | Final position (level 2) | Footprint | Faces | File |
|---|---|---|---|---|
| Core Pulse family counter (six wands, opened trio-case lid behind, finished back with gold rim and plate) | x 34.325..35.975, z 30.85..31.75 (centre 35.15, 31.3) | 1.65 x 0.9 m, wands to 1.5 m above the counter | south | `art-wands.mjs` |
| Aster, the demonstrator, 2.0 m, on a lit dais; ribbon of light arcs over her head to the west end of the Core Pulse counter | dais centre (34.00, 32.35), R 0.45 (x 33.55..34.45, z 31.9..32.8) | | south | `art-wands.mjs` |
| Calyx Orbit demo and wand on the turntable dais (unchanged) | centre (37.0, 31.7), dais R 0.9 (x 36.1..37.9) | 1.8 m round | south | `art-sound.mjs`, `art-jewelry2.mjs` |
| Jewelry counter, Plume Shard spinner pad (unchanged) | counter x 39.1..40.0, z 28.9..33.4; spinner (39.4, 28.3) | | west | `art-jewelry2.mjs`, `art-jewelry.mjs` |
| Eclipse Atelier cloak alcove with accessory tray (#368) | centre (32.6, 32.0), x 31.8..33.4, z 31.98..32.67 | 1.6 x 0.7 m, 2.9 m tall to the top of the arch | north (to the north aisle, backed on the blinkcase) | `art-jewelry2.mjs` |
| Crystal mobile and two bead garlands | mobile centre (34.65, 31.75), ring R 0.62 at y 15.35; garlands to the chandelier ring | | | `art-jewelry2.mjs` |
| Rug (extended 2.4 m west) | x 33.55..39.1, z 29.9..33.6 | | | `art-jewelry2.mjs` |
| Hanging sign "Jewelry & Wands", two faces, widened | centre (36.1, y 14.28, 30.2), 3.4 x 0.5, rods at x 34.55 and 37.65 | | both | `art-jewelry2.mjs` |

## What moved out of the way

| Piece | From | To | Why | File |
|---|---|---|---|---|
| Static Bloom ear cuffs (rebuilt to #358, see below) | charm row, centre (34.85, 31.3) | **south-east pocket behind Bad Apple**, centre (36.5, 25.5), x 35.4..37.6, z 24.95..26.05 | the charm-row end was needed for the wands; the pocket was the old scent-row slot, it keeps ear cuffs in A1 and on the main aisle, 1.2 m from the A1/E run | `art-curio.mjs` |
| Dead Battery Society curio (alien and Last Bar pocket charger) | corridor, x 39.1..40, z 39.1..40.2, 0.4 m from the ST-NE refuge | **south end of the A1/E run**, centre (39.4, 23.85), x 38.85..39.95, z 23.4..24.3 | the run carries its stock row (dead-battery-society-fragrance, A1/E); the corridor near the refuge is clear; reads from the entrance | `art-wands.mjs` |
| Bloblight lamp table with the lit logo cloud | (39.5, 38.55) | (39.5, 38.0), x 39.08..39.92, z 37.58..38.42, with its own short backing panel z 37.15..38.85 | no longer part of an annex; stays as a light accent on the corridor edge beside Tideform; now 2.2 m from the refuge (panel 1.75 m) | `art-wands.mjs` |
| "Wands & Light" annex back wall, header and bay posts | x 39.94..40, z 35.28..40.22 | removed (replaced by the small Bloblight panel) | the annex is dissolved into the court | `art-wands.mjs` |

Nothing in the curio rows was deleted: Charmstorm, blinkcase, the scent row (Chrome Fang, Odd Orchid, Velvet Chainsaw, Velvet Comet), Bad Apple, the Bohemian Blends plate and tag and the saucer jacket are exactly where they were.

How the wands moved: every display in `art-wands.mjs` was modelled facing west at x 39.1..40. A small placement layer at the top of `build()` (`setTF`) now turns and moves each display as a rigid unit (geometry, beams, tubes, plates, pools and lamps), so the designs are unchanged and only the places moved. Aster's ribbon was re-aimed by hand, because she now stands to the west of the counter.

## Aisles (1.2 m minimum), checked by hand and with a bounding-box probe of the built scene

- Core Pulse counter front (z 30.85) to the knit-rail island face (z 29.45): 1.4 m. Aster dais north edge (z 32.8) to the A1/W run face (z 34.05): 1.25 m. Alcove plinth north face (z 32.67) to the run face: 1.38 m.
- Core Pulse counter east end (x 35.975) to the Calyx dais edge (x 36.1): 0.125 m. They are neighbouring displays, not a walk route; the walk lanes round the dais are unchanged (1.2 m to the counter, 1.35 m to the island, 1.45 m to the north run).
- Aster dais to the alcove jamb (x 33.4): 0.15 m; blinkcase back (z 31.85) to the alcove back (z 31.98): 0.13 m (they read as one back-to-back group).
- Static Bloom east end (x 37.6) to the A1/E run west face (x 38.8): 1.2 m. Static Bloom north face (z 26.05) to the main aisle: the aisle stays 2.45 m (z 26.1..28.55), nothing in it.
- Dead Battery curio to Bad Apple (x 37.5): 1.35 m; to the A1 south edge (z 23): 0.4 m. A1/E run south end (z 24.5): 0.2 m.
- Corridor: the table of Tideform (37.3, 36.3), the A1 doorway (x 38.5..40, z 33.4..34.65) and the freight landing (x < 27.5) are untouched. Nothing of this seat is within 1.75 m of the ST-NE refuge (z 40.6); the corridor east of x 35.15 is open from z 35 to 40.6 except for Tideform and the Bloblight table.
- Bounding-box probe (every instanced mesh in the built scene against each footprint): no overlap with another seat's geometry except the rug, glints and garlands from `jewelry2`.

## Sparkle at night

All in the night-only groups, so the day view stays clean: 46 star glints (three crossed lit bars plus a bright core, in white, warm, rose, ice and lilac) drifting through the court, 14 more glinting among the runway beads on the rug, the new crystal mobile (16 lit crystals and a lit crown drop) with a pale-pink point light, two garlands of lit beads swagging between the mobile and the chandelier, a lit hoop and a warm point light in the cloak alcove, the existing amber pool at the counter, violet pool at Aster's dais and lilac-pink pool under the court. Static Bloom has lit lime fins, coral beads, red bolts, a lit red badge rim and lime and red glow patches on the plinth. See the night shots.

## Products 331-370 additions

### #358 Static Bloom (A+, preferred version): upgrade built

Verdict: A+ and the preferred version. Preserve the logo, colours, product and display. Group with Products #244-245 and Studio #39 (the existing Static Bloom ear cuffs). The earbuds idea goes to an electronics seat in the Listening Room (not built here).

Already there: Studio #39's lit four-petal green "bloom" dial on a tall post with two small cuff dials on navy horns, on a navy pedestal. #358 explicitly erases every flower glyph, so the dial no longer fits.

Built (replaces the dial and horns; same pedestal, name plate and place in A1, now at (36.5, 25.5)): the **STATIC / Bloom logo** (chrome italic STATIC crossed by a red neon line, saturated chartreuse bubble Bloom, the comet at the upper right: a coral bead with three lime trails) on a navy patch with a lit hot-red rim on a slim post; a **low oval flocked plinth** in deep ink purple-blue with two **flared ear fins** (mirror images, tips curling outward); and on it the matching **pair of open spring cuffs**: white chrome teardrop rim, smoke-violet crystal canopy, three lime fibre-optic fins fanning to a coral bead at the narrow tip, fluted silver thumbwheel, a red enamel bolt on the strap and an open padded clip; with the red and lime caustic glow on the velvet. Studio #39 and Products #244-245 are the same display now: nothing else exists for them in the scene.

### #368-369 Eclipse Atelier

Verdicts: keep the cloak with the wands, select wearable accessories for jewelry, retire poster #369.

Built, #368: a free-standing **alcove display beside the wands cluster** (see the table): black arched alcove in dark oak, three thin hoops on the back wall (one large lit warm-white ring embracing two gold rings, the right one a smoked mirror), a slim open brass crescent hanger on two near-invisible lines, the **ivory hooded cloak** (no wearer, no mannequin; hood turned right with a hollow opening, tall crown, bell body, a sweeping lower hem on one side, a pearl satin flash in the open front, pleats, a teal-black fan clasp with a rose jewel on a gold hook) on a shallow dark stone plinth lettered ECLIPSE ATELIER in brass capitals. **Accessories for the jewelry section** (my selection, on a velvet tray on the plinth, 2x scale): the **fan clasp**, the **eclipse hoop pendant** (three little interlocking rings, one lit) and a **brass crescent pin**. #369 retired: nothing built from it.

## Flags for Steven

1. **Where the cloak stands.** The court has no free wall beside the wands, so the alcove faces north to the north aisle and the doorway, backed on the blinkcase. If you would rather have it facing the court (south), the blinkcase and Charmstorm would have to give up floor. Say the word and I will look at it.
2. **Aster's position.** She stands behind-left of the Core Pulse counter (not in the row) because the court has only 2.6 m between the charm row and the Calyx dais. Her ribbon now arcs over her head to the counter's west end.
3. **Static Bloom is not in the jewelry cluster itself.** It moved to the south-east pocket (A1 main aisle). It could instead replace the Core Pulse counter's slot if you prefer ear cuffs in the cluster and the wands in the pocket.
4. **Accessory selection (#368).** Fan clasp, hoop pendant and crescent pin were my pick from the cloak and hoops in the render; no stock rows exist for them yet (schedule seat).
5. **Wands stock rows.** The placement schedule still has Core Pulse (L2), Aster and Bloblight (A3) in other zones; the blockout puts display hero pieces only. Tell the schedule seat if the stock should follow.
6. **Plume Shard is "alongside" the Calyx prisms bay**, 4.6 m from the wands by floor. I did not move it, because the aisle beside the dais is only 1.2 m. 
7. **Bloblight** stays on the corridor edge as a light accent next to Tideform. If you want it with the Cloud Room (A3) stock instead, it moves out cleanly (one block in `art-wands.mjs`).
8. **Bad Apple's back and Static Bloom's back** are 0.25 m apart in the frontage corner, so the Bad Apple fruit shows behind the Static Bloom badge. Cosmetic; I can swap their places if you prefer.
9. The first-pass `Sixth-Berth.html` was not committed (per the brief).

## Shots

Camera set through `window.study`, cart eye unless noted; the viewer loaded with no page errors. Before is the integrated build at da63e784 (origin/claude/artroom); after is this branch.

| View | Before | After |
|---|---|---|
| Wands counter and Aster from the island aisle, cart | [before](jewelry3/before-01-wands-south-cart.jpg) | [after](jewelry3/after-01-wands-south-cart.jpg) |
| Court from the south-east, cart | [before](jewelry3/before-02-court-southeast-cart.jpg) | [after](jewelry3/after-02-court-southeast-cart.jpg) |
| Court from the north aisle, cart | [before](jewelry3/before-03-north-aisle-cart.jpg) | [after](jewelry3/after-03-north-aisle-cart.jpg) |
| Cloak alcove beside Aster, cart | [before](jewelry3/before-04-alcove-north-cart.jpg) | [after](jewelry3/after-04-alcove-north-cart.jpg), [standing, whole alcove](jewelry3/after-04b-alcove-wide.jpg) |
| Static Bloom, cart | [before](jewelry3/before-05-staticbloom-cart.jpg) | [after](jewelry3/after-05-staticbloom-cart.jpg) |
| Frontage with Dead Battery at the A1/E run, cart | [before](jewelry3/before-06-frontage-cart.jpg) | [after](jewelry3/after-06-frontage-cart.jpg) |
| North corridor (Bloblight, Tideform, clear of the refuge), cart | [before](jewelry3/before-07-corridor-cart.jpg) | [after](jewelry3/after-07-corridor-cart.jpg) |
| Wands, night | [before](jewelry3/before-08-wands-south-night.jpg) | [after](jewelry3/after-08-wands-south-night.jpg) |
| Court, night | [before](jewelry3/before-09-court-night-southeast.jpg) | [after](jewelry3/after-09-court-night-southeast.jpg) |
| Alcove, night | [before](jewelry3/before-10-alcove-night.jpg) | [after](jewelry3/after-10-alcove-night.jpg) |
| Static Bloom, night | [before](jewelry3/before-11-staticbloom-night.jpg) | [after](jewelry3/after-11-staticbloom-night.jpg) |
| Court, grayscale | [before](jewelry3/before-12-court-gray-southeast.jpg) | [after](jewelry3/after-12-court-gray-southeast.jpg) |
| Alcove, grayscale | [before](jewelry3/before-13-alcove-gray.jpg) | [after](jewelry3/after-13-alcove-gray.jpg) |
| Static Bloom, grayscale | [before](jewelry3/before-14-staticbloom-gray.jpg) | [after](jewelry3/after-14-staticbloom-gray.jpg) |
| Deck plan, A1 | [before](jewelry3/before-deck-over.jpg) | [after](jewelry3/after-deck-over.jpg) |
| Deck plan, north corridor | [before](jewelry3/before-deck-north.jpg) | [after](jewelry3/after-deck-north.jpg) |

## Ledger rows

For the ledger seat to merge into `ledger.tsv` (same columns as in jewelry2.md).

```tsv
Products	358	Light-up ear cuffs	art-source/shelf-atlas/display-lab/studies/astra/production/static-bloom/comet.png		A+ and preferred version. Preserve the logo, colors, product and display. Explore alien earbuds in music or electronics. Group with Products #244-245 and Studio Masters #39.	keep-preferred	Jewelry and personal care (Static Bloom)	Built: Static Bloom display rebuilt to #358 (comet logo STATIC / Bloom, flocked ink-violet ear fins on an oval plinth, pair of spring cuffs with violet canopy, lime fins, coral bead, thumbwheel, red bolt); old flower dial retired; grouped with #244-245 and Studio #39 as one display at (36.5, 25.5) in A1, facing the main aisle. Earbuds not built (electronics seat, Listening Room).	Earbuds idea goes to an electronics seat in the Listening Room.	Spoken A+; no button rating recorded.
Products	368	Eclipse Atelier · cloak	art-source/shelf-atlas/display-lab/studies/astra/production/series/retail/eclipse-atelier-grove.png		Keep the cloak with wands and select wearable accessories in jewelry. Retire the poster.	keep	Jewelry and personal care (Eclipse Atelier)	Built: cloak alcove beside the wands cluster in the Opal Atelier, centre (32.6, 32.0), facing north; ivory hooded cloak on a brass crescent, three hoops, plinth lettered ECLIPSE ATELIER; accessories fan clasp, eclipse hoop pendant and crescent pin on a tray on the plinth.	Is the north-facing alcove acceptable? Which accessories should become stock rows?	
Products	369	Eclipse Atelier Poster	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/eclipse-atelier/eclipse-atelier-poster.png		Retire the poster.	reject	Jewelry and personal care (Eclipse Atelier)	Retire. Source stays in art-source. Not built.		
```
