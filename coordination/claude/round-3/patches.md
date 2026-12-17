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
