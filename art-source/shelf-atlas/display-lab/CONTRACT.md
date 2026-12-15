# Display Lab module contract

One file per display: `displays/NN.js` (NN = 01..20). Optional crop notes: `crops/NN.json`. Nothing else.

```js
import { POOLS, ITEMS } from '../lab/items.js'   // POOLS['NN'] = your image files; ITEMS[file] = {title, maker, year, pack, w, h, ...}
export const title = 'Carded figure peg wall'    // shown in the gallery menu
export const note = 'one line on what this display tests'
export function build(api) { ... }                 // place primitives; called once
```

## Frame and limits
Meters. x right, y up (0 = floor), z toward the aisle. **The display front faces +Z.**
Bay: x -3..3, z -2.6..1.6, top 2.7 m (header signs to 3.0). The shopper walks at z > 1.6, eye 1.6 m, cart view about 1.15 m.
Reachable product: 0.15 to 1.9 m. Keep walk-up clearance; no floating collages.

## Primitives (all `y` values are the BOTTOM of the thing; angles in degrees)
- `api.box({x,y,z,w,h,d,color,ry,rx,rz})`: fixture parts (gondola uprights, shelves, lips, plinths, pegs, glass edges). Warm neutral colors.
- `api.pack({img, crop:[px,py,pw,ph], x,y,z,w,h?,d, side, face:'front'|'top', back, ry,rx})`: a real package. The crop (pixels in the source image) goes on the front (+Z) face, or on the top face with `face:'top'` (flat lids in stacks). `h` defaults to `w * crop aspect`, so aspect is preserved. `side` colors the other faces: pick a color sampled from the package edge.
- `api.card({img, crop, x,y,z,w,h?, ry,rx, bill})`: flat card: peg card, header, cut-out silhouette, poster. `bill: N` turns it toward the viewer about its vertical axis, clamped to ±N degrees (sprite-tree style). Use small values (10..35) and only on free-standing cards.
- `api.label({text,x,y,z,w,h,bg,fg,bold,ry,rx})`: printed sign / shelf ticket / price strip.
- `api.shadow({x,y,z,w,d,strength})`: soft contact shadow under plinths, stacks, shelf rows.
- `api.at({x,y,z,ry}, () => {...})`: nested transform (yaw only) to build a repeated unit.
- `api.rand()`: seeded random. `api.aspect(img, crop)`: h/w.

Repeat facings of the same package freely inside your display (many facings, rows deep). Use only images in your own pool, so no image repeats across the store. A category without good photos: use the closest package you have, or plain colored boxes with a label as stand-ins.

## Tools (run from art-source/shelf-atlas/display-lab)
- `python3 -I tools/sheet.py NN /tmp/.../sheetNN.png` contact sheet of your pool, then view it. View single files by converting to PNG with PIL into your scratch dir.
- `node tools/smoke.mjs NN` must say `ok`; fix warnings.
- `node tools/shot.mjs NN OUT_PREFIX` (once present) renders your bay from front, oblique and cart views via the running lab server; view the PNGs.
