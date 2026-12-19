# The stream bend from Luna

Use the [southern ellipse](show.md#southern-stream-bend) centred at **(34, 11.69, −68)**. Move the tall planting exclusion to (34, −68) with radius 18 m. Slide just the eastern lollipop plant from (8.4, −38.8) to (14.4, −38.8). Keep the west partner in place. These are study settings.

Give visitors a reason to stop **before boarding**, at (1.5, −32), facing southeast. Set a brass crescent flush with the deck there. The ship blocks the entire orbit two and a half metres farther south on the centreline. Here a seated viewer can follow every sampled position. The closest arrival collision rectangle is 1.95 m away at Luna carts. A 1.8 m turning circle fits here. Keep the middle boarding stripe clear. The side passages between hull and rail offer only 1.48 m each. Keep them moving.

## What the pod clears

The table gives conservative vertical gaps in metres, rounded to five decimals. Each pair compares a world-aligned 2.4 × 3.2 m footprint with a 4 × 4 m square enclosing every upright yaw. Pods hang 1.80 m below the track.

| Centre x | Tall exclusion radius | Ground | Stream | Closest planting |
| --- | --- | --- | --- | --- |
| 34 | 18–19 | 2.69983 / 2.56928 | 3.30298 / 3.29961 | 7.54622 / 6.75272 |
| 34 | 20–30 | same | same | 5.70321 / 5.25055 |
| 40 | 18–19 | 2.81853 / 2.67617 | 3.27700 / 3.27328 | 0.38374 / 0.05804 |
| 40 | 20–30 | same | same | −0.29175 / −0.79370 |

At x 34 the limiting surface is ground at the low pass near 90°. The aligned minimum lies between 2.6998 and 2.7097 m. Even the all-yaw bound leaves 2.56 m. In plan the outer sweep fits inside radius 14 cos(32°) + 2 = 13.873 m, leaving 4.127 m to the tall planting boundary. Check actual foliage every time the seed or placement changes.

The old mask at (80, −22) fails the overhead clearance check at both sites. Tree crowns rise 3.13 and 3.75 m above the respective aligned bottom envelopes. The new mask only rejects tall placements. Changing the rejection radius changes subsequent random draws, including small swirl shrubs. At x 40 with radius 20 a shrub actually enters the pod by 0.283 m at 90° in the unexpanded sample.

## Which way to look

Each pair counts clear rays to pod centre out of 360 at eye heights 0.95 / 1.65 m above y 0. The first two sites use radius 18 with the original curb planting. The last column includes the east plant move.

| Viewpoint (x, z) | x 34 | x 40 | x 34 revised |
| --- | --- | --- | --- |
| Grand entrance (0, −23.2) | 261 / 238 | 316 / 332 | 261 / 238 |
| Luna approach (0, −25) | 143 / 202 | 208 / 285 | 143 / 202 |
| Deck mouth (0, −31) | 316 / 336 | 306 / 297 | 346 / 354 |
| Inside (1, −32) | 327 / 329 | 294 / 321 | 360 / 360 |
| **Window (1.5, −32)** | 329 / 334 | 292 / 311 | **360 / 360** |
| Corner (2.5, −32.5) | 328 / 336 | 280 / 321 | 360 / 360 |
| Boarding centre (0, −34.5) | 0 / 0 | 9 / 0 | 0 / 0 |
| East pad (4.85, −34.5) | 237 / 317 | 99 / 214 | 277 / 360 |
| East edge (5.14, −37.6) | 244 / 360 | 240 / 341 | 244 / 360 |
| West edge (−5.14, −37.6) | 225 / 281 | 195 / 240 | 225 / 281 |
| Stern (5, −40.31) | 218 / 360 | 199 / 360 | 218 / 360 |
| Rail (6.8, −30) | 17 / 71 | 15 / 140 | 17 / 71 |
| Promenade (8, −29) | 186 / 305 | 299 / 314 | 179 / 299 |
| Lookout (18, −30) | 178 / 333 | 257 / 360 | 178 / 333 |

The x 40 site gives more glimpses at the doors. At x 34 the approach offers fragments through crowns, platform links and forecourt structures. The eastern rail hides 116 seated samples at the east edge. The west edge loses 135 seated samples to Luna itself. Moving the plant costs a few views along the promenade but opens three neighbouring positions at both heights.

## Reproduce the survey

With Node 24 and the game dependencies installed, run `node docs/plans/park/orbit-survey.mjs` from the repository root. The [survey](orbit-survey.mjs) reads Claude’s mountain at `8029539fa56d9bd58aef74bbbc0990b23b4e508a` through Git. If unavailable, pass the exact exported `floor/surroundings.js` as the first argument. The script checks its digest. The [arrival](../../../art-source/shelf-atlas/display-lab/floor/arrival.js) and [hall](../../../art-source/shelf-atlas/display-lab/floor/hall.js) builders come from the working checkout, measured here at `ccbcae2b`. All substitutions happen in memory.

- For both sites, regenerate every integer planting radius from 18 to 30. Transform indexed and instanced mesh triangles to world coordinates. Clip each intersecting triangle against the four vertical pod sides and measure its highest clipped point, including interpolated edges.
- At each 0.1° sample expand both half widths and lower the bottom by their respective maximum coordinate speeds per radian times π/3600. This covers both neighbouring half intervals. The unexpanded samples supply an upper bound on the minimum.
- Check route planner reachability from (0, 1.6) on the ground floor. Cast two-sided rays at 1° intervals to 0.90 m below the track. Report the nearest obstruction, including the real ship, terrace rail, crest and opaque label rectangles.
- These counts measure point visibility. Check full silhouettes, live passengers, moving airship effects, separate art and props, future track supports, viaduct, haze, lighting and framing in the assembled scene. A reachable point alone does not establish accessible through traffic.
