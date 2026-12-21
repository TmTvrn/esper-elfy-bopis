# Applied · imgN4 seat: N4 DRIPBURGER #58 menu photograph (Image pass #45)

Scene file: `docs/plans/park/spring-arcade/art-burger.mjs` (only module edited). Coordinates are plan metres (x east, height above the Sky Canteen floor at y 6, z north). Shots are small JPEGs in [`imgN4/`](imgN4/): `before-*` / `after-*`, `c` colour, `g` grayscale, `n` night; views `sight` (the dining-edge camera), `poster` (close, from the queue lane), `line` (queue head, looking up the kitchen line) and `dining` (wider, from the tables). Nothing in `coordination/art-room/` outside `applied/` was touched. The master is untouched and not committed.

Master: `art-source/shelf-atlas/display-lab/studies/art-room-45/local/products-58-dripburger-menu-nb3-4k-r1.jpg` on `codex/art-room-45-nb3` at d25d4f0f (NB3 4K, 4672 x 3504, 4:3), read without merging that branch. Local Astra's note: C1 plus #58, one magenta drip, purple background, no checker in the photo, the existing sign keeps the selected C1 lettering and the original A1 girl, no artwork needs to move.

## What the photo is

A studio photograph of the plant-based hero stack (sesame bun, crispy onion strings, melted cheese, portobello, purple sweet-potato slices, lettuce, a single magenta drip) on black paper over a plum background. **It contains no lettering and no prices**, so nothing in it duplicates the live code text. No people, no animals, no marks, no slogan copy.

## Runtime copy

| File | Source | Size | Bytes |
|---|---|---|---|
| `logos/dripburger-menu.png` | the master, Lanczos to 512 x 384, 256-colour palette PNG (no dither; the full-colour PNG was 268 KB, a q82 JPEG 32 KB) | 512 x 384 | 92,309 |

**Payload added: 92,309 bytes** (about 123 KB in the page after base64 inlining), under the 400 KB batch limit. The master is not in Git on this branch.

## Placement (one MeshBasic textured plane at natural 4:3, never stretched, the same decal method as the A1/C1 art)

Where: the **east face of the hood flue**, centred z 8.0, x -19.45 (face), photo 1.04 x 0.78 m centred at h 3.34 (h 2.95..3.73), framed by a pink paper shadow plate the width of the flue (z 7.4..8.6, h 2.76..3.84), an ink frame, a cream mat, a lime/violet checker foot (h 2.80..2.90, **outside the photo**) and a lit lime top edge so it holds at night.

Why here, and what was rejected:
- **Back wall above the hood** (my first build, removed): the hood lip hides the lower half from the queue lane and the gantry boards hide the upper half from the dining edge, and at 7.6 m it came out about 100 px wide.
- **Gantry boards**: they carry the live headings and prices in code. Putting the photo on a board face would crowd that text, so the boards stay as they are.
- **Counter-face collage, A-frames**: stickers 0.6 m wide at most; too small for a photograph.
- **Flue face**: the flue is the only stretch of the kitchen line that clears the hood from the lane and the gantry sill from the dining edge (a ray from the camera at (-12.5, 7.03, 8) crosses the gantry plane at h 2.8..3.1 for the photo's height range), it is at z 8.0, the same z as the dining-edge sightline's target (8.5), and it sits directly under the BURGERS board and above the hero stack on the counter, so the photo, the stack and the prices read as one group.

Not moved or changed: the gantry DRIPBURGER wordmark and its checker flanks, every winking girl sticker (gantry, counter face, marquee ends), the BURGERS / SIDES / DRINKS boards and the polaroid relief on the hero board, the A-frames, the Loop marquee and its text. All edits are additions in a new block placed before the JELLY MILK ad block.

## Checks

- Dining-edge sightline (-12.5, 7.03, 8) toward (-18, 7.3, 8.5): the new panel is on the flue at x -19.45, behind everything already in that view; nothing was added below h 2.76 or in front of the gantry. [Before colour](imgN4/before-sight-c.jpg) / [after](imgN4/after-sight-c.jpg); [grayscale before](imgN4/before-sight-g.jpg) / [after](imgN4/after-sight-g.jpg); [night before](imgN4/before-sight-n.jpg) / [after](imgN4/after-sight-n.jpg). The burger reads in colour, grayscale and at night (the plane is MeshBasic, so it matches the other logo planes), and the lit lime top edge gives it an outline in the dark.
- Close from the lane: [before](imgN4/before-poster-c.jpg) / [after](imgN4/after-poster-c.jpg); queue head: [before](imgN4/before-line-c.jpg) / [after](imgN4/after-line-c.jpg); dining tables: [before](imgN4/before-dining-c.jpg) / [after](imgN4/after-dining-c.jpg). Grayscale and night versions of each are alongside.
- `node build.mjs` passes. Every load: 0 page errors (SwiftShader, one browser at a time under the lock). No test suites.

## Flags for Steven and the director

1. **The hood hides the foot of the photo from right at the counter.** From the lane, about the lowest 15 percent of the frame (the checker foot and the bottom of the black paper) is behind the hood lip; from the dining side nothing is hidden. The burger itself is above the hood line from everywhere I tried.
2. **The photo is on the small side at the dining edge** (about 1 m wide at 7 m). The Sky Canteen ceiling, the hood and the gantry leave a window of only about 0.9 m on the flue, so a bigger photo would mean moving the gantry boards, which this task excludes.
3. **Two burger images now stand close together** (the polaroid relief on the BURGERS board and the photograph). The relief is a modelled stack from the earlier pass; I left it. If it is redundant, the relief could go.
4. **A wording question**: the photo shows no label, so the poster has none. If Steven wants a heading on the poster (for example the stack's name), it should come from the code text on the gantry rather than being printed on the art.
