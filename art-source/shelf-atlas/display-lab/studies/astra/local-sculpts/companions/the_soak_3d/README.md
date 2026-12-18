# The Soak

Save Sparky companion from station.glb. This optional static cast is separate from the numbered Gallery.

![Source frame and matched views before and after](proof_sheet.png)

Reversing the opaque inner wall lets the near side reveal the toy. The skin includes its original tone shifts. Both button eyes and the main pupils and highlights, smile and seven bubbles return. Coarser sampling of the eyes, gloss and smile saves triangles on the shelf.

| Select one version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Original | 4,587 | 3,874 | 75,796 |
| [Close-up](the_soak_3d.glb) | 12,893 | 12,367 | 227,584 |
| [Shelf](shelf.glb) | 7,821 | 7,237 | 135,588 |

## Motion and display

The sprite changes its lean, wobble, mouth, drips and bubbles. The toy stays inside the body. Rotate the two nodes together. The toy and bubbles are frozen in the display pose, and the near highlight may cross them during pickup.

Y-up, +Z forward, original pivot and bounds. Preserve KHR_mesh_quantization, normalized signed 16-bit positions and linear RGBA8 vertex colors. Use unlit front faces and depth testing. Draw the opaque node first, then the original _shell with normal alpha blending and depth writes disabled. Apply the same transform to both.

## Rebuild

[Patch](repair.mjs) · [Source pose, counts and SHA-256](metrics.json) · [Shared exporter](../tools/README.md)

From the pinned BOPIS checkout with the sibling Save Sparky sources, supply the path to the shared exporter. Omit the last argument to compare in memory.

```sh
node "$EXPORTER/rebuild.mjs" the_soak_3d full /tmp/the_soak_3d.glb
node "$EXPORTER/rebuild.mjs" the_soak_3d shelf /tmp/the_soak_3d-shelf.glb
```
