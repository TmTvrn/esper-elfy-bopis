# Embersight (`thermal_brute`) — Low-Poly OPAQUE Replacement Sculpt

- **Model ID:** `thermal_brute`
- **Display Name:** Embersight (Gallery Source `#11`, Figure — *Science / Heat Vision*)
- **Roster Design Note:** *"The gradient from yellow chest to blue spines illustrates a thermal camera."*
- **Study:** `neon-vendor-sculpts`
- **Output Directory:** `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/thermal_brute/`

## Deliverables

| File | Description |
| --- | --- |
| `thermal_brute.glb` | Production low-poly glTF 2.0 binary (`3,472` tris, `1` OPAQUE PBR material `M_ThermalBrute`, `4×1024×1024` embedded PNGs, `1,482,028` bytes) |
| `build_thermal_brute.py` | Deterministic Blender 5.3 `bpy` sculpt builder, 3D world-space FLIR Ironbow PBR texture baker, preflight validator, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale verification sheet (`Gallery Ref \| Matched 3/4 \| Front (-Y) \| Side/Back Profile \| BOPIS Cart 2.0m Original vs New`) |
| `metrics.json` | Reimported GLB metrics, geometry/UV/normal audit, and comparison vs `station.glb` original |
| `preflight.json` | Raw `neon_preflight.py` 12-gate zero-defect report (`all_passed: true`) |
| `textures/` | Source `1024×1024` PNG PBR maps (`thermal_brute_albedo.png`, `thermal_brute_orm.png`, `thermal_brute_normal.png`, `thermal_brute_emissive.png`) |

## Key Metrics & Comparison vs Original (`station.glb`)

| Metric | Original (`station.glb`) | New Replacement (`thermal_brute.glb`) |
| --- | ---: | ---: |
| **Triangles** | `4,597` | **`3,472`** (`-24.47%`) |
| **Raw Vertices** | `4,373` | **`2,586`** (`1,828` welded @ `1e-5`) |
| **Dimensions (Blender X × Y × Z)** | `0.8334 × 1.0000 × 0.8722` | **`0.7881 × 1.0000 × 0.8517`** |
| **Origin / Grounding / Facing** | `Z_min = 0.0`, facing `-Y` | `origin (0,0,0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |
| **Materials / Textures** | `1` (`COLOR_0` only, `0` UVs) | **`1` OPAQUE PBR (`M_ThermalBrute`)**, `4×1024×1024` packed PNGs |
| **Welded Non-Manifold / Boundary Edges** | `64` / `15` (`3,551` raw NM) | **`0` / `0`** |
| **Inverted Shells / Opposing Normals** | `33.24%` inward normals | **`0` / `0`** (`min_dot_mean = 0.8357`, `min_dot_corner = 0.5588`) |
| **Same-Shell Self-Intersections** | — | **`0` non-adj / `0` shared-1v** |
| **Contact Assemblies** | `47` fragmented components | **`1` single watertight assembly** (`46` cleanly interlocked shells) |
| **UV Audit (Overlaps / OOB / Zero-Area)** | No UVs | **`0` / `0` / `0`** |

## Sculpt & Thermal-Camera Shading Highlights

1. **Faithful Hulking Quadrupedal Silhouette & Shelf Pose:** Arched barrel ribcage, massive bulging deltoid shoulders, dynamic prowling forelimbs with flared forearms, wide-splayed 4-clawed grasping front hands, muscular tapered hindquarters, and grounded 3-clawed hind paws matching `station.glb`'s shelf footprint and `thermal_brute.jpg`.
2. **Iconic Swept-Back Dorsal Spines:** Seven curved shark-fin/crescent dorsal spines rising from the neck crest over the shoulder hump (`Z = 0.852`) down to the rump.
3. **Expressive Fierce Head:** Compact crouched skull tucked between the shoulders featuring a heavy brow ridge, tight triangular triad of 3 blazing white-hot eyes, wide-open incandescent furnace maw, and 6 sharp fangs.
4. **Continuous 3D World-Space FLIR Ironbow PBR Baking:** All 4 `1024×1024` PBR maps (`albedo`, `orm`, `normal`, `emissive`) are rasterized via exact barycentric interpolation of normalized 3D positions and normals with 6-pixel gutter dilation, producing a seamless false-color thermal-camera gradient from incandescent white-yellow chest/mouth/eyes through fiery golden-orange musculature and vivid crimson-magenta transition bands to deep electric cobalt/ultramarine blue dorsal spines and hooked claws. Emissive glow is focused on the hottest yellow chest core, roaring mouth, and 3 eyes while cool blue spines and claws remain zero-emissive so Cycles/PBR lighting carves crisp 3D volume.

## Validation Summary (12/12 Zero-Defect PASS)

- `node tools/check-sculpt.mjs thermal_brute.glb` -> **exit `0`** (`3,472` tris, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py thermal_brute.glb --model thermal_brute --expected-assemblies 1` -> **`all_passed: true`** across all 12 gates (`check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`).
