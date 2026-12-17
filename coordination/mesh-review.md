# Checking a low-poly handoff

Use the geometry check in [tools/mesh-audit.mjs](../art-source/shelf-atlas/display-lab/tools/mesh-audit.mjs) on this branch. Keep each incoming study beside the untouched originals. Record the source SHA and the Git LFS object hash for each GLB. The check reads local static GLBs. It skips textures, rejects external resources and leaves the files unchanged.

## Repeat the measurements

Install the game dependencies with `npm --prefix game ci` from the repo root. Pull the Loop pack with Git LFS. In `art-source/shelf-atlas/display-lab` run the first two commands for the originals. Use the last two forms with the actual filenames and node names in the incoming study.

```sh
node --test tools/mesh-audit.test.mjs
node tools/mesh-audit.mjs
node tools/mesh-audit.mjs path/to/single-toy.glb
node tools/mesh-audit.mjs path/to/pair.glb --node mab_milktooth --node seam_stalker
```

## Loop pack at 7cace75

| Original | Triangles | Vertices | Full width × height × depth |
|---|---:|---:|---:|
| Mab Milktooth | 7,024 | 7,766 | 0.82229 × 1 × 0.30189 |
| Hushlurk | 1,630 | 1,522 | 0.87045 × 1 × 0.61007 |

Both are grounded with the pivot at the origin. Each has one material, vertex colors and no stored normals or UVs. The check found zero invalid indices, zero collapsed triangles and zero nonfinite positions in the originals. It derives bounds from transformed vertices referenced by faces. Compare like units and pivots before interpreting a changed bounding box.

## Visual pass

1. Render the original and the study with the same camera, scale, neutral lights and turn angles. Include both sides and the back, then repeat the front at boxed and stage sizes. Check the original JPEG as well as the geometry.
2. Check Mab's small dark pupils, pale mint irises, square teeth, center groove and tooth pouch. On Hushlurk look for the twin eye holes, slanted recessed seam with seventeen bead teeth, and thick neck. The underlying procedural reference is in the sibling Save Sparky gallery at `1dd77aad`.
3. Inspect shell intersections, split seams, inverted faces, UV stretching if textured, and moving joints in the editable source. The geometry check cannot judge these visually. Keep the cheaper version only if the silhouette and expression hold up from the aisle.
4. Bring the two models into a private preview and check their handling in the inspection view and at cart height. Document what was measured and what remains uncertain before touching other toys.
