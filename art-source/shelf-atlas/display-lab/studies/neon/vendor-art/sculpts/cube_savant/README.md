# Cube Savant — Vessa Quell (`cube_savant`)

- **Gallery Source:** `#69` (`art-source/shelf-atlas/display-lab/casting/refs/cube_savant.jpg`)
- **Home / Department:** Decoder (`scenery/attic.glb`, `glass_nodes: 0`, `max_m: 0.431`)
- **Study:** `neon-vendor-sculpts` (low-poly single-draw-call OPAQUE PBR replacement)
- **Builder:** `build_cube_savant.py` (Blender 5.3 `bpy`, `numpy`, `PIL`)

## Re-Imported GLB Metrics (Exact Final Export)

| Metric | Original (`scenery/attic.glb`) | New Replacement (`cube_savant.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | `5,268` | **`2,584`** | **`-50.95%`** |
| Raw glTF Vertices | `5,141` | `3,111` (`1,374` welded) | — |
| Materials / Draw Calls | 1 | **1 (`M_CubeSavant`, `OPAQUE`)** | — |
| Transparent Shell (`cube_savant_shell`) | None (`glass_nodes: 0`) | None (single OPAQUE mesh) | — |
| Normalized Blender Dims (`W × D × H`) | `0.4287 × 0.3008 × 1.0000` | **`0.4130 × 0.3121 × 1.0000`** | Faithful footprint |
| File Size | — | `1,308,688` bytes (`1.25 MiB`) | 4×1024×1024 packed PNGs |

## Sculpt & Material Highlights

- **Elongated Alien Cranium & 4-Ringed Neck:** Smooth monotonic swept-back lavender-grey occipital cranium (`rx=0.068, ry=0.078, rz=0.064`), large wide-set angled silver-lavender almond eyes with dark lids glancing calmly toward her cube, slender 4-ringed alien neck, and a 3D brushed-chrome silver collar band seated cleanly above the mandarin collar.
- **Tailored Cool-Linen Tunic & High-Slit Coat Tails:** Hourglass sculpted woven cool-linen tunic coat with razor-thin asymmetric crimson-red seam piping, mandarin collar trim, flared right cuff, and 4 sweeping high-slit draped coat-tail panels revealing the charcoal leggings beneath.
- **Restored Red Wireframe Cube & Mirror-Glossy Black Singularity Orb:** Unlike the `attic.glb` original (which dropped the red wireframe cube completely), the replacement sculpt features all 12 architectural crimson-red cube struts (`radius = 0.0029`) cradled cleanly by her 4 slender upturned alien fingers, with a mirror-glossy jet-black metallic singularity orb dead-center. A hair-thin rear dark-obsidian anchor (`radius = 0.0014`) links the rear of the orb to the rear bottom cube strut — hidden behind the orb from Front (`-Y`) and Portrait 3/4 while strictly maintaining `contact_components == 1` (zero floating disconnected geometry).
- **Ribbed Charcoal Leggings & Sculptural Glossy Wedge Boots:** Contrapposto stance with vertically ribbed charcoal leggings, prominent vertical columns of metallic silver oval eyelets, and sleek cool pearl-ivory patent-gloss high-wedge boots with explicitly verified flat bottom soles on `Z = 0.0` (`fn.z < -0.95`).
- **UV & Texture Pipeline:** Deterministic non-overlapping 2D atlas with generous `0.006–0.012` UV gutters and **7px gutter dilation** (`bleed = 7`) across 4 packed `1024×1024` PNG textures (`albedo`, `orm`, `normal`, `emissive`).

## Verification & Quality Gates (ALL PASS)

- **`tools/check-sculpt.mjs`:** `exit 0` (2,584 tris, 3,111 verts, 4 embedded 1024×1024 PNGs, valid glTF 2.0)
- **`neon_preflight.py` (12/12 PASS):**
  - `check_sculpt`: PASS
  - `exact_root_node_name` (`"cube_savant"`): PASS
  - `exact_extras_model` (`"cube_savant"`): PASS
  - `opaque_only` (`["OPAQUE"]`): PASS
  - `clean_scene_graph` (`1/1/1/1`): PASS
  - `z_min_zero` (`0.000000`): PASS
  - `max_extent_one` (`1.000000`): PASS
  - `normals_zero_opposing` (`0` mean, `0` corner, `min_dot_mean = +0.6507`, `min_dot_corner = +0.2394`): PASS
  - `watertight_manifold` (`41` welded shells, `0` non-manifold, `0` boundary, `0` inverted): PASS
  - `zero_same_shell_crossings` (`0` non-adjacent, `0` shared-1v): PASS
  - `expected_assembly_count` (`contact_components = 1`): PASS
  - `uv_clean` (`0` exact 2D overlaps, `0` OOB, `0` zero-area): PASS
- **Astra `check-vendor-mesh.mjs`:** `PASS cube_savant 2584 triangles 41 outward shells` (0 inconsistent/same-direction cap or shell edges)

## Deliverables

- `cube_savant.glb`
- `build_cube_savant.py`
- `proof_sheet.png` (2×5 Cycles CPU Khronos PBR Neutral `#808080`: Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m vs Original; Top: Color, Bottom: Rec.709 Grayscale)
- `metrics.json`
- `preflight.json`
- `README.md`
- `textures/cube_savant_{albedo,orm,normal,emissive}.png`
