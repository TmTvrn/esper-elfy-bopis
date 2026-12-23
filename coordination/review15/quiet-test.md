# A reading room inside a seed

**Try C, behind the trellis.** A visitor can roll in, see the bench, turn and come back through the same opening. Someone wanting to go straight to the ridge can pass without entering. Leave the aisle level. Use a line of flush brass seeds leading from the returning trail to a low, softly lit bench. Inside, use the ribs of the seed as a canopy. Let visitors control whether they hear any story. Keep live sales and attention sounds outside.

[Neon’s revised Plan A at 64b99b19](https://github.com/TmTvrn/esper-elfy-bopis/blob/64b99b19/docs/plans/wonder-wheel-floor-redesign.md#L197-L211) · [Live geometry at 6026f1be](https://github.com/TmTvrn/esper-elfy-bopis/blob/6026f1be/art-source/shelf-atlas/display-lab/floor/plan.js) · [Earlier J1 test](return-test.md) · [Relocated shelf and upper spool check](studio-test.md)

![Reading nook behind the trellis with an optional visit, waiting space and the shifted Soft Studio](quiet-turn.svg)

## The trade

All three rooms use 22 m². Letters in this table denote room positions within the same Braided Ribbon floor plan. The overlap column measures the union of existing collision boxes intersecting each **room**. The other structures and turns have their own checks below.

| Trial | World x, z in metres at y 10.80 | Current floor occupied | Consequence |
|---|---|---:|---|
| A · Neon’s east wall | 25.80–29.80, 11.50–17.00 | 9.013 m² | Requires changes to Soft Apocalypse, Pocket Pals and Oddle. The revised J1 bypass goes around the room. |
| B · Same side, 1.50 m farther back | 25.80–29.80, 13.00–18.50 | 7.806 m² | Preserves the first two fixtures. Loses the First Crack and Shadow Show stops and a second First Crack listing. |
| C · Inside the turn | 16.40–21.90, 19.50–23.50 | **0.574 m²** | Move Soft Studio to Patchwork. The room also takes its old viewing point and the two front views of bay 41. Restore those views before testing. |

The proposed C footprint clears the trellis by 200 mm, Plush Theater by 150 mm and Orchard Dragons by 370 mm. Close off the maintenance gaps. The trellis itself still overlaps 1.926 m² of Plush Theater and 0.900 m² of Orchard Dragons. Check using the near wall of the room as part of the screen before moving either exhibit. The **room alone** does not span Neon’s entire 7 m sightline screen.

### Try the bench and doorway

Use 150 mm walls with a 1.60 m clear opening at x 21.90, z 20.70–22.30. Leave the 2.40 m square x 21.90–24.30, z 20.30–22.70 clear of furniture. Bench x 16.55–17.05, z 20.10–22.90. Reserve another 450 mm for seated knees.

- Continue the corrected J1 route below. To visit, insert a corner at (23.45, 21.50), turn toward −x and enter to (21.63205, 21.50). Turn continuously at radius 1 m through signed angles −60°, +60°, +180°, +60°, −60° in the x,z plane. Return to the same point facing +x. Exit via the same corner and continue toward (23.40, 24.00). The turn starts at x = 19.90 + √3.
- Across **81,004 cart poses**, the loop clears both jambs by 163 mm, the side walls by 213 mm and the knee zone by 763 mm. It adds **10.07 m** to the 70.92 m rounded segment. At the earlier corner it still leaves 114 mm to Soft Apocalypse and 156 mm to Plush Theater.
- Place a waiting group at x 24.85–26.35, z 20.90–22.10. The cart clears them by 790 mm on the visit and 1,022 mm on the bypass. That leaves 2.95 m between the group and the new wall, and 1.98 m on the Oddle side. Keep the latter for browsing. Test passing and turning at different times. A party standing across the opening defeats this design.

The inward turn has a single entrance. Before approving it, check visibility from a seated position, safe transfer space, acoustic separation, privacy and egress. Adding a screen, handle, inward swing or large bookcase changes the result. No building-code claim is implied.

## Why the other two are harder

![Two east-wall options and an optional visitor path inside B](quiet-test.svg)

The west-facing opening in B sits at z 15.20–16.80. Use a turn at (23.47, 16.00), the mirrored loop around (27.80, 16.00) and the same wall thickness. Bench x 26.45–29.00, z 13.15–13.65, knees to z 14.10. Shelf x 26.75–29.00, z 18.05–18.35. A visit adds 11.73 m, with 163 mm at the opening, 213 mm at the back wall and 263 mm to the knees.

A waiting group spanning x 24.05–25.55 at z 15.40–16.60 blocks the visit. Moving to z 13.40–14.60 blocks the [squeeze stop](../../art-source/shelf-atlas/display-lab/floor/zipper-feature.js) at (25.42,14.31). A third place at x 24.10–25.60, z 17.50–18.70 gives 193 mm to the moving cart. It still requires moving Oddle for the room.

## Which part of the journey actually works?

The earlier 4.29 m crossing has gone. The updated J1 trace misses the solid room A by 1.763 m on rounded turns. At x 23.40 the straight cart fits at Soft Apocalypse, but the radius 1 m turn sweeps a corner to **(24.03705, 11.50769)** inside the current fixture by 27 mm. The sign of this result agrees with §3.4. It qualifies the zero-clip summary for the straight portion.

**Move one waypoint 150 mm west.** Use (23.25, 11.00) in place of (23.40, 11.00). Keep (23.40, 24.00) fixed. This leaves 117 mm to Soft Apocalypse and 142 mm to Plush Theater. The bypass clears the trellis by 1.386 m, the original room by 1.907 m and the ravine screen by 416 mm. It leaves 958 mm to trial C.

| Test | Path or measurement | Result |
|---|---|---|
| First seven Attic waypoints | (6.35,7.42) → (6.35,4.20) → (14.50,4.20) → amended pair → (25,35.50) → (0,33.50) | 71.034 m / 71,040 poses before, 70.920 m / 70,926 after. The full multi-floor **sharp waypoint** sum goes from 418.051 to 417.933 m. |
| J4 return to Little Wild | Turn about the last metre of the approach to (21.50,10.00), using the same five arcs, starting 1 + √3 m short of the endpoint. Retrace the inbound path. | Replaces an instantaneous reversal. 41.871 m instead of 40.921 m on the Attic, clear of all room options. Still intersects live Pogoform and Cuddle Corner. |
| Plan B · West Games | Sum the three published level segments independently. | 8.033 + 42.207 + 37.670 = **87.910 m**, or 44.0 s at 3.25 m/s including 17 s of lift travel. The printed 86.2 m belongs to J3. Confirm actual doors on the proposed west lift before timing it. |

**The full J1 path still needs work.** The current Pogoform, Cuddle Corner, Soft Studio, Fluff Parade east end and Soft Friends collide with the rounded east path. Even after those swaps, the return to (0,33.50) crosses **Starline** west of the x > 12 review area. Bay 41 still blocks [the folded seed](seed-test.md). A 1 m radius approach from (23.30,22.30) via (23.30,24.70) and (19.50,24.70) toward (19.50,28.70) clears C by 563 mm but crosses that bay. It only faces +z at z 25.70. Reverse 1 m for the original comparison photo.

### Independent walking check

I used [the movement system](../../archive/gray-store/src/game/systems/movement-system.js) and the existing order route planner in memory. Keep the current structures, move just Soft Studio, add C’s five wall sections, seat with knee space and waiting group. Leave all other current fixtures in place. No trellis or new displays are included in this test.

- From R1 at (13,29.65) and back, 115 Attic listings gave **230/230** successful walks on the current Explore floor. Some share a position. In C rebase studio, front41 and bay41, add the doorway, room interior and second studio side. Both bay 41 views use (20,24.42). The entry and interior use (23.45,21.50) and (18,21.50). With the two close studio views this gives **236/236**. [Wider views and the thread packets](studio-test.md) bring that to **248/248**.
- With the active order display, default bay 23 at (0,32.40) lies 200 mm beyond its face, short of the player’s 250 mm half-width. Out and back both fail even on the current floor. Use [the existing route-test offset](../../art-source/shelf-atlas/display-lab/tools/route.test.mjs) of 2.12 m from the bay at (0,34.38) to repeat the successful checks. Do not treat this inspection point as a scan target.
- The timed route planner still measures 99.652 m to the shelf, **223.156 m** via Stage and Bay or **245.346 m** with Reserve R1. These are distances. The player and the cart take different paths.

For the cart calculations, keep current solids intersecting y 10.80–12.60 including the order display. Round each non-reversing bend with a tangent arc of radius 1 m. Sample the 0.90 × 1.52 m buffered rectangle at ≤1 mm intervals. At each pose take the greatest signed separation on world x, world z and the two cart axes. Report its minimum over the path for each obstacle. Reversing the tangent gives the same rectangle. These estimates exclude a trailing person, moving shoppers, doors and loose decoration.
