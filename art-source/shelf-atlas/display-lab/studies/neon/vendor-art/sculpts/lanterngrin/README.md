# Lanterngrin (`lanterngrin`) — Low-Poly OPAQUE Replacement Sculpt

- **Model ID:** `lanterngrin`
- **Display Name:** Lanterngrin (Gallery Source `#111`, Existing — *Afterlight*, `5` inspectable placements up to `1.842 m`)
- **Roster Design Note:** *"Tassel arms and crescent eyes flank a warm round paper light."*
- **Study:** `neon-vendor-sculpts`
- **Output Directory:** `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lanterngrin/`

## Deliverables

| File | Description |
| --- | --- |
| `lanterngrin.glb` | Production low-poly glTF 2.0 binary (`3,236` tris, `1` OPAQUE PBR material `M_Lanterngrin`, `4×1024×1024` embedded PNGs, `2,385,476` bytes) |
| `build_lanterngrin.py` | Deterministic Blender 5.3 `bpy` sculpt builder, bespoke 4×1K PBR paper-lantern texture painter, preflight validator, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale verification sheet (`Gallery Ref \| Matched 3/4 \| Front (-Y) \| Side/Back Profile \| BOPIS Cart 2.0m Original vs New`) |
| `metrics.json` | Reimported GLB metrics, geometry/UV/normal audit, and comparison vs `collectibles.glb` original |
| `preflight.json` | Raw `neon_preflight.py` 12-gate zero-defect report (`all_passed: true`) |
| `textures/` | Source `1024×1024` PNG PBR maps (`lanterngrin_albedo.png`, `lanterngrin_orm.png`, `lanterngrin_normal.png`, `lanterngrin_emissive.png`) |

## Key Metrics & Comparison vs Original (`collectibles.glb`)

| Metric | Original (`collectibles.glb`) | New Replacement (`lanterngrin.glb`) |
| --- | ---: | ---: |
| **Triangles** | `4,896` | **`3,236`** (`-33.91%`) |
| **Raw Vertices** | `5,984` | **`2,657`** (`1,680` welded @ `1e-5`) |
| **Dimensions (Blender X × Y × Z)** | `1.0000 × 0.5431 × 0.9854` | **`1.0000 × 0.5369 × 0.9747`** |
| **Origin / Grounding / Facing** | `Z_min = 0.0`, facing `-Y` | `origin (0,0,0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |
| **Materials / Textures** | `1` (`COLOR_0` only, `0` UVs) | **`1` OPAQUE PBR (`M_Lanterngrin`)**, `4×1024×1024` packed PNGs |
| **Welded Non-Manifold / Boundary Edges** | `2,128` / `2,128` (`6,824` raw) | **`0` / `0`** |
| **Inverted Shells / Opposing Normals** | `15.67%` inward normals | **`0` / `0`** (`min_dot_mean = 0.5676`, `min_dot_corner = 0.1499`) |
| **Same-Shell Self-Intersections** | — | **`0` non-adj / `0` shared-1v** |
| **Contact Assemblies** | `27` components (`3` floating fragments) | **`1` single watertight assembly** (`44` cleanly interlocked shells) |
| **UV Audit (Overlaps / OOB / Zero-Area)** | No UVs | **`0` / `0` / `0`** |

## Sculpt & Craft Material Highlights

1. **Warm Round 12-Ribbed Washi Paper Lantern Globe:** Gently oblate 12-meridian fluted lantern body featuring procedural mulberry-fiber rice paper grain, vertical vermilion-to-amber candle-lit translucency, painted crimson auspicious clouds (*xiangyun*), delicate honey-bamboo meridian ribs & horizontal wire hoops, crisp glowing paper-cut crescent eyes (`^ ^`), wide joyful scalloped grin, and softly dancing golden inner candle flame silhouette.
2. **Decorative Top Collar & Sweeping Curled Ribbon Hook:** Twine-lashed honey-bamboo top collar & domed cap crowned by a crimson silk tie knot and wide marbled red-and-gold curled hanging ribbon loop matching `lanterngrin.jpg`.
3. **Scalloped Lotus Valance & Folded-Origami Paper Feet:** Twelve flattened crimson-and-gold scalloped trim petals hugging the lower rim above four flat-shaded diamond-folded kraft-paper origami legs with festive crimson-dipped pointed tips planted cleanly on `Z = 0.0`.
4. **Playful Tassel Arms:** Left and right honey-bamboo side grommets with recessed dark sockets, braided red-and-gold cords, gleaming metallic gold beads (`metallic = 0.88`, `roughness ≈ 0.22`), traditional crimson Chinese Pan-Chang good-luck clover knots, and lush vertically-stranded flared crimson silk tassels spanning `X ∈ [-0.50, +0.50]`.

## Validation Summary (12/12 Zero-Defect PASS)

- `node tools/check-sculpt.mjs lanterngrin.glb` -> **exit `0`** (`3,236` tris, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py lanterngrin.glb --model lanterngrin --expected-assemblies 1` -> **`all_passed: true`** across all 12 gates (`check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`).
