# Latch pocket hideout: dimensioned flat

`studies/matts-latch-hideout` · carton **300 × 300 × 150 mm** (W × H × D, game mm) · template `carton` · `dieline.py carton --w 300 --h 300 --d 150`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 3798 mm, crease 3000 mm. ViewBox `-15 -15 945 749.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| left | left | 0 | 15, 190, 150, 300 | 12, 187, 156, 306 | 20, 195, 140, 290 |
| front | front | 0 | 165, 190, 300, 300 | 162, 187, 306, 306 | 170, 195, 290, 290 |
| right | right | 0 | 465, 190, 150, 300 | 462, 187, 156, 306 | 470, 195, 140, 290 |
| back | back | 0 | 615, 190, 300, 300 | 612, 187, 306, 306 | 620, 195, 290, 290 |
| top | top | 180 | 615, 40, 300, 150 | 612, 37, 306, 156 | 620, 45, 290, 140 |
| tuck_top | - | 180 | 616.5, 0, 297, 40 | 613.5, -3, 303, 46 | 621.5, 5, 287, 30 |
| bottom | bottom | 0 | 165, 490, 300, 150 | 162, 487, 306, 156 | 170, 495, 290, 140 |
| tuck_bottom | - | 0 | 166.5, 640, 297, 40 | 163.5, 637, 303, 46 | 171.5, 645, 287, 30 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 2.668 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 150, 300 | 1240, 8, 400, 800 | 0.60547, 0.00391, 0.80078, 0.39453 | 0.60547, 0.60547, 0.80078, 0.99609 | no |
| left | 1 | 150, 300 | 8, 8, 400, 800 | 0.00391, 0.00391, 0.19922, 0.39453 | 0.00391, 0.60547, 0.19922, 0.99609 | no |
| top | 2 | 300, 150 | 824, 824, 800, 400 | 0.40234, 0.40234, 0.79297, 0.59766 | 0.40234, 0.40234, 0.79297, 0.59766 | no |
| bottom | 3 | 300, 150 | 8, 1640, 800, 400 | 0.00391, 0.80078, 0.39453, 0.99609 | 0.00391, 0.00391, 0.39453, 0.19922 | no |
| front | 4 | 300, 300 | 424, 8, 800, 800 | 0.20703, 0.00391, 0.59766, 0.39453 | 0.20703, 0.60547, 0.59766, 0.99609 | no |
| back | 5 | 300, 300 | 8, 824, 800, 800 | 0.00391, 0.40234, 0.39453, 0.79297 | 0.00391, 0.20703, 0.39453, 0.59766 | no |

Front art: letterbox on #292121, 0.4126 mm per face px. Sources and sha256 are in `flat.json`.
