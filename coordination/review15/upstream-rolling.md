# C1b · take turns at the shelf

**Give the next cart a turn only when the walking route is clear.** A normal walker leaving at second 0 and a browse cart starting at second 12 met head-on at x −7.33. Both stayed stuck for the rest of a 120 s run. The original checkouts still logged 5 Express and 6 Family services by second 90. With the rule below, the walker returned at 13.95 s, the cart rolled at 13.97 s and both finished.

## How the signal works

1. **Walking to checkout.** Wait at (−7.33,20.85), 1.30 m behind the browse stop. If a cart is already rolling to the hold, let it finish. Walk via (−7.33,17.20) to (−9.60,17.20). Before crossing to (−9.60,14.40), wait for the rectangle x −11.10…−5.45, z 14.40…16.80 to contain no cart centers. At the far edge let the next cart roll. Continue to [either payment pad](upstream-flow.md#on-foot-with-a-basket).
2. **Walking back.** At (−9.60,14.40) wait for any rolling cart to reach the hold and for the same rectangle to clear. Keep the cart signal closed from this request through the return to (−7.33,20.85). Pedestrians win ties in both directions.
3. **Rolling to the hold.** Check that the previous cart has joined Express and the walking signal allows a start. From x −7.33 or −8.85 at z 19.55, roll toward −z to 18.60. Turn 90° on a 1.10 m radius toward −x. Follow z 17.50 to (−10.90,17.50), stop, then use the [Express release rule](upstream-rush.md#reproduce-the-trial). A cart stopped here leaves the walking route open.

## What the paired tests found

Use the [rush study](upstream-rush.md#reproduce-the-trial) settings with the balanced departure through control points (−11.30,7.28) and (−12.16,5.61), cutting 1.33 m then 0.49 m. Keep the bypass occupied when testing the browse start. Leave the browse lane available for walkers when testing the bypass start. Compare each run to the same setup without extra rolling carts. Request a cart every 48 s and a walking trip every 32 s. Defer invitations until safe. Only one cart can approach the hold and one pedestrian can make the trip at a time.

| 48 twelve-minute runs per start | Browse | Bypass |
|---|---:|---:|
| Deferred cart invitations out of 720 | 292 | 293 |
| Longest deferral | 14.62 s | 14.62 s |
| Paid / exited by minute 12 | 688 / 686 | 688 / 686 |
| Last exit after minute 12 | 43.68 s | 25.10 s |
| Minimum extra-cart separation from another buffered cart | 313 mm | 254 mm |

All 96 pairs matched the original services at 90 s, 6 min and 12 min, finishing with 40 / 48. Every added cart exited. All 2,208 walkers paid the correct $5 basket and returned without a blocked stride. The longest trip took 38.37 s and delayed the next walker by 6.38 s. Walkers kept at least 150 mm beyond the cart buffers. Ending the check at x −6.50 instead let a precision walker enter an original cart’s buffer by 1 mm even in the control. Extending to −5.30 raised the longest total wait for original traffic per trip from 9.58 to 14.75 s.

**Check both signals.** With the bypass cart at second 0, letting a walker enter at second 1 trapped both. With a precision walker at second 0 and a browse cart at second 16, skipping the return check against the rolling cart lost 31 mm of buffer. Skipping the check against original traffic on the outward crossing at a normal walk starting at second 8 cut 90 s services to 2 / 4. With both checks in place, every replay delivered 5 / 6, a paid return walk and a cart exit. Still test inbound traffic behind the shelf and multiple walkers before inviting a live queue.
