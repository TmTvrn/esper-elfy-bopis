# The Brood Heart

An iris behind closed valves · Hatchwood · The night nursery

![Original and revised models in the same pose](proof_sheet.png)

The game paints an amber iris separately, even with the shell closed. Its unalerted gaze, dark slit and white point now sit on the existing eyeball. The valves and stalk are untouched. Only the small patch at the center of the valves changes density. Both files keep the dense outer plates.

| Version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Archive | 37,756 | 31,871 | 610,156 |
| [Shelf](shelf.glb) | 37,972 | 32,122 | 614,488 |
| [In hand](brood_heart_3d.glb) | 38,013 | 32,166 | 615,264 |

## Handling

The iris and its glint are projected onto the closed valves at rest. Tracking and diffuse glow remain separate effects. The open pod keeps its original model.

Use one tier at a time. Apply the same packed transform to every node. The cast is static and uses the original pivot and bounds, +Y up and +Z forward. Keep normalized signed 16-bit positions, linear RGBA8 colors and unlit front faces.

## Source and rebuild

[Source patch](../tools/poses/hollow/repairs.mjs) · [Rebuild instructions](../tools/poses/README.md) · [Sizes, sites, bounds and SHA-256](metrics.json)

Run `node ../tools/poses/recast.mjs brood_heart_3d full` here with BOPIS_REPO set to the pinned BOPIS checkout. Use `shelf` to reconstruct the display tier. The comparison shows local software renders of the actual GLBs. The store lighting and pickup camera may vary.
