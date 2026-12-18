# Trill, the floating horn

Optional alternate for the little yellow toy inside The Soak. The matched version remains in [the original study](../the_soak_3d/). Trill has a recessed trumpet, mint eyes, three coiled feelers with contrasting tips, a split turquoise tail and a fluted base. The gold body is meant to stay visible through the green dome.

![Same-pose comparison](proof_sheet.png)

| File | Use | Whole figure | Of which Trill | Change from matched |
|---|---|---:|---:|---:|
| [shelf.glb](shelf.glb) | On the shelf | 7,229 | 916 | −592 triangles |
| [the_soak_3d.glb](the_soak_3d.glb) | In hand | 12,635 | 1,398 | −258 triangles |
| [trill_float.glb](trill_float.glb) | Toy by itself | 1,398 | 1,398 | Normalized separately |

Load one assembled tier at a time. Both include the toy. The standalone model is a grounded, unit-sized close-up of Trill. Its coordinates do not match the interior of the dome.

## What stays the same

The pose, pivot, outer bounds, named nodes, materials and glass buffers are identical to their matched tiers. The toy replaces the opaque geometry of kit parts 13 through 25. All remaining opaque triangles retain their original ordered positions and colors. Each assembly uses the existing two-node, unlit, quantized vertex-color format. These are static exports. The two detail levels share a pose and do not carry a rig.

The top row of the sheet isolates the embedded geometry. The lower row renders each full assembly from the same direction (−29° yaw and 8° pitch). The white glint still passes over the trumpet at some angles. Rotate toward the left for a clear view of its rim.

## Rebuild

Run `node build.mjs` here with Node 22 or newer. Keep the adjacent matched study, including both hydrated GLBs and metrics, and [the shared GLB reader](../tools/glb.mjs) together. [float.mjs](float.mjs) defines the two meshes. The builder checks base hashes, unaffected faces, shell bytes, scene structure and bounds, then records the output hashes and triangle spans in [metrics.json](metrics.json).
