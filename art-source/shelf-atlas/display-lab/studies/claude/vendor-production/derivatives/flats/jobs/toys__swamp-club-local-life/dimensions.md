# Four small discoveries: dimensioned flat

`toys/swamp-club-local-life` · pouch **120 × 160 × 40 mm** (W × H × D, game mm) · template `pouch` · `dieline.py pouch --w 120 --h 160 --d 40`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 1051 mm, crease 360 mm. ViewBox `-15 -15 160 446`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| front | front | 0 | 0, 0, 120, 160 | -3, -3, 126, 166 | 5, 5, 110, 150 |
| bottom | bottom | 0 | 0, 160, 120, 80 | -3, 157, 126, 86 | 5, 165, 110, 70 |
| back | back | 180 | 0, 240, 120, 160 | -3, 237, 126, 166 | 5, 245, 110, 150 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 8.403 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| bottom | 3 | 120, 80 | 8, 1368, 1008, 672 | 0.00391, 0.66797, 0.49609, 0.99609 | 0.00391, 0.00391, 0.49609, 0.33203 | no |
| front | 4 | 120, 160 | 8, 8, 1008, 1344 | 0.00391, 0.00391, 0.49609, 0.66016 | 0.00391, 0.33984, 0.49609, 0.99609 | no |
| back | 5 | 120, 160 | 1032, 8, 1008, 1344 | 0.50391, 0.00391, 0.99609, 0.66016 | 0.50391, 0.33984, 0.99609, 0.99609 | no |

Front art: letterbox on #1b1b07, 0.0977 mm per face px. Sources and sha256 are in `flat.json`.
