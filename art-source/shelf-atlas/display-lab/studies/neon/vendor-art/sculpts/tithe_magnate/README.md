# Tithe Magnate (`tithe_magnate`, Gallery #588 — Guild)

Low-poly single-draw-call OPAQUE PBR replacement sculpt for **Tithe Magnate** (`tithe_magnate`, Gallery #588, home: `guild`, packed in `scenery/station.glb`).

## Silhouette & Visual Notes
- **Rotund Amphibian/Reptilian Magnate:** Pear-shaped deep forest-green reptilian belly with pale sage chest highlights and organic pebble-scale texturing, chunky squat frog thighs, and broad 3-toed clawed feet grounded flat at `Z_min == 0.0`.
- **Expressive Head & Pose:** Leaning furrowed neck supporting a wide grinning amphibian head with bulging manic yellow eyes, a raised cheeky left brow ridge, rows of crisp ivory teeth, and a curled bright pink tongue lolling playfully from the right corner of his mouth.
- **High-Collared Billowing Cloak:** Warm antiqued oatmeal-parchment draped cape with deep vertical wave pleats, a tall trumpet-flared Gothic Dracula wing collar with rich toasted-camel inner lining, and seamless draped shoulder mantles.
- **Rust-Brown Sash & 4 Pewter Tithe-Tags:** Multi-wrapped diagonal rust-sienna belly cummerbund, pleated asymmetric hanging central loincloth drape, and 4 antique brushed pewter-silver rectangular tithe-plaques suspended by dark braided leather cord loops.
- **5 Glowing Rainbow Magic Orbs + Arcane Arc:** Slender green arms with dark stitched leather wrist bracers — his left hand (`+X`) strokes his chin while his raised right clawed hand (`-X`) pinches a blazing electric-cyan orb along a slender luminous sky-blue arcane energy filament linking all 5 jewel-rainbow orbs (**Red**, **Cyan**, **Golden-Yellow**, **Neon-Green**, **Violet-Purple**), forming one watertight `contact_components == 1` assembly.

## Metrics & Comparison vs Original (`scenery/station.glb`)
| Metric | Original (`station.glb`) | Replacement (`tithe_magnate.glb`) |
| --- | ---: | ---: |
| Triangles | `5,332` | **`2,156`** (**`-59.56%`**, `-3,176` tris) |
| Draw Calls / Materials | 1 | `1` (`M_TitheMagnate`, `OPAQUE`) |
| Packed Textures | 1 | `4 × 1024×1024` PNG (`albedo`, `orm`, `normal`, `emissive`, `6px` gutter dilation) |
| Connected Watertight Shells | — | `51` outward shells (`contact_components = 1`) |
| Dimensions (Blender XYZ) | `[1.000, 0.532, 0.962]` | `[0.999, 0.592, 1.000]` (`Z_min = 0.0`, `max_m = 0.997m`) |
| File Size | — | `1,728,248` bytes (`1.65 MiB`) |

## Validation Results (All 3 Mandatory Validators PASS)
1. **`tools/check-sculpt.mjs`**: `exit 0` (`2156 triangles, 2990 positions, 2990 normals, 2990 UV0`, `4 × 1024×1024` embedded PNGs).
2. **`check-vendor-mesh.mjs`**: `exit 0` — `PASS tithe_magnate 2156 triangles 51 outward shells` (`0` inconsistent/open/non-manifold edges, `0` opposing normals, `0` global UV overlaps).
3. **`neon_preflight.py`**: **`12/12 PASS`** (`all_passed: true`, saved to `preflight.json`).

## Deliverables
- `build_tithe_magnate.py` — deterministic Blender 5.3 Python builder & Cycles CPU proof-sheet renderer
- `tithe_magnate.glb` — single-draw-call OPAQUE PBR replacement GLB (`root: "tithe_magnate"`, `extras: {"model": "tithe_magnate", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m at `max_m = 0.997m`)
- `preflight.json` — `neon_preflight.py` 12/12 PASS output
- `metrics.json` — full geometry, topology, UV, and comparison metrics
- `textures/tithe_magnate_{albedo,orm,normal,emissive}.png` — 4 × 1024×1024 packed PBR maps
