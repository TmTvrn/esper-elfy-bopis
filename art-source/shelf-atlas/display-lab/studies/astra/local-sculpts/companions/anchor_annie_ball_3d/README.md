# Anchor Annie · Cannonball

Bands around the hub · Wreck Divers

![Original and revised models in the same pose](proof_sheet.png)

Annie’s curled pose has pale curved bands and small pressure pits around the navy shell. The original anchors and gold spiral remain folded across it. The shelf version uses broader cuts on the shell bands and pits. Both keep the same round silhouette.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 3,126 | 3,220 | 58,564 |
| [Shelf](shelf.glb) | 3,637 | 3,884 | 69,628 |
| [In hand](anchor_annie_ball_3d.glb) | 3,690 | 3,932 | 70,520 |

## Handling

Use this curled pose in the cannonball slot. Keep its independent center of rotation. The open standing pose is a separate file.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/tide/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs anchor_annie_ball_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
