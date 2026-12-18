# Ghoul Patrol: dimensioned flat

`toys/ghoul-patrol-searchlight` · carton **300 × 300 × 100 mm** (W × H × D, game mm) · template `carton` · `dieline.py carton --w 300 --h 300 --d 100`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 3157 mm, crease 2800 mm. ViewBox `-15 -15 845 639.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| left | left | 0 | 15, 135, 100, 300 | 12, 132, 106, 306 | 20, 140, 90, 290 |
| front | front | 0 | 115, 135, 300, 300 | 112, 132, 306, 306 | 120, 140, 290, 290 |
| right | right | 0 | 415, 135, 100, 300 | 412, 132, 106, 306 | 420, 140, 90, 290 |
| back | back | 0 | 515, 135, 300, 300 | 512, 132, 306, 306 | 520, 140, 290, 290 |
| top | top | 180 | 515, 35, 300, 100 | 512, 32, 306, 106 | 520, 40, 290, 90 |
| tuck_top | - | 180 | 516.5, 0, 297, 35 | 513.5, -3, 303, 41 | 521.5, 5, 287, 25 |
| bottom | bottom | 0 | 115, 435, 300, 100 | 112, 432, 306, 106 | 120, 440, 290, 90 |
| tuck_bottom | - | 0 | 116.5, 535, 297, 35 | 113.5, 532, 303, 41 | 121.5, 540, 287, 25 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 2.858 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 100, 300 | 1183, 8, 286, 857 | 0.57764, 0.00391, 0.71728, 0.42236 | 0.57764, 0.57764, 0.71728, 0.99609 | no |
| left | 1 | 100, 300 | 8, 8, 286, 857 | 0.00391, 0.00391, 0.14355, 0.42236 | 0.00391, 0.57764, 0.14355, 0.99609 | no |
| top | 2 | 300, 100 | 881, 881, 857, 286 | 0.43018, 0.43018, 0.84863, 0.56982 | 0.43018, 0.43018, 0.84863, 0.56982 | no |
| bottom | 3 | 300, 100 | 8, 1754, 857, 286 | 0.00391, 0.85645, 0.42236, 0.99609 | 0.00391, 0.00391, 0.42236, 0.14355 | no |
| front | 4 | 300, 300 | 310, 8, 857, 857 | 0.15137, 0.00391, 0.56982, 0.42236 | 0.15137, 0.57764, 0.56982, 0.99609 | no |
| back | 5 | 300, 300 | 8, 881, 857, 857 | 0.00391, 0.43018, 0.42236, 0.84863 | 0.00391, 0.15137, 0.42236, 0.56982 | no |

Front art: letterbox on #251824, 0.2006 mm per face px. Sources and sha256 are in `flat.json`.
