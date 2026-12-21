# Applied · imgA1 seat: A1 winking alien girl sticker, burger bar placeholder wordmark (Image pass #45)

Scene file: `docs/plans/park/spring-arcade/art-burger.mjs` (only module edited). Coordinates are plan metres (x east, height above the Sky Canteen floor, z north). Shots are small JPEGs in [`imgA1/`](imgA1/): `before-*` / `after-*`, `c` colour, `g` grayscale, `n` night. Nothing in `coordination/art-room/` outside `applied/` was touched. The master is untouched.

Master: `art-source/shelf-atlas/display-lab/studies/art-room-45/astra/products-57-58-petalstack-wordmark-alien-sticker-r1.png` (1536 x 1024, RGBA).

## Steven's revision (supersedes the A1 brief)

- **Kept:** the winking alien girl, as a separate die-cut sticker.
- **Not applied:** the PETALSTACK wordmark art from the master (name retired), and the sheet's "Plants Only" and "Zero Suffering" sticker art. Their runtime copies were not shipped.
- **Retired in `art-burger.mjs`:** every PETALSTACK / Petal hit (labels and comments). A neutral placeholder plate reads **BURGER BAR** with a small **(name pending)** line, in the same spot and style as the burger2 seat's canvas plate (lime letters, ink outline, pink offset shadow, ink plate). Checker flanks kept.
- **Slogans removed:** ZERO SUFFERING and PLANT POWERED counter stickers, the ZERO SUFFERING and GROWN RIGHT HERE marquee tags, the source-garden plaque "PLANTS ONLY GROWN UP THERE PICKED GRILLED", and PLANT BURGERS (menu heading and A-frame sub-line). Grow towers and greens stay.

## The runtime copy

`logos/burgerbar-alien-wink.png`: component 3 of the master (the round sticker), cut from the sheet, stray alpha removed (the master has about 194k texels at alpha 1..16 and a grey halo in the RGB under alpha 0; alpha below 40 is now 0, the top end re-stretched to 255, transparent texels set to the white die-cut colour so nothing bleeds grey), the die-cut white edge intact. 251 x 256 px, 128-colour palette PNG.

**Payload added: 19,582 bytes** (about 26 KB in the page after base64 inlining). The wordmark copy that was cut and checked first (25,794 bytes) was dropped when the name was retired.

## Placements (all MeshBasic textured planes at the art's natural aspect, 251:256, never stretched; flat colour primitives for the rest)

| Where | Was | Now |
|---|---|---|
| Gantry, h 4.53, x -17.93 (east face), z 6.1 | "Pip" primitive sticker, r 0.27 | Winking alien girl die-cut, 0.51 x 0.52 m, 13 cm off the plate datum, south end of the plate |
| Gantry wordmark plate, centre z 8.2, h 4.53 | Canvas "PETALSTACK" 3.56 x 0.46 m | Canvas "BURGER BAR" + "(name pending)", **2.7 x 0.46 m**, centred on the same 3.7 x 0.5 ink backing (h 4.28..4.78, ceiling 4.8). Lime/violet checker flanks (3 x 3 squares) at z 6.4..6.85 and 9.55..10.0 |
| Counter face, x -17.55, z 10.0, h 0.83 | Pip, r 0.2 (rim top at 1.16, hit the laminate) | Sticker 0.37 x 0.38 m, top edge 1.02, under the 1.06 laminate |
| Counter stickers | ZERO SUFFERING, PLANT POWERED | EXTRA SAUCE, GRILLED HOT |
| Street marquee, north face z 11.12, centre x -28.6, h 3.37 | Canvas-style PETALSTACK text plane | "BURGER BAR" + "(name pending)" plate 4.2 x 0.8 m on the existing 5.9 x 0.84 ink plate, lime/violet checker flanks u +/-2.1..2.9 |
| Marquee ends, x -34.0 and -23.2, h 3.4, z 11.3 | two Pip stickers (r 0.42) | two winking alien girl stickers, 0.93 x 0.95 m |
| Marquee tags, 3.85 m either side of centre (x -28.6) | ZERO SUFFERING, GROWN RIGHT HERE | FIRE GRILLED, STACKED HIGH |
| Block face fascia (z 11.03, h 0.95) | 6.8 x 0.5 m green plaque with the "PLANTS ONLY..." line | plain 6.8 x 0.14 m green strip, the colour tiles below are unchanged |
| A-frame at (-16.9, 11.2) | PETALSTACK / PLANT BURGERS | BURGER BAR / HOUSE STACKS |
| Gantry menu panel heading | PLANT BURGERS | BURGERS (prices and other headings unchanged) |

The primitive `pip()` is kept only for the Jelly Milk portrait (a different brand's ad).

## Checks

- Sightline from camera (-12.5, 7.03, 8) toward (-18, 7.3, 8.5): nothing new stands below 3.7 m. The only new geometry is on the gantry plate (h 4.28..4.78) and the counter face. [Colour before](imgA1/before-cart-c.jpg) / [after](imgA1/after-cart-c.jpg); [grayscale before](imgA1/before-cart-g.jpg) / [after](imgA1/after-cart-g.jpg); [night before](imgA1/before-cart-n.jpg) / [after](imgA1/after-cart-n.jpg).
- Gantry close view: [before](imgA1/before-gantry-c.jpg) / [after](imgA1/after-gantry-c.jpg). Counter face: [before](imgA1/before-counter-c.jpg) / [after](imgA1/after-counter-c.jpg). Marquee: [before](imgA1/before-marquee-c.jpg) / [after](imgA1/after-marquee-c.jpg).
- `node build.mjs` passes. Every load: 0 page errors (SwiftShader, one browser at a time under the lock). No test suites.
- Grep of `art-burger.mjs` for PETALSTACK, Petal, ZERO, SUFFERING, PLANT, "Plants only": the only remaining hit is the `plant()` geometry helper imported from `model.mjs`.

## Flags for Steven and the director

1. **Retired name and slogans still in other modules (not mine to edit).** The Pantry Row grow wall in `art-products.mjs` still has the plum sign "Grown right here" and the teal "Plants only" plaque (visible in the marquee shot). A comment in `art-products.mjs` (about line 698) still says PETALSTACK counter.
2. **The new name is pending.** Wordmark changes live in one canvas function, `wordmark()`, in `art-burger.mjs`: change the `str` there and the sub-line.
3. **Gantry wordmark is smaller than before** (letters about 0.29 m tall versus 0.33 m, the plate is 2.7 m wide, not 3.56 m) because BURGER BAR plus the sub-line share a 0.46 m band and the Sky Canteen ceiling stops the plate growing. The marquee carries the larger version.
4. The sticker sheet's "Plants Only" and "Zero Suffering" stickers and the PETALSTACK wordmark art remain unused in the master, as instructed.
5. The master's wink sticker is shown on both the gantry and the marquee ends and counter, a cheap repeat of one 19 KB texture.
