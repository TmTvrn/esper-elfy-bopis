# Madam Lining · Gallery 717

[Cabinet proof](proof_sheet.png) · [Original plate](../../../../casting/refs/madam_lining.jpg) · [Model](madam_lining.glb) · [Dimensions](metrics.json)

Eleven glazed eyes sit inside the mustard lining. The missing twelfth hangs from the glove, aligned with its empty setting. Dark seed beads follow the violet head and a stitched eye spans the back of the mantle. The tiny button placket and collar are built in relief.

## Display

This is a separate figure for Cabinet 13. The original loop.glb and the live shelf are unchanged. Use one opaque draw with Y up and +Z forward. The horizontal footprint is centered and the floor is Y = 0.

| Measure | Value |
| --- | --- |
| At 480.7 mm maximum | 438.4 × 480.7 × 247.6 mm (W × H × D) |
| New / packed triangles | 8,814 / 8,820 |
| Indexed vertices | 8,680 |
| Closed outward shells | 136 |
| UV charts | 136 with four pixels of edge extension |
| Embedded maps | 1024 × 1024 albedo, tangent normal, combined occlusion/roughness/metalness and emission |

Keep the opening between her glove and pendant clear for the chain. The mantle, eye settings and jewelry share a single assembly. All 136 closed shells are in contact with it. The eyes have opaque glaze and dark vertical pupils.

## Rebuild

The [form tools](../matron_clutch/cabinet.py) and [surface finishes](../lank/stitches.py) use Python and NumPy. The four views use the final GLB imported in Blender 5.2. The optional sheet uses Swift and AppKit on macOS. Hydrate the original portrait with Git LFS before preparing the sheet.

```sh
python3 build_madam_lining.py
node ../../../../tools/check-vendor-mesh.mjs madam_lining.glb
blender -b --factory-startup -t 5 -P ../matron_clutch/render_plates.py -- "madam_lining.glb" "/tmp/madam_lining-plates" 680
swift ../lank/Proof.swift "$PWD" "$PWD/../../../../casting/refs" "/tmp/madam_lining-plates"
```
