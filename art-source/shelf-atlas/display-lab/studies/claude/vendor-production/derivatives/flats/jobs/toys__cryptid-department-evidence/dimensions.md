# A case of missing footprints: dimensioned flat

`toys/cryptid-department-evidence` · carton **300 × 250 × 150 mm** (W × H × D, game mm) · template `carton` · `dieline.py carton --w 300 --h 250 --d 150`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 3698 mm, crease 2800 mm. ViewBox `-15 -15 945 699.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| left | left | 0 | 15, 190, 150, 250 | 12, 187, 156, 256 | 20, 195, 140, 240 |
| front | front | 0 | 165, 190, 300, 250 | 162, 187, 306, 256 | 170, 195, 290, 240 |
| right | right | 0 | 465, 190, 150, 250 | 462, 187, 156, 256 | 470, 195, 140, 240 |
| back | back | 0 | 615, 190, 300, 250 | 612, 187, 306, 256 | 620, 195, 290, 240 |
| top | top | 180 | 615, 40, 300, 150 | 612, 37, 306, 156 | 620, 45, 290, 140 |
| tuck_top | - | 180 | 616.5, 0, 297, 40 | 613.5, -3, 303, 46 | 621.5, 5, 287, 30 |
| bottom | bottom | 0 | 165, 440, 300, 150 | 162, 437, 306, 156 | 170, 445, 290, 140 |
| tuck_bottom | - | 0 | 166.5, 590, 297, 40 | 163.5, 587, 303, 46 | 171.5, 595, 287, 30 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

None.

## Atlas

`atlas.png` 2048 × 2048 RGBA, 3.078 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 150, 250 | 1425, 8, 462, 769 | 0.6958, 0.00391, 0.92139, 0.37939 | 0.6958, 0.6206, 0.92139, 0.99609 | no |
| left | 1 | 150, 250 | 8, 8, 462, 769 | 0.00391, 0.00391, 0.22949, 0.37939 | 0.00391, 0.6206, 0.22949, 0.99609 | no |
| top | 2 | 300, 150 | 947, 793, 923, 462 | 0.4624, 0.38721, 0.91309, 0.61279 | 0.4624, 0.38721, 0.91309, 0.61279 | no |
| bottom | 3 | 300, 150 | 8, 1578, 923, 462 | 0.00391, 0.77051, 0.45459, 0.99609 | 0.00391, 0.00391, 0.45459, 0.22949 | no |
| front | 4 | 300, 250 | 486, 8, 923, 769 | 0.2373, 0.00391, 0.68799, 0.37939 | 0.2373, 0.6206, 0.68799, 0.99609 | no |
| back | 5 | 300, 250 | 8, 793, 923, 769 | 0.00391, 0.38721, 0.45459, 0.7627 | 0.00391, 0.2373, 0.45459, 0.61279 | no |

Front art: letterbox on #2c2820, 0.1440 mm per face px. Sources and sha256 are in `flat.json`.
