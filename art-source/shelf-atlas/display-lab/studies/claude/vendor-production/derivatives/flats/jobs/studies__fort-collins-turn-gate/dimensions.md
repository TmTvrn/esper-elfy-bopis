# The crossing: dimensioned flat

`studies/fort-collins-turn-gate` · carton **300 × 330 × 200 mm** (W × H × D, game mm) · template `carton` · `dieline.py carton --w 300 --h 330 --d 200`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 4454 mm, crease 3320 mm. ViewBox `-15 -15 1045 879.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| left | left | 0 | 15, 240, 200, 330 | 12, 237, 206, 336 | 20, 245, 190, 320 |
| front | front | 0 | 215, 240, 300, 330 | 212, 237, 306, 336 | 220, 245, 290, 320 |
| right | right | 0 | 515, 240, 200, 330 | 512, 237, 206, 336 | 520, 245, 190, 320 |
| back | back | 0 | 715, 240, 300, 330 | 712, 237, 306, 336 | 720, 245, 290, 320 |
| top | top | 180 | 715, 40, 300, 200 | 712, 37, 306, 206 | 720, 45, 290, 190 |
| tuck_top | - | 180 | 716.5, 0, 297, 40 | 713.5, -3, 303, 46 | 721.5, 5, 287, 30 |
| bottom | bottom | 0 | 215, 570, 300, 200 | 212, 567, 306, 206 | 220, 575, 290, 190 |
| tuck_bottom | - | 0 | 216.5, 770, 297, 40 | 213.5, 767, 303, 46 | 221.5, 775, 287, 30 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 2.326 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 200, 330 | 1203, 8, 465, 767 | 0.5874, 0.00391, 0.81445, 0.37842 | 0.5874, 0.62158, 0.81445, 0.99609 | no |
| left | 1 | 200, 330 | 8, 8, 465, 767 | 0.00391, 0.00391, 0.23096, 0.37842 | 0.00391, 0.62158, 0.23096, 0.99609 | no |
| top | 2 | 300, 200 | 722, 791, 698, 465 | 0.35254, 0.38623, 0.69336, 0.61328 | 0.35254, 0.38672, 0.69336, 0.61377 | no |
| bottom | 3 | 300, 200 | 8, 1574, 698, 465 | 0.00391, 0.76855, 0.34473, 0.9956 | 0.00391, 0.00439, 0.34473, 0.23145 | no |
| front | 4 | 300, 330 | 489, 8, 698, 767 | 0.23877, 0.00391, 0.57959, 0.37842 | 0.23877, 0.62158, 0.57959, 0.99609 | no |
| back | 5 | 300, 330 | 8, 791, 698, 767 | 0.00391, 0.38623, 0.34473, 0.76074 | 0.00391, 0.23926, 0.34473, 0.61377 | no |

Front art: letterbox on #4f5049, 0.3932 mm per face px. Sources and sha256 are in `flat.json`.
