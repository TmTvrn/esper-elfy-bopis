# Licoria: dimensioned wrap (flat)

`retail/licoria-kiosk` · pouch **provisional size 130 × 200 × 30 game mm** (W × H × D) · `dieline.py pouch --w 130 --h 200 --d 30`

Bleed 3.0 mm, safe 5.0 mm, viewBox `-15 -15 160 506`. Front art: pouch front cut-out fitted (meet) on FRONT over a #1d1c1f flood.

| panel | face | rect x, y, w, h |
|---|---|---|
| front | front | 0, 0, 130, 200 |
| bottom | bottom | 0, 200, 130, 60 |
| back | back | 0, 260, 130, 200 |

`atlas.png` 1024 × 1024, 3.817 px/mm.

| face | group | size mm | uv (v down) |
|---|---|---|---|
| bottom | 3 | 130, 60 | 0.00781, 0.76855, 0.49219, 0.99219 |
| front | 4 | 130, 200 | 0.00781, 0.00781, 0.49219, 0.75293 |
| back | 5 | 130, 200 | 0.50781, 0.00781, 0.99219, 0.75293 |

Regenerate: `tools/workers/n7-a/flat.py` builds the dieline and art, then `tools/back_copy.py` adds the side lettering, back copy, study mark and provisional-size line.
