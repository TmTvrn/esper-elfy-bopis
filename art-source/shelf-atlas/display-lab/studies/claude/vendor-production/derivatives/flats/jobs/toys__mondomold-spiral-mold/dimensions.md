# Spiral press: dimensioned flat

`toys/mondomold-spiral-mold` · tub **300 × 200 × 300 mm** (W × H × D, game mm) · template `label` · `dieline.py label --dia 300 --h 160`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 2221 mm, crease 0 mm. ViewBox `-15 -15 1306.48 341`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| back_a | back | 0 | 0, 0, 117.81, 160 | -3, -3, 123.81, 166 | 5, 5, 107.81, 150 |
| left | left | 0 | 117.81, 0, 235.62, 160 | 114.81, -3, 241.62, 166 | 122.81, 5, 225.62, 150 |
| front | front | 0 | 353.43, 0, 235.62, 160 | 350.43, -3, 241.62, 166 | 358.43, 5, 225.62, 150 |
| right | right | 0 | 589.05, 0, 235.62, 160 | 586.05, -3, 241.62, 166 | 594.05, 5, 225.62, 150 |
| back_b | back | 0 | 824.67, 0, 117.81, 160 | 821.67, -3, 123.81, 166 | 829.67, 5, 107.81, 150 |
| top | top | 0 | 970.48, 0, 300, 300 | 967.48, -3, 306, 306 | 975.48, 5, 290, 290 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 3.228 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 235.62, 160 | 8, 1524, 761, 516 | 0.00391, 0.74414, 0.37549, 0.99609 | 0.00391, 0.00391, 0.37549, 0.25586 | no |
| left | 1 | 235.62, 160 | 8, 992, 761, 516 | 0.00391, 0.48438, 0.37549, 0.73633 | 0.00391, 0.26367, 0.37549, 0.51562 | no |
| top | 2 | 300, 300 | 8, 8, 968, 968 | 0.00391, 0.00391, 0.47656, 0.47656 | 0.00391, 0.52344, 0.47656, 0.99609 | no |
| front | 4 | 235.62, 160 | 785, 992, 761, 516 | 0.3833, 0.48438, 0.75488, 0.73633 | 0.3833, 0.26367, 0.75488, 0.51562 | no |
| back | 5 | 235.62, 160 | 992, 8, 761, 516 | 0.48438, 0.00391, 0.85596, 0.25586 | 0.48438, 0.74414, 0.85596, 0.99609 | no |

Front art: cylinder unwrap 366.5 mm arc centred on FRONT, 0.5902 mm per face px. Sources and sha256 are in `flat.json`.
