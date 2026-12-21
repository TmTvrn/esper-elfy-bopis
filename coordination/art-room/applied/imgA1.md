# Applied · imgA1 seat: A1 winking alien girl sticker, burger bar placeholder wordmark (Image pass #45)

Scene file: `docs/plans/park/spring-arcade/art-burger.mjs` (only module edited). Coordinates are plan metres (x east, height above the Sky Canteen floor, z north). Shots are small JPEGs in [`imgA1/`](imgA1/): `before-*` / `after-*`, `c` colour, `g` grayscale, `n` night. Nothing in `coordination/art-room/` outside `applied/` was touched. The master is untouched.

Master: `art-source/shelf-atlas/display-lab/studies/art-room-45/astra/products-57-58-petalstack-wordmark-alien-sticker-r1.png` (1536 x 1024, RGBA).

## Steven's revisions (supersede the A1 brief)

1. Keep the winking alien girl, as a separate die-cut sticker, from the FIRST proof (the original A1 girl, not the redrawn one in C1).
2. Retire PETALSTACK in `art-burger.mjs`; omit "Plants Only", "Plant Powered" and "Zero Suffering" copy.
3. Live review: "drip burger is perfect". The sign is now the **DRIPBURGER wordmark art** from `c1-products-58-dripburger-r2.png` (branch `astra/art-room-45-proofs`, bd205826, read without merging), at natural aspect with checker flanks, on the gantry and on the Loop street marquee. The BURGER BAR (name pending) canvas placeholder is gone. Code text that said PETALSTACK or Burger Bar now says Dripburger.

Removed slogan copy: ZERO SUFFERING and PLANT POWERED counter stickers (now EXTRA SAUCE, GRILLED HOT), the ZERO SUFFERING and GROWN RIGHT HERE marquee tags (now FIRE GRILLED, STACKED HIGH), the source-garden plaque "PLANTS ONLY GROWN UP THERE PICKED GRILLED" (now a plain green strip), PLANT BURGERS (menu heading now BURGERS, A-frame line now HOUSE STACKS). Grow towers and greens stay.

## The runtime copies (both cleaned the same way)

Stray alpha removed (the masters have tens of thousands of texels at alpha 1..16 and a grey halo in the RGB under alpha 0; alpha below 40 is 0, the top end re-stretched to 255, transparent texels set to the white die-cut colour so nothing bleeds grey), die-cut white edge intact, 128-colour palette PNG.

| File | Source | Size | Bytes |
|---|---|---|---|
| `logos/dripburger-alien-wink.png` | `products-57-58-petalstack-wordmark-alien-sticker-r1.png`, the round sticker | 251 x 256 | 19,582 |
| `logos/dripburger-wordmark.png` | C1 master, the torn-paper DRIPBURGER wordmark only (C1's redrawn girl is not used) | 512 x 157 | 26,492 |

**Payload added: 46,074 bytes** (about 61 KB in the page after base64 inlining), under the 400 KB batch limit. Masters untouched, not committed.

## Placements (MeshBasic textured planes at natural aspect, never stretched; flat colour primitives for the rest)

| Where | Was | Now |
|---|---|---|
| Gantry plate, centre z 8.2, h 4.53, x -17.93 (east face) | Canvas "PETALSTACK" 3.56 x 0.46 m, later BURGER BAR | DRIPBURGER art **0.5 x 1.63 m** centred on the 3.7 x 0.5 m ink plate (h 4.28..4.78; ceiling 4.8). Lime/violet checker flanks (5 x 3 squares) at z 6.45..7.3 and 9.1..9.95 |
| Gantry, z 6.1, h 4.53 | "Pip" primitive sticker | Winking alien girl die-cut, 0.51 x 0.52 m, south end of the plate |
| Counter face, x -17.55, z 10.0, h 0.83 | Pip, r 0.2 (rim top at 1.16, hit the laminate) | Sticker 0.37 x 0.38 m, top edge 1.02, under the 1.06 laminate |
| Loop street marquee, north face z 11.12, centre x -28.6, h 3.34 | text plane PETALSTACK | DRIPBURGER art **0.96 x 3.13 m**, lime/violet checker flanks (6 x 4 squares) at u +/-1.85..2.9 on the existing ink plate |
| Marquee ends, x -34.0 and -23.2, h 3.4, z 11.3 | two Pip stickers | two winking alien girl stickers, 0.93 x 0.95 m |
| Marquee tags, 3.85 m either side of centre | ZERO SUFFERING, GROWN RIGHT HERE | FIRE GRILLED, STACKED HIGH |
| A-frame at (-16.9, 11.2) | PETALSTACK / PLANT BURGERS | DRIPBURGER / HOUSE STACKS |

The primitive `pip()` is kept only for the Jelly Milk portrait (a different brand's ad). The canvas `wordmark()` helper is deleted.

## Checks

- Dining-edge sightline from camera (-12.5, 7.03, 8) toward (-18, 7.3, 8.5): nothing new stands below 3.7 m; the only new geometry is on the gantry plate (h 4.28..4.78) and the counter face. [Colour before](imgA1/before-cart-c.jpg) / [after](imgA1/after-cart-c.jpg); [grayscale before](imgA1/before-cart-g.jpg) / [after](imgA1/after-cart-g.jpg); [night before](imgA1/before-cart-n.jpg) / [after](imgA1/after-cart-n.jpg). The word reads in all three; in grayscale the checker flanks keep the plate's contrast. (The "before" shots show the PETALSTACK blockout from main; the "after" shots are the final DRIPBURGER state.)
- Gantry close view: [before](imgA1/before-gantry-c.jpg) / [after](imgA1/after-gantry-c.jpg). Counter face: [before](imgA1/before-counter-c.jpg) / [after](imgA1/after-counter-c.jpg). Marquee: [before](imgA1/before-marquee-c.jpg) / [after](imgA1/after-marquee-c.jpg).
- `node build.mjs` passes. Every load: 0 page errors (SwiftShader, one browser at a time under the lock). No test suites.
- Grep of `art-burger.mjs` for PETALSTACK, Petal, ZERO, SUFFERING, PLANT, "Plants only": the only hit is the `plant()` geometry helper imported from `model.mjs`.

## Flags for Steven and the director

1. **Other modules still carry retired copy (not mine to edit).** The Pantry Row grow wall in `art-products.mjs` still has the plum "Grown right here" sign and the teal "Plants only" plaque (visible in the marquee shot), and a comment near line 698 says PETALSTACK counter.
2. **Gantry wordmark is small.** The Sky Canteen ceiling (4.8) caps the plate at 0.5 m, so at natural aspect the art is 1.63 m wide with lettering about 0.25 m tall (the old canvas letters were 0.33 m). The marquee carries the larger version. If it must be bigger, the menu panels below would have to move down.
3. The sheet's "Plants Only" and "Zero Suffering" stickers remain unused in the masters, as instructed.
4. One 19 KB sticker texture is repeated on the gantry, counter and both marquee ends.
