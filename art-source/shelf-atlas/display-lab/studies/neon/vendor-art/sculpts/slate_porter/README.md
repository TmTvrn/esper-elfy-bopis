# Batten Squall (`slate_porter`) — Neon Vendor Sculpt

- **Display Name:** Batten Squall (Gallery Source `#60`, Collection: `Quarry`)
- **Source Scenery:** `art-source/shelf-atlas/display-lab/scenery/station.glb` (node `slate_porter`, no paired glass shell)
- **Builder:** `build_slate_porter.py` (deterministic Blender 5.3 `bpy` + `numpy`/`PIL` PBR pipeline; zero image generation)
- **GLB Deliverable:** `slate_porter.glb` (`2,502,036` bytes, `1` OPAQUE PBR draw call `M_SlatePorter`, `4 × 1024×1024` embedded PNGs)

![Batten Squall Proof Sheet](proof_sheet.png)

## Metrics vs `scenery/station.glb`

| Metric | Original (`station.glb`) | Neon Sculpt (`slate_porter.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `3,262` | `2,730` | **`-16.31%`** |
| Draw Calls / Materials | `1` (`HASHED`) | `1` (`M_SlatePorter`, `OPAQUE`) | Clean single OPAQUE draw call |
| Glass Shell Nodes | `0` | `0` | N/A |
| Facing (Blender) | Sideways (`+X`) | `-Y` (`+Z` glTF, forward) | Exact shelf pose |
| Normalized Bounds (`X × Y × Z`) | `0.939 × 0.601 × 1.000` | `0.542 × 0.989 × 1.000` | `Z_min = 0.0`, `max_extent = 1.0` |
| Connected Contact Assemblies | — | `1` (`72` watertight outward shells) | Zero floating parts |

## Sculpt & Material Highlights

- **Quarry-Stone Centaur-Porter & Stacked Slate Pack:** Weathered cool sage-grey quarry stone bench-body and 4 sturdy stone pillar legs with 3-toed flat-grounded paws (`Z = 0.0`, outward `-Z` sole winding verified), carrying 4 beveled charcoal-slate slabs strapped down by 2 braided hemp ropes with knotted side anchors.
- **Draped Leather Poncho & Block Head:** Layered weathered brown leather cloak drapes and folded shoulder collar framing a carved rectangular stone block head with dark inset visor slit, mouth seam, and twin blazing molten-amber emissive eyes.
- **Articulated Arms, Wrist Wraps & Iron Batten Tool:** Sculpted stone arms with rounded elbows and ribbed brown leather wrist wraps — right arm presses an open 5-fingered stone palm flush against the inner shield face while the raised left arm holds a forged metallic iron L-shaped batten/hook tool hooked onto the top rim of the shield.
- **Glowing Cyan-Turquoise Hexagonal Crystal Crescent Shield:** Sweeping 9-tile honeycomb crescent of watertight planar-faceted beveled hexagonal crystal prisms with glossy teal-emerald interiors (`roughness ~0.14`) and glowing electric-aqua emissive beveled rims — restoring the unmistakable silhouette lost in the raw `station.glb` mesh inside a single OPAQUE PBR draw call.
- **Single OPAQUE PBR Atlas (`4 × 1024×1024`):** Disjoint packed UV islands with `pad = 0.009` (~9.2px gutter) and 4px per-side dilation (`>= 6px` clean gutter), zero UV overlaps, zero cross-material seam bleed.

## Validation Results (100% PASS)

1. **`node tools/check-sculpt.mjs .../slate_porter.glb`** — Exit `0` (`2730 triangles, 6361 positions, 6361 normals, 6361 UV0`, 4 embedded 1024×1024 PNGs).
2. **`check-vendor-mesh.mjs`** — **`PASS slate_porter 2730 triangles 72 outward shells`** (`0` inconsistent/same-direction cap or shell edges).
3. **`neon_preflight.py`** — **12/12 PASS (`all_passed: true`)**:
   - `exact_root_node_name`: `"slate_porter"`, `exact_extras_model`: `"slate_porter"`
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: 1 scene / 1 node / 1 mesh / 1 material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `72` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/slate_porter/build_slate_porter.py
```
