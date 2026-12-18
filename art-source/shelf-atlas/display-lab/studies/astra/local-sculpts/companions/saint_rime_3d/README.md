# Elder Rime

Save Sparky companion from station.glb. This optional static cast is separate from the numbered Gallery.

![Source frame and matched views before and after](proof_sheet.png)

The four porcelain faces use finer samples of their original paint. The selector requires the original 130-face masks so it skips the lamps sharing the same group numbers. The shelf tier reduces sampling density on the expressions. The drum, threads, legs and fringe are unchanged.

| Select one version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Original | 6,102 | 6,598 | 116,944 |
| [Close-up](saint_rime_3d.glb) | 12,415 | 13,497 | 237,644 |
| [Shelf](shelf.glb) | 9,226 | 10,067 | 177,344 |

## Motion and display

Keep all four faces on the drum. The original turns the body and moves the hanging ornaments, fringe and spire. In this static pose the lamps and fringe travel with the drum. Turning the whole figure exposes each expression.

Y-up, +Z forward, original pivot and bounds. Preserve KHR_mesh_quantization, normalized signed 16-bit positions and linear RGBA8 vertex colors. Use unlit front faces and depth testing. There is one opaque node. The source has no glass shell for this figure.

## Rebuild

[Patch](repair.mjs) · [Source pose, counts and SHA-256](metrics.json) · [Shared exporter](../tools/README.md)

From the pinned BOPIS checkout with the sibling Save Sparky sources, supply the path to the shared exporter. Omit the last argument to compare in memory.

```sh
node "$EXPORTER/rebuild.mjs" saint_rime_3d full /tmp/saint_rime_3d.glb
node "$EXPORTER/rebuild.mjs" saint_rime_3d shelf /tmp/saint_rime_3d-shelf.glb
```
