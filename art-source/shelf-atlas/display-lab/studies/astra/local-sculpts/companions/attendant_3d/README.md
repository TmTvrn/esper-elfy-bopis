# The Attendant

An eye between the fronds · Curio Club

![Original and revised models in the same pose](proof_sheet.png)

The existing hair still conceals part of the face. The mint eye between its strands now has the dark pupil, upper glint and curved lid of the source painting. Both tiers place the eye under the hair. The pickup file samples its edges more closely.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 9,583 | 9,296 | 170,204 |
| [Shelf](shelf.glb) | 9,713 | 9,435 | 172,676 |
| [In hand](attendant_3d.glb) | 9,735 | 9,454 | 173,036 |

## Handling

The hair still crosses the face. Turn slightly to the side to see the iris and its glint between the strands.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs attendant_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
