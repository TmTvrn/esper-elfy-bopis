# A dry run for the southwest pavilion

**Preserve Stage 03.** Enter on the east at z = 9, shop north along the page toward decreasing z, return to one till and leave east at z = 7. The existing Tumble Yard is directly across both paths. Test the play fixture at the Soft Play entrance before relinquishing that space. This is a proposed route inside [Plan B](https://github.com/TmTvrn/esper-elfy-bopis/blob/f195b972/docs/plans/floor-redesign/plan-b-star-hub-constellation.svg), independent of the rest of the hub.

![Checkout plan with swept paths, Tumble Yard in coral and Stage 03 preserved](checkout-flow.svg)

## What the trial costs

- Rack, two turning squares and circulation use **9.30 × 6.80 = 63.24 m²**. The 4.50 m run and 2.40 m clear pad at either end account for the length. Depth is .45 m fixture, 1.95 m browse, 1.80 m pass and 2.60 m queue including recovery space. The pads stay out of the straight pass. Compared with the compact [five-tier scheme](merch.md), the longer, separated run costs 17.16 m² more. If the compact trial also separates its turns, the difference is 14.28 m². Neither figure includes tills, staff areas, rear screen or chilled stock.
- The whole pavilion shown in B is roughly 117 m². Added services include a till proxy 1.08 × 1.88 m at x −19.48…−18.40, z 4.00…5.88 and a .20 × 6.40 m back screen at x −25.90…−25.70, z 2.35…8.75. The rack is at x −25.70…−25.25, z 3.30…7.80. The diagram shows only the part of Stage 03 inside the drawing. Its actual collision box continues to z = 0. Check whether the screen aligned with z needs a new occlusion implementation.
- One waiting cart at (−20.20, 3.86) and a paying cart at (−20.20, 5.48) have **1.62 m** center separation. A third cart backs up into the turn. Meter incoming traffic at the branch and test both merge priority and the route to a second staffed till. This single-register experiment cannot replace the Family and Express lanes without a throughput study. Check bagging and staff access, refrigeration, the separate pickup door and a return for empty carts.

## Geometry check on main 6026f1be

Use [buildFloor().world.solids](../../art-source/shelf-atlas/display-lab/floor/plan.js#L87-L147) at station height. Add the three proxy rectangles above only for the analysis. Sweep a .90 × 1.52 m buffered cart centered on the path with its long axis tangent. Sample all straight and arc segments at no more than 10 mm intervals. Project each cart and static box on world x, z and the two local cart axes. A positive gap on any axis excludes overlap at that sample.

| Test | Browse | Pass |
|---|---:|---:|
| Route length | 30.39 m | 26.85 m |
| Sampled poses including segment endpoints | 3,046 | 2,691 |
| Minimum separating gap to rack | .45 m | 2.22 m |
| Minimum separating gap to till proxy | .21 m | .21 m |
| Minimum separating gap to Stage 03 | 2.22 m | 2.22 m |
| Closest Cozy Construct clearance | .17 m | .17 m |
| Intersects Tumble Yard | Yes | Yes |

**Reproduce the paths.** Use x = −24.17 for browse or −22.40 for pass. Start at (−13.93, 9.00) going west. All bends have radius 1.10 m. Turn toward decreasing z around (x + 1.10, 7.90). Go straight until z = 3.20. Turn east about (x + 1.10, 3.20). Continue to (−21.30, 2.10) and bend toward increasing z about (−21.30, 3.20). Follow x = −20.20 until z = 5.90 and turn east about (−19.10, 5.90). End at (−13.93, 7.00). The cart nose and tail extend .76 m through the east thresholds.

The test checks individual carts against stationary geometry. The pass clears two parked carts at z 4.30 and 6.80 by 1.77 m center to center. Both streams share the entry and exit. They need a working merge policy. Test a visitor moving between parked carts, a wheelchair user turning away from the register and a family lingering at the pickup counter. Do not assume a clear trip across the store from this local test.

## Why the passing lane moves

Using [shopperFlow](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js), the unchanged live simulation completed five and six services on the two lanes over 90 seconds at 60 Hz. The following isolated study counts **crossings**, not services. Keep the original stepping and braking logic. Arrange two synthetic 18 m straights centered at local u = 1.80, with 3 m radius returns outside on opposite sides. Put four moving carts on each loop. Service at the start of each straight is 4.6 and 6.8 s respectively. Seed forward carts at distances 6.7 − 2.1i and returning carts at 5.9 − 1.6i, i = 0…3. Disable shared merge priority by placing both merge points outside the loop. Park two carts at u = .90 and 2.70 on the browse line, with service longer than the test. Count u = 3.60 forward and u = 0 reverse crossings.

| Depths from face in metres | Bypass / queue crossings |
|---|---:|
| No parked carts, 2.60 / 4.15 | 8 / 8 |
| 1.08 / 2.45 / 4.15 | 0 / 8 |
| 1.08 / 2.55 / 4.15 | 0 / 8 |
| 1.08 / 2.60 / 4.15 | 8 / 8 |
| 1.08 / 2.85 / 5.05 | 8 / 8 |

The 2.55 m center gives exactly the 1.47 m minimum. A cart approaches the stop asymptotically and never crosses in 90 seconds. Leave a margin. The last row uses 2.25 m parked spacing. The drawing increases it to 2.50 m. Same-lane NPC spacing in the simulation can still drop to 1.47 m, below the 1.52 m buffered length. Recheck stacking with the live service loop before choosing a final aisle.
