# Preview F3: Melt House 9:16 cone print on the vertical menu wall (seat prevF3)

Status: PREVIEW only, on branch `claude/art-prevF3` (from `claude/art-preview` f89813ef). Not for main. Reversible by reverting the commit.

Master: `f3-products-23-24-melt-house-r1.png` on `astra/art-room-45-proofs` (dc12f13d), 941 x 1672, 9:16. Not committed; only the runtime copy is.

## What changed (`art-burger.mjs`)
- New runtime copy `logos/melthouse-cone-print.png`: 288 x 512 (hero panel, under the 512 px cap), natural 9:16 aspect, 256-colour palette PNG, 101,022 bytes. This is the whole payload added (about 135 KB inlined in the built HTML).
- Placed with the existing `decal()` helper (MeshBasicMaterial, sRGB, `?inline` data URI) on the Melt House vertical menu wall, east face, behind the Melt House counter: centre x -20.155, height 2.535 above the L4 floor (y 8.535), z 4.05, 0.658 m wide x 1.17 m tall, 6.2 cm in front of the wall. That fills the 1.17 m inset h 1.95..3.12, directly below the original logo board (h 3.25..4.19).
- Removed the hand-built teal photo, cream paper frame, faceted cone, teal cuff, chocolate drizzle, glint and the blockout cherry, so no duplicate scoop sits on the photograph.
- Untouched: the approved #23 Melt House logo plane in `art-logos.mjs` (0.95 x 0.78 m at -20.04, 9.72, 4.05) with its cherry and chocolate board, the three live price rows (MELT CUP CLOUD / VANILLA / BERRY 4, still code text at h 1.14..1.62), the blue plaque, the red field, the mustard blobs and cream wave, the counter cones, the A-frame.
- Sightline from the dining edge (-12.5, 7.03, 8) to the Dripburger gantry and wordmark: nothing was added in front of it (the print is flat on the far wall).

## Shots (960 x 540; before / after, same cameras)
| View | Day before | Day after | Night before | Night after |
|---|---|---|---|---|
| Cart eye at the menu wall, from the queue lane (-16.6, 7.65, 4.05) | [b](prevF3/before-meltClose.jpg) | [a](prevF3/after-meltClose.jpg) | [b](prevF3/before-meltCloseN.jpg) | [a](prevF3/after-meltCloseN.jpg) |
| Melt House counter from the lane (-15, 7.65, 5.4) | [b](prevF3/before-melt.jpg) | [a](prevF3/after-melt.jpg) | [b](prevF3/before-meltN.jpg) | [a](prevF3/after-meltN.jpg) |
| Low side view past the counter (-14.2, 7.65, 2.2) | [b](prevF3/before-meltMid.jpg) | [a](prevF3/after-meltMid.jpg) | [b](prevF3/before-meltMidN.jpg) | [a](prevF3/after-meltMidN.jpg) |
| Dining edge (-12.5, 7.03, 8) toward Dripburger | [b](prevF3/before-sight.jpg) | [a](prevF3/after-sight.jpg) | [b](prevF3/before-sightN.jpg) | [a](prevF3/after-sightN.jpg) |

## Flags for Steven
1. At 0.658 m wide the print is small on a 1.5 m wall; the old photo panel was 0.9 x 1.3 m. The 1.17 m inset was the stated limit, so I kept it. The empty brown lower quarter of the master reads as a poster margin above the rows.
2. The print's own teal card and scoop replace the blockout cone, so the old cone's faceted-cone-with-cuff "subtle change" now lives only on the counter cone rack.
