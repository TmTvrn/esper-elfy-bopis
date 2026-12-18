# Deepvein Kol (`deepvein_kol`) — Neon Vendor-Art Production Sculpt

- **Gallery ID:** `#498`
- **Collection / Home:** `Minerals` (`scenery/station.glb`)
- **Shelf Scale (`max_m`):** `0.604 m`
- **Root Node Name:** `deepvein_kol`
- **glTF Extras:** `{"model": "deepvein_kol", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`

## Summary Metrics (Re-imported GLB)

| Metric | Original (`scenery/station.glb`) | New Replacement (`deepvein_kol.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `5,562` | **`1,960`** | **`-3,602` (`-64.76%`)** |
| **Raw glTF Vertices** | `6,095` | `2,747` | `-54.93%` |
| **Welded (`1e-5`) Vertices** | — | `1,066` (`45` watertight outward shells) | 0 open / non-manifold |
| **Draw Calls / Materials** | `1` (`Material_0`) | `1` OPAQUE PBR (`M_DeepveinKol`) | 1 draw call |
| **Embedded Textures** | — | `4 × 1024×1024` PNGs (`albedo`, `orm`, `normal`, `emissive`) | `6 px` UV gutter dilation |
| **Normalized Dims (Blender XYZ)** | `[0.8308, 0.7307, 1.0000]` | `[0.8765, 0.5995, 1.0000]` | `Z_min == 0.0`, `max_extent == 1.0` |
| **File Size** | — | `3,279,208` bytes (`3.13 MiB`) | — |

## Silhouette, Anatomy & Material Fidelity

Built procedurally in Blender 5.3 (`build_deepvein_kol.py`) matching `casting/refs/deepvein_kol.jpg` and the exact packed pose/orientation of `deepvein_kol` in `scenery/station.glb` (facing `-Y` Blender / `+Z` glTF):

- **Slate-Blue Rock-Golem Cyclops Miner:** Muscular weathered slate-blue mineral cranium, shoulders, and burly arms, with a prominent pale-granite carved faceplate sporting a jagged zigzag rocky grin beneath one blazing incandescent golden-amber cyclops headlamp-eye.
- **9 Faceted Glowing Amethyst Crystal Spires:** Staggered double ridge of flat-shaded hexagonal and pentagonal royal-amethyst crystal prisms erupting all down his hunched spine from crown (`Z = 1.0`) to lower back, with glassy low roughness and subtle inner crystalline luster.
- **Weathered Teal-Denim Overalls & Crimson Bandana:** Twill-woven dusty teal-denim overalls with golden-stitched bib pocket, twin shoulder straps, brass buckles, a stitched tan burlap square patch on the right knee, and a prominent knotted crimson-red miner's bandana with drooping tails.
- **Forged-Steel Pickaxe & Steel-Toed Work Boots:** Thick hickory-handled pickaxe slung horizontally across his shoulders (gripped by his raised left fist on `+X`, curved double-ended forged-steel blades jutting behind his right shoulder on `-X`), right thumb hooked proudly on his suspender strap, and chunky black leather lug-sole miner's boots with gleaming brushed-steel toe caps flat on `Z = 0.0`.

## Mandatory Triple-Validator Verification (ALL PASS — ZERO DEFECTS)

1. **`node tools/check-sculpt.mjs .../deepvein_kol.glb`** — **Exit `0`**
   - `1960 triangles, 2747 positions, 2747 normals, 2747 UV0`
   - `Mesh-local XYZ [-0.438264, 0, -0.299749] to [0.438264, 1, 0.299749], size [0.876528, 1, 0.599499]`
   - `4 embedded images ... 1024×1024`
2. **`node .../check-vendor-mesh.mjs .../deepvein_kol.glb`** — **Exit `0`**
   - `PASS deepvein_kol 1960 triangles 45 outward shells` (`0` inconsistent, open, or non-manifold edges)
3. **`neon_preflight.py .../deepvein_kol.glb --model deepvein_kol --expected-assemblies 1`** — **12/12 PASS (`all_passed: true`)**
   - `normals`: `0` opposing mean/corner (`min_dot_mean = 0.702763`, `min_dot_corner = 0.391369`, `0` degenerate)
   - `welded_topology`: `45` shells, `0` non-manifold, `0` boundary, `0` inverted
   - `self_intersections`: `0` non-adjacent, `0` shared-1v
   - `assemblies`: `1 / 1`
   - `uvs`: `0` overlaps, `0` OOB, `0` zero-area

## Deliverables

- `build_deepvein_kol.py` — deterministic Blender 5.3 (`bpy`) builder, PBR painter, validator harness, and proof-sheet renderer
- `deepvein_kol.glb` — production single-draw-call OPAQUE PBR GLB
- `proof_sheet.png` — 2×5 Cycles CPU (Khronos PBR Neutral) Color + Rec.709 Grayscale + BOPIS Cart 2.0m comparison (`max_m = 0.604 m`)
- `preflight.json` — full `neon_preflight.py` 12/12 PASS report
- `metrics.json` — detailed mesh, topology, UV, and shell breakdown
- `textures/deepvein_kol_{albedo,orm,normal,emissive}.png` — 4×1K PBR texture maps (`6 px` UV gutter dilation)
