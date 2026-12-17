# Hazard Pulse: dimensioned flat

`toys/hazard-berry-charm-set` · tub **250 × 260 × 250 mm** (W × H × D, game mm) · template `label` · `dieline.py label --dia 250 --h 220`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 2027 mm, crease 0 mm. ViewBox `-15 -15 1099.4 291`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| back_a | back | 0 | 0, 0, 98.17, 220 | -3, -3, 104.17, 226 | 5, 5, 88.17, 210 |
| left | left | 0 | 98.17, 0, 196.35, 220 | 95.17, -3, 202.35, 226 | 103.17, 5, 186.35, 210 |
| front | front | 0 | 294.52, 0, 196.35, 220 | 291.52, -3, 202.35, 226 | 299.52, 5, 186.35, 210 |
| right | right | 0 | 490.87, 0, 196.35, 220 | 487.87, -3, 202.35, 226 | 495.87, 5, 186.35, 210 |
| back_b | back | 0 | 687.22, 0, 98.17, 220 | 684.22, -3, 104.17, 226 | 692.22, 5, 88.17, 210 |
| top | top | 0 | 813.4, 0, 250, 250 | 810.4, -3, 256, 256 | 818.4, 5, 240, 240 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 3.394 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 196.35, 220 | 1372, 873, 666, 747 | 0.66992, 0.42627, 0.99512, 0.79102 | 0.66992, 0.20898, 0.99512, 0.57373 | no |
| left | 1 | 196.35, 220 | 8, 873, 666, 747 | 0.00391, 0.42627, 0.3291, 0.79102 | 0.00391, 0.20898, 0.3291, 0.57373 | no |
| top | 2 | 250, 250 | 8, 8, 849, 849 | 0.00391, 0.00391, 0.41846, 0.41846 | 0.00391, 0.58154, 0.41846, 0.99609 | no |
| front | 4 | 196.35, 220 | 690, 873, 666, 747 | 0.33691, 0.42627, 0.66211, 0.79102 | 0.33691, 0.20898, 0.66211, 0.57373 | no |
| back | 5 | 196.34, 220 | 873, 8, 666, 747 | 0.42627, 0.00391, 0.75147, 0.36865 | 0.42627, 0.63135, 0.75147, 0.99609 | no |

Front art: cylinder unwrap 392.7 mm arc centred on FRONT, 0.7038 mm per face px. Sources and sha256 are in `flat.json`.
