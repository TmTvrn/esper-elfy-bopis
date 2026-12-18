# Dreamdoor (`dreamdoor`)

- **Gallery Source:** `#123` (`art-source/shelf-atlas/display-lab/casting/refs/dreamdoor.jpg`)
- **Home / Department:** Afterlight (`scenery/attic.glb`, `glass_nodes: 0`, `max_m: 0.466`)
- **Study:** `neon-vendor-sculpts` (low-poly single-draw-call OPAQUE PBR replacement)
- **Builder:** `build_dreamdoor.py` (Blender 5.3 `bpy`, `numpy`, `PIL`)

## Re-Imported GLB Metrics (Exact Final Export)

| Metric | Original (`scenery/attic.glb`) | New Replacement (`dreamdoor.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | `4,266` | **`2,608`** | **`-38.87%`** |
| Raw glTF Vertices | `4,869` | `2,937` (`1,368` welded) | — |
| Materials / Draw Calls | 1 | **1 (`M_Dreamdoor`, `OPAQUE`)** | — |
| Transparent Shell (`dreamdoor_shell`) | None (`glass_nodes: 0`) | None (single OPAQUE mesh) | — |
| Normalized Blender Dims (`W × D × H`) | `0.7089 × 0.5602 × 1.0000` | **`0.7154 × 0.6225 × 1.0000`** | Faithful footprint |
| File Size | — | `1,241,856` bytes (`1.18 MiB`) | 4×1024×1024 packed PNGs |

## Sculpt & Material Highlights

- **Magritte Sky-Blue & Cumulus-Cloud Egg:** Smooth ovoid satin-glossy ceramic egg painted with vibrant cerulean-to-sky-blue gradients and lush, painterly multi-lobed white cumulus clouds (with soft cool-slate undersides) across all 360° — completely replacing `attic.glb`'s blocky vertex-color cloud quilt.
- **Genuine 3D Recessed Arched Oak Doorway & Swung-Open Door:** Monotonic inward-recessed front doorway cavity framed cleanly by a 3D extruded arched oak casing and bottom oak threshold sill (zero z-fighting or sawtooth artifacts). Hinged at the right jamb is a watertight arched-top paneled honey-oak door swung `72°` open with dual gleaming metallic brass doorknobs, knob stem, and 2 brass hinges.
- **Peering Realistic Human Eye Inside Shadowed Cavity:** Sculpted warm flesh-toned upper and lower eyelids framing a glossy wet-cornea eyeball (`rough = 0.06`) with radial-fibrous cerulean-blue iris, dark limbal ring, deep black pupil, and bright specular catchlights peeking calmly from the dark doorway interior.
- **Spindly Sky-and-Cloud Limbs & Melting Cloud-Drip Hands:** Long spindly sky-and-cloud legs ending in delicate rounded cloud-tipped feet explicitly grounded on flat `Z = 0.0` soles (`fn.z < -0.95`), paired with slender arms ending in melting glossy white-cloud dripping hands and elongated connected teardrop fingertip drips (`contact_components == 1`, zero floating parts).
- **UV & Texture Pipeline:** Deterministic non-overlapping 2D atlas with generous `0.0055–0.012` UV gutters and **7px gutter dilation** (`bleed = 7`) across 4 packed `1024×1024` PNG textures (`albedo`, `orm`, `normal`, `emissive`).

## Verification & Quality Gates (ALL PASS)

- **`tools/check-sculpt.mjs`:** `exit 0` (2,608 tris, 2,937 verts, 4 embedded 1024×1024 PNGs, valid glTF 2.0)
- **Astra `check-vendor-mesh.mjs`:** `PASS dreamdoor 2608 triangles 32 outward shells` (0 inconsistent/same-direction cap or shell edges)
- **`neon_preflight.py` (12/12 PASS):**
  - `check_sculpt`: PASS
  - `exact_root_node_name` (`"dreamdoor"`): PASS
  - `exact_extras_model` (`"dreamdoor"`): PASS
  - `opaque_only` (`["OPAQUE"]`): PASS
  - `clean_scene_graph` (`1/1/1/1`): PASS
  - `z_min_zero` (`0.000000`): PASS
  - `max_extent_one` (`1.000000`): PASS
  - `normals_zero_opposing` (`0` mean, `0` corner, `min_dot_mean = +0.5350`, `min_dot_corner = +0.1930`): PASS
  - `watertight_manifold` (`32` welded shells, `0` non-manifold, `0` boundary, `0` inverted): PASS
  - `zero_same_shell_crossings` (`0` non-adjacent, `0` shared-1v): PASS
  - `expected_assembly_count` (`contact_components = 1`): PASS
  - `uv_clean` (`0` exact 2D overlaps, `0` OOB, `0` zero-area): PASS

## Deliverables

- `dreamdoor.glb`
- `build_dreamdoor.py`
- `proof_sheet.png` (2×5 Cycles CPU Khronos PBR Neutral `#808080`: Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m vs Original; Top: Color, Bottom: Rec.709 Grayscale)
- `metrics.json`
- `preflight.json`
- `README.md`
- `textures/dreamdoor_{albedo,orm,normal,emissive}.png`
