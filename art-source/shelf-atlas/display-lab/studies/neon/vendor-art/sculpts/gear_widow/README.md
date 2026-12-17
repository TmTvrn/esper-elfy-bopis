# Matron Caliper (`gear_widow`, Gallery #75, Curios)

Clean, faithful, low-poly **OPAQUE PBR** GLB replacement sculpt for **`gear_widow`** (**Matron Caliper**, Gallery Source `#75`, Curios, `scenery/loop.glb`, up to `0.588 m`). Confirmed via read-only inspection of `loop.glb` that no separate `gear_widow_shell` transparent node exists.

## Summary Metrics

| Metric | Original (`loop.glb`) | Neon Sculpt Replacement | Delta / Status |
|---|---:|---:|---|
| **Triangles** | `9,387` (`9,369` mesh) | **`3,508`** | **`-62.63%`** (within `2,400–3,800` budget) |
| **Vertices (raw glTF / welded)** | `10,134` | `4,078` / `1,876` | Clean low-poly (`65` watertight shells) |
| **Materials / Alpha Mode** | `1` (`HASHED`) | `1` (`M_GearWidow`) · `OPAQUE` | Engine contract compliant |
| **Textures** | — | `4 × 1024×1024` PNG (albedo, orm, normal, emissive) | 6px UV gutter dilation, `>=13px` island spacing |
| **Blender World BBox (`W × D × H`)** | `0.741 × 0.354 × 1.000` | `0.740 × 0.254 × 1.000` | `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` |
| **Contact Assemblies** | — | `1` (`expected_assemblies: 1`) | Single connected grounded assembly |
| **`tools/check-sculpt.mjs`** | — | Exit `0` | **PASS** |
| **`neon_preflight.py` (12 gates)** | — | **12 / 12 PASS** | `all_passed: true` |

## Sculpt & PBR Material Highlights

- **Chartreuse-Olive Cyber-Matron Head, Smoky Amber Visor & Coiled Cable Bun:** Poised tilted pale-olive head with wide beaming white toothy grin, curved glossy bronze-amber wraparound multi-ocular visor (`roughness 0.08`) showing arched brows, 2 glowing main amber spider eyes + 2 outer lower ocelli (`emissive`), and a high coiled metallic-charcoal wire-cable updo bun (`3` cable loops) bound with an antique-brass crown band.
- **Forest-Green Satin-Leather Mandarin Dress & Asymmetrical Skirt:** Fitted deep forest-emerald Mandarin-collar dress (`roughness ~0.34–0.44`) with 3 sculpted diagonal antique-brass frog clasps, short sleeves, slender pale-olive arms clasped politely in front of her hips with 4 slender interlaced fingers, and a dramatic asymmetrical diagonal skirt hem rising high on her right thigh (`-X`) and sweeping low past her left knee (`+X`).
- **Obsidian Ribbed-Knee Leggings & Metallic-Platform Heeled Ankle Boots:** Glossy black ribbed leather leggings split cleanly at sculpted ribbed knee pads into poised curtsy legs, stepping into glossy forest-green high-heeled ankle boots with sleek brushed-silver platform soles and heels grounded flat at `Z_min == 0.0`.
- **Dorsal Clockwork Gear Harness & 4 Articulated Chrome Spider Caliper Arms:** Central toothed chrome-steel gear hub flanked by twin antique-brass clockwork gears mounted cleanly on her upper back (`+Y`), anchoring 4 sweeping chrome-steel articulated spider caliper arms (`metallic 0.94`, `roughness 0.16–0.28`) with antique-brass elbow/wrist ball joints, twin delicate caliper pincer needles, and glowing lavender-violet plasma spark tips (`emissive`) — all solidly connected as `1` zero-defect contact assembly.
- **Zero Seam Bleed UV Atlas:** All UV islands separated by generous gutters with deterministic `6px` texture dilation across all 4 maps (`0` overlaps, `0` OOB, `0` zero-area UV tris).

## Preflight Verification (`12 / 12 PASS`)

- `check_sculpt`: **PASS** (exit `0`, 4 embedded `1024×1024` PNGs)
- `exact_root_node_name`: **PASS** (`"gear_widow"`)
- `exact_extras_model`: **PASS** (`{"model": "gear_widow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- `opaque_only`: **PASS** (`["OPAQUE"]`)
- `clean_scene_graph`: **PASS** (`1` scene, `1` node, `1` mesh, `1` material)
- `z_min_zero`: **PASS** (`0.0`)
- `max_extent_one`: **PASS** (`1.0`)
- `normals_zero_opposing`: **PASS** (`0` opposing mean, `0` opposing corners, `min_dot_mean: 0.606`, `min_dot_corner: 0.227`, `0` degenerate)
- `watertight_manifold`: **PASS** (`0` non-manifold edges, `0` boundary edges, `0` inverted shells)
- `zero_same_shell_crossings`: **PASS** (`0` non-adjacent, `0` shared-1v)
- `expected_assembly_count`: **PASS** (`1 / 1`)
- `uv_clean`: **PASS** (`0` exact 2D overlaps, `0` OOB, `0` zero-area UV tris)

## Deliverables

- `gear_widow.glb` — Production OPAQUE PBR replacement GLB (`2.77 MB`)
- `build_gear_widow.py` — Deterministic Blender 5.3 `bpy` build, 6px-dilated PBR texture painter, preflight runner & proof-sheet renderer
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale comparison (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 Gear Pack | BOPIS Cart 2.0m Orig vs New)
- `metrics.json` — Re-imported GLB metrics & per-shell breakdown
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `textures/gear_widow_{albedo,orm,normal,emissive}.png` — 4 × `1024×1024` PBR maps
