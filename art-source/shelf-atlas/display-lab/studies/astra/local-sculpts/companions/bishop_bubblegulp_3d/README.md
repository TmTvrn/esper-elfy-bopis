# Baron Bubblegulp

Six pink gills · Bubbleform · Hoop tricks

![Original and revised models in the same pose](proof_sheet.png)

Six stalks and their alternating fringes reach the original glowing tips. The gold eyes have bar pupils again. Both water streams use their original transparent geometry. The shelf version uses slimmer triangular cross sections on the gill lines and lower sampling density on the eyes. The two water streams are identical at both levels.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 5,435 | 5,171 | 96,480 |
| [Shelf](shelf.glb) | 7,305 | 6,708 | 126,172 |
| [In hand](bishop_bubblegulp_3d.glb) | 7,968 | 6,972 | 133,316 |

## Handling

Keep the six pink gills, gold eyes and transparent water on one root. The gills end at the original glints. Draw both water streams after the body.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces. Draw the solid node first, then its separate alpha shell with depth testing on and depth writes off. Position, color and index buffers of the shell are byte-for-byte unchanged.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs bishop_bubblegulp_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
