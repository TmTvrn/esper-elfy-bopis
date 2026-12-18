# The Weeping Frond

A frown and amber sap · Paper Works

![Original and revised models in the same pose](proof_sheet.png)

The eyes droop beneath the brows, two trails of amber sap run down the husk and the original wavering frown returns. The leaf canopy remains intact. The inspection file uses finer paint cuts at the lid and drop boundaries.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 11,438 | 11,591 | 208,884 |
| [Shelf](shelf.glb) | 11,793 | 11,984 | 215,756 |
| [In hand](weeping_palm_3d.glb) | 11,829 | 12,021 | 216,416 |

## Handling

Keep the lashes, frown and drops of sap seated on the face as the fronds turn. The sap is frozen in this pose.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs weeping_palm_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
