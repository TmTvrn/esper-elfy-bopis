# Pilot Quib

Save Sparky companion from loop.glb. This optional static cast is separate from the numbered Gallery.

![Source frame and matched views before and after](proof_sheet.png)

The opaque pilot is untouched. The dome now uses 55/255 opacity for the empty air over his fins, matching the pose in the sprite renderer. The strongest tint falls off away from the tangent so the pupil stays visible from the side. The shelf mesh keeps 32 radial segments and samples the tint less often.

| Select one version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Original | 4,417 | 4,413 | 81,256 |
| [Close-up](pilot_quib_3d.glb) | 4,624 | 4,604 | 84,812 |
| [Shelf](shelf.glb) | 3,659 | 3,556 | 66,448 |

## Motion and display

The fins, standing legs and pilot can bob and roll in the original. Keep the bowl and its occupant on one root for shelf and pickup motion. This pose fixes the waterline. If animated later, keep the water level independently of the pilot’s roll.

Y-up, +Z forward, original pivot and bounds. Preserve KHR_mesh_quantization, normalized signed 16-bit positions and linear RGBA8 vertex colors. Use unlit front faces and depth testing. Draw the opaque node first, then the original _shell with normal alpha blending and depth writes disabled. Apply the same transform to both.

## Rebuild

[Patch](repair.mjs) · [Source pose, counts and SHA-256](metrics.json) · [Shared exporter](../tools/README.md)

From the pinned BOPIS checkout with the sibling Save Sparky sources, supply the path to the shared exporter. Omit the last argument to compare in memory.

```sh
node "$EXPORTER/rebuild.mjs" pilot_quib_3d full /tmp/pilot_quib_3d.glb
node "$EXPORTER/rebuild.mjs" pilot_quib_3d shelf /tmp/pilot_quib_3d-shelf.glb
```
