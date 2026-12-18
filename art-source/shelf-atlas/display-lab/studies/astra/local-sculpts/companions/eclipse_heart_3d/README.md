# The Eclipse Heart

Save Sparky companion from attic.glb. This optional static cast is separate from the numbered Gallery.

![Source frame and matched views before and after](proof_sheet.png)

The radial cuts follow the source disk shader, with both windings retained. The mask is sampled more densely to restore its eye slits, seams and violet paint. The shelf version reduces interior strips to 60 samples and keeps 120 along both outside edges and walls.

| Select one version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Original | 6,972 | 5,465 | 108,576 |
| [Close-up](eclipse_heart_3d.glb) | 15,606 | 12,861 | 249,160 |
| [Shelf](shelf.glb) | 10,943 | 8,771 | 172,100 |

## Motion and display

The source independently rotates and tilts the disk, pulses the core, blinks the mask and animates the corona. The mask intentionally floats beside the core. Keep the disk and mask positions as captured for pickup. The screen-space corona is excluded.

Y-up, +Z forward, original pivot and bounds. Preserve KHR_mesh_quantization, normalized signed 16-bit positions and linear RGBA8 vertex colors. Use unlit front faces and depth testing. There is one opaque node. The source has no glass shell for this figure.

## Rebuild

[Patch](repair.mjs) · [Source pose, counts and SHA-256](metrics.json) · [Shared exporter](../tools/README.md)

From the pinned BOPIS checkout with the sibling Save Sparky sources, supply the path to the shared exporter. Omit the last argument to compare in memory.

```sh
node "$EXPORTER/rebuild.mjs" eclipse_heart_3d full /tmp/eclipse_heart_3d.glb
node "$EXPORTER/rebuild.mjs" eclipse_heart_3d shelf /tmp/eclipse_heart_3d-shelf.glb
```
