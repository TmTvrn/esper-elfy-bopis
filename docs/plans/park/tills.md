# Star Post · the turn after payment

**Keep both lanes and shorten the west foot of the entrance arch.** The [live Express route](../../../art-source/shelf-atlas/display-lab/floor/shopper-route.js) already cuts 0.33 m off the first bend. That setting reproduces the 59 mm overlap in the [earlier trial](../../../coordination/review15/upstream-test.md#after-paying). The cart body clears the till by 106 mm. Farther along, the first P0 proposal catches the **body** of a departing cart from either lane by 295 mm.

## What to change

| Sampled margin in mm, including buffers | First proposal | Recommended |
| --- | ---: | ---: |
| Express arriving beside Cozy Construct | 72 | 130 |
| Express leaving the till | −59 | 102 |
| Express leaving beside the column at z 6 | 580 | 102 |
| Family passing the till | 150 | 150 |
| Both departures at P0 west | −395 | 114 |

- **Express.** Shift the incoming controls at z 15.69 and 12.02 from x −12 to −11.90. Keep cuts 1.83 and 0.47 m. From the reader at (−11.30, 8.62), take the earlier study’s balanced bends through (−11.30, 7.28) and (−12.16, 5.61), cutting 1.33 and 0.49 m. Rejoin the unchanged front walk. The bare body clears the till by 220 mm.
- **Door.** Keep the east jamb. End the west floor contact at z 1.20 instead of 2.30, retaining x −2.15…−1.70. Carry the longer silhouette overhead. Keep trim out of the **3.40 m** opening. Both carts take the same exit after (−5.45, 2.62). Opposing traffic at x +1.13 clears fixed objects by 120 mm through the doorway. A person walking straight on x 0 has 430 mm to incoming and 309 mm to departing buffers.
- **Full-height alternative.** To keep both long jambs, shift the shared cart track from z 2.62 to 2.87 and reduce the cut at (−1.13, 2.87) from 1.58 to 0.70 m. Both exits then clear the west jamb by 105 mm. This leaves just 92 mm to someone on the straight [counter walk](../../../art-source/shelf-atlas/display-lab/floor/counter-walk.js) at z 3.90. The shorter foot leaves 459 mm and keeps the original crossing alignment.

## One rolling cart at the rack

From z 22.05 head toward decreasing z. At the [C1 rack](checkout.md), test an Express cart at x −9.15 and a Family cart at −7.65. Let one proceed while the other stays beside the rack at z 19.40. Leave the walking line free when someone is browsing on foot.

| Feed | Controls before joining the lanes | Minimum fixed gap |
| --- | --- | ---: |
| Express | (−9.15, 15.69), cut 0.90, then the revised Express approach | 130 mm |
| Family | (−7.65, 18.10) then (−7.90, 16.50), cut 0.50 at each | 150 mm |

The parked and rolling carts stay 1.50 m apart at their centres with 600 mm between buffers. The Family cart leaves 300 mm to a stationary visitor at the spring seat (−6.65, 20), or 90 mm to a 0.90 × 1.30 m companion space there. **Pause for anyone rising or turning.** The old walking hold at (−9.60, 17.20) overlaps the new Express approach by 250 mm. Move it to **(−10, 17.40)** for 150 mm clear.

Meter **three carts per lane including the reader**, at path distances 0, 1.80 and 3.60 m behind it. The parked buffers clear each other by at least 158 mm. The last edges reach z 12.942 and 12.980. A fourth would reach 14.660 and 14.784, past the z 13.68 limit. The closest gap for two carts following 1.80 m apart through the local bends is 61 mm. Preserve that path spacing in the trial. The live 1.47 m centre rule alone allows 50 mm of overlapping buffer on a straight.

Give pedestrians priority in both directions. Reserve the crossing at z 15.69 before leaving the hold and stop both queues. Walk from (−8.95, 19.40) via (−8.95, 17.40), the hold, (−10, 14.80), (−9.60, 14.40) and (−9.60, 11.40) to z 10.42. The [register test](../../../art-source/shelf-atlas/display-lab/floor/shop.js) selects 01 at x −10.20 or 02 at −8.75 with yaw 0 and pitch −0.354. Retracing this walk beside six parked carts leaves 154 mm to fixed objects and 400 / 150 mm to the queues.

## Reproduce

Run `node docs/plans/park/check-tills.mjs` with Node 24. The [test](check-tills.mjs) uses the route builder’s 32-step quadratic bends, sampling position and heading every millimetre through z −4 outside. It checks the 0.70 × 1.20 m body, 0.90 × 1.52 m buffer and 0.50 m square player against [draft collision boxes](sketch.mjs) intersecting y 0…1.80. Positive gaps are separating-axis margins, rounded to mm. The following test moves the leader from 3.60 m before to 2 m after the reader. The straight incoming and pedestrian strips cover z −4…4.

These are sampled geometry checks. Test live braking, merge timing, the crossing at x −4, people moving together, low decorations and the final cold fixtures separately. No game routes or checkout interactions change here.
