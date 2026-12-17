# Scrollforge (`scrollforge`) — Low-Poly OPAQUE Replacement Sculpt

- **Model ID:** `scrollforge`
- **Display Name:** Scrollforge (Gallery Source `#117`, home: `forge`, `scenery/station.glb`, `max_m: 0.504`)
- **Study:** `neon-vendor-sculpts`
- **Output Directory:** `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/scrollforge/`

## Deliverables

| File | Description |
| --- | --- |
| `scrollforge.glb` | Production low-poly glTF 2.0 binary (`3,080` tris, `1` OPAQUE PBR material `M_Scrollforge`, `4×1024×1024` embedded PNGs with 6px UV gutter dilation, `2,898,268` bytes) |
| `build_scrollforge.py` | Deterministic Blender 5.3 `bpy` sculpt builder, bespoke 4×1K wrought-iron & molten-coal PBR texture painter (`pad_px=6`), preflight validator, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale verification sheet (`Gallery Ref \| Matched 3/4 \| Front (-Y) \| Side/Back Profile \| BOPIS Cart 2.0m Original vs New`) |
| `metrics.json` | Reimported GLB metrics, geometry/UV/normal audit, and comparison vs `station.glb` original |
| `preflight.json` | Raw `neon_preflight.py` 12-gate zero-defect report (`all_passed: true`) |
| `textures/` | Source `1024×1024` PNG PBR maps (`scrollforge_albedo.png`, `scrollforge_orm.png`, `scrollforge_normal.png`, `scrollforge_emissive.png`) |

## Key Metrics & Comparison vs Original (`station.glb`)

| Metric | Original (`station.glb`) | New Replacement (`scrollforge.glb`) |
| --- | ---: | ---: |
| **Triangles** | `11,590` | **`3,080`** (`-73.43%`) |
| **Raw Vertices** | `18,521` | **`2,538`** (`1,612` welded @ `1e-5`) |
| **Dimensions (Blender X × Y × Z)** | `0.9873 × 0.4063 × 1.0000` | **`1.0000 × 0.4207 × 0.9962`** |
| **Origin / Grounding / Facing** | `Z_min = 0.0`, facing `-Y` | `origin (0,0,0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |
| **Materials / Textures** | `1` (`COLOR_0` only, `0` UVs, `glass_nodes: 0`) | **`1` OPAQUE PBR (`M_Scrollforge`)**, `4×1024×1024` packed PNGs (`6px` gutter dilation) |
| **Welded Non-Manifold / Boundary Edges** | High-poly vertex-colored mesh | **`0` / `0`** |
| **Inverted Shells / Opposing Normals** | — | **`0` / `0`** (`min_dot_mean = 0.7901`, `min_dot_corner = 0.4357`) |
| **Same-Shell Self-Intersections** | — | **`0` non-adj / `0` shared-1v** |
| **Contact Assemblies** | No `scrollforge_shell` node | **`1` single watertight assembly** (`46` cleanly interlocked shells) |
| **UV Audit (Overlaps / OOB / Zero-Area)** | No UVs | **`0` / `0` / `0`** |

## Sculpt & Material Highlights

1. **Glowing Molten Brazier Torso & Twisted Cage:** Lumpy charcoal-and-magma coal core blazing yellow-white to molten orange-red in `emissive`, caged cleanly inside 8 helical twisted wrought-iron ribs spanning between heavy riveted upper/lower iron collar rings and a dark forged basin bowl (`brazier_bowl`).
2. **Smooth Riveted Horseshoe-Jaw Head & 3 Scrollwork Plumes:** Iconic sideways C-arched riveted horseshoe head opening toward `+X` (matching both `scrollforge.jpg` and `station.glb`), sheltering a recessed soot-dark brow cavity with fierce blazing yellow-orange slit eyes and crowned by 3 parametric curling wrought-iron scrollwork plumes (`Z → 1.00`).
3. **Flexing Twisted-Iron Hammer Arms & 4 Curled Scrollwork Legs:** Riveted shoulder sockets, twisted cable upper/lower arms flanking coiled elbow scroll volutes, riveted wrist cuffs, and massive blocky blacksmith hammer-head fists embossed with glowing-edged Archimedean spiral scrollwork on both cheeks. Grounded solidly on `Z = 0.0` via 4 smooth S-curved wrought-iron scrollwork legs (`-X`, `+X`, `-Y`, `+Y`) plus 2 decorative waist-hip scroll volutes.
4. **Outward Cap Winding & 6px UV Gutter Dilation:** Every shell (including flat-capped bases, horseshoe jaw tips, hammer heads, and riveted rings) enforces positive signed volume and outward cap winding (`0` inverted shells, `min_dot_corner = 0.4357`), with `6px` UV gutter dilation and generous inter-material margins (`>= 15px`, zero seam bleed).

## Validation Summary (12/12 Zero-Defect PASS)

- `node tools/check-sculpt.mjs scrollforge.glb` -> **exit `0`** (`3,080` tris, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py scrollforge.glb --model scrollforge --expected-assemblies 1` -> **`all_passed: true`** across all 12 gates (`check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`).
