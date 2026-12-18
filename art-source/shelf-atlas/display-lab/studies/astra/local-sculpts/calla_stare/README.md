# Calla Stare · Gallery 719

[Cabinet proof](proof_sheet.png) · [Original plate](../../../../casting/refs/calla_stare.jpg) · [Model](calla_stare.glb) · [Dimensions](metrics.json)

Fourteen quills with coral tips fan over the frosted capsule head. A reader in a long, dark coat carries a red-edged folio. Three glazed eyes float above an upturned palm, echoing the smaller eyes on the face and neck. The coat closes with five red buttons above the split dress shoes.

## Display

This is a separate figure for Cabinet 13. The original loop.glb and the live shelf are unchanged. Use one opaque draw with Y up and +Z forward. The horizontal footprint is centered and the floor is Y = 0.

| Measure | Value |
| --- | --- |
| At 407.0 mm maximum | 167.8 × 407.0 × 123.1 mm (W × H × D) |
| New / packed triangles | 5,272 / 5,278 |
| Indexed vertices | 7,201 |
| Closed outward shells | 102 |
| UV charts | 102 with four pixels of edge extension |
| Embedded maps | 1024 × 1024 albedo, tangent normal, combined occlusion/roughness/metalness and emission |

There are four intended assemblies in one mesh. The figure and book share one. Each hovering eye and its rim form another. Keep all four on the same pickup root and preserve the clear air between the palm and each eye. The frost and corneal glints use an opaque finish.

## Rebuild

The [form tools](../matron_clutch/cabinet.py) and [surface finishes](../lank/stitches.py) use Python and NumPy. The four views use the final GLB imported in Blender 5.2. The optional sheet uses Swift and AppKit on macOS. Hydrate the original portrait with Git LFS before preparing the sheet.

```sh
python3 build_calla_stare.py
node ../../../../tools/check-vendor-mesh.mjs calla_stare.glb
blender -b --factory-startup -t 5 -P ../matron_clutch/render_plates.py -- "calla_stare.glb" "/tmp/calla_stare-plates" 680
swift ../lank/Proof.swift "$PWD" "$PWD/../../../../casting/refs" "/tmp/calla_stare-plates"
```
