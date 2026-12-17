# Round 3 · Walk and cart test for the difficult areas (reviewer 3)

Script: `coordination/claude/round-3/tools/route-sweep.mjs`. Run it from the repo root as `node coordination/claude/round-3/tools/route-sweep.mjs`, which takes about 30 s and needs no browser.

| Option | Effect |
|---|---|
| `--root <worktree>` | Run against another checkout |
| `--only <id>` | Run one route |
| `--json` | Raw output |

The script imports `buildFloor()`, the game's `MovementSystem`/`CollisionWorld` and the real `liftRide`. It does two things on the same polylines:

- **Walk:** it drives a shopper through the movement and collision code and the real lift rides, and reports any stall.
- **Sweep:** it moves each rigid footprint along each polyline, pivoting at every vertex, and computes the exact gap to every solid in the band 0.05–1.8 m above that floor.

Clearance is the shortest gap between footprint and solid. Negative means the footprint overlaps the solid (BLOCKED); TIGHT is below 0.10 m.

**Bases:** 69fef82 (`claude/wonder-review-2`) and 6572cbc (`codex/wonder-shift`, `--root .../scratchpad/shift`). The output is identical line for line. The wonder-shift terrace and snack changes do not touch these routes, and its Lily Pad table (z ≤ 1.18) is 3.4 m from the 02 balcony route.

## Footprints (all assumed, P)

| Vehicle | Footprint | Pivot |
|---|---|---|
| Shopper | Square with half-width 0.25 (`PLAYER.halfWidth`). This is exactly what the collision code uses. | none |
| Cart | Full-size store cart, 0.60 W × 0.95 L, plus a pusher disc of r 0.25 placed 0.30 m behind the cart. Total length 1.45 m. | Fixed rear axle, 0.15 m from the back of the cart |
| Jack | GMA pallet, 1219 × 1016 mm, with forks entering the 1016 face. Hand jack 1.60 m long, 1.15 m forks, 0.68 m chassis. Operator disc of r 0.30, 0.45 m behind the tiller. Total length 2.42 m. | Load rollers, 0.10 m behind the fork tips. "Push" means forks lead; "pull" means the operator leads. |

Pivoting on the polyline vertex is the tightest real turn (cart caster swing, jack at 90° steer). A real driver who swings wider needs more room, so treat these clearances as upper bounds on the available margin.

## Routes (L1 = 01 The Station, L2 = 02 The Loop, L3 = 03 The Attic)

| ID | Route (polyline in x, z) | Shopper walk | Shopper min | Cart / jack min |
|---|---|---|---|---|
| A1 | Accessible-stall transfer aisle (9.6, −8) → sidewalk (9.6, −1.6) → entrance (0, −1.6 → 2.2) → Snack Express (10.86, 2.2 → 3.0) | ok | 0.85 | cart 0.25 |
| A2 | Snack → central aisle x 0 → (0, 9.38) → Lantern 01 rear door → ride → 02 balcony (6.35, 4.6) → terrace aisle (−0.2, 4.6) | ok, ride ok | 0.55 | **cart 0.14** |
| B1 | Entrance → (0, 11.5) → lane 01 on its drawn line x −11.3 → front cross aisle z 3.2 → doors | **STALL at (−11.30, 6.58)** | **−0.08** | **cart −0.13** |
| B1b | As B1, with a jog to x −11.75 at z 7.6→7.0 → pickup counter (−8.85, 2.0) | ok | 0.35 | cart 0.13 |
| B2 | Entrance → (0, 11.5) → lane 02 x −7.9 → pickup counter (−8.85, 2.0) | ok | 0.35 | cart 0.10 |
| B3 | Entrance → pickup counter, bypassing the lanes | ok | 0.66 | cart 0.59 |
| C | Entrance → Lantern 01 → 02 balcony and back into the car → 03 balcony | ok, both rides ok | 0.55 | **cart 0.14** |
| S0 | Van tail lift (−33.38, 52) pull → apron wall pocket (−32.4, 52) → north to z 48.75 → west → dock door x −41.25 → shipping band z 40.7 → receiving lane x −34.2 | ok | 0.04 (starts at the van face) | **jack 0.04** |
| S1 | Receiving (−34.2, 33) push → STOCK + FREIGHT gate z 23.8 → crew hall → staff door to the store (x −30, z 3.0–6.4) → (−27, 4.7) | ok | 1.07 | jack 0.29 |
| S2 | Receiving → (−34.2, 41.5) → (−31.9, 41.5) → freight car (P at z 45.2) → ride → pull out on 02 → Abyss gallery (−39.5) and sales floor (−26) | ok, ride ok | 0.15 (in the car) | jack 0.23 (in the car), 0.35 outside |
| S3 | The same to 03 → Palace Charms (−39.5, 40.0) and sales floor | ok, ride ok | 0.15 (in the car) | jack 0.23 (in the car), 0.39 outside |

## Tight points and proposed fixes

| # | Where (x, z, level) | Vehicle · clearance | What pinches | Proposed fix |
|---|---|---|---|---|
| T1 | (−11.30, 6.5–7.0, L1) | Shopper **−0.08**, cart **−0.13**. The walk stalls at (−11.30, 6.58). | Express lane 01 is drawn at `till.x − 1.7` = −11.3 (`floor/checkout.js:8-11`). The column at x −11.13…−10.47, z 5.67–6.33 (`plan.js:128-129`) sits on the lane's exit line, 0.6 m from the till. | Move lane 01 out to `side*2.1` (x −11.7). Alternatively, end the lane's floor graphics and queue cue at z ≥ 7.0 and paint a jog west. B1b proves the jog works, with 0.32 m between the cart and the column. |
| T2 | (6.35, 9.38, L1) | Cart **0.14** (shopper 0.55) | The cart swings 90° into the Lantern's rear door inside the 1.68 m landing. The Alpine Express support starts at z 10.22 (`islands.js:17`), and its shopping face looks at the door. | Move Alpine Express ≥ 1.0 m north (z ≥ 12.35) or rotate it to face ±x. Either gives ≥ 1.1 m. |
| T3 | (−32.4, 52, L1) | Jack **0.04** | The tail-lift platform edge is at x −31.78 and the apron wall at −30.115 (`staff.js:403-405,475`). A pulled jack plus operator needs 2.25 m beyond the pivot. | Park the van 1.0 m further west, or open the apron wall into a 3 m bay. The comment says the tail lift is scenery, but this is where loads would come off. |
| T4 | (−11.3, 7.6, L1) and (−11.3, 11.5, L1) | Cart 0.13 against the till, 0.09 against the column at (−11.13…−10.47, 12.27–12.93), 0.24 against Cozy Construct (−12.34, 11.32) | Entering and leaving lane 01 with a cart | This gets better if T1 moves the lane to −11.7. Also round off the Cozy Construct corner or move it 0.3 m west. |
| T5 | (−8.85, 2.0, L1) | Cart 0.10 | Turning from lane 02 straight onto the pickup counter (z ≤ 1.09). The bypass approach (B3) leaves 0.59. | Run the lane 02 exit cue east to x ≥ −7 before the counter. Or make the counter front a 2 m cart pocket (counter z ≤ 0.6). |
| T6 | (−31.9, 41.5, L2) | Jack 0.35 | Pulling out of the freight car on 02, the operator swings toward Abyss Club at z 38.90 | Make the Abyss footprint 0.3 m shallower, or hatch the floor at z 38.9–42.6 and treat it as a no-browse zone (round 2 fix 3). |
| T7 | (−34.2, 4.7, L1) | Jack 0.29 | Turning east into the staff door. The tail swings toward the Pickup room door post (−36.94…−35.67, z 6.77–7.27). | Pivot at z ≤ 4.4, or move the west door post 0.3 m east. The staff door itself is 3.4 m wide with 4.8 m headroom, which is ample. |
| T8 | (−41.25, 48.75, L1) | Jack 0.38 against the van, 0.41 against the crew wall | The 3.58 m apron strip between the dock wall and the van | Acceptable. If the van moves (T3), keep it ≥ 3.6 m from z 46.09. |
| T9 | (−31.9, 45.2, L1–3) | Jack 0.23 (load to rear wall), shopper 0.15 | Inside the 3.1 × 2.8 m car. The operator's back stops at z 42.95, 0.15 m inside the sill. | Fits. Keep the car's 2.8 m depth; the 2.42 m loaded jack plus operator leaves 0.38 m. |
| T10 | (−34.2, 40.7, L1) | Jack 0.84 against the parked jack | The parked jack (−31.93…−30.88, 36.35–38.61) sits on the freight door axis | Move it to about (−36.8, 38.0), alongside rack C (round 2 fix 4). |
| T11 | (9.6, −1.6, L1) | Cart 0.25 | The cart turns from the transfer aisle onto the sidewalk next to the facade | Fine. The flush 3.2 m transfer aisle and 1.5 m sidewalk work. |

## Not covered

- **Moving obstacles:** no other people, carts or queues. Queue posts and tills are scenery, so only the till block collides.
- **Ramps:** the curved ramps are not driven; the lifts are used instead.
- **Headroom:** checked statically, not swept. The figures are Lantern Lift 2.39 m, freight car 2.60 m, gallery and rear-opening header 3.2 m, staff door 4.8 m and Alpine trestle 2.33 m.
- **Lift doors:** the freight and Lantern doors are taken as open; the lift-ride tests cover the gates.
- **Low obstacles:** the 0.05 m floor of the clearance band ignores floor inlays.
- **Footprint dimensions:** assumed (P). Edit `VEHICLES` in the script to test a different cart or jack.

## Waypoint change and three-build comparison

**Change (tool fix, not a store change).** At eba82d8, Ollo moved to (−3.2, 9.8) with a solid at x −4.25…−2.15, z 8.75…10.85 (`plan.js`, 49e9ce3). The cross-aisle waypoints in B1, B1b and B2 sat at z 11, inside the shopper's clearance of that solid, so those routes reported BLOCKED. The family reviewer confirmed this independently. The changes:
- The cross aisle now runs at **z 11.5**. That clears Ollo by 0.40 m (shopper) and 0.35 m (cart), and Ink Parade (z ≥ 12.33) by 0.58 / 0.53 m on 69fef82.
- A waypoint **snap** was added. If the shopper square at a waypoint is closer than 0.05 m to a solid, the waypoint moves to the nearest free point within 0.5 m, and the script prints a `SNAP` line.
- Snapping doesn't touch segments, so a pinch between two free waypoints still reports. That's why lane 01 against the column still shows.
- The only nudge on all three builds is S0's start at the van door: −33.38 → −33.36, 2 cm.

Tightest point per route (minimum clearance in metres, shopper / cart or jack). Negative = BLOCKED:

| Route | 69fef82 (repo root) | dcfee6f (shift3) | eba82d8 (shift4) |
|---|---|---|---|
| A1 curb → snacks | 0.85 / 0.25 | same | same |
| A2 snacks → Lantern → 02 | 0.55 / 0.14 Alpine | same | same |
| **B1 lane 01, drawn line** | **−0.08 / −0.13 column, walk stalls (−11.30, 6.58)** | **same** | **same** |
| B1b lane 01 with jog | 0.35 / 0.09 column at the z 11.5 turn | same | same |
| B2 lane 02 → pickup | 0.35 / 0.10 counter | same | same (Ollo 0.40 / 0.35 on the aisle) |
| B3 pickup bypass | 0.66 / 0.59 | same | same |
| C Lantern 01 → 02 / 03 | 0.55 / 0.14 Alpine | same | same |
| S0 tail lift → receiving | 0.06 / 0.04 apron wall | same | same. The dock leg widens: rack 1.12, receiving 1.22, against 0.94 and 0.84 before. |
| S1 receiving → staff door | 1.07 / 0.29 | same | same (new crew gate post 1.15 for the jack) |
| S2, S3 freight → galleries | 0.15 / 0.23 (in the car) | same | same |

All walks and lift rides complete except B1, which is the real lane 01 column conflict (T1). On every build, run from the repo root:

```
node coordination/claude/round-3/tools/route-sweep.mjs [--root <worktree>]
```

## Regression runner: `tools/recheck.mjs`

```
node coordination/claude/round-3/tools/recheck.mjs --root <worktree> [--baseline <json>] [--json out.json] [--only group,group]
```

It runs entirely in Node, with no browser, and takes about 43 s on 45480f9. It imports the worktree's own `buildFloor`, `MovementSystem`, `CollisionWorld`, `shopperFlow` and `toy-homes.mjs`. Each check is a named row with a metric and a pass/fail.

| Group | Rows | Metric |
|---|---|---|
| `route` | route-sweep (A1–C, S0–S3, and Luna L1 and L3), per vehicle, plus the walk | Tightest clearance in metres (pass if ≥ 0); walk stalls (pass if 0) |
| `entrance` | Out and in at 14 x offsets, after 60 s and 180 s of traffic | Seconds to the door (−1 = stuck) |
| `yield` | A visitor standing at the doorway, pickup counter, crossing or platform | Cart services in 180 s (pass if ≥ 80% of an empty-store baseline of 22) |
| `standoff` | Walking −z at x 0.14–0.6 holding W, plus a `steered` variant with sideways corrections | Seconds (−1 = stuck) |
| `roundtrip` | Door → airship platform → door, out and back at the listed x | Seconds |
| `freight` | Exact contact at 6 points, and real wall and corner presses on 01–03 | 1 = aboard |
| `family` | Luna Line centre gap, both pier lanes and the shuttle stop, there and back | Seconds, plus the closest cart box to the visitor (m) |
| `timed` | Order planner path, three-stop pickup guided time, shopperFlow services | m, s, count |
| `stock` | `stopsWithoutPickable`, and one row per figure shown only in a front window with no retail display (the Nod Corker class) | count; 1 = window-only |

With `--baseline`, the runner prints only rows whose metric or pass state changed, labelled FIXED, changed, new or gone. Any row that fails now but passed in the baseline (or didn't exist there) is labelled REGRESSION, and the process exits 1. Some failures are known: route B1 (lane 01 against the column) and the window-only list, which needs human review.

Baselines are in this folder:
- `baseline-eba82d8.json`: 206 rows, 43 failing.
- `baseline-45480f9.json`: 211 rows, 33 failing.

Running 45480f9 against the eba82d8 baseline reproduces what we reported:
- 15 entrance and standoff rows are FIXED (x 0.5–0.6 out, x −0.5/−0.6 in).
- Route-sweep, freight and family rows are unchanged.
- 5 REGRESSION rows: new window-only figures `cinderling`, `smoulderjaw`, `storm_imp` (8b5af29) and `meridian_ask`, `plumb_deepwell` (a5c9094).

Rerunning 45480f9 against its own baseline reports "no changes", so the runner is deterministic.

## d9d0ba8: painted Express jog, reverse lane 01, Lantern Lift passing, steering noise

**Lane 01 source.** route-sweep now follows the painted Express inlay whenever the build has `floor/express-inlay.js` (81109ec). Its 12 joints aren't exported, so the script captures the inlay's centre ribbon through the kit API. Otherwise it falls back to the straight `lanes[0].x` line. The route name reports which source was used.

**Lane 01 on d9d0ba8 (painted path):**

| Route | Result |
|---|---|
| B1 (forward) | **Passes.** Shopper 0.35 m (against the till), cart 0.09 m (at the entry turn under the north column, z 12.27). The column on the exit clears by 0.77 m for the shopper and 0.73 m for the cart. The walk along the paint completes. |
| B1r (reverse, entering from the exit side, south to north) | Shopper 0.35 m. Cart **−0.06 m** at the final turn east under the north column (conservative pivot model), and −0.01 m against the till on the reverse curve. |
| B1r with live carts | Passes after a 60 s warm-up (3.3 s). After 180 s it sticks head-on at (−11.41, 7.74) with the exiting carts. |
| B2 (lane 02) | Unchanged: shopper 0.35 m, cart 0.10 m. |

So entering lane 01 against the paint works on foot but not with a cart.

**Family station cart and a visitor with luggage at the Lantern Lift.** Assumed footprints (P):
- **Family cart:** the Luna Line cart from `arrival-links.js` `basket()`, 1.531 × 0.809 m, plus a pusher (r 0.25) behind the handle. Total length 2.03 m.
- **Visitor with luggage:** the player square (0.50 m) plus a 0.40 × 0.55 m case trailing 0.15 m behind. Total length 1.20 m.

| Where | Clearance (V) | Must either wait? |
|---|---|---|
| Car | Cart and pusher in line need 2.03 m; the car is 2.00 m deep (−0.03), so the pusher must stand beside the cart. Cart, pusher and luggage side by side would need 1.81 m against 1.72 m of width. | **Yes:** one party per trip |
| Door (all floors, 1.60 m mouth) | Side by side leaves 0.10 m per gap | Yes in practice: one waits at the door |
| 01 landing, 2.68 m deep (after b7bb46e) | 0.46 m per gap when passing side by side (0.12 m at 1.68 m) | No |
| 02 and 03 balconies, 5.88 m deep | 1.52 m per gap | No |

**Steering noise at the entrance (x 0.45–0.6, holding W):**

| Steering | Result |
|---|---|
| Constant drift (0.03 strafe) | Passes, slowly: 13–15 s |
| Slow weave (±0.06 at 0.5 Hz) | Sticks for x ≥ 0.5 |
| Per-frame jitter (±0.08) | Sticks for x ≥ 0.55 |

It's an **edge case**: only the strip that overlaps the inbound cart lane's edge (x ≥ 0.53) sticks. Natural steering does trigger it, though. **Fix (P):** let `passCorner` accept a near-forward step, for example |dx| ≤ 0.3 × stride, instead of requiring exactly zero sideways motion.

**New recheck groups:**
- `lane01`: reverse walk with live carts, plus an informational row for a visitor standing on the cart exit.
- `liftpass`: car, door and landing passing gaps.
- `standoff.noise.*`

route-sweep gains a **B1r** route.

**Baselines:** `baseline-d9d0ba8.json`, `baseline-45480f9.json` and `baseline-eba82d8.json`, all regenerated with the same set of rows (about 45–50 s each). Comparing d9d0ba8 with 45480f9:
- **FIXED:** B1 (shopper, cart and walk), B1r walk, lane 01 reverse after 60 s, and the 01 landing passing gap (0.12 → 0.46).
- **Changed:** A2 and C cart 0.14 → 0.20 (Alpine move); window-only figures 27 → 29.

**Info rows (open-bugs.md triage).** Rows matching `INFO` in recheck.mjs are reported as `info`, or `INFO` when their raw check fails. They never fail and never count as regressions; a metric change still prints as `changed`. Each one is either by design (head-on lane stops, reverse lane 01 entry, the Luna cart's pusher standing beside it in the lift) or a review list (window-only figures).

Baselines regenerated in this format:
- `baseline-d9d0ba8.json`: 2 failing.
- `baseline-dd5a7ae.json`: 2 failing.
- `baseline-b7b2f31.json`: 1 failing.

`baseline-eba82d8.json` and `baseline-45480f9.json` are **regenerated-format-pending**: those builds are no longer checked out. Comparing against them reports their former failures as FIXED.
