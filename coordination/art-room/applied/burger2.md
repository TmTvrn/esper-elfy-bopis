# Applied · burger2 seat: PETALSTACK sightline and Pantry Row as a food court (Opus walkthrough issues 1 and 4)

Scene files: `art-burger.mjs` and `art-products.mjs` in `docs/plans/park/spring-arcade/`. `art-snacks.mjs` and `art-logos.mjs` were not changed (no logo plane belongs to anything I moved). Coordinates are plan metres (x east, height above the Level 1 floor y 6.08, z north). Shots are small JPEGs in [`burger2/`](burger2/), named `before-<view>-<c|g|n>.jpg` and `after-<view>-<c|g|n>.jpg` (c colour, g grayscale, n night). Nothing in `coordination/art-room/` outside `applied/` was touched.

## Issue 1: PETALSTACK could not be read from its own queue

Test camera (cart eye, from the brief): (-12.5, 7.03, 8) looking at the counter. Views: `1q` (counter, 75 degree lens), `6wide` (100 degree lens, shows the mast and the finger post). Grayscale: [before](burger2/before-1q-g.jpg) / [after](burger2/after-1q-g.jpg), [wide before](burger2/before-6wide-g.jpg) / [after](burger2/after-6wide-g.jpg). Colour: [before](burger2/before-1q-c.jpg) / [after](burger2/after-1q-c.jpg). Night: [before](burger2/before-1q-n.jpg) / [after](burger2/after-1q-n.jpg).

| Item | What was wrong | What I did |
|---|---|---|
| NOW SERVING | Board at 2.15..2.65 m on two floor posts at x -14.1, in the sightline from the dining edge to the wordmark, and the strongest element in grayscale | Hung from the ceiling on two rods (`art-burger.mjs`): 1.5 x 0.56 m at **h 3.75..4.3**, x -14.1, z 8.25..9.75, double-sided (east and west faces). Nothing is left standing at that spot below 3.7 m |
| PICKUP gantry | Two posts and a 2.4 m header at 2.5..2.75 m with a row of orange lit "ready" boxes. The orange blocks over the counter in the Opus frame were these | One post and a 1.0 m **blade** at x -15.0, z 10.15 (north end of the L4/I table), h 2.19..2.81, 6 cm thick, so it is edge-on from the east. The PICKUP lettering and the three ready lights sit on its north and south faces, which read from the lane and the Loop. (A post at z 7.9 was tried and split the wordmark in half, so it went back to z 10.15.) The numbered bags on the table are flattened to 0.90..0.99 m (were up to 1.22 m) |
| Floating stack | Hung at (-16.75, z 7.9), exactly between the dining edge and the middle of the wordmark, so it hid the lettering | Moved north to the queue head, **z 10.55** (rods, lime ring and floor pool moved with it). It now sits over the head of the line and clears the wordmark (z 6.4..10.0) from the dining side |
| PETALSTACK wordmark | `sign()` draws 64 px text in a 112 px canvas, so the letters on the gantry were about 0.16 m tall: a smudge at 6 m | New canvas plate, 3.56 x 0.46 m, matched to the canvas aspect: **Arial Black letters about 0.33 m tall**, lime fill, ink outline, pink offset shadow, on an ink plate with a pink backing plate (3.78 x 0.54 m, centre z 8.2, h 4.53). The Pip sticker moved to the left end (z 6.1) and the small "PLANT BURGERS" tag was removed (the panel below already says it). Only ink, lime and pink |
| Pantry Row mast | At (-17.62, 15.25) it showed beside the counter at the right edge of the dining-edge view | Set back to **(-17.8, 16.3)**, 1 m north, just east of the drinks bay end and clear of the lane (z 16.6+). Its east and west banner is 2.2 x 0.76 m (was 2.6 x 0.9). The SipZip tower at (-16.95, 15.55) clears it by 1.1 m, so no logo plane changed |

Result: in the grayscale cart-eye shot PETALSTACK is the first thing read on the counter, with NOW SERVING no longer in the way. See the flags: two things I do not own still sit between the camera and the counter.

## Issue 4: Pantry Row as a small food court

Views: `2aisle` (down the shopping aisle to the west end, from (-20.6, 7.03, 14)), `3lane` (through lane from (-27, 7.03, 17.6)), `4back` (cooler fronts from (-22, 7.03, 14.2)), `5east` (from (-25.6, 7.03, 14) toward the east end).

| Item | What I did |
|---|---|
| Header tiers (one per bay) | Chromabyte: the second tier "Tricolor crisps" is gone, one board remains. Back row (Bloom Tonic, Cap Fizz and Moonmilk coolers): the long "Pantry Row" plate that sat on top of the cooler headers is gone, so each cooler shows one "Bottles" or "Chilled" header. Front row: the rail's sub-tier "Packaged food and drink" is gone (the mast banners carry that line), leaving one court sign over the bays' own boards. Gondola, Ghost Cream, Icespore, Daily Pour, cookie bay, drinks bay and Prismmilk already had one tier each |
| Lit back panels | Coolers' pale blue-white back (read as a white void at cart eye and at night) is now two lit bands: **teal** (`#1f9a8c` / `#31bfae`) behind Bloom Tonic and Fireroot, **violet** (`#6a3590` / `#8a50b0`) behind Cap Fizz, Moonmilk and Petalwhip, with an ivory glow strip on each shelf's front edge and darker shelf boards. The Sunpogo cooler section's pale cyan back is now teal `#2fb3b6`. Bottles read light against these in grayscale |
| "Grown right here" vignette | A shallow wall of three lit grow towers on the east face of the MEP0 riser, **x -26.6..-26.06, z 13.3..14.7**, at the dead end of the shopping aisle (the face used to be a bare navy wall). Plum trough with teal rim and soil, three lit ivory columns with four tiers each (teal trays, soil, leaf-green and teal leaves), orange bulbs on top, a lit leaf-green back panel, a plum sign "Grown right here" (1.42 x 0.32 m, h 3.62) and a teal "Plants only" plaque (h 3.3) with a lit top edge. It is the Source Garden echoed in Pantry Row's plum, teal and ivory (leaf greens and orange only; no lime or hot pink). Zero-suffering cue |
| One out for one in | **Added:** the grow wall. **Removed:** the back-row "Pantry Row" plate and its two posts (x -24.8 and -21.9, z 12.45). The rail and the mast stay |
| Aisles and lane | The shopping aisle stays 1.6 m wide (z 13.2..14.8); the wall only makes its dead end 0.5 m shorter. The through lane (z 16.6..18.35) has nothing new in it. The mast post at (-17.8, 16.3) is outside the lane |
| Palettes | PETALSTACK stays ink, lime and pink; Pantry Row stays plum, teal and ivory (plus the vignette's leaf greens). No products added or removed |

## Flags for Steven and the director (not mine to change)

1. **L4/I service table.** It is a layout item (`layout.json` run `L4/I`, x -15.45..-14.55, z 8..10, solid) and its four menu cards (stock faces `stock/riot-*`, 0.26 x 0.33 m at y 0.9, so up to 1.23 m) are generated by the plan seat. From (-12.5, 7.03, 8) they still stand in front of the middle of the counter face (see `1q`), though they no longer cover the wordmark. To clear it, either move the run (suggest the south end of the lane, or past the kiosk at z 3..5 on the east side) or drop the cards below 1.0 m (cannot be done: the cards are 0.33 m tall and stand on a 0.9 m top). I only flattened my own pickup bags.
2. **Spindle Court finger post.** The big wayfinding post that fills the right third of the dining-edge frame lives in `signs.mjs`, not in this seat. The Opus walkthrough called it the "Spindle mast" and it overlaps the counter far more than the Pantry Row mast did. If it is what Opus meant, it needs setting back (or lowering) from `signs.mjs` or `fittings.mjs`.
3. The dark round Pip-style smiley between the hood and the counter (`1q`, centre) is not from this file; I did not find where it is built.
4. Moving the floating stack changes the "look up" beat in the Sky Canteen notes: it is now over the queue head rather than the middle of the lane. Easy to put back at z 7.9 if Steven prefers (the wordmark would be hidden again from the dining edge).
5. Grown-right-here wording and the three-tower layout are mine; the sign can read any other short zero-suffering line.

## Checks

`node build.mjs` passes. Every before and after load had 0 page errors (SwiftShader, one browser at a time under the lock). No test suites run.
