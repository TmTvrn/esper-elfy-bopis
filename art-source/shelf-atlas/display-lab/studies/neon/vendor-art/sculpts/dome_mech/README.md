# Pilot Mite (`dome_mech`) — Low-Poly OPAQUE Replacement Sculpt

- **Model ID:** `dome_mech`
- **Display Name:** Pilot Mite (Gallery Source `#44`, Hero — *Robot Commander*, `2` placements up to `0.997 m`)
- **Roster Design Note:** *"A tiny lime pilot points from the clear dome of a flexing orange mech."*
- **Study:** `neon-vendor-sculpts`
- **Output Directory:** `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/dome_mech/`

## Deliverables

| File | Description |
| --- | --- |
| `dome_mech.glb` | Production low-poly glTF 2.0 binary (`3,392` tris, `1` OPAQUE PBR material `M_DomeMech`, `4×1024×1024` embedded PNGs, `2,441,036` bytes) |
| `build_dome_mech.py` | Deterministic Blender 5.3 `bpy` sculpt builder, bespoke 4×1K PBR metallic-orange/gunmetal/opaque-glass-dome texture painter, preflight validator, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale verification sheet (`Gallery Ref \| Matched 3/4 \| Front (-Y) \| Side/Back Profile \| BOPIS Cart 2.0m Original vs New`) |
| `metrics.json` | Reimported GLB metrics, geometry/UV/normal audit, and comparison vs `station.glb` original |
| `preflight.json` | Raw `neon_preflight.py` 12-gate zero-defect report (`all_passed: true`) |
| `textures/` | Source `1024×1024` PNG PBR maps (`dome_mech_albedo.png`, `dome_mech_orm.png`, `dome_mech_normal.png`, `dome_mech_emissive.png`) |

## Key Metrics & Comparison vs Original (`station.glb`)

| Metric | Original (`station.glb`) | New Replacement (`dome_mech.glb`) |
| --- | ---: | ---: |
| **Triangles** | `10,695` | **`3,392`** (`-68.28%`) |
| **Raw Vertices** | `10,588` | **`3,359`** (`1,786` welded @ `1e-5`) |
| **Dimensions (Blender X × Y × Z)** | `1.0000 × 0.5280 × 0.8152` | **`1.0000 × 0.4355 × 0.8405`** |
| **Origin / Grounding / Facing** | `Z_min = 0.0`, facing `-Y` | `origin (0,0,0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |
| **Materials / Textures** | `1` (`COLOR_0` only, `0` UVs, dome stripped) | **`1` OPAQUE PBR (`M_DomeMech`)**, `4×1024×1024` packed PNGs |
| **Welded Non-Manifold / Boundary Edges** | `53` / `53` (`9,027` raw) | **`0` / `0`** |
| **Inverted Shells / Opposing Normals** | `40.74%` inward normals | **`0` / `0`** (`min_dot_mean = 0.8653`, `min_dot_corner = 0.6497`) |
| **Same-Shell Self-Intersections** | — | **`0` non-adj / `0` shared-1v** |
| **Contact Assemblies** | `113` fragmented components | **`1` single watertight assembly** (`49` cleanly interlocked shells) |
| **UV Audit (Overlaps / OOB / Zero-Area)** | No UVs | **`0` / `0` / `0`** |

## Sculpt & Material Highlights

1. **Flexing Orange Mech Bodybuilder Silhouette:** Glossy metallic burnt-orange armor musculature (`metallic = 0.34`, `roughness ≈ 0.24–0.32`) with iconic flexing left bicep + forearm + raised clenched fist (`+X`), heavy hanging 4-clawed right grasper arm (`-X`), and wide power-stance legs grounded cleanly on `Z = 0.0` with 3-toed steel-capped stomping feet.
2. **Brushed Gunmetal Armor & Glowing Power Slits:** Riveted pewter-gunmetal steel chest V-armor, shoulder pauldrons, wrist gauntlets, knee pads, pelvic belt, dorsal power-pack, and bolted cockpit collar (`metallic = 0.82`) accented with glowing neon-yellow power-core vents and status lamps.
3. **100% OPAQUE Stylized Crystal Cockpit Dome with Bright Lime Pilot Mite:** Restores the iconic clear bubble canopy from `dome_mech.jpg` (absent from `station.glb`) while staying strictly `alphaMode == OPAQUE` — combining a high-res painted bright neon-lime Pilot Mite inside (with blazing yellow aviator goggles, spiky teal mohawk crest, mischievous zig-zag grin, lever-gripping right hand, and pointing left arm toward the flexing fist) layered under curved studio-glass specular reflections, icy Fresnel rim sheen, and ultra-glossy `roughness = 0.06`.

## Validation Summary (12/12 Zero-Defect PASS)

- `node tools/check-sculpt.mjs dome_mech.glb` -> **exit `0`** (`3,392` tris, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py dome_mech.glb --model dome_mech --expected-assemblies 1` -> **`all_passed: true`** across all 12 gates (`check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`).
