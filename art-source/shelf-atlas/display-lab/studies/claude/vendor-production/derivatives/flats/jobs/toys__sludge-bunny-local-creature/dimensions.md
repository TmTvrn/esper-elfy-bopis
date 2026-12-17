# Sludge Wink: dimensioned flat

`toys/sludge-bunny-local-creature` · jar **300 × 300 × 300 mm** (W × H × D, game mm) · template `label` · `dieline.py label --dia 300 --h 200`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 2301 mm, crease 0 mm. ViewBox `-15 -15 1306.48 341`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| back_a | back | 0 | 0, 0, 117.81, 200 | -3, -3, 123.81, 206 | 5, 5, 107.81, 190 |
| left | left | 0 | 117.81, 0, 235.62, 200 | 114.81, -3, 241.62, 206 | 122.81, 5, 225.62, 190 |
| front | front | 0 | 353.43, 0, 235.62, 200 | 350.43, -3, 241.62, 206 | 358.43, 5, 225.62, 190 |
| right | right | 0 | 589.05, 0, 235.62, 200 | 586.05, -3, 241.62, 206 | 594.05, 5, 225.62, 190 |
| back_b | back | 0 | 824.67, 0, 117.81, 200 | 821.67, -3, 123.81, 206 | 829.67, 5, 107.81, 190 |
| top | top | 0 | 970.48, 0, 300, 300 | 967.48, -3, 306, 306 | 975.48, 5, 290, 290 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 2.857 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 235.62, 200 | 8, 1468, 673, 571 | 0.00391, 0.7168, 0.33252, 0.9956 | 0.00391, 0.00439, 0.33252, 0.2832 | no |
| left | 1 | 235.62, 200 | 8, 881, 673, 571 | 0.00391, 0.43018, 0.33252, 0.70898 | 0.00391, 0.29102, 0.33252, 0.56982 | no |
| top | 2 | 300, 300 | 8, 8, 857, 857 | 0.00391, 0.00391, 0.42236, 0.42236 | 0.00391, 0.57764, 0.42236, 0.99609 | no |
| front | 4 | 235.62, 200 | 697, 881, 673, 571 | 0.34033, 0.43018, 0.66895, 0.70898 | 0.34033, 0.29102, 0.66895, 0.56982 | no |
| back | 5 | 235.62, 200 | 881, 8, 673, 571 | 0.43018, 0.00391, 0.75879, 0.28271 | 0.43018, 0.71728, 0.75879, 0.99609 | no |

Front art: letterbox on #f25c92, 0.2253 mm per face px. Sources and sha256 are in `flat.json`.
