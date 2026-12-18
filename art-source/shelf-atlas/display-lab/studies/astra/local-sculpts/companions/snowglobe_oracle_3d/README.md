# The Frostglass Oracle

Save Sparky companion from station.glb. This optional static cast is separate from the numbered Gallery.

![Source frame and matched views before and after](proof_sheet.png)

The navy far wall faces inward. Its missing side reflects the authored gradient. Snow and facial marks use the posed particle coordinates, omitting free flakes that pierce the bowl. The frosted rim fades toward the center and three arcs and a glint follow the crystal. The shelf version coarsens the liner and glass paint.

| Select one version | Triangles | Vertices | Bytes |
|---|---:|---:|---:|
| Original | 6,873 | 7,251 | 130,068 |
| [Close-up](snowglobe_oracle_3d.glb) | 15,043 | 14,647 | 267,876 |
| [Shelf](shelf.glb) | 10,840 | 10,506 | 192,964 |

## Motion and display

The face uses the watch pose. The village, beads and snow are captured in place. The source animates the snow, gear, swing and sway. For pickup, turn the entire assembly together. Snow positions and reflections are fixed to the globe.

Y-up, +Z forward, original pivot and bounds. Preserve KHR_mesh_quantization, normalized signed 16-bit positions and linear RGBA8 vertex colors. Use unlit front faces and depth testing. Draw the opaque node first, then the original _shell with normal alpha blending and depth writes disabled. Apply the same transform to both.

## Rebuild

[Patch](repair.mjs) · [Source pose, counts and SHA-256](metrics.json) · [Shared exporter](../tools/README.md)

From the pinned BOPIS checkout with the sibling Save Sparky sources, supply the path to the shared exporter. Omit the last argument to compare in memory.

```sh
node "$EXPORTER/rebuild.mjs" snowglobe_oracle_3d full /tmp/snowglobe_oracle_3d.glb
node "$EXPORTER/rebuild.mjs" snowglobe_oracle_3d shelf /tmp/snowglobe_oracle_3d-shelf.glb
```
