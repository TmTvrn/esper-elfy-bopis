# Lady Gloss · Reflection

Silver reflection · Palace Charms · Heart mirror

![Original and revised models in the same pose](proof_sheet.png)

Used the ghost palette and diagonal silver pattern on the original silhouette. The original reflection slot is opaque. To keep its material and node layout intact the GLBs show the ghost tint over a fixed mirror pattern. Shelf stripes are ten source pixels apart. Pickup stripes use the original five-pixel interval.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 2,784 | 3,200 | 56,268 |
| [Shelf](shelf.glb) | 4,730 | 4,312 | 81,312 |
| [In hand](lady_gloss_glass_3d.glb) | 6,207 | 5,817 | 108,240 |

For independent ghost transparency and a moving glint, see the [optional mirror layers](layers/). The ordinary files above work on their own.

## Handling

This is the independent mirror figure. Place it in its own slot. Its silver stripes and diagonal highlight use the source mirror projection. Avoid placing it over the solid figure.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/orbit/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs lady_gloss_glass_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
