# One cart through the front doors

**Keep the Luna tracks at x ±1.13 m. Wait beside the source, then turn early inside.** One cart can reach the proposed [pickup bay](arrival-walk.md) in a timed trial. The same trip fails with arbitrary departures. The bay is single occupancy. This tests a future controllable cart on 6026f1be. Both parked fleets are scenery.

![Measured pickup turn, shopper sweeps and failed family stop](arrival-turn.svg)

## Repeat the sweep

Use a centered 0.90 × 1.52 m rectangle including 0.10 m side and 0.16 m end buffers, aligned to the tangent at 1 m/s. Coordinates are (x,z) in metres. Round each right-angle corner with a tangent quarter-circle of radius 1 m except the last one.

- **[Luna](../../art-source/shelf-atlas/display-lab/floor/arrival-links.js#L81-L120)** starts west at (2.60,−31.987) store-side or (2.60,−32.973) cabin-side. Hold there. Aim for x 0 at that same z, then enter along x 0.
- **[Road return](../../art-source/shelf-atlas/display-lab/floor/arrival.js#L459-L481)** starts at (17.50,−5.70). Aim through (17.50,−1.45) and (0,−1.45). Hold at (2.821,−1.45), 18.50 s into the trip. This keeps 0.48 m to the moving sweep.
- **All three** pass the 4.30 m doorway on x 0. Start the west turn at (0,3.27), radius 1.50 m about (−1.50,3.27), then follow z 4.77 to x −3.20.

I tested separating axes against 542 [floor solids](../../art-source/shelf-atlas/display-lab/floor/plan.js#L87-L115) at 1 mm travel steps. Both Luna starts leave 90 mm to the shelter. Road starts with 120 mm to the return. The final bay leaves 105 mm on the separating axis to Bolt Crew, equivalent to about 125 mm corner distance. From four metres beyond each hold to the bay, 10 mm samples against both complete [shopper circuits](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js#L42-L99) leave at least 87 mm regardless of phase. A 4 mm check on the shared exit bend gives −16, +43 and +87 mm at radii 0.60, 1 and 1.50 m respectively.

## Crossing test

Replay the stock [11 shoppers](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js#L165-L217) at 60 Hz for 360 s with no player. Start each trip independently every half second from 0 to 299.5 s. At the hold, compare the next 240 moving cart poses frame by frame to the 11 shoppers. If any separation falls below 80 mm, slide departure one tick and retry. All 1,800 trials found a window. Ungated overlaps below count trips with negative clearance in the first four seconds after the hold.

| Source | Travel | Ungated overlaps | Median delay | 95th percentile | Worst |
|---|---:|---:|---:|---:|---:|
| Luna store-side | 41.48 m | 237 / 600 | 0.42 s | 8.76 s | 13.72 s |
| Luna cabin-side | 42.47 m | 295 / 600 | 0.96 s | 13.92 s | 18.12 s |
| Road | 29.67 m | 227 / 600 | 0.45 s | 5.87 s | 9.32 s |

For each source I reran the first, longest-wait and deepest ungated conflict with the timed release and a ground-level player at the probe center through parking, held there until 360 s. All nine matched every shopper x,z frame exactly and finished 44 services each, preserving Express 4.6 s and Family 6.8 s. This uses the current till curve. Retest if its timing changes. The four-second forecast assumes known motion, instantaneous starts and no new obstructions. A live gate would need to recheck occupancy and include braking.

## Where a second cart fails

Simultaneous Luna starts at t 0 overlap by 720 mm on the merge. In one 60 Hz trial, releasing store-side first and cabin-side at t 2 s left 86 mm minimum between carts and at least 109 mm to the recorded shoppers. Stop the second at (−1.50,4.77). Its buffer ends 180 mm behind the first, trapping it. Keep the second at source unless withdrawal order is controlled. Reversing shares static clearance but needs its own timed crossing.

A 1.20 × 0.70 m party at (−1,3.90) overlaps the turn by 423 mm. At (−3.20,3.90) they clear the parked cart by 70 mm but occupy the [walking guide](../../art-source/shelf-atlas/display-lab/floor/counter-walk.js#L1-L6). Keep this guide free. Reserve the bay and yield to pedestrians before entering the shared turn. The separate walk to the counter still crosses checkout traffic at (−4,2.62). No result covers retrieving a display cart, an accompanying driver behind the buffer, a child alongside or dynamic road vehicles.
