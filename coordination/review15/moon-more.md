# Moon Tickler · both aisle walks

**Keep the high cheek. Tilt the upper edge 40 cm back toward the wall.** Keep the lower lip at the [original B position](moon-test.md), h 5.60 and d 1.60. At h 7.04 use d 1.20. Interpolate depth linearly for the moon, Skipwick and courier. Taper the cheek back to d 1.00 above h 6.18. Keep the [existing elevation](moon-test.svg) and the aisle footprint.

This gives the named cart shot **24 / 35 px** above the crown at 810 × 540 / 1280 × 800, up from 3 / 5 px. Moving the *whole* face back to d 1.25 cut the closest projected passenger gap to 9 px at 540. The tilt keeps 17 px.

## What a moving shopper can see

Across 71 positions, a level camera facing the launch wall never fits the whole group. Walking from Gates toward Choir, the cart sees the last sliver of cheek at x 17.2 and a standing player at x 18.3. From Choir those are the first glimpses. Even at the [Explore entrance pitch](../../art-source/shelf-atlas/display-lab/floor/play.js#L427-L456) of +0.116 rad, the entire cheek fits only from x 14.5 to 15.2 cart or 16.4 standing. Looking straight along either direction of travel misses the full group even at +22°. **Keep a low trail of stars beside ROCKET HIGHER to invite a glance up.** No forced camera movement.

For a deliberate look, the complete group fits at all 71 positions at both resolutions. Minimum projected margins below are in pixels at **540 / 800** screen height.

| Eye and test pitch | Above group | To passenger and port | To rocket body | Below Cloud Stack strip |
|---|---:|---:|---:|---:|
| Cart 0.95 m, +22° | 33 / 49 | 17 / 26 | 24 / 36 | 62 / 92 |
| Standing 1.65 m, +18° | 27 / 40 | 24 / 36 | 31 / 45 | 15 / 23 |

At +22° standing the group still clears the passenger, but the price strip is cut at 52 of 71 marks. Use +18° for that comparison. The projected gap to the logo exceeds 55 px at 540. The gate-side camera still crops the wordmark. Read prices and operate the demos at the shelf.

## Repeat at 6026f1be

1. Traverse x 14.50 → 21.50 and reverse at world z 40.15, in 0.10 m steps. At 3.25 m/s each pass takes 2.15 s. Aim horizontally at x 19.80, z 44.77. Test level, entrance pitch and the raised pitches above with [75° vertical field](../../archive/gray-store/src/render/cameras.js#L9). Reverse sweeps share the same static poses. These samples assume the player turns to look.
2. Project the proposed envelopes and the [rocket and passenger parts](../../art-source/shelf-atlas/display-lab/floor/sky-walls.js#L50-L80) with the [hall’s near geometry and YXZ rotations](../../art-source/shelf-atlas/display-lab/floor/hall.js#L22-L45). Take the largest separating gap along the projected convex hull edge normals, then the minimum over the walk. The [ceiling ribbon](../../art-source/shelf-atlas/display-lab/floor/hall.js#L338-L351) at z 44.20 bottoms near h 7.09 over this span. Its rear edge ends at z 44.30, ahead of the cheek at z 44.38. Keep mounts away from the cream trim at d 0.608.
3. Verify the physical mock-up in motion with a stopped shopper, supports, lighting and UI. These are sampled geometric bounds with conservative boxes for tiny accents. They cannot establish expression recognition, crowd visibility or collision-free mounting.
