# The Stitched Sentinel

Mask and brow crack · Curio Club

![Original and revised models in the same pose](proof_sheet.png)

The original mask now shows two closed eyelids, a small mouth and a violet fracture across the brow. The shelf file simplifies the outlines of the mouth and lids while keeping the deliberate crack.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 3,962 | 5,058 | 85,632 |
| [Shelf](shelf.glb) | 4,447 | 5,632 | 95,456 |
| [In hand](stitched_seraph_3d.glb) | 4,740 | 5,994 | 101,556 |

## Handling

Keep the fractured mask on its existing pivot. The closed lids are part of the expression. The raised brow crack follows the head.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/gale/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs stitched_seraph_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
