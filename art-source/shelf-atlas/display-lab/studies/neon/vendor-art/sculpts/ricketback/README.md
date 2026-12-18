# Ricketback (`ricketback`) — Neon Vendor Sculpt

- **Display Name:** Ricketback (Gallery Source `#160`, Collection: `Ring`)
- **Source Scenery:** `art-source/shelf-atlas/display-lab/scenery/loop.glb` (node `ricketback`, no paired glass shell)
- **Builder:** `build_ricketback.py` (deterministic Blender 5.3 `bpy` + `numpy`/`PIL` PBR pipeline; zero image generation)
- **GLB Deliverable:** `ricketback.glb` (`1,363,724` bytes, `1` OPAQUE PBR draw call `M_Ricketback`, `4 × 1024×1024` embedded PNGs)

![Ricketback Proof Sheet](proof_sheet.png)

## Metrics vs `scenery/loop.glb`

| Metric | Original (`loop.glb`) | Neon Sculpt (`ricketback.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `2,610` | `1,924` | **`-26.28%`** |
| Draw Calls / Materials | `1` (`HASHED`) | `1` (`M_Ricketback`, `OPAQUE`) | Clean single OPAQUE draw call |
| Glass Shell Nodes | `0` | `0` | N/A |
| Facing (Blender) | `-Y` (`+Z` glTF) | `-Y` (`+Z` glTF) | Exact shelf pose |
| Normalized Bounds (`X × Y × Z`) | `0.776 × 0.529 × 1.000` | `0.678 × 0.505 × 1.000` | `Z_min = 0.0`, `max_extent = 1.0` |
| Connected Contact Assemblies | — | `1` (`63` watertight outward shells) | Zero floating parts |

## Sculpt & Material Highlights

- **Signature Hunched Silhouette & Back Staples:** Slender hunched mottled sage-teal goblin torso paired with a large bulbous asymmetrical hunchback dome featuring the two curved tan leather/bone belt-staple loops stitched along the rear flank.
- **Expressive Tilted Goblin Head:** Tilted puzzled cranium with oversized pointed bat-ears (sage-green backs, warm dusty-rose pink front inner hollows), big bulging asymmetric cream-ivory eyes with off-center dark pupils, recessed buck-toothed mouth, and 4 spiky dark-brown crown hair tufts.
- **Asymmetrical Head-Scratching Pose & Tattered Garments:** Crooked right arm reaching up over the tilted head to scratch the spiky scalp tufts; long lanky left arm dangling down to knee height with a large gnarled 4-fingered hand; tattered mustard-gold shoulder scarf, ragged rust-red loincloth, painted rust & ochre cloth limb wraps, and giant 3-toed clawed goblin feet grounded flat on `Z = 0.0` (outward `-Z` sole winding verified).
- **Single OPAQUE PBR Atlas (`4 × 1024×1024`):** Disjoint packed UV islands with `pad = 0.009` (~9.2px gutter) and 4px per-side bleed (`>= 6px` clean dilation), zero UV overlaps, zero cross-material seam bleed.

## Validation Results (100% PASS)

1. **`node tools/check-sculpt.mjs .../ricketback.glb`** — Exit `0` (`1924 triangles, 5016 positions, 5016 normals, 5016 UV0`, 4 embedded 1024×1024 PNGs).
2. **`check-vendor-mesh.mjs`** — **`PASS ricketback 1924 triangles 63 outward shells`** (`0` inconsistent/same-direction cap or shell edges).
3. **`neon_preflight.py`** — **12/12 PASS (`all_passed: true`)**:
   - `exact_root_node_name`: `"ricketback"`, `exact_extras_model`: `"ricketback"`
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: 1 scene / 1 node / 1 mesh / 1 material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `63` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/ricketback/build_ricketback.py
```
