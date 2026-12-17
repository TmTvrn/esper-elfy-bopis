# Kintsuga (`kintsuga`)

- **Gallery Source:** `#81` (`art-source/shelf-atlas/display-lab/casting/refs/kintsuga.jpg`)
- **Home / Department:** Island Fort (`scenery/loop.glb`, `glass_nodes: 0`, `max_m: 0.494`)
- **Study:** `neon-vendor-sculpts` (low-poly single-draw-call OPAQUE PBR replacement)
- **Builder:** `build_kintsuga.py` (Blender 5.3 `bpy`, `numpy`, `PIL`)

## Re-Imported GLB Metrics (Exact Final Export)

| Metric | Original (`scenery/loop.glb`) | New Replacement (`kintsuga.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | `2,886` | **`2,382`** | **`-17.46%`** |
| Raw glTF Vertices | `3,488` | `3,869` (`1,269` welded) | — |
| Materials / Draw Calls | 1 | **1 (`M_Kintsuga`, `OPAQUE`)** | — |
| Transparent Shell (`kintsuga_shell`) | None (`glass_nodes: 0`) | None (single OPAQUE mesh) | — |
| Normalized Blender Dims (`W × D × H`) | `0.9569 × 0.7090 × 1.0000` | **`0.9918 × 0.4724 × 1.0000`** | Faithful wide capital footprint |
| File Size | — | `2,021,168` bytes (`1.93 MiB`) | 4×1024×1024 packed PNGs |

## Sculpt & Material Highlights

- **Ionic Marble Column Capital Head:** Monumental chamfered Carrara marble abacus crown split by razor-sharp 24k Kintsugi gold cracks, flanked by deep-rolled twin Ionic volute drums with 6-sided 3D Archimedean spiral scroll coils on both front (`-Y`) and back (`+Y`) faces plus sculpted central volute eye bosses.
- **Carved Classical Relief & Fierce Golem Face:** Symmetrical carved marble laurel-wreath relief panel above 5 sculpted 3D egg-and-dart oval beads, heavy V-angled furrowed eyebrows, deep shadowed sockets with stern carved eyeballs, blocky chiseled nose wedge, recessed downward-frowning scowl mouth on the jaw, and a diagonal golden Kintsugi fracture splitting cheek & chin.
- **Shattered 10-Flute Column Torso & Acanthus Base:** Authentic 10-flute concave marble column drum with slanted fractured top shelf, crisp diagonal Kintsugi gold seam, sculpted waist torus collar molding, carved classical acanthus-leaf relief band, and fractured pointed marble tip resting on an explicitly verified flat contact facet at `Z = 0.0` (`fn.z < -0.95`).
- **Compact Boulder Fists & Molten-Gold Kintsugi Energy Filaments:** Twin chiseled polygonal marble fists with tucked knuckles and thumbs cracked with 24k gold seams. Delicate jagged molten-gold Kintsugi energy threads (`radius = 0.0050–0.0055`) bind the levitating capital head and both floating fists directly into the torso's gold fracture seams, preserving the levitating-golem visual read while strictly satisfying `contact_components == 1` (zero disconnected parts).
- **UV & Texture Pipeline:** Deterministic non-overlapping 2D atlas with generous `0.005–0.012` UV gutters and **7px gutter dilation** (`bleed = 7`) across 4 packed `1024×1024` PNG textures (`albedo`, `orm`, `normal`, `emissive`). Honed Carrara marble (`rough = 0.40–0.78`, `metal = 0.02`) contrasts sharply against gleaming 24k metallic Kintsugi gold (`metal = 0.94–0.95`, `rough = 0.14–0.16`, warm amber-gold `emissive`).

## Verification & Quality Gates (ALL PASS)

- **`tools/check-sculpt.mjs`:** `exit 0` (2,382 tris, 3,869 verts, 4 embedded 1024×1024 PNGs, valid glTF 2.0)
- **Astra `check-vendor-mesh.mjs`:** `PASS kintsuga 2382 triangles 39 outward shells` (0 inconsistent/same-direction cap or shell edges)
- **`neon_preflight.py` (12/12 PASS):**
  - `check_sculpt`: PASS
  - `exact_root_node_name` (`"kintsuga"`): PASS
  - `exact_extras_model` (`"kintsuga"`): PASS
  - `opaque_only` (`["OPAQUE"]`): PASS
  - `clean_scene_graph` (`1/1/1/1`): PASS
  - `z_min_zero` (`0.000000`): PASS
  - `max_extent_one` (`1.000000`): PASS
  - `normals_zero_opposing` (`0` mean, `0` corner, `min_dot_mean = +0.9001`, `min_dot_corner = +0.6122`): PASS
  - `watertight_manifold` (`39` welded shells, `0` non-manifold, `0` boundary, `0` inverted): PASS
  - `zero_same_shell_crossings` (`0` non-adjacent, `0` shared-1v): PASS
  - `expected_assembly_count` (`contact_components = 1`): PASS
  - `uv_clean` (`0` exact 2D overlaps, `0` OOB, `0` zero-area): PASS

## Deliverables

- `kintsuga.glb`
- `build_kintsuga.py`
- `proof_sheet.png` (2×5 Cycles CPU Khronos PBR Neutral `#808080`: Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m vs Original; Top: Color, Bottom: Rec.709 Grayscale)
- `metrics.json`
- `preflight.json`
- `README.md`
- `textures/kintsuga_{albedo,orm,normal,emissive}.png`
