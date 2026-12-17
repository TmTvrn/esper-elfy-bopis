# Level Dawn (`plank_surveyor`) — Neon Vendor Low-Poly Replacement Sculpt

- **Gallery Source:** `#58` — **Level Dawn** (`island-crayons`, `scenery/station.glb`, `glass_nodes: 0`, `max_m: 0.418`)
- **Asset ID / Root Node:** `plank_surveyor` (`extras: {"model": "plank_surveyor", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- **Draw Calls / Material:** `1` OPAQUE PBR material (`M_PlankSurveyor`), `4 × 1024×1024` embedded PNG textures (`albedo`, `orm`, `normal`, `emissive`) with `6px` UV gutter dilation (`0` UV overlaps, `0` OOB UVs, `0` seam bleed).

## Geometry & Optimization Summary

| Metric | Original (`station.glb`) | New Sculpt (`plank_surveyor.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `3,587` | **`2,644`** | **`-26.29%`** |
| **GLB File Size** | — | **`3,125,016` bytes (`2.98 MiB`)** | — |
| **Draw Calls / Materials** | Vertex-color (0 UVs) | **`1` OPAQUE PBR (`M_PlankSurveyor`)** | Full 4×1K PBR |
| **Normalized Dims (Blender X×Y×Z)** | `1.000 × 0.374 × 0.938` | **`1.000 × 0.243 × 0.965`** | Faithful footprint |
| **Connected Contact Assemblies** | — | **`1`** (`47` watertight outward shells) | `0` floating parts |
| **Transparent Shell Consolidation** | None (`glass_nodes: 0`) | N/A | Verified in `station.glb` |

## Craft & Visual Fidelity Highlights

- **Carved Sandstone/Wood Spirit-Level Head:** Horizontal tilted chamfered wooden beam (`head_plank`) carrying **5 recessed glowing amber-orange square level lights** across its front (`-Y`) face (`emissive` blazing amber-gold glass insets framed by dark umber bezels + subtle warm bounce onto the carved plank grain).
- **Matte Navy-Blue Surveyor Tunic & Metallic Brass Studs:** Sleeveless woven indigo-navy bib tunic with front & back draped loincloth panels, matching navy bicep armbands, and **6 gleaming metallic brass square pyramid studs** (`2×3` chest grid, `metallic=0.92, roughness=0.22`).
- **Surveying Tools & Continuous 1-Assembly Construction:** Brushed-steel & glowing copper-tipped scribe stylus held in the right chunky 4-fingered hand, contacting a horizontal brushed-steel straightedge ruler crowned by a **blazing red-orange laser/chalk filament bar & contact spark**, supported in the outstretched left hand with a braided twine wrist cuff, taut vertical cord, and **faceted metallic brass biconical plumb bob**.
- **Grounded Split-Toe Feet & Verified Outward Winding:** Both flat-soled 2-toed carved wooden feet sit strictly planar on `Z = 0.0` (`0` repeated edge directions, `0` inverted shells, `0` opposing normals, `min_dot_mean = 0.8418`, `min_dot_corner = 0.5943`).

## Validation Gates (100% PASS)

1. **`node tools/check-sculpt.mjs plank_surveyor.glb`** — **PASS (exit 0)**: `2,644` tris, `4,775` verts/normals/UV0, 4 embedded `1024×1024` PNGs, `Z_min == 0.0`, `max_extent == 1.0`.
2. **`node check-vendor-mesh.mjs plank_surveyor.glb`** — **`PASS plank_surveyor 2644 triangles 47 outward shells`** (`0` inconsistent/same-direction cap or shell edges).
3. **`neon_preflight.py plank_surveyor.glb --model plank_surveyor --expected-assemblies 1`** — **`12 / 12 PASS` (`all_passed: true`)**:
   - `check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`.

## Deliverables

- `plank_surveyor.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_plank_surveyor.py` — Deterministic Blender 5.3 procedural sculpt, PBR painter, 3-validator runner & Cycles proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral `#808080` Studio proof sheet (Top: Color, Bottom: Rec.709 Grayscale; Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m vs Original)
- `textures/plank_surveyor_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PNGs (6px gutter dilation)
- `preflight.json` & `metrics.json` — Full machine-verified geometry, UV, normal, and preflight telemetry
