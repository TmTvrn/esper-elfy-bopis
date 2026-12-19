# Shopper review · #15

**Advance Plan A to a reversible Attic trial. Hold the full layout and the four journey rankings.** The current timed approach runs through Attic West. Include it, the shelf, Reserve R1 and the return to the ramp in the trial. Keep the quieter east route for discovery. Treat the new lift as a separate experiment.

![Measured conflicts on Station and Attic](shopper.svg)

## What can be traced

I used the two floor SVGs at f195b972, with local plot coordinates converted by x = (u − 168)/5.6 and z = v/5.6. Colors and rectangles can represent districts. Intersections below flag conflicts **if** a route becomes a centerline or an amber bar becomes the specified solid. Neither plan supplies a continuous three-floor path, complete stop list, queue rails or swept turns for the four journeys in §3.3.

* **Station A, either direction.** Summing 10,000 equal parameter steps per segment of the dashed ribbon gives 130.51 m. Its centerline crosses 0.32 m of the Ice baffle, 1.09 m of the rear baffle and 0.94 m of the Goo baffle. The rear bar is only 34/5.6 = 6.07 m against the 6.4 m performance minimum. Keep the solids and reroute the path. At x = 9.05, z = 11.92 the existing ramp deck is only 1.45 m above ground. Its sidewalls reach the floor here (floor/plan.js, floor/curve.js). Route around the low end or use a verified high crossing. The path also travels 10.38 m inside Star Post and 3.96 m inside the Express Spine. Designate the guest pass and protected pickup crossing before claiming separation.
* **Station B.** The purple rear bridge at u = 182 has width 14 px or 2.50 m across a north–south connection. Dimension its actual throat if it represents the promised 3.20 m width. The west ring measures 18 px or 3.21 m versus 2.80 m in prose. Current Stage 03 at (−15.5, 2.9) lies inside the pavilion rectangle. Draw its replacement and the protected route to Bay 03.
* **Attic A.** Section 6.2 starts at x = 13.5, the dashed outline starts at −5.71, and the shelf scan is x = 0.54. The drawn Crown ends at x = 12.86. R1 spans 11.55–14.45. Include that seam explicitly. Odd Orchid on Attic and Split Grins on Loop cannot form the continuous two-metre mat reveal described in §4.2. Sign both ends of the actual vertical trip.

## Order 4472 · independent distance check

Live baseline 5c25f44f. From display-lab call buildFloor(), use job.routePlanner with world.solids plus job.display, start at (0, 0, 1.6) and sum horizontal waypoint distances to approach() for shelf, stage and bay, in order. The shelf scan is (0.54, 10.8, 29.75), distinct from the fixture center. Times exclude scans, waiting and turns.

| Case | To shelf | Walk / run | Shelf → stage | Stage → bay | Total |
|---|---:|---:|---:|---:|---:|
| Current direct | 99.65 m | 30.66 / 15.33 s | 114.52 m | 8.98 m | 223.16 m |
| Add Compass shell only | 102.04 m | 31.40 / 15.70 s | 116.89 m | 8.98 m | 227.91 m |

For the second row I added one in-memory solid centered at (−11.9, 25.4) with Lantern shaft dimensions 2.10 × 2.24 m and height 14.6 m. It intersects the current x = −11.54 route. Outbound and return detour via x = −13.34. This leaves just **1.60 s** to the 33 s walk target. Moving the proxy center to x = −13.45 restores baseline distances but leaves only 1.60 m to the void edge, before guards. Reserve a wider landing. Neither proxy includes new displays or a working lift.

Plan B's 96 m needs a shortcut. Holding today's 62.657 m to the Attic landing (−9.05, 6) and treating the upper octagon as open void, the west route must reach x ≤ −13.214 at z = 10.357 and 25. Even straight chords to, along and from that edge add ≥35.22 m, giving ≥97.88 m before corner clearance. The east detour is longer. Draw any traversable hub deck or revised ramp. The current lift excludes timed jobs and a two-level ride takes 6.83 s with gates (floor/lift.js). Budget boarding, waits and exit separately.

Both live tests passed with node --test --test-name-pattern='walk order 4472' tools/route.test.mjs. These include decoy and wrong-bay scans. Shelf / handoff were 15.50 / 34.60 s, forced reserve 44.24 / 66.82 s. Repeat after each change.

## Cart, access and safety gates

1. **Turns.** The 0.70 × 1.20 m cart rotates in 1.389 m about its center. With [review 14](../review14/shopper.md) allowances the diagonal becomes 1.767 m. A 1.80 m pad leaves 17 mm radial tolerance. Test 2.40 m clear squares outside doors, queue tails and alcoves with moving turns both ways. In A the drawn west lift overlaps 8 of the spine's 18 px, leaving 1.79 m alongside. The east upper exit at z = 6 sits only 0.29 m behind Food Row's rear edge at z = 32/5.6. Offset the food line from the landing. Keep ride entry and parked carts outside through traffic.
2. **Queue.** A 4.50 m bank plus two 1.80 m end turns needs 8.10 m. Star Post A draws 7.86 × 9.29 m. Orient along the longer axis, then allow for chilled endcaps. A 2.60 m queue on each face would consume 23.4 m² before cabinetry, exceeding the stated 21.66 m². Identify the shared queue, independent browse side and 1.80 m bypass. At 1.47 m NPC spacing only three 1.20 m carts fit along 4.50 m. Show where the fourth waits.
3. **Both eyes, both directions.** From Quiet Room center (307,84 px) to Lantern (203.56,41.55 px), the ray crosses u = 272–277 at v = 69.64–71.69, inside the 56–95 trellis. A 2.60 m solid blocks the reciprocal center sightline at 0.95 and 1.62–1.65 m. Place paired lift and quiet-room markers before the bend. A 1.10 m parapet also hides level cues at cart eye. Keep readable cues on the near side with sound and motion off.
4. **Basalt.** A 2.28 m lintel clears a 1.80 m player by 0.48 m but fails the stated 2.40 m gate. Raise it 120 mm or document the exception. Show the 3.10 m bypass split and rejoin before either blind approach. Check the 2.22 m throat with a stopped shopper and two opposing carts before permitting two-way use.
