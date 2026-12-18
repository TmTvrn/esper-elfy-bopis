# Lady Gloss

Eyes and mouth · Palace Charms · Heart mirror

![Original and revised models in the same pose](proof_sheet.png)

Restored the paired red eyes, brighter inner marks and small dark mouth. The shelf mesh samples the painted face more coarsely. Both versions use the living figure’s original palette and preserve the crest and the fan.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 2,784 | 3,200 | 56,256 |
| [Shelf](shelf.glb) | 2,984 | 3,464 | 60,648 |
| [In hand](lady_gloss_3d.glb) | 3,304 | 3,682 | 65,184 |

## Handling

Use the cream and red original in the vanity slot. Keep the separate silver reflection on its own transform. The fan and the swept crest are fixed in this pose.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/orbit/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs lady_gloss_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
