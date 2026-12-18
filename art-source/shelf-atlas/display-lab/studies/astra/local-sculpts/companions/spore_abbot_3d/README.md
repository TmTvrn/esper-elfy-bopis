# The Spore Elder

Lens and vents · Paper Works

![Original and revised models in the same pose](proof_sheet.png)

Restored the dark slit pupil, lens glint and three horizontal mouth vents. The pickup mesh spends extra facets on the glint and the short ends of the mouth vents.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 6,611 | 6,482 | 118,612 |
| [Shelf](shelf.glb) | 7,377 | 7,365 | 133,828 |
| [In hand](spore_abbot_3d.glb) | 8,197 | 8,042 | 146,872 |

## Handling

Keep the slit pupil and pinpoint glint inside the lens. The three horizontal vents stay on the faceplate.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/orbit/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs spore_abbot_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
