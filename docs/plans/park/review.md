# Review decisions · mountain park

[Claude’s two first passes](https://github.com/TmTvrn/esper-elfy-bopis/pull/43#pullrequestreview-6425486774) · [Neon’s geometry pass](https://github.com/TmTvrn/esper-elfy-bopis/pull/43#issuecomment-7872256855) · [Revised drawings](README.md)

## What moves

The [address table](bays.tsv) is a permutation of the 47 pads from [anchors.js](../../../art-source/shelf-atlas/display-lab/floor/anchors.js). Carry the family and ID to the destination, retain the destination’s backing and depth budget, then shape the new front. Dimensions are in metres, rotations in radians from +z about y. Preserve the full back of a wall unit when it takes a new family. Centre marks are for the bay axis. Rotating a deep freestanding cabinet into a shallow wall niche requires a rebuilt front.

| Decision | Fit and remaining work |
| --- | --- |
| Preserve the Station pickup cluster | Keep 30, 17 and 21 in place. Keep 23 Hatchwood, the attic reserve and Stage 03 fixed. Send the water lab to 13 and 22 on the east bank with bay IDs 16 and 31 respectively. |
| Understone | Retire the projecting Science endcap at address 16. Fit Model Kits 13 inside its core. Keep 29 beside it. Robots 05 and Building Sets 14 share the next kit room toward S2. Keep paint and the folding paint room by the models. |
| Five below, seven above | Reuse the current 31 back behind the five shells. Brickworks 27 shares the boundary between First Play and Understone. It belongs to S6, faces +z into the Understone aisle at z 26.4 and keeps its front inside the old envelope. Keep the three vinyl families on their existing Loop pads. Move Collectors 20 into the old robot pad between them. The seven upstairs arches front several bays. |
| Stock and space | The [stock ledger](products.tsv) tracks purchases in Explore. The [bay list](bays.tsv) also covers research faces, demonstrations and already built collections. A zero in the purchase ledger need not mean an empty shelf. L5 receives hero and action display families. L3 keeps 28 and 32, and soft courses go to S6. [Research](research.tsv) joins to the assigned bay or named stop. Do not create artificial purchasable IDs. |
| Crystal, couture and food | Retain the working cradle at S5-G with Deep Glow and Riftwick. The optical puzzle at A2 keeps 45 and the lock families, including the hideout. A1 gets a new case, separate from the 47 addresses. Packier and Updraft join Field Club in the orchard. See [checkout](checkout.md) for 20 maker slots and independent cold storage. |

## What the geometry checks mean

[Sketch proxies](sketch.mjs) use the real Explore obstacles, with the following changes. [Walk](walk.mjs) checks open sections through the thresholds and circulation at walking height. Keep the actual models inside these limits. No moving crowd, camera or GPU frame-time result is implied.

| Place | Decision and coordinates (x, z) |
| --- | --- |
| P0 and P1 | Keep the overhead canopy for the [reveal](show.md). End the west foot of P0 at z 1.20 to clear both [register exits](tills.md). The east foot ends at z 2.30. The centre of the first P1 sketch was inside Loopworks. Shift to (25.50, 22.50) between Loopworks and Splashworks. Put the first racer in a side alcove. Keep the whole portal section clear. |
| P2 | Widen the passage about x −24.89 to 2.50 m. Thin its slate reveals to 0.26 and 0.34 m. Raise the shutter to 2.40 m. Re-cut the recesses before modeling the mechanism. Retire the projecting endcap to free the 2.40 m turning square immediately north. |
| West walk | Move Riftwick 0.36 m east. Deep Glow then leaves 3.115 m at the pinch. This is a tight fit against the back of address 31. Keep the end flat. [West viewing pocket](amenities.md) returns the same way. The P2 bypass occupies the east side of the garage at x −21.50…−18.40. Test the connection between the two sections during blockout. |
| P3 | North in at x −17.45. Stop at z 23.55, 1.12 m from the Arch 5 face. Exit east past the new 2.40 m turn square. Continue to x −8.30 before turning south. The gap between the column and Gloop Lab is too small for the rotating envelope. No access through the Arch 1 pinch. Keep the view ledge west of the well. All crossings use matte flush bands at least 1.20 m wide. |
| C1 | The first rack sat on the new west seat approach. Recess both 1.20 m bays on the column side, x −10.44…−9.99, z 18.20…20.60. Two metered lanes. Leave queues downstream of the through route. Test the filled rack and departing visitors together. |
| P4 | The initial opening met Pocket Pixels at z 24.54. Move the arch to (−20.70, 21.90) facing along the east–west aisle. It is a neutral passage. Keep the palm trigger at the existing end stage near (−27.10, 43.40). |
| P5 | Cuddle Corner intrudes into the earlier arch. Place the 4.20 m opening at (24.45, 5.80) with shallow jambs. Keep the airy window trail separate from the rear quiet room. |
| A1 couture case | x −19.84…−19.42, z 19.20…23.20, height 2.15, facing east between Fashion Dolls 06 and Little Homes 47. The 0.42 m depth and four-metre run suit articulated figures with profile stands. Check the usable reach from (−18.20, 21.20). |

## Reuse and performance

- [Cabinet selection](../../../art-source/shelf-atlas/display-lab/floor/cabinet-casts.js) already includes Skewshade (`stripe_grinner`), Vitreel, Crinkleton and Thornwail through `gallery` in `singles`. Installed files resolve in the default selector. Keep them. The older manifest status has fallen behind this source.
- **TODO · replace remaining procedural Save Sparky stand-ins.** Start from the existing [Chandelurk](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/chandelurk/chandelurk.glb), [Edgewright](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/edgewright/edgewright.glb), [Gourdmaestro](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/gourdmaestro/gourdmaestro.glb) and [Husklimit](../../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/husklimit/husklimit.glb). Fit the first to the dollhouse, the next to the hero shelf, the conductor to music and the last to the metal and moss set. Compare all angles against their 1:1 portraits, clean stray surfaces and verify loads, fallback, scale, draw cost and interactions. Continue the roster after these four.
- Preserve original masters in [critters](../../../art-source/studies/critters). Limit runtime derivatives to WebP at ≤1,024 px on the long side for Mistowl, Goop-Gasp, Emberfin, Bubblefang, Frothjaw, Glowworm-Dome, Pebblepuff and Suds. Hold Earth-like silhouettes for a creature pass. Use distinct `critter-honeycap`, `sofubi-honeycap`, `critter-tideglass` and `critter-ripple` keys. Waxpool stays on hold. Retain current Odd Orchid marks and the first Zoomchews face. Keep their held alternates out of the new art. Use Packier’s finished art.
- Reserve 8–12 draw calls for the central show and 4–6 dynamic calls per visible side show. Cull effects outside each room and hide the exterior orbit deep inside. Keep the exterior visible through actual windows. Budget and verify with the [existing performance method](../explore-performance-overhaul.md). The high corridor lengths in Neon’s review remain a performance test until full 3D backs, renderer counters and camera sweeps exist. The first trellis at x 14.5…21.5, z 18.5…19.3 overlaps Plush Theater and Orchard Dragons on this base. Integrate opaque backing into them or move it. The ridge at z 31…31.8 fits the static check.

## Second pass

[Neon approved the plan](https://github.com/TmTvrn/esper-elfy-bopis/pull/43#issuecomment-7874302606). [Claude requested three changes](https://github.com/TmTvrn/esper-elfy-bopis/pull/43#pullrequestreview-6426279043) and accepted the proposal subject to those corrections. All three are in this revision.

| Finding | Resolution |
| --- | --- |
| N1 · Adventure Club | The quiet room backs onto Reserve’s closed north wall. The gap to address 44 grows from 0.39 to 1.74 m. Start the orchard ridge at x 18.60 to leave 1.80 m beside the room. [Walk checks](walk.mjs) cover the shelf, doorway and interior. |
| N2 · Runway | The new case starts beyond the runway at z 19.20. The [Attic map](attic.svg) uses the same bounds as the collision check. A clear strip 1.50 m deep runs along the entire four-metre face. |
| N3 · Skiffs | Claude found the ridge above all 180 pod samples. Keep the mountain and the orbit at (34, −68). Use the [mint and brass rims](show.md) to separate the boats and leave dark rock visible in the gaps. |

For the live prototype, check the entrance sign and face in grayscale at both heights, the frieze from oblique views, the six turned bay fronts, the filled checkout rack and the 3.10 m geology pinch. Test companion access, sound spill and the orbit with final planting. Choose the precise L1 lit gallery counter position once its side walls and the neutral P4 sightline are in place.
