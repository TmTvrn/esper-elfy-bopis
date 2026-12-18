# Sporesip · cloud fizz: dimensioned wrap (flat)

`retail/sporesip-nectar` · can **provisional size 113 × 208 × 113 game mm** (W × H × D) · `dieline.py label --dia 113 --h 175.1`

Bleed 3.0 mm, safe 5.0 mm, viewBox `-15 -15 393 235.66`. Front art: cylinder unwrap 122.3 mm arc (±62°) centred on FRONT.

| panel | face | rect x, y, w, h |
|---|---|---|
| back_a | back | 0, 0, 44.37, 175.1 |
| left | left | 44.37, 0, 88.75, 175.1 |
| front | front | 133.12, 0, 88.75, 175.1 |
| right | right | 221.87, 0, 88.75, 175.1 |
| back_b | back | 310.62, 0, 44.37, 175.1 |

`atlas.png` 1024 × 1024, 2.836 px/mm.

| face | group | size mm | uv (v down) |
|---|---|---|---|
| right | 0 | 88.75, 175.1 | 0.00781, 0.50781, 0.25391, 0.99219 |
| left | 1 | 88.75, 175.1 | 0.26953, 0.00781, 0.51562, 0.49219 |
| front | 4 | 88.75, 175.1 | 0.53125, 0.00781, 0.77734, 0.49219 |
| back | 5 | 88.74, 175.1 | 0.00781, 0.00781, 0.25391, 0.49219 |

Regenerate: `tools/workers/n7-a/flat.py` builds the dieline and art, then `tools/back_copy.py` adds the side lettering, back copy, study mark and provisional-size line.
