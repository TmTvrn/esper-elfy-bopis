# Tracewalker (`tracewalker`) — Low-Poly OPAQUE Replacement Sculpt

- **Model ID:** `tracewalker`
- **Display Name:** Tracewalker (Signal, `scenery/loop.glb`, `2` pickable placements up to `0.606 m`)
- **Study:** `neon-vendor-sculpts`
- **Output Directory:** `art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/tracewalker/`

## Deliverables

| File | Description |
| --- | --- |
| `tracewalker.glb` | Production low-poly glTF 2.0 binary (`2,056` tris, `1` OPAQUE PBR material `M_Tracewalker`, `4×1024×1024` embedded PNGs with 6px UV gutter dilation, `1,271,524` bytes) |
| `build_tracewalker.py` | Deterministic Blender 5.3 `bpy` sculpt builder, bespoke 4×1K PCB hardware PBR texture painter (`pad_px=6`), preflight validator, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale verification sheet (`Gallery Ref \| Matched 3/4 \| Front (-Y) \| Side/Back Profile \| BOPIS Cart 2.0m Original vs New`) |
| `metrics.json` | Reimported GLB metrics, geometry/UV/normal audit, and comparison vs `loop.glb` original |
| `preflight.json` | Raw `neon_preflight.py` 12-gate zero-defect report (`all_passed: true`) |
| `textures/` | Source `1024×1024` PNG PBR maps (`tracewalker_albedo.png`, `tracewalker_orm.png`, `tracewalker_normal.png`, `tracewalker_emissive.png`) |

## Key Metrics & Comparison vs Original (`loop.glb`)

| Metric | Original (`loop.glb`) | New Replacement (`tracewalker.glb`) |
| --- | ---: | ---: |
| **Triangles** | `4,331` | **`2,056`** (`-52.53%`) |
| **Raw Vertices** | `5,333` | **`2,620`** (`1,146` welded @ `1e-5`) |
| **Dimensions (Blender X × Y × Z)** | `0.9400 × 0.9841 × 1.0000` | **`1.0000 × 0.6265 × 0.9384`** |
| **Origin / Grounding / Facing** | `Z_min = 0.0`, off-axis rotated | `origin (0,0,0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` (`+Z` glTF) |
| **Materials / Textures** | `1` (`COLOR_0` only, `0` UVs, diagonal face tear) | **`1` OPAQUE PBR (`M_Tracewalker`)**, `4×1024×1024` packed PNGs (`6px` gutter dilation) |
| **Welded Non-Manifold / Boundary Edges** | Fragmented/torn PCB mesh | **`0` / `0`** |
| **Inverted Shells / Opposing Normals** | — | **`0` / `0`** (`min_dot_mean = 0.8309`, `min_dot_corner = 0.7102`) |
| **Same-Shell Self-Intersections** | — | **`0` non-adj / `0` shared-1v** |
| **Contact Assemblies** | No `tracewalker_shell` node | **`1` single watertight assembly** (`59` cleanly interlocked shells) |
| **UV Audit (Overlaps / OOB / Zero-Area)** | No UVs | **`0` / `0` / `0`** |

## Sculpt & Material Highlights

1. **Crisp Green FR4 Circuit-Board Chassis & Gold Traces:** Upright solder-mask green PCB chassis with slight `-7°` playful lean, two top-corner mounting-hole ear tabs ringed in plated gold, a lower rear stabilizer PCB box, and razor-sharp orthogonal/45° metallic-gold signal traces, gold vias, and silver solder pads on both front and back (completely eliminating `loop.glb`'s diagonal face shading tear).
2. **Mismatched Capacitor Eyes & Glowing 7-LED Zigzag Grin:** Sculpted royal-blue (`-X`) and safety-orange (`+X`) cylindrical electrolytic capacitor eyes with white polarity stripes and scored brushed-aluminum `+` cross-vent end caps (`metallic = 0.88`), paired with a recessed dark ruby bezel holding 7 blazing crimson emissive square LEDs in the signature `^ v ^ v ^ v ^` zigzag mouth.
3. **Authentic Surface-Mount Hardware, 6 IC-Pin Legs & Curled Copper Tail:** Top DIP-8 and bottom/rear QFP charcoal IC chips, blue-banded and red-banded axial ceramic resistors, 3 bright yellow tantalum SMD blocks, purple left-edge SMD, brushed-silver right-edge crystal oscillator can, brown SMD nose, 6 brushed tin-silver gull-wing IC-pin spider legs resting dead flat on `Z = 0.0`, and a gleaming ribbed bare-copper spiral wire tail sweeping out behind his right flank (`metallic = 0.92`, `14` sculpted coil rings).
4. **Zero-Seam-Bleed 6px UV Gutter Dilation:** Strict non-overlapping UV atlas with generous inter-material margins (`>= 16px`) and `6px` gutter dilation across all 4×1K maps (`albedo`, `orm`, `normal`, `emissive`).

## Validation Summary (12/12 Zero-Defect PASS)

- `node tools/check-sculpt.mjs tracewalker.glb` -> **exit `0`** (`2,056` tris, `4` embedded `1024×1024` PNGs)
- `neon_preflight.py tracewalker.glb --model tracewalker --expected-assemblies 1` -> **`all_passed: true`** across all 12 gates (`check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`).
