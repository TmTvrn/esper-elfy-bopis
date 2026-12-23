# Let the line pass before crossing

**Try C1 with one cart at the hold. Test C3 if a second waiting cart is essential.** Give people on foot a separate crossing so they can pay while the queues are parked. These checks use [the upstream plan](https://github.com/TmTvrn/esper-elfy-bopis/blob/64b99b19/docs/plans/wonder-wheel-floor-redesign.md#L310-L316) and [the existing simulation](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js#L143-L203) on 6026f1be. Both release rules are proposals.

**Follow-up** · [Move both C1 stops](upstream-test.md) and [widen the crossing check](upstream-rolling.md) before testing rolling carts. This first pass establishes where a shopper can pay.

## On foot with a basket

From C1 at (−7.33,19.25) or C3 at (−7.33,21.35), walk via (−7.33,17.20) to **(−9.60,17.20)**. Cross to **(−9.60,14.40)**. Continue to (−9.60,11.40), then **(−10.20,10.42) for Express 01** or **(−8.75,10.42) for Family 02**. At yaw 0 and pitch −0.354, check [the register](../../art-source/shelf-atlas/display-lab/floor/shop.js#L110), pay for Quantum Cookies and Licoria, pause two seconds and retrace the path. Require the same two IDs and $5 total on the receipt and an empty basket.

**Yield before crossing in either direction.** Wait until no original cart center is in x −11.10…−6.50, z 14.40…16.80. Test a flush envelope that opens when the crossing clears, with literal WAIT and CROSS cues. Keep carts off the pedestrian mark at z 14.40. A visitor there preserved 5 Express and 6 Family completions in 90 seconds. One parked cart left 2 and 3.

| Walking study, initial Express x −10.45 | C1 round trips | C3 round trips | Longest successful trip, C1 / C3 |
|---|---:|---:|---:|
| Walk immediately | 348 / 366 | 354 / 366 | 11.08 / 11.55 s |
| Yield, walk 3.25 m/s | 366 / 366 | 366 / 366 | 13.15 / 14.48 s |
| Yield, precision 1.15 m/s | 366 / 366 | 366 / 366 | 25.77 / 29.27 s |
| Yield, run 6.50 m/s | 366 / 366 | 366 / 366 | 9.65 / 9.73 s |

Without a wait, departures at seconds 8, 9 or 19 from C1 and 8 or 18 from C3 stopped at z 16.3875 while the cart also yielded. With the wait all 2,196 moving trials kept 5 / 6. The wait added at most 3.99 s. All four route and till pairs also passed with the [queues parked for reduced motion](../../art-source/shelf-atlas/display-lab/floor/shopper-parade.js#L108-L113). A centerline approach behind parked Express carts stopped short of the prompt.

**Reproduce.** Start fresh for every integer launch time 0…60 s and each till. Run normal traffic, then park carts at the bypass x −8.85 at the starting z, at the applicable hold below and at x −10.40 for C3 at the starting z. Finally keep those stops and extend both initial services by 20 s. Use [MovementSystem](../../archive/gray-store/src/game/systems/movement-system.js) toward each waypoint with current solids and the proposed rack, then avoidShoppers and shopperFlow at 60 Hz for 90 s. Limit each movement step to remaining distance divided by speed. Compare [basket](../../art-source/shelf-atlas/display-lab/floor/shop.js#L5) tickets before and after payment.

## One cart joining Express

(−12,15.69) is a control point. The [1.83 m quadratic turn](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js#L51-L81) starts at (−10.17,15.69), passes (−11.5425,15.2325) and first points straight down −z at **(−12,13.86)**. Join there, 5.408 m before the scanner.

- **C1** · From (−10.90,17.20) facing −x, turn on a 1.10 m radius about (−10.90,16.10) to (−12,16.10), then go straight.
- **C3** · From (−11.84,17.20), try x = −11.84 − 0.16 t²(3 − 2t) and z = 17.20 − 1.51 t for t from 0 to 1. Continue straight.

Add one kind-0 cart at rest at the hold. Transfer to the Express path at the join. Immediate release stalled C1 at seconds 9, 10, 19 and 20, and C3 at 10, 20 and 21. At 10 s both left only 2 / 5 original services.

**Keep the waiting cart present until the last 19.408 m before the scanner are clear.** Measure along Express from 14 m before the join. A cart already in service has wrapped to distance zero. Test the same 61 launches with normal traffic, initial Express, Family or both services extended 20 s, then normal service with the browse, bypass and C3 queue positions occupied. Both routes delivered 305 / 305 extra services and kept 5 / 6 originals. The wait reached 28.10 s normally and 40.18 s with delayed Express. Against all other carts from the hold through service, minimum four-axis separation of the 0.90 × 1.52 m buffers was 507 mm for C1 and 223 mm for C3.

## When both arrive together

**Move the Express standing point 250 mm toward the middle.** With a walker at the original point and the C3 cart launched at second 57, cart 9 closed to 1.47 m behind the paying cart, losing 50 mm of buffer. Both payments still completed. Start both parties together in the three walking states above, replacing the hold with the arriving cart. With parked carts and normal service also offset cart arrival by ±6 s, clamped to 0…60.

At x −10.20 all 610 Express trials regained the 507 / 223 mm margins. All 602 repeats on every 60 Hz tick from 55 to 60 s with parked carts and simultaneous departures passed too. Both pads selected the right register for all 216 combinations of x and z offsets −100, 0 or +100 mm, yaw −0.26, 0 or +0.26 and pitch −0.45, −0.354, 0 or +0.22 rad.

An extra cart 1.80 m behind C1 at (−9.10,17.20) blocked all six walks at x −8.09. Behind C3 at (−11.84,19.00) it let all six through. Test times were 0, 8, 10, 19, 20 and 57 s with parked carts and the revised 01 stop.

In a five-minute stress test, refill the hold after each join and keep admitted carts circulating. C1 finished five new parties and C3 six in 90 s. But C3 then went 118 s between releases. By five minutes just seven and eight distinct new parties respectively had paid. Both retained 17 / 21 original services. Model actual departures, overtaking and the downstream turn before sizing a permanent queue.
