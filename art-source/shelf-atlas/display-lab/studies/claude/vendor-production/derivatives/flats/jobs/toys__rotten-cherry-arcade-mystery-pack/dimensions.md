# Rotten Glitch Arcade: dimensioned flat

`toys/rotten-cherry-arcade-mystery-pack` · carton **300 × 330 × 100 mm** (W × H × D, game mm) · template `carton` · `dieline.py carton --w 300 --h 330 --d 100`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 3217 mm, crease 2920 mm. ViewBox `-15 -15 845 669.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| left | left | 0 | 15, 135, 100, 330 | 12, 132, 106, 336 | 20, 140, 90, 320 |
| front | front | 0 | 115, 135, 300, 330 | 112, 132, 306, 336 | 120, 140, 290, 320 |
| right | right | 0 | 415, 135, 100, 330 | 412, 132, 106, 336 | 420, 140, 90, 320 |
| back | back | 0 | 515, 135, 300, 330 | 512, 132, 306, 336 | 520, 140, 290, 320 |
| top | top | 180 | 515, 35, 300, 100 | 512, 32, 306, 106 | 520, 40, 290, 90 |
| tuck_top | - | 180 | 516.5, 0, 297, 35 | 513.5, -3, 303, 41 | 521.5, 5, 287, 25 |
| bottom | bottom | 0 | 115, 465, 300, 100 | 112, 462, 306, 106 | 120, 470, 290, 90 |
| tuck_bottom | - | 0 | 116.5, 565, 297, 35 | 113.5, 562, 303, 41 | 121.5, 570, 287, 25 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 2.632 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 100, 330 | 1093, 8, 263, 868 | 0.53369, 0.00391, 0.66211, 0.42773 | 0.53369, 0.57227, 0.66211, 0.99609 | no |
| left | 1 | 100, 330 | 8, 8, 263, 868 | 0.00391, 0.00391, 0.13232, 0.42773 | 0.00391, 0.57227, 0.13232, 0.99609 | no |
| top | 2 | 300, 100 | 814, 892, 790, 263 | 0.39746, 0.43555, 0.7832, 0.56397 | 0.39746, 0.43604, 0.7832, 0.56445 | no |
| bottom | 3 | 300, 100 | 8, 1776, 790, 263 | 0.00391, 0.86719, 0.38965, 0.9956 | 0.00391, 0.00439, 0.38965, 0.13281 | no |
| front | 4 | 300, 330 | 287, 8, 790, 868 | 0.14014, 0.00391, 0.52588, 0.42773 | 0.14014, 0.57227, 0.52588, 0.99609 | no |
| back | 5 | 300, 330 | 8, 892, 790, 868 | 0.00391, 0.43555, 0.38965, 0.85938 | 0.00391, 0.14062, 0.38965, 0.56445 | no |

Front art: letterbox on #0b0509, 0.3897 mm per face px. Sources and sha256 are in `flat.json`.
