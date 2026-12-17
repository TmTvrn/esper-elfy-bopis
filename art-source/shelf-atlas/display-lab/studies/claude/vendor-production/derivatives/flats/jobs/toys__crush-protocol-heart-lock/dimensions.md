# Heart lock: dimensioned flat

`toys/crush-protocol-heart-lock` · carton **200 × 200 × 80 mm** (W × H × D, game mm) · template `carton` · `dieline.py carton --w 200 --h 200 --d 80`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 2287 mm, crease 1920 mm. ViewBox `-15 -15 605 485.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| left | left | 0 | 15, 108, 80, 200 | 12, 105, 86, 206 | 20, 113, 70, 190 |
| front | front | 0 | 95, 108, 200, 200 | 92, 105, 206, 206 | 100, 113, 190, 190 |
| right | right | 0 | 295, 108, 80, 200 | 292, 105, 86, 206 | 300, 113, 70, 190 |
| back | back | 0 | 375, 108, 200, 200 | 372, 105, 206, 206 | 380, 113, 190, 190 |
| top | top | 180 | 375, 28, 200, 80 | 372, 25, 206, 86 | 380, 33, 190, 70 |
| tuck_top | - | 180 | 376.5, 0, 197, 28 | 373.5, -3, 203, 34 | 381.5, 5, 187, 18 |
| bottom | bottom | 0 | 95, 308, 200, 80 | 92, 305, 206, 86 | 100, 313, 190, 70 |
| tuck_bottom | - | 0 | 96.5, 388, 197, 28 | 93.5, 385, 203, 34 | 101.5, 393, 187, 18 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 4.168 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 80, 200 | 1206, 8, 333, 833 | 0.58887, 0.00391, 0.75147, 0.41064 | 0.58887, 0.58935, 0.75147, 0.99609 | no |
| left | 1 | 80, 200 | 8, 8, 333, 833 | 0.00391, 0.00391, 0.1665, 0.41064 | 0.00391, 0.58935, 0.1665, 0.99609 | no |
| top | 2 | 200, 80 | 857, 857, 833, 333 | 0.41846, 0.41846, 0.8252, 0.58105 | 0.41846, 0.41895, 0.8252, 0.58154 | no |
| bottom | 3 | 200, 80 | 8, 1706, 833, 333 | 0.00391, 0.83301, 0.41064, 0.9956 | 0.00391, 0.00439, 0.41064, 0.16699 | no |
| front | 4 | 200, 200 | 357, 8, 833, 833 | 0.17432, 0.00391, 0.58105, 0.41064 | 0.17432, 0.58935, 0.58105, 0.99609 | no |
| back | 5 | 200, 200 | 8, 857, 833, 833 | 0.00391, 0.41846, 0.41064, 0.8252 | 0.00391, 0.1748, 0.41064, 0.58154 | no |

Front art: letterbox on #161341, 0.1362 mm per face px. Sources and sha256 are in `flat.json`.
