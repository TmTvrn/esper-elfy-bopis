# Lank · Gallery 714

[Cabinet proof](proof_sheet.png) · [Original plate](../../../../casting/refs/lank.jpg) · [Model](lank.glb) · [Dimensions](metrics.json)

One long patched sleeve bends three times under a dented ore ball. The far hand braces the ribs. Drooping ears flank the porcelain mask, with three breathing holes, tear rims and moss cord hair. Wrapped boots meet the same floor despite the tilt of the knees.

## Display

This is a separate figure for Cabinet 13. The original loop.glb and the live shelf are unchanged. Use one opaque draw with Y up and +Z forward. The horizontal footprint is centered and the floor is Y = 0.

| Measure | Value |
| --- | --- |
| At 407.0 mm maximum | 358.5 × 407.0 × 169.9 mm (W × H × D) |
| New / packed triangles | 5,912 / 5,945 |
| Indexed vertices | 6,416 |
| Closed outward shells | 91 |
| UV charts | 91 with four pixels of edge extension |
| Embedded maps | 1024 × 1024 albedo, tangent normal, combined occlusion/roughness/metalness and emission |

Two contact assemblies share one pickup transform. The ore ball is intentionally suspended over the palm with three modeled hollows. Leave the air gap open. The remaining ninety shells touch the figure. The glassy eyes are opaque glaze.

## Rebuild

The [form tools](../matron_clutch/cabinet.py) and [surface finishes](../lank/stitches.py) use Python and NumPy. The four views use the final GLB imported in Blender 5.2. The optional sheet uses Swift and AppKit on macOS. Hydrate the original portrait with Git LFS before preparing the sheet.

```sh
python3 build_lank.py
node ../../../../tools/check-vendor-mesh.mjs lank.glb
blender -b --factory-startup -t 5 -P ../matron_clutch/render_plates.py -- "lank.glb" "/tmp/lank-plates" 680
swift ../lank/Proof.swift "$PWD" "$PWD/../../../../casting/refs" "/tmp/lank-plates"
```
