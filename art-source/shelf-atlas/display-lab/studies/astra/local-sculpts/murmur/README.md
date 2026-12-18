# Murmur · Gallery 718

[Cabinet proof](proof_sheet.png) · [Original plate](../../../../casting/refs/murmur.jpg) · [Model](murmur.glb) · [Dimensions](metrics.json)

The open hand reaches forward and across the body. One hundred and ten solid grains break its outline and that of the arm and hood. A second field of smaller grains is painted into the normal and color maps. A pale collar, lace-up boots, sloping black binding and a heavy mustard coat set off the two amber eyes.

## Display

This is a separate figure for Cabinet 13. The original loop.glb and the live shelf are unchanged. Use one opaque draw with Y up and +Z forward. The horizontal footprint is centered and the floor is Y = 0.

| Measure | Value |
| --- | --- |
| At 442.0 mm maximum | 351.8 × 442.0 × 272.6 mm (W × H × D) |
| New / packed triangles | 3,178 / 3,230 |
| Indexed vertices | 5,888 |
| Closed outward shells | 150 |
| UV charts | 150 with four pixels of edge extension |
| Embedded maps | 1024 × 1024 albedo, tangent normal, combined occlusion/roughness/metalness and emission |

Murmur balances on one sole in mid-stride. Leave the forward hand and lower coat edge clear. The smaller hand is tucked inside the pocket. All 150 shells touch the same assembly, including the modeled grains. No particle emitter or transparent pass is needed.

## Rebuild

The [form tools](../matron_clutch/cabinet.py) and [surface finishes](../lank/stitches.py) use Python and NumPy. The four views use the final GLB imported in Blender 5.2. The optional sheet uses Swift and AppKit on macOS. Hydrate the original portrait with Git LFS before preparing the sheet.

```sh
python3 build_murmur.py
node ../../../../tools/check-vendor-mesh.mjs murmur.glb
blender -b --factory-startup -t 5 -P ../matron_clutch/render_plates.py -- "murmur.glb" "/tmp/murmur-plates" 680
swift ../lank/Proof.swift "$PWD" "$PWD/../../../../casting/refs" "/tmp/murmur-plates"
```
