# Shalegrin (`shalegrin`) — Neon Vendor Sculpt

- **Display Name:** Shalegrin (Gallery Source `#120`, Collection: `Quarry`)
- **Source Scenery:** `art-source/shelf-atlas/display-lab/scenery/station.glb` (node `shalegrin`, no paired glass shell)
- **Builder:** `build_shalegrin.py` (deterministic Blender 5.3 `bpy` + `numpy`/`PIL` PBR pipeline; zero image generation)
- **GLB Deliverable:** `shalegrin.glb` (`3,158,408` bytes, `1` OPAQUE PBR draw call `M_Shalegrin`, `4 × 1024×1024` embedded PNGs)

![Shalegrin Proof Sheet](proof_sheet.png)

## Metrics vs `scenery/station.glb`

| Metric | Original (`station.glb`) | Neon Sculpt (`shalegrin.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `7,780` | `2,996` | **`-61.49%`** |
| Draw Calls / Materials | `1` | `1` (`M_Shalegrin`, `OPAQUE`) | Clean single draw call |
| Glass Shell Nodes | `0` | `0` | N/A |
| Facing (Blender) | `+X` (sideways raw Meshy) | `-Y` (`+Z` glTF, corrected forward) | Fixed shelf pose |
| Normalized Bounds (`X × Y × Z`) | `0.796 × 0.775 × 1.000` | `0.732 × 0.861 × 1.000` | `Z_min = 0.0`, `max_extent = 1.0` |
| Connected Contact Assemblies | — | `1` (`72` watertight outward shells) | Zero floating parts |

## Sculpt & Material Highlights

- **Open S-Arched Fossil Ribcage:** 8 chunky chamfered flat-band sandstone rib-rings (`rib_ring_0..7`) joined along the dorsal ridge by two monotonic vertebral beams (`spine_rear` + `spine_neck`), preserving true 3D pass-through openness from front, 3/4, and side/back angles.
- **Joyful Fossil Dino-Skull & Crown Crest:** Broad cranium with chalk-white gypsum forehead band, sculpted brow arches framing deep dark eye sockets with blazing molten-amber emissive pinpoint eyes, hinged wide-open toothy jaw with 18 sculpted fangs over a shadowed throat cavity, and a punk-rock fan of 5 layered sandstone crown crest plates.
- **Quarry-Rock Outcrops & Grounded Paws:** Jagged weathered golden-ochre sandstone outcrops at the tail boulder, neck mane, and outer ankles, anchored onto 4 articulated stone-bone legs with 3-toed flat-grounded paws (`Z = 0.000`, outward `-Z` sole winding verified).
- **Single OPAQUE PBR Atlas (`4 × 1024×1024`):** Disjoint packed UV islands with `pad = 0.009` (~9.2px gutter) and 4px per-side dilation (`>= 6px` clean gutter), zero UV overlaps, zero cross-material seam bleed.

## Validation Results (100% PASS)

1. **`node tools/check-sculpt.mjs .../shalegrin.glb`** — Exit `0` (`2996 triangles, 7062 positions, 7062 normals, 7062 UV0`, 4 embedded 1024×1024 PNGs).
2. **`neon_preflight.py`** — **12/12 PASS (`all_passed: true`)**:
   - `exact_root_node_name`: `"shalegrin"`, `exact_extras_model`: `"shalegrin"`
   - `opaque_only`: `["OPAQUE"]`, `clean_scene_graph`: 1 scene / 1 node / 1 mesh / 1 material
   - `z_min_zero`: `0.0`, `max_extent_one`: `1.0`
   - `normals_zero_opposing`: `0` opposing (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces)
   - `watertight_manifold`: `0` non-manifold edges, `0` boundary edges, `0` inverted shells across `72` welded shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v
   - `expected_assembly_count`: `1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris
3. **`check-vendor-mesh.mjs`** — **`PASS shalegrin 2996 triangles 72 outward shells`** (`0` inconsistent/same-direction cap or shell edges).

## Rebuild Command

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/shalegrin/build_shalegrin.py
```
