# Art Room applied: prevNjewel seat (Aster sightline fix, N40 Tideform dial)

PREVIEW ONLY. Branch `claude/art-prevNjewel` from `origin/claude/art-preview` (140c7b94). Owned files: `docs/plans/park/spring-arcade/art-wands.mjs`, `art-jewelry2.mjs`, `logos/tideform-dial.jpg`, this note and `applied/prevNjewel/`. N40 master (neon, 1024 x 1024) was fetched with `git show | git lfs smudge` and is not committed. Payload added: 37,266 bytes (tideform-dial.jpg, 384 px). `node build.mjs` passes, page load 0 errors, `verify.py` passes.

## 1. Aster sightline (E3), fixed by option (a) only
Cause: the Core Pulse fan lid (1.62 m wide, 0.92 m tall, top 1.77 m above the floor) sat on the line from the east aisle to Aster's head. Fix in `art-wands.mjs`: the lid is now 1.30 m wide and 0.57 m tall (scale 0.8 x 0.62; same half-fan, copper ribs, copper rim bead, lit gold back rim). Back-plate name labels shrunk to fit (0.72 and 0.80 m wide). The lid is still an opened trio-case lid with a finished back. Counter, wands, Aster, dais, rug, Calyx, canopy, Tideform and the doorway did not move, so no lane or the ST-NE refuge clearance changed. Options (b) and (c) were not needed.
From the prevE e3-aisle camera (east aisle, (38.8, 13.03, 29.8) looking at (34, 14.0, 32.35), fov 30, cart eye) her head, glossy eyes, collar, antennae, open hand and floating bloom now read, with the ribbon arc. From the straight-on lane her wand is visible too.

| View | Before | After |
|---|---|---|
| East aisle, day | [before](prevNjewel/before-e3-aisle.jpg) | [after](prevNjewel/after-e3-aisle.jpg) |
| East aisle, night | [before](prevNjewel/before-e3-aisle-night.jpg) | [after](prevNjewel/after-e3-aisle-night.jpg) |
| Straight on (x 34.0 lane), day | [before](prevNjewel/before-e3-straight.jpg) | [after](prevNjewel/after-e3-straight.jpg) |

## 2. N40 Tideform dial engraving
Surface: the existing sloped slate base of the Tideform table (centre (37.3, 36.3), slate 0.98 x 0.66 m, tilt 0.42 rad, rising to the north). Method (a): the 1024 px master (brass rim, three rune channels, cyan spiral teardrop, four gold ticks, inside a square slate field) downscaled to 384 px JPEG, printed unstretched 1:1 as a 0.64 m square MeshBasicMaterial plane (sRGB) lying on the slate top, image top toward the high (north) end. Footprint, rings, brass corners, post, sign unchanged. No crop needed (the master has no defects that matter at cart distance; the rune ring is readable from the aisle side from about 1.2 m eye height up).
N33 reference: the current display already has the three floating aqua rune rings at distinct heights, so those were kept. One cheap detail adopted: a small physical gold ring with a cyan stone on a plum pad on the table top, east edge (x 37.85, z 36.42), clear of the slate. Not adopted: the 3/4 angle, two-post arch, and slate-sign teardrop retouch (would change the footprint or the existing sign).

| View | Before | After |
|---|---|---|
| Approach from the south at cart eye, day | [before](prevNjewel/before-tide-cart.jpg) | [after](prevNjewel/after-tide-cart.jpg) |
| Approach, night | [before](prevNjewel/before-tide-cart-night.jpg) | [after](prevNjewel/after-tide-cart-night.jpg) |
| Raised view (1.0 m above cart eye), day | [before](prevNjewel/before-tide-high.jpg) | [after](prevNjewel/after-tide-high.jpg) |
| Raised view, night | [before](prevNjewel/before-tide-high-night.jpg) | [after](prevNjewel/after-tide-high-night.jpg) |
| Farther south, day | [before](prevNjewel/before-tide-mid.jpg) | [after](prevNjewel/after-tide-mid.jpg) |

## Flags
1. At cart eye the dial is seen at a shallow angle and the lowest floating ring and the lit drop stone cover part of the centre; the outer rune ring and brass rim read best.
2. The little merchandise ring is tiny (0.06 m) and only reads from close.
3. Grayscale pass not done.
