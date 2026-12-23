# Shopper recheck · 0d26d28f

[Later revision 6756c97e](return-test.md) clears the trellis conflict below. Use the later test for R1 and the Quiet Room.

**Advance the reversible control only.** [Neon’s follow-up 0d26d28f §6.2](https://github.com/TmTvrn/esper-elfy-bopis/blob/0d26d28f6bc1394c026a624088f794667d71bd49/docs/plans/wonder-wheel-floor-redesign.md#L260-L263) now includes the west approach, correct scan, R1, fixed Stage and separate lift experiment. The [new trellis](https://github.com/TmTvrn/esper-elfy-bopis/blob/0d26d28f6bc1394c026a624088f794667d71bd49/docs/plans/floor-redesign/plan-a-braided-ribbon.svg#L222) clears the old J4 crossing below. All nine §3.4 route rows remain unchanged.

**New cart conflict.** The trellis ends at x = 24.5 across z = 18.5–19.3. A J1 from (24.5,12) to (25,24) reaches x = 24.771 at its near edge. Perpendicular corner clearance is 0.271 m. A 0.70 m cart overlaps by 79 mm either way. Shift the approach east and resweep. A level ray at x = 25 from z = 4 to 31 also misses both this trellis and the ridge ending at x = 23.5. Other geometry must demonstrate the claimed sightline cap. Check the [proposed near seed placement](revised-art.md) with stock present.

## Original revision b21d9bdf

The [revised plan §6.2](https://github.com/TmTvrn/esper-elfy-bopis/blob/b21d9bdf62ddeb4e3052db4dace4b455d4e993b7/docs/plans/wonder-wheel-floor-redesign.md#L240-L246) brings Hatchwood and R1 inside the trial. The timed approach still comes from the west, outside that envelope. Keep the existing order as control and Stage 03 fixed per [Local Astra](https://github.com/TmTvrn/esper-elfy-bopis/issues/15#issuecomment-7858860659).

### Earlier trellis crossing · resolved in 0d26d28f

On [Plan A, Attic](https://github.com/TmTvrn/esper-elfy-bopis/blob/b21d9bdf62ddeb4e3052db4dace4b455d4e993b7/docs/plans/floor-redesign/plan-a-braided-ribbon.svg), convert local pixels by x = (u − 168)/5.6 and z = v/5.6. The amber trellis at (272,56), size 5 × 39, occupies x 18.571–19.464 and z 10–16.964 m. J4 from (14.5,4.2) to (21.5,13) enters at (19.114,10) and exits at (19.464,10.441). **Both directions cross 0.563 m of solid** before adding player or cart width. Keep the opaque core. Move the turn and repeat the sweep.

The near seed relief lacks a fixed location and facing. With a level 75° vertical field, the top of the proposed 0.19–0.65 m plinth drops below frame closer than 0.39 m for the 0.95 m eye and 1.30 m for the 1.65 m eye. Place a matching cue on both approaches. Capture each before turning with the trellis present and motion off. Visibility remains unproven.

## Order 4472 · live control

I ran [floorPlanner](../../art-source/shelf-atlas/display-lab/floor/levels.js) over buildFloor solids plus the job display, summing horizontal waypoint distances. The tested floor and game sources match 6026f1be.

* Spawn (0,1.6) → shelf **99.65 m** via the west landing, then Stage 03 **114.52 m** and Bay 03 **8.98 m**. Both existing route tests passed, including forced reserve.
* At Attic y = 10.8, [scanTarget](../../archive/gray-store/src/game/stations.js) rejects the proposed (0,31.4) on the display face. Facing +z, (0.54,29.75) selects Night and (13,29.65) selects R1. Horizontal rays to each scan face stop 30 mm short and clear current solids at both eye heights. Scanner selection itself uses floor height and yaw.
* Direct travel between scans crosses Starline and Lunar Rover. Routed shelf → R1 **13.446 m**, reverse **13.378 m**. Returning from (2.86,28.38) to (1.24,28.38) leaves 0.308 m to Starline at z = 28.688. The 0.25 m player half-width fits. A centered 0.70 m cart overlaps by **42 mm**. Give carts a separate sweep and check turns before accepting the aisle.

## What the [route table](https://github.com/TmTvrn/esper-elfy-bopis/blob/0d26d28f6bc1394c026a624088f794667d71bd49/docs/plans/wonder-wheel-floor-redesign.md#L194-L208) supports

A J1/J3/J4 sum to 419.03 / 76.04 / 101.43 m. J2's ramp sum is 103.89 m, or 31.97 / 15.98 s at walk / run speed. These are line lengths. Against current solids expanded 0.25 m, the first segment hits Bolt Crew, x = −12.5 intersects Dress Circle and Palace Charms, and the diagonal crosses Moon Buddies. The proposed loop ends at (−23.5,4.2), short of completing the required scans at current Stage (−15.5,3.75) and Bay (−6.7,1.95).

The 54.16 m lift option enters through the [closed ground-floor wall](../../art-source/shelf-atlas/display-lab/floor/lift-shaft.js) at z = 6.30–6.42. Approach from beyond z = 8.54 and reverse that exit on return. [Timed jobs exclude lifts](../../art-source/shelf-atlas/display-lab/floor/lift.js). A two-story Explore ride takes 6.83 s with gates. The proposed 17 s allowance yields 33.66 s, already above the 33 s walk gate.

B J1 omits Attic waypoints. B J3 sums to 86.20 m. B J4 Games adds to **87.91 m** (8.03 + 42.21 + 37.67), or **44.05 s** walking with the proposed 17 s rides. Recompute both plans with the same spawn, boarding side and final Bay scan before ranking.
