# Round 3 · Minimal patches for the two remaining physical blocks (reviewer 3)

**Setup:**
- Base: eba82d8 (shift4, port 5203).
- Patch: four files, edited in the copy `scratchpad/patchlab` and mirrored into `scratchpad/ollo-wt` (port 5205).
- No commits; the shift worktrees were left untouched.

**Tags:** V = verified by a run; P = proposal.

## 1 · Checkout lane 01 against the column

The column at (−10.8, 6) is one of the eight balcony columns. It runs 0–18 m and carries the upper decks (`plan.js` Column solids; `hall.js` pillars with capitals), so it stays.

Moving only lane 01 would separate the parcel animation from the belt (`shopper-parade.js` lands the parcel at `s*.825` from the cart). So the smallest change is to **move the whole till 0.4 m west**. The lanes, belts, Folds and parcel hand-off all follow `till.x`.

That move pushes the express turn's swing into Cozy Construct, so **Cozy Construct also moves 0.4 m west**. That keeps the lane, Cozy and the column at their old relative spacing. The six checkout camera views move with the till.

The EXPRESS test's approach was hard-coded around the old till at x −9.4. It now approaches from the west, x − 0.3, the way the moving carts already arrive (`shopper-route.js` uses `[-12, 12.02]`).

```diff
--- a/floor/checkout.js
-export const till={x:-9.6,z:8.8,width:2.2,depth:1.3}
+export const till={x:-10.0,z:8.8,width:2.2,depth:1.3}
--- a/floor/islands.js
-  ['drums',0,-14.1,11,40,40,'Cozy Construct',pillow],
+  ['drums',0,-14.5,11,40,40,'Cozy Construct',pillow],
--- a/floor/play.js   (camera views only)
-  folds:{from:[-9.6,1.415,11.49],to:[-9.6,1.375,8.8]},
-  seal:{from:[-8.09,1.835,10.192],to:[-9.6,1.31,9.11]},
-  rush:{from:[-9.47,1.28,5.15],to:[-9.63,1.41,8.74]},
-  post:{from:[-6.15,1.59,7.18],to:[-8.78,1.12,8.87]},
-  departures:{from:[-4.54,1.26,1.71],to:[-7.73,1.04,3.51]},
-  till:{from:[-7.1,1.53,10.89],to:[-9.38,1.39,8.77]},
+  folds:{from:[-10,1.415,11.49],to:[-10,1.375,8.8]},
+  seal:{from:[-8.49,1.835,10.192],to:[-10,1.31,9.11]},
+  rush:{from:[-9.87,1.28,5.15],to:[-10.03,1.41,8.74]},
+  post:{from:[-6.55,1.59,7.18],to:[-9.18,1.12,8.87]},
+  departures:{from:[-4.94,1.26,1.71],to:[-8.13,1.04,3.51]},
+  till:{from:[-7.5,1.53,10.89],to:[-9.78,1.39,8.77]},
--- a/tools/checkout.test.mjs
-    const approach=i ? [[x,14]] : [[-9.4,14],[-9.4,12.3]]
+    const approach=i ? [[x,14]] : [[x-.3,14],[x-.3,12.3]]
```

## 2 · Lantern Lift 01 landing against Alpine Express

Moving Alpine Express 1 m north takes the landing from 1.68 m to 2.68 m. Its station circle and camera follow automatically. The ramp keeps its 1.025 m gap from Alpine Express (`curve.test`).

```diff
--- a/floor/islands.js
-  ['rail',0,4.8,11.35,25,16,'Alpine Express',viaduct],
+  ['rail',0,4.8,12.35,25,16,'Alpine Express',viaduct],
--- a/floor/play.js
-views.lanternLift={from:[shaft.x,1.62,9.84],to:[shaft.x,2.183,8.54]}
+views.lanternLift={from:[shaft.x,1.62,10.84],to:[shaft.x,2.183,8.54]}
```

## Verification (V)

route-sweep now reads both lane centres from `checkout.js` (`const E=lanes[0].x, F=lanes[1].x`), so it follows the patch.

| Check | eba82d8 | Patch |
|---|---|---|
| B1 lane 01, drawn line | **BLOCKED**: shopper −0.08, cart −0.13 (column); walk stalls (−11.30, 6.58) | **PASS**: shopper 0.32 (column), cart 0.20 (Cozy at the z 11.5 turn); walk completes |
| B1b lane 01 with jog | cart 0.09 against the column at the turn | cart 0.13 against the till (the jog is no longer needed) |
| B2 lane 02 → pickup counter | cart 0.10 | cart 0.06 (lane 02 is now 0.4 m nearer the counter turn; P: aim the exit cue east) |
| A2 / C, Lantern 01 landing | cart 0.14 against Alpine; landing 1.68 m | Landing 2.68 m. The cart's tightest point is now 0.20 m, inside the car; Alpine no longer limits. |
| All other routes (A1, B3, S0–S3) | — | Identical |
| `node --test tools/*.test.mjs`, patchlab copy | 289 pass / 5 fail | 289 / 5, the same five asset tests |
| Same suite in ollo-wt (full LFS) | Not run; test 158 fails the same way with the patch stashed | 293 / 1; the one failure is `originals` 158, missing `media/scenes/023.jpg` |
| shopperFlow, 180 s | 22 services (lanes 10/12) | 22 services (10/12) |
| Timed order 4472, planner path | 223.16 m | 223.16 m |
| Timed three-stop pickup, guided | 18.48 s | 18.48 s (path 68.97 → 68.99 m) |

**Cart-height pair, through the lock:**
- `scratchpad/r3/patch/before-lantern.png` (port 5203) and `after-lantern.png` (port 5205): Alpine Express is set back and the landing is open.
- `before-post.png` and `after-post.png` show the checkout from the `post` view.

## Recheck at c0caff1 (shift5)

| Gap | c0caff1 result (V) |
|---|---|
| G4, gallery picture-rail gems on 02 and 03 | **Fixed.** The nearest face is exactly at the collision plane z 45.800, a protrusion of 0.000 m on both floors. No reachable visual remains on the rear wall (`site.js` `pictureRail`, 0ac764d). |
| G2, freight-car ornaments (Lockstep relief) | **Fixed.** Measured from the car's geometry against the cab interior (x ±1.55, z 42.8–45.6, y 0.1–2.2), the maximum intrusion is 0.000 m. The 27f5d21 scarab intruded 0.252 m at z 45.348, y 1.74. |
| G3, cabin corner posts | **Fixed.** The bronze strips sit at local z ±1.438, inside the end walls (`freight-car.js`: "recessed into the two end walls"). |
| G5, `gate()` posts without collision | **Fixed.** Each post now has a 0.29 m solid (0.30 for crew-entry posts) against a 0.26 m visual, plus a `Crew lintel` solid from 2.84 m (`staff.js:43-54`). |
| Moon Palace trim on 03 (−33.6…−32.3, z 37.34) | Still about 0.1 m proud of the wall at 1.6–3.0 m. Minor. |

## Regression at 45480f9 (shift6, port 5206)

Only the differences from c0caff1 and eba82d8 are listed (V).

| Check | 45480f9 |
|---|---|
| route-sweep `--root shift6` | Identical to eba82d8, line for line |
| `entrance-walk.mjs shift6` | 56/56 pass |
| Yield sweep (door, pickup counter, crossing, platform) | 22/22 at every position |
| Standoff walk | **Improved.** x 0.5 and 0.6 now reach the door in 4.07–4.10 s; they stopped by design at eba82d8. Cause: e49e42f's `passCorner` slides the player past the inner corner of a waiting cart. |
| Outdoor round trip | x 0 and ±0.3 pass. Returning at x −0.6 is still stuck head-on in the outbound lane at (−0.6, −21.56), as at eba82d8 (by design). |
| Freight boarding (exact contact and wall presses) | All aboard, 0 failures |
| Full lab suite | 317 pass / 1 fail. The failure is `originals` 177, the same missing-media test as before (numbering shifted by the new tests). |

**Luna Line family cart station (8a269e3).** The new solids are static and sit on the deck's side pockets:
- **Cart station:** `Luna carts`, x 3.45…5.84, z −33.675…−31.24, 2.94 m tall.
- **Wayfinder:** `Luna wayfinder`, x −5.83…−3.24, z −33.53…−31.72.

The bell cabs, with Rill and the other drivers, are the existing parked `Motor` solids (16), now dressed by `motorKit`. **They don't move**, so there is no new collision or yield case. The station is 4.5 m from the parked row at z −26.72 and 1.7 m or more from the toy-cart turnaround at z −33.5.

Static sweep (route-sweep with temporary routes L1–L3):
- A family cart rolling out of the station clears it by 0.15 m. The shopper clears it by 0.60 m.
- The pier-side lanes at x ±1.85: shopper 0.13 m, cart 0.08 m against the existing entrance piers (unchanged by 8a269e3).
- The centre gap: 1.85 m.

Live walk with toy-cart traffic warmed for 60 s and 180 s (`r2lf/family.mjs`). All routes complete, and the closest cart-box-to-player gap is 0.06 m, never an overlap:

| Route | Time |
|---|---|
| Station → centre gap → door → back | 22.8–23.3 s |
| Station → pier lane x 1.85 → door at x 1.8 → back | 21.7 s |
| Wayfinder → pier lane x −1.85 → door at x −1.8 → back | 20.6 s |
| Shuttle stop (0, −25) → crossing → door → back | 16.7 s |

**Tight point:** the east doorway jamb (x 2.15) and the inbound stream's swept edge (x 1.73) leave a 0.42 m strip. A walker at x 1.6 is inside the inbound lane and stalls head-on, which is by design.

**Proposal:** the yield rule only knows the player's square. If families are ever given a pushed cart, it needs its own footprint in `roomFor`.

**Patches on 45480f9:** `git apply --check` is clean (`play.js` hunks offset by one line). The new receipt crest in `checkout.js` is drawn relative to `x = till.x`, so it follows the till.

In a scratch copy of 45480f9 with the patch applied:
- route-sweep gives the same improvements as on eba82d8: B1 shopper 0.32 m / cart 0.20 m, the walk completes, and the Lantern Lift landing is 2.68 m deep.
- Checkout, shopper-route, shopper-service, curve, lift-access, front-doors and arrival-links tests: 41/41 pass.
- shopperFlow: 22 services (10/12).
- Order 4472 planner path: 223.16 m. Three-stop pickup: 18.48 s.

## Lane 01 at d9d0ba8: painted jog (81109ec) against our till move

| Margin (m) | Straight line, 45480f9 | Painted jog, d9d0ba8 | Till move, our patch |
|---|---|---|---|
| Shopper / cart against the front column on the exit | −0.08 / −0.13 | **0.77 / 0.73** | 0.32 / 0.27 |
| Cart at the lane entry turn (z 11.5) | 0.09 (column) | 0.09 (column) | 0.20 (Cozy) |
| Shopper against the till | 0.35 | 0.35 | 0.35 |
| Walk along the lane | Stalls | Completes | Completes |

**Verdict:** the jog is enough. It resolves the block with a wider exit margin than the till move, so **our till-move patch is no longer needed**.

The remaining tight point is the cart's entry turn into lane 01 under the north column: 0.09 m forward, −0.06 m in reverse with our conservative pivot model. If wanted (P), mark an entry from the west, the way the moving carts arrive (x −12 down to z 12.02). That needs no geometry change.

The Alpine Express move (b7bb46e) is kept, so that patch is now in the build.

## passCorner: accept near-forward steps (tested on dd5a7ae)

`coordination/claude/round-3/passcorner.patch` changes `floor/shopper-route.js`. `passCorner` previously refused any stride with sideways movement above 1e-6. It now accepts sideways movement up to `steerTolerance = 0.3` × the forward stride. The slide target and the clearance check against every cart are unchanged.

Results in the scratch worktree `passwt` (dd5a7ae plus the patch), compared with the same build unpatched (V):

| Check | dd5a7ae unpatched | With the patch |
|---|---|---|
| `standoff.noise` drift / weave / jitter at x 0.45–0.6, 60 s and 180 s warm-up | 10 rows stuck (weave x ≥ 0.5, jitter x ≥ 0.55) | **All 24 pass** in about 4.1 s |
| `standoff.steered` x 0.55 / 0.6 | Stuck | Pass (5.6 s) |
| `roundtrip.out0.back-0.6` | Stuck head-on | Pass (25.7 s) |
| Codex's 168 front-walk cases × {none, drift, weave, jitter} (`tools/frontwalk-noise.mjs`) | Blocked 0 / 6 / 16 / 10 | Blocked **0 / 2 / 0 / 0**. The two are a constant outward drift into the inbound lane at x 0.55/0.6, walking out at t = 0. |
| Minimum player-to-cart box gap (all 672 runs) | ≥ 0.000 m | **≥ +0.001 m**, never negative |
| `tools/front-walk.test.mjs` and the shopper tests | 20/20 | 20/20 |
| Full lab suite | — | 362 pass / 1 fail (the usual `originals` test) |
| shopperFlow, 180 s | 22 (10/12) | 22 (10/12) |
| `recheck.mjs` against the unmodified dd5a7ae | — | Only standoff and round-trip rows change: 16 FIXED, 5 faster, **no regressions** |

The overlap check excludes overlaps that exist at spawn: the test can place the player inside a parked cart at t = 0 (gap −0.07 m in both versions) until they first separate.

Against `baseline-d9d0ba8.json`, the other changes come from the build, not the patch. Two more figures are window-only at dd5a7ae: `chrome_splat` (front34) and `spume` (front1).

## Chimepuff Picnic (02): shorter queue inlays (tested on dd5a7ae)

`coordination/claude/round-3/picnic.patch` makes three edits:
- `picnicLane()` (`floor/picnic-lane.js`) gets an optional `length`, default 2.25, so the Snack Express lane on 01 is unchanged.
- The two 02 lanes (`floor/terrace.js`) are drawn 1.90 m long and centred at z 2.18, instead of 2.25 m at z 2.35.
- The lane detector in `tools/picnic-details.test.mjs` (`d > 2` → `d > 1.5`) no longer assumes the old length. Its own requirement, `d ≥ 1.2`, is unchanged.

Moving the 2.25 m inlays 0.35 m toward the counter, as first proposed, would have run them under the counter (z ≤ 1.18). Shortening them keeps the lane clear of the counter and removes 0.35 m from the back of the queue.

Results (V; `tools/picnic-strip.mjs`; the stopped family is the Luna family cart, 0.809 m wide, plus one adult, 0.50 m):

| Check | dd5a7ae | Patch |
|---|---|---|
| Queue spots (2 lanes) | 4, at z 1.81 / 2.89 | **4**, at z 1.64 / 2.72 (same 1.07 m pitch; the front spot is 0.21 m from the counter) |
| Queue end | z 3.475 | z 3.13 |
| Strip to the 02 rail (z 5.93) at the queue | 2.455 m | **2.80 m** |
| Strip at the parked carts | 2.67 m | 2.67 m (unchanged; now the narrowest point) |
| Codex's 2.39 m passage (`terrace.test`: z 3.51–5.9 clear) | Pass | **Pass**; the minimum is 2.67 m |
| Room beside a family stopped at the tables | 1.15 m: a cart passes (0.34 m spare) but can't turn (1.44 m needed) | **1.49 m**: a cart can turn; family cart + luggage pass side by side (0.18 m spare) |
| `recheck.mjs` against unmodified dd5a7ae | — | Only `picnic.stripAtQueue` (2.455 → 2.80) and `picnic.stoppedFamily.left` (FAIL 1.15 → pass 1.49) change; **no regressions** |
| `node --test tools/*.test.mjs` | — | 362 pass / 1 fail (the usual `originals` test) |

A new `picnic` group in `recheck.mjs` adds three rows: `picnic.queueSpots`, `picnic.stripAtQueue` and `picnic.stoppedFamily.left`.

Cart-height pair (`?shot=terrace&eye=cart`): `scratchpad/r3/picnic/before-terrace.png` (port 5211) and `after-terrace.png` (picnicwt served on 5213, then stopped).
