# Blind bag or blister: dimensioned flat

`toys/parasite-picnic-pack-comparison` · pouch **130 × 181 × 25 mm** (W × H × D, game mm) · template `pouch` · `dieline.py pouch --w 130 --h 181 --d 25`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 1095 mm, crease 390 mm. ViewBox `-15 -15 160 458`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| front | front | 0 | 0, 0, 130, 181 | -3, -3, 136, 187 | 5, 5, 120, 171 |
| bottom | bottom | 0 | 0, 181, 130, 50 | -3, 178, 136, 56 | 5, 186, 120, 40 |
| back | back | 180 | 0, 231, 130, 181 | -3, 228, 136, 187 | 5, 236, 120, 171 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 7.758 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| bottom | 3 | 130, 50 | 8, 1428, 1008, 388 | 0.00391, 0.69727, 0.49609, 0.88672 | 0.00391, 0.11328, 0.49609, 0.30273 | no |
| front | 4 | 130, 181 | 8, 8, 1008, 1404 | 0.00391, 0.00391, 0.49609, 0.68945 | 0.00391, 0.31055, 0.49609, 0.99609 | no |
| back | 5 | 130, 181 | 1032, 8, 1008, 1404 | 0.50391, 0.00391, 0.99609, 0.68945 | 0.50391, 0.31055, 0.99609, 0.99609 | no |

Front art: letterbox on #250b17, 0.1772 mm per face px. Sources and sha256 are in `flat.json`.
