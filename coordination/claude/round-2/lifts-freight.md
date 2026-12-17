# Round 2 · Lifts and freight (reviewer 3)

Branch `claude/wonder-review-2` @ 69fef82. Paths are relative to `art-source/shelf-atlas/display-lab/`.
Tags: **V** = verified from code or a scratch script (file:line), **P** = proposal or assumption.
The scratch scripts are in `/tmp/claude-0/s/188646723268/scratchpad/r2lf/`: `near.mjs` dumps solids, `sweep.mjs`/`run1-3.mjs` run the swept path, `vis.mjs`/`gaps.mjs` compare visuals with collision, and `corner.mjs` walks the player against each cabin wall.

## Verdict

Both lifts work, and the 3 m freight turn passes for a real 1219×1016 pallet on a 1.6 m hand jack. Three defects need fixing:
1. **Freight boarding zone is still too small (V, bug).** `inFreightCar` accepts |dx| ≤ 1.26 and |dz| ≤ 1.1 (`floor/freight.js:6`). The cabin's inner faces are at |dx| = 1.55 and z 45.60 (`freight.js:16,19`), so a 0.25 m player stops at |dx| 1.299 and dz 1.149. Using the real MovementSystem and CollisionWorld, pushing against either side wall, the rear wall or either rear corner ends with `aboard false` on 01 and 02 (`corner.mjs`). In those spots keys 1–3 do nothing. The handoff's statement that the fix "keeps the rear wall and both corners inside the boarding area" does not hold. The Lantern Lift passes the same test against all four walls.
2. **Alpine Express faces the Lantern Lift door on 01 from 1.68 m away (V).** Its featureKit uses ry = π (`islands.js:17,48`), so its shopping face points −z, toward the lift. The right support (x 5.645–6.675, z 10.22) covers 64% of the 1.60 m door width.
3. **The 02 freight landing is shared with a 12 m browse face (V).** Abyss Club's footprint (z 37.25–38.90) puts its shoppers in the jack's swept zone, which reaches z 38.93.

## Per-landing table

Door width is the clear width between collision jambs. Depth is measured from the door line to the first solid straight ahead.

| Lift | Floor | Door W × H | Landing depth | Conflicts | Result |
|---|---|---|---|---|---|
| Lantern (glass, through-car) | 01 rear, faces +z toward wheel | 1.60 × 2.39 m (`lift-shaft.js:5,11-12`; lintel `lift.js:38`) | **1.68 m** to Alpine Express support at z 10.22 (`near.mjs`) | The Alpine Express face points at the door. Exit lanes are 1.055 m east (to the ramp guard at x 7.73) and 1.69 m west under the trestle (headroom 2.33 m, `islands.js:147,151`). The station circle (r 1.6 at 4.8, 11.35) reaches z 9.75. | **Pass, marginal.** A 1.5 m turning circle fits, but a cart and its pusher cannot turn without entering the browsing zone. |
| Lantern | 02 front, faces −z | 1.60 × 2.39 m | **6.30 m** (bridge 6.42→6.00, then balcony to the front wall at 0.12). Nothing solid in x 5.55–7.15. | Lily Pad Picnic is 2.2 m west (x ≤ 3.33). Rails meet the jambs at 5.52 and 7.18. | Pass |
| Lantern | 03 front | 1.60 × 2.39 m | **6.30 m** | none | Pass |
| Freight (Scarab) | 01 receiving | 2.40 × 2.60 m (`freight.js:17,20`) | **3.99 m** to the parked jack (x −31.93…−30.88, z ≤ 38.61, `staff.js:365`) in front of the east half. 6.77 m in front of the west half, to the receiving bench at z 35.83. | The parked jack sits on the door axis. The outbound pallet abuts the west jamb (x ≤ −33.83, z ≥ 42.72, `staff.js:395`). The shipping lane band (z 39.52–41.88, `staff.js:117`) crosses the swept zone. | Pass |
| Freight | 02 Abyss Club gallery | 2.40 × 2.60 m | **3.70 m** to the Abyss Club footprint (z 38.90, `walls.js:50`, `abyss-wall.js:234`) | Shoppers at the 11.98 m Abyss face stand in the swept zone. The only way to the sales floor is the 3.4 m rear opening at z 39–42.4 (`plan.js:109,113`). | Pass, tightest turn (see below) |
| Freight | 03 Palace Charms gallery | 2.40 × 2.60 m | **5.40 m** to the gallery wall at z 37.2. Charms ends at x −35.6. | Moon Palace trim protrudes 0.1 m at x −33.6…−32.3, z 37.34 (`moon-palace.js`) | Pass |

Headroom (V): the freight cabin ceiling is about 2.58 m (`freight-car.js:51,81`). Its shutter bottom reaches 2.598 m when fully open (`freight-car.js:121`). The Lantern cabin ceiling is 2.41 m (`lantern-car.js:82-86`). The gallery headers start 3.2 m above each floor (`plan.js:113`). The sky ray orbits at about 3.7 m (`sky-ray.js:68`).

## Receiving → stock hop list (01 unless noted)

| # | Hop | Coordinates (x, z) | Width / note |
|---|---|---|---|
| 1 | Van tail lift, lowered 32 mm (scenery) | platform −33.86…−31.78, 50.53…53.47 (`staff.js:475`) | **V:** only 1.67 m remains between the platform edge and the apron wall at −30.115. **P (sweep):** a pulled jack can pivot north there with its pivot at about (−32.37, 52). |
| 2 | North along the east side of the van | x −33.67…−30.115 | 3.55 m wide |
| 3 | West along the apron strip | z 46.09…49.67 (crew wall to van) | **V:** 3.58 m. **P:** two pivot turns fit, with the pivot at z ≥ 48.64. |
| 4 | Dock door | dock guards −45.47…−37.03, z ≈ 46 (`staff.js:371-381`) | 8.44 m between the guards |
| 5 | Dock to receiving lane | trolley lane x −35.49…−32.91 (`staff.js:114,118`) | 6.22 m clear between rack C (−38.69) and the bench (−32.47) |
| 6 | Receiving bench | −32.47…−30.25, 27.17…35.83 (`staff.js:351`) | The bench is 2.46 m tall (solid). |
| 7a | Pallet stock (racks A–C) | x −47.92 / −43.78 / −39.64, z 25.92…37.58 (`staff.js:333-339`) | **V gap:** the rack aisles are 2.24 m wide. A rack deck runs the full footprint at y 0.105–0.295, the bottom pallets sit at 0.295 m, and the decks go up to 4.31 m. A hand jack lifts about 0.2 m, and no forklift exists. **P:** the racks cannot be worked as modelled. Their pallet props are 1.68 × 2.48 m, not 1219 × 1016. |
| 7b | Bench to freight door | cross-aisle z 38.61…42.6, then the door at −31.9 | Turn result below |
| 8 | Freight to 02 / 03 | cabin −33.45…−30.35, 42.8…45.6 | 3.10 × 2.80 m. The loaded jack plus operator is 2.42 m long, leaving 0.38 m. |
| 9 | Gallery to sales floor | rear opening x −30, z 39…42.4, header at 3.2 m | 3.4 m. The east exit passes (below). |

## Swept turn (P assumptions, V computation)

Vehicle model (P):
- **Load:** a GMA 1219×1016 mm pallet. Forks enter the 1016 face, so the load is 1.219 m long and 1.016 m wide.
- **Jack:** 1.60 m from fork tip to tiller. The forks are 1.15 m long and the chassis is 0.68 m wide. These dimensions are typical of a manual pallet truck with 1150 mm forks per its VDI 2198 sheet; no specific manufacturer sheet was checked.
- **Turning:** a hand jack's tightest turn is about 90° of steer, which pivots it on the load-roller midpoint, 0.10 m behind the fork tips.
- **Operator:** a 0.30 m disc whose centre is 0.45 m behind the tiller.
- **Overall:** pallet front to operator back is 2.42 m. The farthest point from the pivot is 2.25 m away (operator), against 1.54 m for the chassis and 1.17 m for the load.

The simulation tested real solids at floor height + 0.05…1.9 m, 60 steps per 90°, using a separating-axis test (`sweep.mjs`). The table gives the band of feasible pivot z (V):

| Manoeuvre | Base | +10 cm clearance | Operator +0.2 m and 10 cm |
|---|---|---|---|
| 01: arrive from the west, pivot 90°, push forks-first into the cabin | 40.92–42.08 | 41.00–41.96 | 41.20–41.96 |
| 01: lane S-route (x −34.2 → pivot → pivot at −31.9) | 40.90–42.08 | | |
| 02: back out of the cabin, pivot, head east through the opening | **41.20–41.88** | 41.28–41.76 | **41.48–41.76 (0.28 m)** |
| 03: same as 02 | 40.48–41.88 | 40.68–41.76 | 40.96–41.76 |

Result (V): every floor passes. The swept zone runs from z 39.83 to 42.60, which is 2.77 m, inside Codex's 3 m study (`tools/gallery.test.mjs:79-90`). The limits come from:
- **02:** Abyss Club (z 38.90) on one side and the jamb on the other.
- **01:** the parked jack. Without it the band opens to 39.00–42.08.
- **Lantern Lift:** it cannot carry a pallet. Its cabin is 1.72 × 2.00 m and its door 1.60 m. That is fine for a public lift.

## Visual vs collision gaps

| ID | Where | Coordinates | What you see | What collides |
|---|---|---|---|---|
| G1 | `freight.js:6` vs `:16,19` | cabin strips \|dx\| 1.26–1.30, dz 1.10–1.15 | Inside the cabin | Not "aboard", so 1–3 are ignored (**bug**) |
| G2 | `freight-car.js:17-45` (scarab bosses) | rear wall, z 45.35–45.60, y 1.2–2.3 | Breastplate and gem project 0.25 m | Wall at 45.60. The body clips about 0.25 m and the eye is 5 cm from the gem, so near-plane clipping is likely. |
| G3 | `freight-car.js:70` corner posts | x ±(1.44–1.55), z 42.80–42.88 and 45.53–45.60 | 0.11 m bronze posts | Walk-through (wall at 1.55) |
| G4 | `site.js:89` picture-rail gems ×9 | x −41.82…−34.30, z 45.64–45.78, y +1.62–2.38 (02 and 03) | 16 cm gems at eye height | Wall at 45.80, so these are walk-through |
| G5 | `staff.js:43-55` `gate()` posts have no solid. STOCK + FREIGHT gate at `staff.js:101` | posts at x −36.00 and −32.40, z 23.8 | 0.26 m posts, 3.06 m tall | 0.13 m of each post lies in the opening. The opening is 3.34 m wide visually but 3.60 m in collision. Break-room and Dispatch gates behave the same way. |
| G6 | Lantern landing jambs `lift.js:33,36` vs `lift-shaft.js:11-12` | x 5.52–5.55 / 7.15–7.18; z 6.0–6.07 and 6.2–6.3 on 02/03 | Nothing | 3–10 cm of invisible jamb |
| G7 | Lantern uprights and gems `lift.js:14-18` | corners, z 8.54–8.57 and 6.28–6.30 | 2–3 cm proud | Walk-through, cosmetic |
| G8 | Lantern side glass `lantern-car.js:104` | x 5.49 / 7.21 | 12% opacity glass. The only cues are rails at 0.06, 0.72 and 2.37 m. | Solid full height. Nearly an invisible wall; a mid-height band would make it visible (P). |
| G9 | Gallery header posts `site.js:81` | z 38.94–39.02 and 42.38–42.46 | 2–6 cm into the opening | Cosmetic |
| G10 | Freight shutter `freight-car.js:121` vs `lift.js:102-103` | landing | Opens with proximity and has no solid. It is about 99% open at the sill, and no case renders closed while passable. | **Pass** |
| G11 | Lantern gates `lantern-car.js:147-163` | pockets x ±0.829 | Open leaves lie 3 cm inside the cabin walls. 01's front and 02/03's rear stay closed and solid (`lift-shaft.js:13-14`). | **Pass** |

Labels pass: the freight signs are 4 mm proud of their iron panel (`freight.js:28,32`), the gallery header labels are 3 cm proud of the header (`site.js:82-84`), and the LANTERN LIFT label is 6 mm proud of its lintel (`lift.js:40`). The gallery displays sit inside their footprints. At 0.12–1.9 m, Abyss Club and Palace Charms show no walk-through visual (`gaps.mjs`).

Stock (V, from diff 68b2293): both displays moved at full width, Abyss 11.98 m and Charms 6.6 m (`walls.js:48-50`). The west backstock run now ends at 38.74 on 02 and 03 (`stock.js:186`), adding about 5.9 m of shelving on 02 and 0.6 m on 03. The rear shelves skip only non-gallery walls (`stock.js:206`). No stock is dropped.

## Top fixes

1. **(Bug) Base boarding on the cabin interior.** Use `inFreightCar = |dx| ≤ 1.55 − PLAYER.halfWidth + ε` and `z ≥ 42.8 && z ≤ 45.6 − halfWidth + ε`, or derive it from `freightWalls`. Add a test that walks into all four walls and both rear corners, like `corner.mjs`.
2. **Turn Alpine Express or move it ≥ 1.0 m toward the wheel.** Either rotate it to face ±x, or set z ≥ 12.4 so the landing is ≥ 2.7 m deep. Alternatively flip the 01 entry so it uses the front door into the Bolt Crew aisle (P).
3. **Keep the 02 swept zone clear.** Mark a floor hatch at z 38.9–42.6, x −34.2…−30.15. Alternatively give Abyss Club a 0.3 m shallower footprint, which widens the 02 band to about 0.6 m under the conservative model (P).
4. **Move the parked jack off the door axis.** For example, x −36.8, z 38.0, parallel to rack C. This restores a 3.1 m band on 01.
5. **Fix the visual protrusions.** Pull the scarab bosses and corner posts back to the walls or extend the walls inward (G2, G3). Set the gallery picture-rail gems to z ≥ 45.80 (G4). Add 0.26 m solids for the `gate()` posts (G5).
6. **Make the racks credible.** Either label the stock area "forklift only" and add a 3.5 m aisle and a parked reach truck, or lower the bottom beam to floor pallets that a jack can enter (P).
7. **Optional:** add a 0.9–1.1 m frosted band to the Lantern glass (G8).

Captures (run through `flock`): `/tmp/claude-0/s/188646723268/scratchpad/r2/lift-lantern01.png` (`?shot=lanternLift&eye=cart`, taken from the edge of the Alpine plinth 1.3 m from the gates) and `/tmp/claude-0/s/188646723268/scratchpad/r2/lift-receivingGate.png`. Next to shoot: `?visit=cargo&eye=cart&look=gray` for G1–G3.

## Recheck at 6572cbc (codex/wonder-shift)

**G1 is fixed (V).** `inFreightCar` now accepts |dx| ≤ 1.55 − hw and 42.8 + hw ≤ z ≤ 45.6 − hw (`floor/freight.js:7-8`). The rerun of the walk test used the worktree's own MovementSystem and CollisionWorld (`r2lf/corner2.mjs`, `corner3.mjs`, run with `--root` on the shift worktree). The player was pressed into each wall and corner on 01, 02 and 03:

| Position | Rest point | Aboard |
|---|---|---|
| Side walls | x −33.199 / −30.601 | Yes, on 01, 02 and 03 |
| Rear wall | z 45.349 | Yes |
| Both rear corners | x ±1.299, z 45.349 | Yes |
| Both front corners, behind the jamb returns | z 43.051 | Yes |

The collision skin stops the player 1 mm short of each bound. That gives 1.0e-3 of slack against the `<=` comparisons, so the result is not decided by floating-point error. If the skin ever drops to 0, the comparison becomes an exact tie at the bound; add an epsilon of about 1e-4 (P).

The only position that is not aboard is the 0.25 m strip across the sill (z 42.80–43.05), which is intended. Codex's new test in `tools/freight-ride.test.mjs` covers both the rear corners and the sill.

The Lantern Lift is unchanged and still passes. `inCar` holds against all four walls on 01 and 02. The one exception is a rider leaving through the open 02 front gate, which is intended.

The rest of the 69fef82→6572cbc diff does not touch the geometry on my gap list:
- `lift*.js`, `lantern-car.js`, `freight-car.js`, `site.js`, `staff.js` and `plan.js` are unchanged.
- The Alpine Express footprint in `islands.js` is unchanged, so the 1.68 m Lantern landing on 01 still applies.
- On 02, `terrace.js` adds a third Lily Pad Picnic solid at x −1.36…0.96, z 0.24…1.18. It is 4.6 m west of the Lantern mouth, so the 02 landing is still 6.30 m deep and passes.
- G2–G9 still apply.
