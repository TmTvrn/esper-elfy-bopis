# Make your own goo: dimensioned flat

`toys/gunkworks-mixing-kit` · carton **420 × 320 × 200 mm** (W × H × D, game mm) · template `carton` · `dieline.py carton --w 420 --h 320 --d 200 --window 32.2,175.7,357.4,122.5 --window-r 27`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 5859 mm, crease 3760 mm. ViewBox `-15 -15 1285 869.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| left | left | 0 | 15, 240, 200, 320 | 12, 237, 206, 326 | 20, 245, 190, 310 |
| front | front | 0 | 215, 240, 420, 320 | 212, 237, 426, 326 | 220, 245, 410, 310 |
| right | right | 0 | 635, 240, 200, 320 | 632, 237, 206, 326 | 640, 245, 190, 310 |
| back | back | 0 | 835, 240, 420, 320 | 832, 237, 426, 326 | 840, 245, 410, 310 |
| top | top | 180 | 835, 40, 420, 200 | 832, 37, 426, 206 | 840, 45, 410, 190 |
| tuck_top | - | 180 | 836.5, 0, 417, 40 | 833.5, -3, 423, 46 | 841.5, 5, 407, 30 |
| bottom | bottom | 0 | 215, 560, 420, 200 | 212, 557, 426, 206 | 220, 565, 410, 190 |
| tuck_bottom | - | 0 | 216.5, 760, 417, 40 | 213.5, 757, 423, 46 | 221.5, 765, 407, 30 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

- die-cut rrect on FRONT: flat bbox 247.2, 415.7, 357.4, 122.5; FRONT-local x 32.2, y 175.7, 357.4 × 122.5 mm (bottom edge 298.2 of 320). Alpha 0 in the atlas.
- Window measured on face.png (px x 60-652, y 296-499 incl. its printed rim, corner r ~45 px) and mapped through the FRONT fill fit (0.6037 mm/px, origin -4.0, -3.0 mm), so the die-cut matches the printed window in the master.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 2.382 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 200, 320 | 1517, 8, 476, 762 | 0.74072, 0.00391, 0.97315, 0.37598 | 0.74072, 0.62402, 0.97315, 0.99609 | no |
| left | 1 | 200, 320 | 8, 8, 476, 762 | 0.00391, 0.00391, 0.23633, 0.37598 | 0.00391, 0.62402, 0.23633, 0.99609 | no |
| top | 2 | 420, 200 | 1025, 786, 1001, 476 | 0.50049, 0.38379, 0.98926, 0.61621 | 0.50049, 0.38379, 0.98926, 0.61621 | no |
| bottom | 3 | 420, 200 | 8, 1564, 1001, 476 | 0.00391, 0.76367, 0.49268, 0.99609 | 0.00391, 0.00391, 0.49268, 0.23633 | no |
| front | 4 | 420, 320 | 500, 8, 1001, 762 | 0.24414, 0.00391, 0.73291, 0.37598 | 0.24414, 0.62402, 0.73291, 0.99609 | yes |
| back | 5 | 420, 320 | 8, 786, 1001, 762 | 0.00391, 0.38379, 0.49268, 0.75586 | 0.00391, 0.24414, 0.49268, 0.61621 | no |

Front art: fill and trim to bleed, 0.6037 mm per face px. Sources and sha256 are in `flat.json`.
