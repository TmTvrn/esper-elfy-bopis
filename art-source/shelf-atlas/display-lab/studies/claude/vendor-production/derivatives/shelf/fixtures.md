# Fixture inventory for package sizing

Measured from the floor code at `e24008f`, read-only. The floor code works in metres. Every number here is **game millimetres** (metres × 1000), the unit used in `coordination/local-astra.md`. Paths are relative to `art-source/shelf-atlas/display-lab/floor/`.

`measure_bays.mjs` rebuilds the floor with `buildFloor()` and writes `bays.tsv`. That file holds shelf levels, pitch, depth and the minimum, median and maximum package size for all 47 bays. The tables below summarise it.

## Scale

Food and drink at Snack Express is about 1.7× real size. Its can is 113 × 208 (`snacks.js:84`), against a real 66 × 122 can. Toy cartons are similar: Cabinet 13 cartons are 658.67 wide. Size new vendor packs to sit beside these, not at real-world size.

## Floors and anchors

| Level | Name | Floor height | Source |
|---|---|---|---|
| 0 | The Station | 0 | `levels.js:7`, `curve.js:3` (`STEP = 5.4`) |
| 1 | The Loop | 5400 | as above |
| 2 | The Attic | 10800 | as above |

The 47 bay anchors are in `anchors.js:4-22`: `[id, x, z, quarter-turn, wall]`. The titles are in `plan.js:36-42` and, for bays 25–47, `stacks.js:8-19`. Each bay spans ±3080 along its face (`anchors.js:1`, `bayHalf = 3.08`). On the upper levels the atrium void is |x| < 10.8, 6 < z < 26. The Loop and the Attic have a free front balcony at z 0.12–5.9, which `check_footprints.mjs` confirms.

## 1 · Gondola bay front (bays 25–47)

`stacks.js:49` `cabinet()`. One tiled shelf per bay.

| Property | Value | Source |
|---|---|---|
| Back panel | 6040 W × 2830 H, 300 thick | `stacks.js:58` |
| Shelf run | 5790 W (rim ±2895) | `shop-windows.js:13`, `:22` |
| Shelf depth | 630 (back face −210 to edge +420) | `stacks.js:66` |
| Rows | `ceil(items / 11)` (kit), `/13` (peg), `/9` (stack); pitch `2490 / rows` | `stacks.js:56-57` |
| Pitch in use | 415 (6 rows), 498 (5), 623 (4), 2490 (peg board) | `bays.tsv` |
| Max pack height | pitch − 85 (330 at 415, 413 at 498, 538 at 623) | `stacks.js:75` |
| Pack depth by style | kit 227, game 96, stack 370, peg 30 | `stacks.js:81` |
| Side-by-side gap | 19 | `stacks.js:84` |
| Header | 6080 × 90 at y 2760 | `stacks.js:60` |

Style by bay (`stock.js:17-21`): peg 1, 4, 8, 11, 25, 35, 37, 38 · open 3, 5, 17, 22, 26, 30, 31, 39 · soft 18, 40–43 · jewel 6, 7, 19, 23, 46, 47 · game 9, 10, 12, 24, 33, 34 · stack 13, 14, 27, 28, 44, 45 · kit for the rest.

**Capacity at a glance.** One 6-row kit bay holds 6 × 5790 of face. At 250 W that's 22 facings per row and 2 deep (630 / 227).

## 2 · Reference display bays (bays 01–24)

Each of these is built by `displays/NN.js` through `lab/registry.js`. They hold custom shelving, so read the numbers from `bays.tsv`. These matter for vendor stock:

| Bay | Title | Level | Shelf levels | Depth | Median pack W×H×D |
|---|---|---|---|---|---|
| 12 | Electronics (wall) | 1 | 1 at y 1520 | 340 | 340×206×80 |
| 13 | Model Kits (wall) | 0 | 10, pitch ~390–430 | 950 | 360×75×197 |
| 14 | Building Sets | 0 | 9 | 990 | 170×330×110 |
| 15 | Crafts | 0 | 9 | 630 | 250×169×55 |
| 20 | Collectors | 1 | 8 | 720 | 130×181×25 |
| 22 | Build & Rescue | 0 | 5 at 180/410/635/1090/1545 | 900 | 318×318×155 |
| 23 | Hatchwood | 2 | 4, pitch 455 | 630 | 262×334×155 |

**Bay 23 is the order 4472 pick shelf** (`plan.js:20`, `job`). Don't add vendor stock to its front.

## 3 · Gondola rear run

`stock.js:158`. This applies wherever a bay has no themed rear shelf (`rear-shelves.js:28-53` lists the themed ones).

| Property | Value |
|---|---|
| Width | 5980 |
| Rows | 4 at pitch 560, first at 180 (`stock.js:72` `run()`) |
| Shelf | 490 D (`stock.js:82`) |
| Face | up to 480 H (step − 80), 270 D (`stock.js:89`) |
| Columns | floor(width / 710) kit, /360 peg, /540 jewel, /1080 stack (`stock.js:80`) |

The rear run of bay 25 (Motor Pool) faces Zone A, the proposed ride pad. The rear run of bay 40 (Cuddle Corner) faces the Attic right aisle, beside the proposed nursery table.

## 4 · Bay flank ends

`stock.js:164-176`.

| Property | Value |
|---|---|
| Width | min(2020, rear + 520). Bays 25–47: 1030. Bay 15: 1155. |
| Depth | run depth × 0.5: 245 shelf, 135 face |
| High side | 4 × 504 (peg, game) or 3 × 653 |
| Low side | 3 × 513 (peg, jewel) or 2 × 708 |
| Clearance | Built only if `fitEnd` (`plan.js:196`) finds 1050 of shopper aisle |

## 5 · Feature endcaps

`endcaps.js:17`: 1840 W × 550 D, one collection per end. The 17 mounts are listed at `endcaps.js:20-36`. These are the ones vendor lines touch:

| Line | Bay | Name | Packs today |
|---|---|---|---|
| `endcaps.js:26` | 45 | Puzzle Palace • Decoder tiles | 5 (311×326) |
| `endcaps.js:27` | 6 | Palace Charms • Heart mirror | 5 (315×323) |
| `endcaps.js:28` | 41 | Moon Buddies • Dream room | 4 (400×323) |
| `endcaps.js:29` | 17 | Noise Parade • Pipe organ | 4 (412×335) |
| `endcaps.js:33` | 42 | Little Wild • Moplurk | 4 (362×336) |
| `endcaps.js:36` | 22 | Bolt Crew • Crystal quarry | 3 (539×373) |

## 6 · Perimeter wall runs

`stock.js:196-206`. Long stocked runs at x ±28.84 fill the gaps between wall features on each level.

| Property | Value |
|---|---|
| Segment | up to 6540 long, shelf width = segment − 80 |
| Rows | 5 at pitch 640, first at 180 |
| Face | 560 H × 270 D, about 710 per kit column |
| Backstock | 1070 deep behind (`stock.js:207`) |

## 7 · Rear wall runs

`stock.js:211-217`: nine slots at x = j × 6400, z 45.19. Each is 6240 W with 4 rows at pitch 690 (face 610 H). A slot is skipped where a rear wall feature sits.

## 8 · Wall features

`walls.js:47-53`. Each is a feature kit with a footprint of `width` × 1650 deep (default) and a height of 4660 (7380 in the Attic). The side walls sit at x −29.83 / +29.98. These carry vendor lines:

| Feature | Level | Position | Width | Source |
|---|---|---|---|---|
| Motor Pool • Pit Lane | 0 | x 29.98, z 4.07 | 6950 | `motor-wall.js:89` |
| Splashworks | 0 | x 29.98, z 20 | 11030 | `splash-wall.js:121` |
| Gloop Lab | 0 | rear x 16 | 12600 | `gloop-wall.js:200` |
| Ink Parade | 0 | rear x −16 | 12600 | `workshop-walls.js:322` |
| Frostbound | 0 | rear x −6.4 | 6180 | `frost-wall.js:167` |
| Cabinet 13 • Split Grins | 1 | rear x −25.6 | 6180 × 1520 | `cabinet-wall.js:188` |
| Pocket Arcade | 1 | x −29.83, z 20.45 | 10940 | `loop-walls.js:325` |
| Little Wild | 2 | x 29.98, z 3.4 | 5570 | `garden-wall.js:134` |
| Moss & Moon | 2 | x 29.98, z 32.17 | 12540 | `attic-walls.js:555` |
| Otherself Manor | 2 | x −29.83, z 20.34 | 12080 | `attic-walls.js:554` |
| Afterlight • Night Lights | 2 | rear x −25.6 | 6180 | `afterlight-wall.js:270` |
| Tiny Batch (noodle bar) | 2 | x −29.83, z 3.97 | 6670 | `kitchen-wall.js:128` |
| Palace Charms • Jewel Stair | 2 | gallery x −38.9 | 6600 × 1480 | `charms-wall.js:249` |

Package sizes from `coordination/local-astra.md`:

- **Cabinet 13 cartons:** 658.67 W on a 677.67 pitch. The upper row is 735 H and the lower 667. The cap is 610 deep, with 20 clear above the carton.
- **Deep Glow cartons:** about 527 × 472 × 306, with a 514 × 460 print area.
- **Gloop tub:** 428 diameter, with a 348 × 257 front label.

## 9 · Islands

`islands.js:17-33` lists the 14 islands. Racks are four-sided (`islands.js:57` `rack(u, v, w, d, rows, dy, …)`). The top is 180 + rows × dy. Faces on the long sides use `cols`. The short sides take `round(span / 550)` faces.

| Island | Level | Centre | Racks (W × D, rows × pitch) | Source |
|---|---|---|---|---|
| Ink Parade | 0 | −5, 13.15 | 1750×1650, 4×530 · 1740×1130, 2×434 | `islands.js:161`, `:163` |
| Cozy Construct | 0 | −14.1, 11 | 2180×2350, 1×575 · 1260×1380, 4×530 | `islands.js:307`, `:310` |
| Gloop Lab | 0 | −14.3, 20 | 1080×1888, 4×522 · 2410×2240, 2×514 | `islands.js:423`, `:424` |
| Palace Charms | 2 | −14.36, 20.55 | 2766×1366, 3×513 · 680×2081, 4×485 | `islands.js:682`, `:686` |
| Dress Circle (vanity) | 2 | −14.3, 10 | 1198×1860, 5×583 · 2175×1934, 2×469 | `islands.js:722`, `:723` |
| Afterlight (bookhouse) | 2 | 14.42, 11 | 2560×2127, 2×596 | `islands.js:798` |
| Orchard Dragons | 2 | 14.05, 20 | 2025×1993, 2×482 · 1343×1247, 5×549 | `islands.js:863`, `:865` |

## 10 · Play tables

`play-tables.js:7-10`. These set the size precedent for new demo tables.

| Table | Level | Centre | Size |
|---|---|---|---|
| Splashworks · Canal races | 0 | 24.49, 18.29 (rotated) | 3320 × 1320 |
| Orbit League · Flick court | 0 | 8.68, 41.63 | 3260 × 1220 |

## 11 · Food and checkout fixtures

| Fixture | Level | Footprint | Slots | Source |
|---|---|---|---|---|
| Snack Express (train car) | 0 | x 8.41–12.59, z 0.12–1.02 (4180 × 900) | — | `snacks.js:19` |
| · open cooler | | 915 W | 4 shelves 773 W at y 481/861/1206/1508 (clear 380/345/302/≈390), 572 D. 4–5 across (step 745 / n). Bottle 133×307, drink 135×258, can 113×208. | `snacks.js:51-76` |
| · snack rack | | 1661 W | 2 shelves 1678 W at y 941 and 1398 (pitch 457), 601 D | `snacks.js:101-105` |
| · popcorn sill | | | 6 cartons on a 263 pitch at y 615, carton 194×268×184 | `snacks.js:108-119` |
| · chocolate tier | | | 9 × 172 pitch, 2 deep, bar 135×313×44 | `snacks.js:129-135` |
| · frost chest | | 1237 W | lid tray 664×568 at y 1027, cups 130×233×97 | `snacks.js:145-162` |
| Chimepuff Picnic (terrace) | 1 | x −3.73–3.32, z 0.24–2.05 | counter 2320 × 940 | `terrace.js:7`, `:111` |
| Tiny Batch noodle bar | 2 | wall, z 0.64–7.30 | — | `kitchen-wall.js:128` |
| Star Post Checkout till | 0 | x −10.7 to −8.5, z 8.15–9.45 | lanes at x −11.3 and −7.9. No cooler today. | `checkout.js:7`, `:16` |
| Holding fridge (staff) | 0 | 1588 × 2384 × 1340 | not retail | `holding.js:109` |

## 12 · Fixed points to keep clear

| Element | Level | Extent | Source |
|---|---|---|---|
| Lantern Lift shaft | all | x 5.30–7.40, z 6.30–8.54, mouth x 5.55–7.15 | `lift-shaft.js:3-5` |
| Lift landing (my keep-clear) | 1, 2 | x 4.6–8.1, z 3.4–6.0 | derived |
| Ramp 0 foot | 0 | x 7.70–10.40 from z 5.36 | `levels.js:13-18`, `curve.js:3` |
| Ramp 1 head | 2 | x −10.40 to −7.70 at z 5.36; order route turns here | as above |
| Columns | all | x ±10.8 at z 6, 12.6, 19.4, 26 (±330) | `plan.js:143` |
| Pickup and stage | 0 | x −12.8 to −4.9 and −17.35 to −13.65, z 0–2.9 | `plan.js:145-146` |
| Crew door | all | x −29.85, z 3–6.4 | `plan.js:112-115` |
