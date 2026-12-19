# Star Post · what happens after the first 90 seconds?

**Start with C1b and one invitation every 48 seconds.** If the shared shelf needs two waiting places, test C3 at one invitation every 30 seconds. A flush postal flag can invite the next party while everyone else keeps browsing. Keep the walking crossing clear. The shelf cannot absorb a third waiting cart.

The short trial here starts at the hold. For a start at the shelf, use [the walking signal](upstream-rolling.md). For the longer alternative, use [the loop around the posts](upstream-test.md).

## Twelve minutes of arrivals

In 48 trials per layout, no regularly spaced arrival at these rates needed another waiting space. The original eleven carts matched their paired controls at 90 seconds, six minutes and twelve minutes. Each run finished the twelve-minute window with 40 Express and 48 Family services. All 2,208 walks paid the correct $5 basket at the requested till and returned.

| Extra parties only, summed over 48 runs | C1b · one place | C3 · two places |
|---|---:|---:|
| Arrivals per run | 15 | 24 |
| Payments by minute 6 | 345 | 546 |
| Payments by minute 12 | 695 / 720 | 1,098 / 1,152 |
| Exits by minute 12 | 690 / 720 | 1,091 / 1,152 |
| Last exit after arrivals ended | 25.3 s | 45.0 s |
| Time from invitation to release, 95th percentile / worst | 27.45 / 40.18 s | 35.52 / 51.95 s |
| Smallest separation from another buffered cart through exit | 142 mm | 213 mm |

**Check for an open space before inviting anyone.** Repeat the 48 trials with the same number of invitations, shortening the first gap by eight seconds and lengthening the next by eight, then repeating. At C1b, alternating 40 and 56 seconds left 15 of 720 parties waiting up to 3.97 s outside the hold. All six affected runs started at second zero with Express delayed. C3 absorbed all 1,152 at alternating 22 and 38 seconds.

With unrestricted arrivals, both the original C1 and the shelf moved back 300 mm with its hold unchanged gave 40 extra payments but reduced Express to 39. Moving **both** the shelf and hold restored 40 / 48 and delivered 44 new payments. C3 delivered 47. Those totals assume a fresh supply of parties outside the test area.

**Keep the original transaction times.** A speed-based release with a 4.2 s extra transaction cut the worst C1b wait in the default stress test from 44.2 to 27.4 s. Delaying both initial services by 20 s then cost one original Express completion. In a separate 12-case screen with the recommended rule below, C1b invitations every 42 s left three parties waiting outside the space. C3 every 24 s left six. At that rate, waiting for the leader to reach Express before advancing the second cart left nine.

## Reproduce the trial

- **C1b** · Set both browse and pass stops at z 19.55, rack z 18.80–20.30. Admit one cart at (−10.90,17.50) facing −x. Turn at radius 1.10 m about (−10.90,16.40) and follow x −12 to the [actual Express join](upstream-flow.md#one-cart-joining-express). Refill only after that join. Park a cart at (−8.85,19.55).
- **C3** · Start at (−10.40,24.15) toward −z. Two opposite 1.10 m arcs, each turning through acos(1 − 1.44/2.20), bring the cart to x −11.84. Stop at z 19.00, then move to z 17.20 when clear. Allow that move 0.50 s after the previous release. The first 5.765 m clear Gloop Lab by 256 mm. Keep the bypass stop occupied at (−8.85,21.35).
- **Release** · Use [shopperFlow](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js#L165-L203) at 60 Hz. Require the last 19.408, 19.908 or 20.408 m of Express clear for incoming kinds 0, 1 or 2 respectively. After 4.6 s at the scanner, let each added cart follow Express past the front crossing. Retire it at z ≤ −1.60. Let all eleven originals circulate. Sample the 0.90 × 1.52 m buffers on both pairs of axes each tick.
- **Vary demand** · Combine start offsets of 0, ¼, ½ and ¾ of the interval with a 20 s initial delay on neither till, 01, 02 or both. Use three repeating kind sequences, 0 alone, 0–1–2 and 2–1–0. Repeat without extra carts. Start [walkers](upstream-flow.md#on-foot-with-a-basket) every 32 s, alternating normal and precision pace and the two payment pads. For trial i = 0…47, change offset fastest, delay next and kind sequence last. Walkers begin at (3i mod 13) seconds, starting at 02 for odd delay indices. Allow two minutes to clear.
- **Limits** · C1b starts at its hold. C3 includes its approach. Both use the existing departure curve. The cart-to-cart margins exclude fixtures, the separate counter-corner conflict, a second wave at the exterior door and simultaneous arrivals. Retest those before opening the line.
