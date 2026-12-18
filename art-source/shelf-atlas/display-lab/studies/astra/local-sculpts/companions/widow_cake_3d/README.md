# The Widow Cake

Sleepy eyes on all three tiers · Witching Hour

![Original and revised models in the same pose](proof_sheet.png)

All three fluted tiers carry closed eyelids, lashes and wine-red tears. Both sockets on the rider glow. The source veil still covers part of the icing. The near view resolves more lashes and highlights around the three tiers. Both versions omit the 279 already collapsed facets.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Packed source | 12,964 | 11,370 | — |
| Isolated archive | 12,685 | 11,323 | 213,148 |
| [Shelf](shelf.glb) | 15,201 | 14,533 | 266,792 |
| [In hand](widow_cake_3d.glb) | 15,721 | 14,833 | 273,512 |

The raw `loop.glb` draw uses 38,892 indices. Isolation removed 279 collapsed triangles and retained all 2,012 reverse-wound pairs. The `original` metrics and the archive image refer to the cleaned, isolated model. Packed bytes are shared by the entire scenery file.

## Handling

Keep the rider and veil on the cake’s root. Some of the eyelids are visible only as the figure turns. The original veil still crosses them.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs widow_cake_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
