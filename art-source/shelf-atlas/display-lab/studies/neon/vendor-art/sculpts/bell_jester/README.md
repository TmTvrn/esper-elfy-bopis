# Gallowsprig (`bell_jester`) — Neon Vendor-Art Sculpt

- **Gallery Source:** `#21` (`Marionettes` / Afterlight)
- **Source Scenery Pack:** `art-source/shelf-atlas/display-lab/scenery/attic.glb` (up to `0.69 m`)
- **Replacement GLB:** [`bell_jester.glb`](./bell_jester.glb) (`1,543,116` bytes / `~1.47 MB`)
- **Build Script:** [`build_bell_jester.py`](./build_bell_jester.py)
- **Proof Sheet:** [`proof_sheet.png`](./proof_sheet.png) (Color + Rec.709 Grayscale, Cycles CPU · Khronos PBR Neutral)

## Key Metrics (Re-imported GLB)

| Metric | Original (`attic.glb`) | New Sculpt (`bell_jester.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `6,531` | **`2,972`** | **`-54.49%` (`-3,559` tris)** |
| Raw / Welded (`1e-5`) Vertices | `6,586` | `2,358` / `1,544` | — |
| Connected Watertight Shells / Contact Assemblies | — | `33` shells / **`1`** solid assembly | Fixed floating hand from original! |
| Dimensions (Blender XYZ, `max_extent == 1.0`) | `0.4960 × 0.3049 × 1.0000` | **`0.5038 × 0.2797 × 1.0000`** | Matched footprint & shelf pose |
| Materials / Alpha Mode | `1` (`Material_0`) | **`1` OPAQUE PBR (`M_BellJester`)** | `alphaMode == OPAQUE` |
| Embedded Textures | — | `4 × 1024×1024` PNG (`albedo`, `orm`, `normal`, `emissive`) | Verified 6px UV gutter dilation |

## Sculpt & Material Fidelity

- **Conical Antique Mask & Sleepy Amber Eyes:** Aged ivory-taupe conical jester mask seamlessly blending up into a drooping dusty-plum hood tail, with two proud sculpted heavy-lidded amber eyes (`emissive` subtle warm glow) framed in bruised mauve-umber sockets.
- **Drooping Tarnished Antique Bronze Bell:** Solidly suspended from the hood tip via an antique brass loop — sculpted flared conical bell skirt with bottom finial, metallic weathered bronze patina (`metallic = 0.82`), and dark gothic fretwork cutouts.
- **Fluted 14-Pleat Victorian Ruff & Tattered Tailcoat:** Wide accordion-pleated aged-linen ruff collar framing a pinched dusty-plum tailcoat over a buttoned aged-parchment waistcoat, with three layered tattered coattails sweeping back-left.
- **Spindly Creeping Limbs, Striped Stockings & Curled-Toe Boots:** Fully connected plum sleeves, fluted cream wrist cuffs, and pale skeletal hands with 8 creeping curved fingers; crisp alternating burgundy-and-cream horizontal striped legs terminating in dark leather curled-toe jester boots with gleaming square brass buckles (left boot firmly grounded at `Z = 0.0`).
- **Zero Material Seam Bleed:** Every UV island is programmatically verified (`verify_atlas_gutters(..., bleed_px=6)`) to maintain `>= 6px` non-overlapping gutter dilation across the entire 1024×1024 atlas.

## Validation Gates (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs`: **PASS (exit 0)**
- `neon_preflight.py --model bell_jester --expected-assemblies 1`: **`all_passed: true` (12 / 12 PASS)**
  - Root node `"bell_jester"`, `extras: {"model": "bell_jester", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
  - Clean scene graph (`1` scene / `1` node / `1` mesh / `1` material, identity transform), `alphaMode: ["OPAQUE"]`
  - `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Zero opposing normals (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_corner: 0.3046`, `degenerate_faces: 0`)
  - Watertight manifold (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - Zero same-shell self-intersections (`0 / 0`), `contact_components: 1`
  - Clean UVs (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`)
