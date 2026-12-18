# Tidebauble (`tidebauble`) — Neon Vendor Sculpt

- **Display Name:** Tidebauble (Gallery Source `#137`, Collection: `Tide`)
- **Source Scenery:** `art-source/shelf-atlas/display-lab/scenery/collectibles.glb` (node `tidebauble`, no paired glass shell)
- **Builder:** `build_tidebauble.py` (deterministic Blender 5.3 `bpy` + `numpy`/`PIL` PBR pipeline; zero image generation)
- **GLB Deliverable:** `tidebauble.glb` (`1,590,036` bytes, `1` OPAQUE PBR draw call `M_Tidebauble`, `4 × 1024×1024` embedded PNGs)

![Tidebauble Proof Sheet](proof_sheet.png)

## Metrics vs `scenery/collectibles.glb`

| Metric | Original (`collectibles.glb`) | Neon Sculpt (`tidebauble.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `4,510` | `2,292` | **`-49.18%`** |
| Draw Calls / Materials | `1` (`HASHED`) | `1` (`M_Tidebauble`, `OPAQUE`) | Clean single OPAQUE draw call |
| Glass Shell Nodes | `0` | `0` | N/A |
| Facing (Blender) | `-Y` (`+Z` glTF) | `-Y` (`+Z` glTF) | Exact shelf pose |
| Normalized Bounds (`X × Y × Z`) | `0.753 × 1.000 × 0.902` | `0.725 × 1.000 × 0.939` | `Z_min = 0.0`, `max_extent = 1.0` |
| Connected Contact Assemblies | — | `1` (`34` watertight outward shells) | Zero floating parts |

## Sculpt & Material Highlights

- **Frosted Sea-Glass Body & Real 3D Hollow Bottle-Neck Snout:** Plump tumbled pale-aqua sea-glass body with micro-scuffed frosted roughness contrast and a thick flared turquoise glass bottle-neck snout featuring a recessed 3D hollow dark-teal bore.
- **Glossy Honey-Amber Glass Marble Eyes:** Smooth domed glass marble eyes (`roughness = 0.06`) with rich burnt-caramel depth, glowing golden caustic core, and crisp white specular reflection glints.
- **Shingled Sea-Glass Shell, Barnacles & Kelp Fronds:** 8 frosted mint-green and 4 warm honey-amber tumbled sea-glass shards shingled over the dome, adorned with 9 cream-and-rose vertically ribbed crater barnacles and 4 glossy olive-green kelp ribbons draping down the flank and tail.
- **Frosted Cobalt Bottle-Peg Legs & Belly Bead:** 4 chunky tumbled cobalt-blue sea-glass peg legs grounded cleanly on `Z = 0.0` (outward `-Z` flat sole winding verified) plus the signature royal-cobalt glass bead tucked beneath the chest.
- **Single OPAQUE PBR Atlas (`4 × 1024×1024`):** Disjoint packed UV islands with `pad = 0.009` (~9.2px gutter) and 4px per-side bleed (`>= 6px` clean dilation), zero UV overlaps, zero cross-material seam bleed.

## Validation Results (100% PASS)

1. **`node tools/check-sculpt.mjs .../tidebauble.glb`** — Exit `0` (`2292 triangles, 1955 positions, 1955 normals, 1955 UV0`, 4 embedded 1024×1024 PNGs).
2. **`check-vendor-mesh.mjs`** — **`PASS tidebauble 2292 triangles 34 outward shells`** (`0` inconsistent/same-direction cap or shell edges).
3. **`neon_preflight.py`** — **12/12 PASS (`all_passed: true`)**:
   - `exact_root_node_name`: `"tidebauble"`, `exact_extras_model`: `"tidebauble"`
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: 1 scene / 1 node / 1 mesh / 1 material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `34` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tidebauble/build_tidebauble.py
```
