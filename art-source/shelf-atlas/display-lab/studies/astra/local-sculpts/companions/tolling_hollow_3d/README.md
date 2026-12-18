# The Tolling Hollow

Violet cracks and a living clapper · Noise Parade · Orchestra Kits

![Original and revised models in the same pose](proof_sheet.png)

The paint follows the source cracks around the eye. A dark pupil and violet iris face the original direction. The bell keeps all eight bronze lobes and its hanging ring. Both filenames resolve to the same mesh. One copy serves the shelf and the pickup.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 7,264 | 8,662 | 148,696 |
| [Shelf](shelf.glb) | 9,861 | 11,576 | 199,276 |
| [In hand](tolling_hollow_3d.glb) | 9,861 | 11,576 | 199,276 |

## Handling

The eye belongs to this bell’s clapper. Leave the separate six-lobed small bell alone. For a swinging clapper the violet iris lines must move with the eye.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/hollow/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs tolling_hollow_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
