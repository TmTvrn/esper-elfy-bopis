# The Unborn Sun

Sleeping eyelids · Starclock

![Original and revised models in the same pose](proof_sheet.png)

Replaced angular eye slashes with the source’s two sleepy curves and closed mouth. Both tiers retain the single intended head. The pickup file uses more closely spaced cuts on its closed eyes.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Packed source | 8,316 | 6,409 | — |
| Isolated archive | 5,804 | 6,409 | 112,888 |
| [Shelf](shelf.glb) | 6,097 | 6,725 | 118,468 |
| [In hand](unborn_sun_3d.glb) | 6,239 | 6,887 | 121,264 |

The raw `attic.glb` draw uses 24,948 indices. Isolation removed 2,512 duplicate triangles and retained all 162 reverse-wound pairs. The `original` metrics and the archive image refer to the cleaned, isolated model. Packed bytes are shared by the entire scenery file.

## Handling

Keep the sleepy face inside the cage. The repeated head draw was redundant. The cage, the eyelids and the small mouth remain distinct.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/orbit/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs unborn_sun_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
