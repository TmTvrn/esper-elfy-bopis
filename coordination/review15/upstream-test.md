# Star Post · one shelf beside the Wheel

**Start with six makers at one shared counter.** Give the walking shopper priority. Let one cart wait beside the crossing while the next shopper browses. A postbox flag can turn from WAIT to CROSS as the lane clears. Keep its lettering and motion visible from both heights. Leave both play areas and the two existing payment lanes in place.

![Six makers and a single hold on the left. A longer shared shelf with a loop around two posts on the right.](upstream-test.svg)

These are two alternative trials on [6026f1be](https://github.com/TmTvrn/esper-elfy-bopis/tree/6026f1be), following [Neon’s upstream proposal](https://github.com/TmTvrn/esper-elfy-bopis/blob/64b99b19/docs/plans/wonder-wheel-floor-redesign.md#L310-L316). They use the same 0.90 × 1.52 m buffered cart. The diagram shows a metre grid in each panel. Positive z goes down. All quoted margins are sampled on separating axes.

## A · Move both the shelf and the waiting place

The original C1 turn square at x −8.65…−6.25, z 16.10…18.50 intersects the Express buffer by 40 mm and Family by 152 mm at their closest passes. **Slide the shelf and hold 300 mm toward increasing z.** The revised square leaves 260 and 148 mm. Set the two 2.40 m squares on x −7.45 at z 17.60 and 21.50. Face the shelf west at x −6.25…−5.80, z 18.80…20.30. Use the [six real dry makers](revised.md).

* Browse at x −7.33 or pass at −8.85. Both stops are at z 19.55. From z 22.05 go toward −z. Round the corners at (x,17.50) and (−12,17.50) with 1.10 m tangent arcs. Hold at (−10.90,17.50) facing west. Join Express at **(−12,13.86)**. The point at z 15.69 controls a curve.
* At 1 mm intervals or finer the two paths measured 11.916 and 10.396 m, with 11,918 and 10,398 poses. The smallest post and shelf gaps were 420 and 454 mm. Parking one cart in the other lane left 620 and 444 mm respectively. Turn one cart at a time.
* **Test [the two-way walking signal](upstream-rolling.md) first.** It replaces the narrower rectangle in the [initial payment study](upstream-flow.md). A cart on the way to the hold can trap someone walking back. In 96 paired twelve-minute tests with invitations every 48 seconds, all 1,440 extra carts left and all 2,208 walkers paid $5 and returned. The signal deferred 585 invitations by up to 14.62 seconds.

## B · Make a return lane around the posts

The [long shelf](checkout.md) is a capacity test. It gives **50 dry positions** across three levels, 16 + 18 + 16. Six have verified makers and 44 are placeholders. To try [49 dry makers plus Sunpogo](https://github.com/TmTvrn/esper-elfy-bopis/blob/64b99b19/docs/plans/wonder-wheel-floor-redesign.md#7-pre-refactor-live-geometry-verification-addendum-6026f1be), leave one dry position free and measure the cooler separately. Use the same price and pack within each position. Keep the play areas.

The plain 6.80 × 9.30 m rectangle at x −12.60…−5.80, z 16.40…25.70 covers 0.4356 and 0.0198 m² of the two posts and 0.102 m² of Gloop Lab. Reserve the following **59.688 m²** around them. The approach to the registers and front wait at z 17.20 are additional space.

| Piece | x interval | z interval |
|---|---|---|
| Middle with west-facing rack at x −6.25…−5.80 | −12.60…−5.80 | 21.06…25.56 |
| Ends, including 2.40 m turns at x −8.55…−6.15 | −10.35…−5.80 | 18.66…21.06 and 25.56…27.96 |
| Single file past first post | −12.39…−11.29 | 18.66…21.06 |
| Single file past second post | −12.60…−11.23 | 25.56…26.46 |
| Turn behind second post | −12.60…−10.35 | 26.46…27.96 |

The back of the shelf leaves 150 mm to the Wheel. Starting at z 17.20 on x −7.33 or −9.45, go to z 26.10. Use two tangent 90° arcs of radius 1.10 m connected by a straight run along z 27.20. Return on x −11.84 to z 17.20. Going around at z 27.10 instead clipped the reserve at the second post. At 27.20 the paths clear both posts by at least 197 mm, Gloop by 256 mm and a parked cart at Aster Duet (−10.85,29.50) by 914 mm. The full geometric paths measured 23.566 and 21.446 m, with 23,568 and 21,448 poses.

**Try an invitation every 36 seconds.** Repeat the [48 demand profiles](upstream-rush.md#reproduce-the-trial) for each lane with the departure below and C3 stops at z 19 and 17.20. Advance after a half-second gap. Start inside the aisle facing +z. From (−7.33,23.31) park the other cart at (−9.45,24.81) and start walkers at (−7.33,21.81). From (−9.45,20) park at (−7.33,24.81) and walk from (−7.33,23.31). Walk via (−7.33,17.20) and use the widened crossing.

| Per lane over 48 runs | Browse | Pass |
|---|---:|---:|
| Invitations delayed at 30 s spacing | 5 / 1,152 | 5 / 1,152 |
| Invitations delayed at 36 s spacing | 0 / 960 | 0 / 960 |
| Paid by minute 12 at 36 s | 905 | 905 |
| Exited by minute 12 at 36 s | 902 | 901 |

At 30 seconds the longest deferral was 2.18 seconds. At 36 seconds all 1,920 carts left by 762.49 s and all 2,208 walking trips returned. Extra carts kept at least 280 mm between buffers and walkers kept 150 mm beyond them. Original services matched the paired controls at 90 s, 6 min and 12 min, ending at 40 Express and 48 Family. These tests start within the aisle. Check inbound traffic, children alongside carts, several walkers, stocking and actual pack selection before committing space.

## After paying

**Ease away from the till earlier.** The current Express cart body clears the till by 106 mm. The extra safety margin overlaps it by 59 mm. Test two bends between (−11.30,8.62) and (−12.16,5.10). Keep the [existing path](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js#L51-L81) beyond both ends. Use control points (−11.30,z₁) and (−12.16,z₂). Cut the following distances along each adjoining segment and connect each pair of cuts by a quadratic through its control point. The second cut stays at 0.49 m.

| Trial | z₁ | First cut | z₂ | Buffered till gap | Post gap |
|---|---:|---:|---:|---:|---:|
| Current | 7.94 | 0.33 | 6.98 | −59 mm | 580 mm |
| Longer first bend | 7.94 | 0.66 | 6.98 | 18 mm | 572 mm |
| Later second bend | 7.94 | 0.66 | 5.80 | 75 mm | 271 mm |
| Move both | 7.80 | 0.78 | 5.85 | 81 mm | 230 mm |
| **Balanced** | **7.28** | **1.33** | **5.61** | **102 mm** | **102 mm** |

With 32 subdivisions per bend, interpolate position and renormalize the tangent at steps no larger than 0.10 mm. The balanced path takes 3.660 m and 36,605 poses. Its 0.70 × 1.20 m body clears the till by 220 mm. The incoming gap by Cozy remains a separate concern.

Repeat the [short trials](upstream-flow.md) for C1b on each departure. Both current and balanced passed 610 combined cart and walker runs, 1,098 walks at three speeds and two reduced-motion cases apiece. Replaying the [rush profiles](upstream-rush.md) on the balanced route from the C1b hold and C3 approach preserved all three original service counts. All 1,872 added carts left by 763.27 s. Repeat the [front door timing check](arrival-turn.md) before combining the two changes.
