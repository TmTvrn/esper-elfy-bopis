# Cart return test · #15

**A buffered cart fits between the two real scans in both directions.** Keep the timed player path unchanged. For the separate cart trial use z = 27.20 beside the atrium and reverse out of each stop. This avoids Starline, where the player's return line left just 0.308 m for half the cart.

## Hatchwood ↔ Reserve R1

Each line lists cart **centers** in metres (x,z) at Attic y = 10.8. Start and finish facing +z. The cart is 0.90 m wide × 1.52 m long with the requested buffer included. All arcs are tangent quarter circles of radius 1.00 m. Stop and change from reverse to forward once at the end of the first arc. No sideways translation or pivot is required.

| Motion | Hatchwood → R1 | R1 → Hatchwood |
|---|---|---|
| Start at scan | (0.54,29.75) | (13,29.65) |
| Reverse straight to | (0.54,28.20) | (13,28.20) |
| Reverse arc to | (−0.46,27.20) around (−0.46,28.20) | (14,27.20) around (14,28.20) |
| Forward straight to | (12,27.20) | (1.54,27.20) |
| Forward arc to | (13,28.20) around (12,28.20) | (0.54,28.20) around (1.54,28.20) |
| Forward to scan | (13,29.65) | (0.54,29.75) |

Each trip measures **18.602 m** (15.46 m straight + π m curved). The tightest clearance is **100 mm** at R1, where the buffered nose reaches z = 30.41 against the z = 30.51 fixture. The straight pass clears the column by 420 mm. On the return arc past Starline, even conservative swept boxes leave over 207 mm.

[scanTarget](../../archive/gray-store/src/game/stations.js) selected shelf and reserve at the centers. A separate pusher 1.01 m behind the center misses Hatchwood at 2.66 m range. If walking, park and step to the −x side. At (−0.26,29.75) aim at (0.54,31.40), or at (12.20,29.65) aim at (13,30.50). Both positions clear the parked rectangle by 100 mm for a player half-width of 0.25 m and returned the correct scan against live solids. A new cart occluder or attached pusher needs its own test.

## Earlier J1 at 6756c97e

**Superseded for J1.** [The 64b99b19 review](quiet-test.md) confirms that the new trace goes around the room and compares three entrance positions. The scan-to-scan test above still applies.

I checked [the earlier J1 trace](https://github.com/TmTvrn/esper-elfy-bopis/blob/6756c97e38674d25ec296e5fd729cf1aedfff557/docs/plans/wonder-wheel-floor-redesign.md#L200) against [the Attic drawing](https://github.com/TmTvrn/esper-elfy-bopis/blob/6756c97e38674d25ec296e5fd729cf1aedfff557/docs/plans/floor-redesign/plan-a-braided-ribbon.svg#L186-L224) in both directions. From (24.5,12) to (25,24) the new trellis ends at (22,18.5) on its near side. The perpendicular distance to that corner is 2.768 m, leaving **2.318 m** after the buffered half-width. Both test rays x = 15.50 and 20.18 from z = 4 reach the trellis plane after 14.50 m if unobstructed.

At 5.6 px/m with origin (168,0), the Quiet Room rectangle (288,72) size 42 × 24 spans x = 21.429–28.929 and z = 12.857–17.143. **J1 crosses 4.289 m of the room** from x = 24.536 to 24.714. The drawing shows no doors. If the fill represents a district, delineate a separate public aisle. If it represents a reserved room, the route fails. J4 also ends just inside it at (21.5,13).

One plan-only option is to place the same rectangle at x = 16–23.5 with z unchanged. That leaves 0.585 m projected separation along the straight J1 room pass. Check turn sweeps, the J4 destination and the quiet entry before adopting it. On the unchanged live floor, (24.5,12) sits **inside Soft Apocalypse** (x = 24.01–26.83, z = 11.49–12.75). Moving a drawn room alone cannot validate the full route.

## Verification and limits

I used [6026f1be floor geometry](https://github.com/TmTvrn/esper-elfy-bopis/tree/6026f1beab31a6bf0f67e1dea0ffdc2a1a872bb4/art-source/shelf-atlas/display-lab/floor) and the job display, retaining solids intersecting y = 10.8–12.6. For J1 I tested straight segments against the drawn trellis and room separately. First I tested oriented rectangles on the four separating axes at intervals ≤1 mm. Independently I bounded all four moving corners with axis-aligned boxes for every ≤0.5 mm step, allowing 0.001 mm for arc sagitta (maximum corner radius 2.384 m, angular step ≤0.0005 rad). Clearances are rounded. These are static tests of a rigid cart whose center follows the tangent. They exclude shoppers, a trailing person, steering limits and unplaced trim.
