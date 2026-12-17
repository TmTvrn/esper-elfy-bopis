# Vault 13: dimensioned flat

`retail/sector-13-puzzle-vault` · carton **300 × 300 × 120 mm** (W × H × D, game mm) · template `carton` · `dieline.py carton --w 300 --h 300 --d 120`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 3421 mm, crease 2880 mm. ViewBox `-15 -15 885 689.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| left | left | 0 | 15, 160, 120, 300 | 12, 157, 126, 306 | 20, 165, 110, 290 |
| front | front | 0 | 135, 160, 300, 300 | 132, 157, 306, 306 | 140, 165, 290, 290 |
| right | right | 0 | 435, 160, 120, 300 | 432, 157, 126, 306 | 440, 165, 110, 290 |
| back | back | 0 | 555, 160, 300, 300 | 552, 157, 306, 306 | 560, 165, 290, 290 |
| top | top | 180 | 555, 40, 300, 120 | 552, 37, 306, 126 | 560, 45, 290, 110 |
| tuck_top | - | 180 | 556.5, 0, 297, 40 | 553.5, -3, 303, 46 | 561.5, 5, 287, 30 |
| bottom | bottom | 0 | 135, 460, 300, 120 | 132, 457, 306, 126 | 140, 465, 290, 110 |
| tuck_bottom | - | 0 | 136.5, 580, 297, 40 | 133.5, 577, 303, 46 | 141.5, 585, 287, 30 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 2.778 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 120, 300 | 1206, 8, 333, 833 | 0.58887, 0.00391, 0.75147, 0.41064 | 0.58887, 0.58935, 0.75147, 0.99609 | no |
| left | 1 | 120, 300 | 8, 8, 333, 833 | 0.00391, 0.00391, 0.1665, 0.41064 | 0.00391, 0.58935, 0.1665, 0.99609 | no |
| top | 2 | 300, 120 | 857, 857, 833, 333 | 0.41846, 0.41846, 0.8252, 0.58105 | 0.41846, 0.41895, 0.8252, 0.58154 | no |
| bottom | 3 | 300, 120 | 8, 1706, 833, 333 | 0.00391, 0.83301, 0.41064, 0.9956 | 0.00391, 0.00439, 0.41064, 0.16699 | no |
| front | 4 | 300, 300 | 357, 8, 833, 833 | 0.17432, 0.00391, 0.58105, 0.41064 | 0.17432, 0.58935, 0.58105, 0.99609 | no |
| back | 5 | 300, 300 | 8, 857, 833, 833 | 0.00391, 0.41846, 0.41064, 0.8252 | 0.00391, 0.1748, 0.41064, 0.58154 | no |

Front art: letterbox on #232323, 0.5298 mm per face px. Sources and sha256 are in `flat.json`.
