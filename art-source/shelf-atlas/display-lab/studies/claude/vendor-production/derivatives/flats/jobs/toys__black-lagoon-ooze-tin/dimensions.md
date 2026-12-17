# Black Lagoon tin: dimensioned flat

`toys/black-lagoon-ooze-tin` · can **200 × 120 × 200 mm** (W × H × D, game mm) · template `label` · `dieline.py label --dia 200 --h 120`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 1513 mm, crease 0 mm. ViewBox `-15 -15 892.32 241`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| back_a | back | 0 | 0, 0, 78.54, 120 | -3, -3, 84.54, 126 | 5, 5, 68.54, 110 |
| left | left | 0 | 78.54, 0, 157.08, 120 | 75.54, -3, 163.08, 126 | 83.54, 5, 147.08, 110 |
| front | front | 0 | 235.62, 0, 157.08, 120 | 232.62, -3, 163.08, 126 | 240.62, 5, 147.08, 110 |
| right | right | 0 | 392.7, 0, 157.08, 120 | 389.7, -3, 163.08, 126 | 397.7, 5, 147.08, 110 |
| back_b | back | 0 | 549.78, 0, 78.54, 120 | 546.78, -3, 84.54, 126 | 554.78, 5, 68.54, 110 |
| top | top | 0 | 656.32, 0, 200, 200 | 653.32, -3, 206, 206 | 661.32, 5, 190, 190 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 4.546 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 157.08, 120 | 8, 1494, 714, 545 | 0.00391, 0.72949, 0.35254, 0.9956 | 0.00391, 0.00439, 0.35254, 0.27051 | no |
| left | 1 | 157.08, 120 | 8, 933, 714, 545 | 0.00391, 0.45557, 0.35254, 0.72168 | 0.00391, 0.27832, 0.35254, 0.54443 | no |
| top | 2 | 200, 200 | 8, 8, 909, 909 | 0.00391, 0.00391, 0.44775, 0.44775 | 0.00391, 0.55225, 0.44775, 0.99609 | no |
| front | 4 | 157.08, 120 | 738, 933, 714, 545 | 0.36035, 0.45557, 0.70898, 0.72168 | 0.36035, 0.27832, 0.70898, 0.54443 | no |
| back | 5 | 157.08, 120 | 933, 8, 714, 545 | 0.45557, 0.00391, 0.8042, 0.27002 | 0.45557, 0.72998, 0.8042, 0.99609 | no |

Front art: letterbox on #1c1e1e, 0.3172 mm per face px. Sources and sha256 are in `flat.json`.
