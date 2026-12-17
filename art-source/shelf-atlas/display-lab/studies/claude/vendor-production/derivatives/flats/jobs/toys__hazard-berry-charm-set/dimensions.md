# Hazard Pulse: dimensioned flat

`toys/hazard-berry-charm-set` · blister **250 × 330 × 40 mm** (W × H × D, game mm) · template `blister` · `dieline.py blister --w 250 --h 330 --bubble 64x52%@50,68 --depth 40`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 3199 mm, crease 0 mm. ViewBox `-15 -51 580 435.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| front | front | 0 | 0, 0, 250, 330 | -3, -3, 256, 336 | 5, 5, 240, 320 |
| back | back | 0 | 300, 0, 250, 330 | 297, -3, 256, 336 | 305, 5, 240, 320 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

- die-cut bubble on FRONT: flat bbox 45, 138.6, 160, 171.6; FRONT-local x 45.0, y 138.6, 160.0 × 171.6 mm (bottom edge 310.2 of 330). Alpha 0 in the atlas.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 4.034 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| front | 4 | 250, 330 | 8, 8, 1008, 1331 | 0.00391, 0.00391, 0.49609, 0.65381 | 0.00391, 0.34619, 0.49609, 0.99609 | yes |
| back | 5 | 250, 330 | 1032, 8, 1008, 1331 | 0.50391, 0.00391, 0.99609, 0.65381 | 0.50391, 0.34619, 0.99609, 0.99609 | no |

Front art: letterbox on #1a0311, 0.3702 mm per face px. Sources and sha256 are in `flat.json`.
