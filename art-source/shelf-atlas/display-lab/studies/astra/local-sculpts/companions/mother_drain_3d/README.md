# Little Mother Drain

A face inside the hood · Bath Brigade

![Original and revised models in the same pose](proof_sheet.png)

The two-sided lining now shows inside the hood. Two original line paths give her back a crooked grin and one tooth. The ladle still passes in front of her face. The shelf version uses four-sided rods for the two mouth strokes. The close-up uses six. Both retain the interior hood lining.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 6,115 | 6,411 | 114,784 |
| [Shelf](shelf.glb) | 6,332 | 6,447 | 116,540 |
| [In hand](mother_drain_3d.glb) | 6,368 | 6,465 | 116,972 |

## Handling

Let the ladle, chain and hood sway together on pickup. The tooth and two curved mouth strokes stay seated inside the hood. The ladle crosses the face at this angle.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs mother_drain_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
