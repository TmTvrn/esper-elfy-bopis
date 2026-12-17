# New shop and service stops at d9d0ba8

Reviewer 2 (visitor trip). This is a read-only review of `codex/wonder-shift` at d9d0ba8, served on port 5207 from shift7. Jawbox is skipped; another reviewer covers it.

**Method.**

- **Node walk.** For each stop I ran the floor's own `floorPlanner` from the nearest lift or ramp landing, then walked it with the `pickup-walk.js` guide through the game's `CollisionWorld`.
- **Corridor width.** Rays were cast both ways perpendicular to the path every 0.25 m.
- **Look point.** At each stop I took the spot where a family stops, 1.7–1.8 m from the display face, and cast along the look axis to get the aisle width.
- **Parked family.** I assumed an adult with a 70 × 120 cm cart parked beside them, filling about 0.6 m beyond the look point.
- **Traffic.** Traffic tests drive the real `shopperFlow()` and `avoidShoppers()`, starting at 60 points between 20 and 256 s into the cycle with a 20 s limit.
- **Renders.** Four 1280 × 720 stills at cart height, under the lock: `/tmp/claude-0/s/188646723268/scratchpad/r7/s-{picnic,replay,dreams,bay40}_eye_cart.png`.
- **Scripts:** `r7/stops.mjs`, `r7/sweepz.mjs` and `r7/z32.mjs`.

**Moving traffic stays on 01.** The Star Post carts run only on 01, and `avoidShoppers` ignores a player at y ≥ 1.66 (`shopper-route.js`). So every walk below that starts on 02 or 03 is identical with and without traffic. [V]

The 01 leg from the door to the Lantern Lift and back runs through the inbound cart stream at x 1.13:

- **door → lift, 01:** 0/60 stuck. 7/60 held for at most 1.1 s; mean 4.5 s.
- **lift → door, 01:** 0/60 stuck. 6/60 held for at most 1.1 s. [V]

## The four stops

| Stop (look point) | From | Path, walk time | Narrowest corridor on the route | Aisle at the stop, and passing width with a family and cart parked | Signage (cart-height still) | Stall |
|---|---|---|---|---|---|---|
| **Chimepuff Picnic, Tirri family** (5760602): look point (−0.2, 4.6) on 02, facing the tables | Lantern Lift landing on 02 (6.35, 4.9) | 6.6 m, 2.0 s | 3.90 m at (2.9, 4.7) when empty. **2.43 m** with the parked carts and the queue in place (`terrace.test.mjs`). | Strip from the queue edge (z 3.50) to the rail face (z 5.93). A family stopping at the strip edge fills about 3.5–4.85, leaving **1.08 m**. That passes a 0.70 m cart one way, but nobody can turn and nobody can pass the 1.60 m lift mouth. **This is the one stop where looking blocks the aisle.** | Good. "02 / THE LOOP", "← CHIMEPUFF PICNIC · 35 HERO HALL", LANTERN LIFT, ORDER HERE, CHIME BUN $4 and two floor arrows (`s-picnic_eye_cart.png`). | None |
| **Replay cabinet, Replay Royale 33** (88d77d8): look point (−23.0, 6.0) on 02, facing +x | Lift on 02 / east ramp top (1.36, 24.5) / west ramp foot (−1.36, 24.5) | 31.8 m, 9.8 s / 37.7 m / 36.2 m | 2.54 m at (−19.9, 2.4), the Bit Parade corner by the front wall. 3.06 m at the east ramp head. | 6.94 m (face at x −21.27, staff wall behind) → **4.60 m** to pass | "BIT PARADE 33" header and the REPLAY ROYALE marquee read at cart height. Working-scale cab with scores, wheel and slot (`s-replay_eye_cart.png`). | None |
| **Moon Buddies reading nook, endcap 41** (0d15d18): look point (25.4, 26.5) on 03, facing −x | Lift on 03 / west ramp top (−9.15, 5.36) | 31.6 m, 9.7 s / 47.1 m, 14.5 s | **1.78 m at (12.2, 10.7) beside Afterlight.** A cart passes but can only just turn (1.44 m). | 4.72 m (to the Moss and Moon face) → **2.34 m** | The MOON BUDDIES logo is large. There is no number or aisle header on the endcap, so the department is identified only by the logo (`s-dreams_eye_cart.png`). | None |
| **Oddle Nod Corker lamps, Cuddle Corner 40** (dc3830b): look point (26.6, 19.47) on 03, facing +x | Lift on 03 / west ramp top | 26.5 m, 8.2 s / 42.1 m | 5.02 m at (17.3, 8.7) | 12.3 m → **10.0 m** | "CUDDLE CORNER 40" header and the bedtime-flask window read well. **I could not pick out the two boxed Nod Corker lamps** at cart height among the 8-carton row (`s-bay40_eye_cart.png`). | None |

**Planner corners.** The guide arrived within 0.05 m on every route. [V]

- Every L1 and L2 route hugs corners. The centreline clearance falls to 0.28–0.36 m at Bit Parade, the (−10.5, 26.6) column, Afterlight, Plush Theater and the (10.5, 5.3) column.
- That suits a walker (0.25 m), but a 70 × 120 cm cart swings 0.69 m. This is a general planner trait, not something new at these stops.
- **[P]** Inflate the planner by 0.45 m when a cart is in hand, or add a "cart" option to `floorPlanner`.

**[P] Fixes for the stops.**

- **Picnic:** pull the queue inlays 0.35 m toward the counter (`terrace.js` `picnicLane(…,2.35)` → 2.0) or narrow them to 0.78 m. A family looking at the Tirri table then leaves at least 1.44 m. Alternatively, add a "look here" pad at x −2.8 off the strip, beside the west table.
- **Nook:** add the "41" plate to the endcap.
- **Oddle:** give the two Nod Corker cartons a lit front or a shelf tag at y ≥ 1.0 m.

## The z 3.2 stall: head-on by design, but the guide should not send families into it

**What happens.** The outbound carts run west → east along **z 2.62 from x −12.16 to −1.13**, then out through the door at x −1.13 (`shopper-route.js` `north[0..1]`, `circuit()`). `avoidShoppers` blocks a player within 0.999 m of a cart centre. `roomFor` stops a cart for a player who is ahead of it and within 1.04 m laterally. **A westbound walker anywhere in z 1.62–3.62 meets carts head-on, and both stop.** That is a mutual-yield deadlock that only a sideways step breaks. [V]

| Westbound straight walk, x 0 → −7.65 (60 traffic phases) | Stuck (no progress in 20 s) |
|---|---|
| z 2.0 / 2.62 / **3.2** | **41 / 41 / 40** of 60 (stuck at x −1.2 … −6.7) |
| z 3.6 / 3.8 / 4.1 | 5 / 4 / 4 (only at x −7.0…−7.2, where the lane 02 exit crosses at x −7.9) |
| Eastbound z 3.2, with the flow (till exit → door) | 0. Held up to 2.5 s in 17 runs. |
| **Planner's own route door → pickup counter**, (0, 1.6) → (−8.85, 2.0) | **22 / 60** |
| Proposed guide: (0, 1.6) → (−1.0, 3.9) → (−4.0, 3.9) → (−4.0, 1.5) → (−8.85, 1.5) | **0 / 60.** Held up to 1.1 s in 9 runs; mean 4.2 s. |

**Verdict.**

- Sharing the front walk is by design ("Both branches share the front walk", `shopper-route.js:2`), and carts yield as intended.
- What is not handled: a player holding a straight line toward an oncoming cart. Neither party moves aside.
- The planner route to the pickup counter runs right down the stream, so **the walking guide should steer families off z 1.6–3.6 west of the door**. Two ways to do it [P]:
  1. **Guide-side, smallest:** add the waypoints above. Walk west at z 3.9 (Bolt Crew's west arm starts at z 4.50, leaving a 0.6 m band for the walker's centre). Cross the stream at x −4, at right angles, where carts stop for a crossing player. Then follow z 1.5 under the stream (1.12 m from the cart centreline) to the counter.
  2. **Sim-side:** in `roomFor`, when a cart and the player are closing head-on with lateral offset < 1.04 m, let the cart offset its path 0.5 m south for 2 m. That clears pedestrians on z ≥ 3.2 without changing the guide.

## recheck.mjs (`--only family,standoff`, shift7)

| Result | d9d0ba8 |
|---|---|
| Rows | **35 / 37 pass**, 0.99 s |
| family.* (w60 / w180, centre, piers, shuttle) | All pass. Cart gaps 0.058–0.53 m. |
| standoff.w60 / w180 (9 offsets each) | All pass, 4.05–4.10 s |
| standoff.steered.w180.x0.55 and .x0.6 | **FAIL, stuck at (x, 2.29).** Identical in `baseline-45480f9.json`, so this is not a regression. It is the same head-on stream: steering at x 0.55–0.6 meets the inbound carts at x 1.13. |

## Open questions

- Should the guide carry a cart flag, with wider corners and avoidance of the queue strip at the picnic?
- Is a crossing at x −4 acceptable to Codex as the designated pedestrian crossing? If so, a floor marking at (−4, 1.5…3.9) would make it visible.
