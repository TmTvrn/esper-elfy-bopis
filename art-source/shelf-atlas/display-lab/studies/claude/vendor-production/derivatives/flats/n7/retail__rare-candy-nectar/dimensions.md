# Spark Twist · sour centers: dimensioned wrap (flat)

`retail/rare-candy-nectar` · jar **provisional size 100 × 120 × 100 game mm** (W × H × D) · `dieline.py label --dia 100 --h 73.2`

Bleed 3.0 mm, safe 5.0 mm, viewBox `-15 -15 352.16 131.21`. Front art: cylinder unwrap 101.2 mm arc (±58°) centred on FRONT.

| panel | face | rect x, y, w, h |
|---|---|---|
| back_a | back | 0, 0, 39.27, 73.2 |
| left | left | 39.27, 0, 78.54, 73.2 |
| front | front | 117.81, 0, 78.54, 73.2 |
| right | right | 196.35, 0, 78.54, 73.2 |
| back_b | back | 274.89, 0, 39.27, 73.2 |

`atlas.png` 1024 × 1024, 6.322 px/mm.

| face | group | size mm | uv (v down) |
|---|---|---|---|
| right | 0 | 78.54, 73.2 | 0.50781, 0.47559, 0.99219, 0.92773 |
| left | 1 | 78.54, 73.2 | 0.50781, 0.00781, 0.99219, 0.45996 |
| front | 4 | 78.54, 73.2 | 0.00781, 0.47559, 0.49219, 0.92773 |
| back | 5 | 78.54, 73.2 | 0.00781, 0.00781, 0.49219, 0.45996 |

Regenerate: `tools/workers/n7-a/flat.py` builds the dieline and art, then `tools/back_copy.py` adds the side lettering, back copy, study mark and provisional-size line.
