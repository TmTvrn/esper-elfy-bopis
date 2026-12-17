# Ready-made slime: dimensioned flat

`toys/slime-division-tubs` · jar **428 × 300 × 428 mm** (W × H × D, game mm) · template `label` · `dieline.py label --dia 428 --h 222`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 3149 mm, crease 0 mm. ViewBox `-15 -15 1836.6 469`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| back_a | back | 0 | 0, 0, 168.08, 222 | -3, -3, 174.08, 228 | 5, 5, 158.08, 212 |
| left | left | 0 | 168.08, 0, 336.15, 222 | 165.08, -3, 342.15, 228 | 173.08, 5, 326.15, 212 |
| front | front | 0 | 504.23, 0, 336.15, 222 | 501.23, -3, 342.15, 228 | 509.23, 5, 326.15, 212 |
| right | right | 0 | 840.38, 0, 336.15, 222 | 837.38, -3, 342.15, 228 | 845.38, 5, 326.15, 212 |
| back_b | back | 0 | 1176.53, 0, 168.08, 222 | 1173.53, -3, 174.08, 228 | 1181.53, 5, 158.08, 212 |
| top | top | 0 | 1372.6, 0, 428, 428 | 1369.6, -3, 434, 434 | 1377.6, 5, 418, 418 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 2.295 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 336.15, 222 | 8, 1531, 771, 509 | 0.00391, 0.74756, 0.38037, 0.99609 | 0.00391, 0.00391, 0.38037, 0.25244 | no |
| left | 1 | 336.15, 222 | 8, 1006, 771, 509 | 0.00391, 0.49121, 0.38037, 0.73975 | 0.00391, 0.26025, 0.38037, 0.50879 | no |
| top | 2 | 428, 428 | 8, 8, 982, 982 | 0.00391, 0.00391, 0.4834, 0.4834 | 0.00391, 0.5166, 0.4834, 0.99609 | no |
| front | 4 | 336.15, 222 | 795, 1006, 771, 509 | 0.38818, 0.49121, 0.76465, 0.73975 | 0.38818, 0.26025, 0.76465, 0.50879 | no |
| back | 5 | 336.16, 222 | 1006, 8, 772, 509 | 0.49121, 0.00391, 0.86816, 0.25244 | 0.49121, 0.74756, 0.86816, 0.99609 | no |

Front art: cylinder unwrap 522.9 mm arc centred on FRONT, 0.9960 mm per face px. Sources and sha256 are in `flat.json`.
