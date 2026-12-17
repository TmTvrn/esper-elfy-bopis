# Pop Ops · Cloud Stack: dimensioned flat

`studies/junk-ops-cloud-stack` · carton **258 × 330 × 250 mm** (W × H × D, game mm) · template `carton` · `dieline.py carton --w 258 --h 330 --d 250`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 4562 mm, crease 3352 mm. ViewBox `-15 -15 1061 979.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| left | left | 0 | 15, 290, 250, 330 | 12, 287, 256, 336 | 20, 295, 240, 320 |
| front | front | 0 | 265, 290, 258, 330 | 262, 287, 264, 336 | 270, 295, 248, 320 |
| right | right | 0 | 523, 290, 250, 330 | 520, 287, 256, 336 | 528, 295, 240, 320 |
| back | back | 0 | 773, 290, 258, 330 | 770, 287, 264, 336 | 778, 295, 248, 320 |
| top | top | 180 | 773, 40, 258, 250 | 770, 37, 264, 256 | 778, 45, 248, 240 |
| tuck_top | - | 180 | 774.5, 0, 255, 40 | 771.5, -3, 261, 46 | 779.5, 5, 245, 30 |
| bottom | bottom | 0 | 265, 620, 258, 250 | 262, 617, 264, 256 | 270, 625, 248, 240 |
| tuck_bottom | - | 0 | 266.5, 870, 255, 40 | 263.5, 867, 261, 46 | 271.5, 875, 245, 30 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 2.583 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 250, 330 | 1352, 8, 646, 852 | 0.66016, 0.00391, 0.97559, 0.41992 | 0.66016, 0.58008, 0.97559, 0.99609 | no |
| left | 1 | 250, 330 | 8, 8, 646, 852 | 0.00391, 0.00391, 0.31934, 0.41992 | 0.00391, 0.58008, 0.31934, 0.99609 | no |
| top | 2 | 258, 250 | 690, 876, 666, 646 | 0.33691, 0.42773, 0.66211, 0.74316 | 0.33691, 0.25684, 0.66211, 0.57227 | no |
| bottom | 3 | 258, 250 | 1372, 876, 666, 646 | 0.66992, 0.42773, 0.99512, 0.74316 | 0.66992, 0.25684, 0.99512, 0.57227 | no |
| front | 4 | 258, 330 | 670, 8, 666, 852 | 0.32715, 0.00391, 0.65234, 0.41992 | 0.32715, 0.58008, 0.65234, 0.99609 | no |
| back | 5 | 258, 330 | 8, 876, 666, 852 | 0.00391, 0.42773, 0.3291, 0.84375 | 0.00391, 0.15625, 0.3291, 0.57227 | no |

Front art: letterbox on #ba5144, 0.2859 mm per face px. Sources and sha256 are in `flat.json`.
