# Build the A: dimensioned flat

`toys/mutation-station-letter-kit` · carton **417 × 538 × 227 mm** (W × H × D, game mm) · template `carton` · `dieline.py carton --w 417 --h 538 --d 227 --window 16.1,233.7,387.4,279.8 --window-r 30`

All coordinates are in the flat's SVG space: mm, origin top-left, y down. Bleed 3.0 mm, safe inset 5.0 mm. Cut 6992 mm, crease 4728 mm. ViewBox `-15 -15 1333 1141.75`.

## Panels

| panel | face | rot | rect x, y, w, h | bleed rect | safe rect |
|---|---|---|---|---|---|
| left | left | 0 | 15, 267, 227, 538 | 12, 264, 233, 544 | 20, 272, 217, 528 |
| front | front | 0 | 242, 267, 417, 538 | 239, 264, 423, 544 | 247, 272, 407, 528 |
| right | right | 0 | 659, 267, 227, 538 | 656, 264, 233, 544 | 664, 272, 217, 528 |
| back | back | 0 | 886, 267, 417, 538 | 883, 264, 423, 544 | 891, 272, 407, 528 |
| top | top | 180 | 886, 40, 417, 227 | 883, 37, 423, 233 | 891, 45, 407, 217 |
| tuck_top | - | 180 | 887.5, 0, 414, 40 | 884.5, -3, 420, 46 | 892.5, 5, 404, 30 |
| bottom | bottom | 0 | 242, 805, 417, 227 | 239, 802, 423, 233 | 247, 810, 407, 217 |
| tuck_bottom | - | 0 | 243.5, 1032, 414, 40 | 240.5, 1029, 420, 46 | 248.5, 1037, 404, 30 |

`rot` is the clockwise turn applied to upright art on the flat; the atlas undoes it.

## Window

- die-cut rrect on FRONT: flat bbox 258.1, 500.7, 387.4, 279.8; FRONT-local x 16.1, y 233.7, 387.4 × 279.8 mm (bottom edge 513.5 of 538). Alpha 0 in the atlas.
- Window measured on face.png (PET flange px x 44-937, y 550-1195, r ~70 px) through the FRONT fill fit (0.4338 mm/px, origin -3.0, -4.86 mm).

## Atlas

`atlas.png` 2048 × 2048 RGBA, 1.598 px/mm on every face, 8 px gutters. `uv` has v down (glTF, three.js flipY=false); `uv_gl` has v up.

| face | BoxGeometry group | size mm | rect px x, y, w, h | uv u0, v0, u1, v1 | uv_gl | alpha hole |
|---|---|---|---|---|---|---|
| right | 0 | 227, 538 | 1069, 8, 363, 860 | 0.52197, 0.00391, 0.69922, 0.42383 | 0.52197, 0.57617, 0.69922, 0.99609 | no |
| left | 1 | 227, 538 | 8, 8, 363, 860 | 0.00391, 0.00391, 0.18115, 0.42383 | 0.00391, 0.57617, 0.18115, 0.99609 | no |
| top | 2 | 417, 227 | 690, 884, 666, 363 | 0.33691, 0.43164, 0.66211, 0.60889 | 0.33691, 0.39111, 0.66211, 0.56836 | no |
| bottom | 3 | 417, 227 | 1372, 884, 666, 363 | 0.66992, 0.43164, 0.99512, 0.60889 | 0.66992, 0.39111, 0.99512, 0.56836 | no |
| front | 4 | 417, 538 | 387, 8, 666, 860 | 0.18896, 0.00391, 0.51416, 0.42383 | 0.18896, 0.57617, 0.51416, 0.99609 | yes |
| back | 5 | 417, 538 | 8, 884, 666, 860 | 0.00391, 0.43164, 0.3291, 0.85156 | 0.00391, 0.14844, 0.3291, 0.56836 | no |

Front art: fill and trim to bleed, 0.4338 mm per face px. Sources and sha256 are in `flat.json`.
