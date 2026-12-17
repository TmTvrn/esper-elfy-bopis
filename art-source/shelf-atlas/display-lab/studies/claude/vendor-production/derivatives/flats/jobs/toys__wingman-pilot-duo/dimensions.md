# Wingman pilots: dimensioned flat

`toys/wingman-pilot-duo` · blister **292 × 278 × 30 mm** (W × H × D, game mm) · template `blister` · `dieline.py blister --w 292 --h 278 --bubble 80x50%@50,70 --depth 30`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 3237 mm, crease 0 mm. ViewBox `-15 -51 669.04 383.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| front | front | 0 | 0, 0, 292, 278 | -3, -3, 298, 284 | 5, 5, 282, 268 |
| back | back | 0 | 347.04, 0, 292, 278 | 344.04, -3, 298, 284 | 352.04, 5, 282, 268 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

- die-cut bubble on FRONT: flat bbox 29.2, 125.1, 233.6, 139; FRONT-local x 29.2, y 125.1, 233.6 × 139.0 mm (bottom edge 264.1 of 278). Alpha 0 in the atlas.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 3.628 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| front | 4 | 292, 278 | 8, 8, 1059, 1008 | 0.00391, 0.00391, 0.521, 0.49609 | 0.00391, 0.50391, 0.521, 0.99609 | yes |
| back | 5 | 292, 278 | 8, 1032, 1059, 1008 | 0.00391, 0.50391, 0.521, 0.99609 | 0.00391, 0.00391, 0.521, 0.49609 | yes |

Front art: letterbox on #1f1823, 0.1162 mm per face px. Sources and sha256 are in `flat.json`.
