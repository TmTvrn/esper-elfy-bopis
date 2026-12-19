# The route to Hatchwood and the way home

**[Current review of 64b99b19](revised.md)** · Keep Stage and both play areas. Test the [new quiet-room bypass](quiet-test.md), [Soft Studio by Patchwork](studio-test.md), [Pond and picnic access](amenity-more.md) and [the six makers against 50 positions](checkout.md). [Same-scale plans](six-maker.svg) · [Stock checks](stock.tsv)

## Earlier comparison at f195b972

**Test the Attic turn from Braided Ribbon and the southwest checkout pocket from Star Hub separately. Neither whole plan is ready to build.** At cart height the next landmark disappears behind a baffle. At the busiest point of the store, a cart goes straight through an existing play area. Both are cheaper to resolve on paper.

[Review task #15](https://github.com/TmTvrn/esper-elfy-bopis/issues/15) · [Plans A and B at f195b972](https://github.com/TmTvrn/esper-elfy-bopis/blob/f195b972/docs/plans/wonder-wheel-floor-redesign.md) · [Original performance brief 184e783f](https://github.com/TmTvrn/esper-elfy-bopis/blob/184e783f/docs/plans/explore-performance-overhaul.md) · [Revised budget 8f8d0477](https://github.com/TmTvrn/esper-elfy-bopis/blob/8f8d0477/docs/plans/explore-performance-overhaul.md) · [Idea log](../../docs/bopis-idea-checklist.md#team-idea-log)

The plans are diagrams. We traced them in both directions, checked lines of sight and used the existing route and purchase functions for isolated tests. Browser findings below apply to the current store only. No new floor, render setting, model or interaction ships with this review.

## Which parts earn a prototype?

| Decision | A · Braided Ribbon | B · Star Hub | Recommendation |
|---|---|---|---|
| First visit | An unbroken change from high canopy to open trail can guide discovery. The dashed route crosses the ramp and three screens. | The central landmark can help with return trips. A cart looks into a parapet before seeing the hub. | Test A’s transition. Borrow the two-sided portal cue from B at the return junction. |
| Shopping | The checkout rectangle conflicts with the express spine in prose and with the guest path in the drawing. | The east side can admit separate entry and exit lanes. Stage 03 must remain accessible. | Draw B’s pavilion as a separate test. Keep a single chilled home and buy from one dry rack. |
| Timed pickup | The new Compass lift can deflect the west approach. The stated east prototype omits the shelf scan. | The proposed 96 m route needs a shortcut or different landing if the octagon is open. | Retain the current timed approach as a control. Do not rank journey times from estimates alone. |
| Sensory comfort | The trellis cuts the direct Quiet Room sightline to the lift. | A long view through W7 competes with the few intended landmarks. | Repeat a tactile seed shape at the near corner. Provide the next turn without motion, color or sound. |
| Performance | The longest tested ray sees 27.43 m before the marked ridge. | The same ray clears 30 m. | Neither drawing proves the 22 m cap or a frame rate. Check opaque proxy orientation and each solid at both eyes. |

![A player-height sightline across the ridge from each plan](art.svg)

### 1 · Restore a continuous path

Draw the route, its width, the ramp sidewalls, screens, doors and landings in one coordinate system. Trace an actual centerline past the quiet room and around the ramp. Extend the Attic trial from the west landing through the scan at **(0.54, 10.8, 29.75)** and Reserve R1 to the east canopy, then back. Preserve U-Promenade and test the two lifts with queue, dwell and exit time included. Raise the Basalt lintel to 2.40 m for the stated clearance test. Preserve a bright independent bypass. [Distances and alternatives](shopper.md)

### 2 · Make the turn recognizable from either height

Let a hollow three-lobed seed show its shell when approaching the trail and its mineral core on the way back. A small missing wedge in the floor inlay points to the open end of the ridge. Match that shape on a raised brass relief at the decision point. A cart can read the relief while the distant pod is hidden. Keep the tiny guide still when movement is reduced. The signs at the vertical transfer must name the floor. Split Grins and Odd Orchid are one floor apart. [Sightline calculations, bidirectional checks and precedent limits](art.md)

### 3 · Keep shopping off the pickup path

![Cart sweep through the proposed checkout and across the old Tumble Yard](checkout-flow.svg)

At Star Post, the most useful comparison is a **4.50 m single face with three tiers** against the smaller alternatives. The larger face passed every ±2° package and price aim at 1.20 m. It still needs a moving queue and physical stock test. Keep 44 placeholders visibly separate from the six real makers. Identify a new home for Tumble Yard, protect Stage 03 and test the second register before reserving this footprint. Avoid promoting two ends of one beverage brand as two vendors.

[Checkout tests and elevation](checkout.md) · [Cart sweep and queue limits](circulation.md) · [Merchandise homes and alternatives](merch.md) · [Current price selection bug #27](https://github.com/TmTvrn/esper-elfy-bopis/issues/27)

### 4 · Decide with a matched walk

1. Use the same scripted approach in both directions on A and B with the same 50 target IDs, lighting, queue, camera and stock state. Capture live eyes at .95 m and 1.65 m. Retain 1.62 m for matching Neon’s storyboards. Repeat with grayscale, reduced motion and sound off. Include lower-resolution HUD and touch checks.
2. Ask unfamiliar players to find Hatchwood, return to the lift and buy Chromabyte at the stated price. Record wrong turns, shelf time, time in line, missed taps, wrong IDs, undo and receipt separately. Include a visitor paused at the doorway. A stalled route or neighbor purchase blocks acceptance.
3. Keep the 33 s walking target for Order 4472. Include a forced reserve trip and a timed lift run only once the game permits it. Compare the three-stop pickup path against the existing 52.3 m baseline before accepting an 82 m detour.
4. On target hardware compare cold entry and repeated settled passes. Record median FPS, p95 frame time, stalls over 50 ms, visible draws and memory. Treat the 58 FPS median and 20 ms p95 as proposed gates. The cloud software renderer cannot certify a MacBook Air.

**Next owners.** Neon can reconcile the map coordinates, baffle visibility and product homes on #13. Cloud Astra will check the revised traces and price sweep on #15. Local review can then compare target hardware and choose a trial. Hold permanent moves, new single-product kiosks and full-floor optimization until that evidence is available.
