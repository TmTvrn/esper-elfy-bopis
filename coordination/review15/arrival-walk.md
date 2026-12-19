# Arrive by road or Luna Line

**Keep one public crossing. Extend the far sidewalk east, give families places to stop off the cart tracks, and fix the east cart-return overlap before claiming 40 usable spaces.** The visiting [Tanglefin](arrival-sight.md) can stay offshore above the west walk. Leave employee parking, receiving and shipping to [#35](https://github.com/TmTvrn/esper-elfy-bopis/issues/35).

![Scaled forecourt, parking banks, pedestrian routes and width between the two moving carts](arrival-walk.svg)

[One cart through the front doors](arrival-turn.md) compares three starts and 1,800 timed crossings. Keep the party off the shared turn and the second cart at its source.

## What is actually available

I counted the [painted banks and placed motors](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L238-L276) on 6026f1be. Repeating banks give 40 ordinary outlines including four reserved for crew. The public count below excludes those four.

| Public allocation | Marked | Parked | Vacant |
|---|---:|---:|---:|
| Ordinary near row | 13 | 5 | 8 |
| Ordinary far row | 23 | 7 | 16 |
| ACCESS | 2 | 0 | 2 |
| PICKUP 03 and 06 | 2 | 2 | 0 |
| Total | 40 | 14 | 26 |

**39 of 40** centers fit a stationary [2.46 × 4.34 m motor box](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L162-L166) clear of nonvehicle solids. This includes all 26 vacant positions. The car at (20,−6.84) starts at x 18.77, inside the [return rail](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L459-L480) extending to 18.95. Its body overlaps the return box too. Either remove the car and convert this bay to a cart apron (39 public marks), or move the motor center to x 20.50 and repaint between 19.05 and 21.93. The latter leaves just 0.21 m per side inside the new paint. Test doors and turning before counting it. At both outer ends the rail clips the last paint lines at x −76 and +28 in both rows. No dynamic parking or accessibility certification follows from this count.

**Wayfinding.** Two double-sided pickup headers face drivers with PICKUP and show numbers on the reverse. Two one-sided [ACCESS signs](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L434-L457) flank a nominal 3.20 m shared transfer aisle. One two-sided road CARTS sign serves three parked carts. [Luna Line](../../art-source/shelf-atlas/display-lab/floor/arrival-links.js#L15-L47) has one two-sided wayfinder and one [shelter](../../art-source/shelf-atlas/display-lab/floor/arrival-links.js#L81-L120) with two cart baskets, two CARTS faces and one FAMILY face. These are seven public pickup, access, cart and direction assemblies. Count the separate ORBIT / 07 portal once. Its [road limit](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L386-L403) is solid. The [single moored cabin](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L483-L517) has **zero independent fly-in parking spaces**. The entrance medallion and road dashes allocate no additional parking or protected drop-off.

## Walk in, then trace the return

Station coordinates below are (x,z) in metres. All exterior traces end at (0,1.60) through the 4.30 m door. I measured the minimum distance from the entire orthogonal centerline to [buildFloor().world.solids](../../art-source/shelf-atlas/display-lab/floor/plan.js#L87-L115) intersecting heights 0.05–1.80 m, including segment endpoints. Reverse travel gives the same static distances. They exclude moving carts.

| Start and turns before the door | Length | Closest solid |
|---|---:|---:|
| Cabin apron (0,−34.50), straight along x 0 | 36.10 | 1.02 |
| Same, detour at z −32.48 to x 2.60 and back | 41.30 | 0.85 |
| Far west (−76,−28.50), then x 0 | 106.10 | 1.06 |
| Far east (28,−28.50), then x 0 | 58.10 | 1.06 |
| ACCESS aisle (9.60,−6.84), z −1.64, then x 0 | 18.04 | 1.14 |
| Road cart mouth (17.50,−5.70), z −1.45, then x 0 | 24.80 | 0.88 |
| Near east (28,−2.86), x 26, z −1.64, then x 0 | 32.46 | 0.90 |
| Near west (−76,−1.64), x −31, z −2.91, x −26, z −1.64, then x 0 | 81.78 | 0.95 |

Use the same mouth for each return. The road corral opens toward the sidewalk. Its closed end backs onto traffic. The Luna baskets face west. A 0.90 × 1.52 m buffered cart staged at the road mark along z leaves 0.12 m to the return box. At Luna along x it leaves 0.09 m to the shelter and about 0.09 m to the nearest buffered moving sweep. Take turns there. These are handoff probes only. [C changes eye height](../../art-source/shelf-atlas/display-lab/floor/play.js#L629-L637) and the parked carts are scenery.

The [1.90 m far walk](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L207-L224) ends at x −2.77. East of the central guide the same path is physically open but unmarked. Continue the strip from x 2.77 to 29 at z −28.50. Also mark the east turret detour. Its center has to swing closer to the cars than the painted ACCESS guide. Do not thread a family between adjacent parked cars. Two 2.46 m vehicles at 4 m pitch leave just 1.54 m.

## Where a stop matters

The [eight zebra bars](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L406-L420) mark 3.50 m. Opposing [cart circuits](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js#L42-L61) run at x ±1.13. A 0.70 × 1.20 m cart with 0.10 m side and 0.16 m end buffers leaves 1.36 m between tracks. Test a family using 1.40 m sideways with a child alongside, 0.90 m in single file, plus a separate stationary 1.20 × 0.70 m party.

- **At the crossing**, the family alone overlaps the buffers by 40 mm. A stopped party in the middle leaves no passing route there. First try single file and a wait mark at (−2.75,−29.95), clear of the lamp by 0.31 m and the nearest moving sweep by 0.57 m. Alternatively trial x ±1.23 on the straight zebra section to gain 0.20 m in the middle, still within the paint. Recheck both transitions before moving any tracks.
- **At Tanglefin**, move the stopped party from the 1.90 m walk to (−19,−30.15). The original 1.90 m cannot take 0.70 + 1.40 m abreast. The proposed pause leaves 0.60 m between the family edge and party and 0.36 m to the rail. **At the road return**, park the party at (14.50,−2.70). The family following z −1.64 has only 10 mm to spare. Shift to z −1.45 for 0.20 m. Keep the ACCESS transfer aisle clear.
- **At pickup**, follow the [13.51 m brass pedestrian guide](../../art-source/shelf-atlas/display-lab/floor/counter-walk.js#L1-L6) from the threshold, crossing the outgoing checkout stream at (−4,2.62). Its endpoint at (−8.85,1.54) leaves just 0.45 m to the counter. Try a single cart parallel to x at (−3.20,4.77) before the guide turns toward the counter. It clears Bolt Crew by 0.125 m and both moving sweeps by over 1.12 m. Test the parking maneuver and nearby display views first. The [Bay 03 interaction](../../art-source/shelf-atlas/display-lab/floor/plan.js#L29-L34) is at (−6.7,1.1) inside, distinct from the parked vehicle.

## Checkout stress check

Keep [Express 01 and Family 02](../../art-source/shelf-atlas/display-lab/floor/checkout.js#L7-L16) entering from +z. Both return along z 2.62 to x −1.13, turn near Luna at z −33.50, and come back along x +1.13 to z 15.69. The measured loops are 121.44 / 112.75 m. Sampling oriented cart boxes every 10 mm gives minimum physical separating-axis margins of 106 / 250 mm against static solids. Preserve the rolling turns. These numbers do not allow an independent family to bypass the queue.

I started fresh [shopperFlow](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js#L165-L217) instances with 11 carts. At 60 Hz for 120 s, hold one player still from the start at y 0, then remove them after 30 or 120 s. Count completed services including the two in progress at startup.

| Player position | 30 s pause | Held 120 s |
|---|---:|---:|
| No player, or center (0,−16) | 17 | 17 |
| On inbound track (1.13,−16) | 17 | 8 |
| On pickup crossing (−4,2.62) | 13 | 9 |
| Each of three proposed waiting marks, tested separately | 17 | 17 |

All 11 carts were stationary at the end of both sustained obstruction runs. Prioritize the pickup crossing. The flow test uses one standard player. The larger party boxes were separate geometry checks against buffered circuits sampled every 5 mm. Neither test simulates returning a controllable cart, opening vehicle doors or moving road traffic.
