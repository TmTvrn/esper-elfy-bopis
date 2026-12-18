# Lumi Velvet (`lumi_velvet`) — Neon Vendor Sculpt

Save Sparky low-poly OPAQUE PBR replacement sculpt for **Lumi Velvet** (`lumi_velvet`, Gallery `#677`, home category: `patchwork`, `scenery/attic.glb`).

## Summary Metrics (Re-Imported GLB)

| Metric | Original (`attic.glb`) | New Sculpt (`lumi_velvet.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `6,248` | **`2,172`** | **`-4,076` (`-65.24%`)** |
| **Raw glTF Vertices** | — | `1,638` (`1,142` welded @ `1e-5`) | — |
| **Connected Outward Shells** | — | `30` (`1` contact assembly) | Watertight |
| **Materials / Draw Calls** | `1` (`HASHED`) | **`1` (`OPAQUE` PBR, `M_LumiVelvet`)** | `1` OPAQUE |
| **Packed Textures** | — | `4 × 1024×1024` PNG (`albedo`, shared `orm`, `normal`, `emissive`) | `6px` UV gutter |
| **GLB File Size** | — | **`1,932,680` bytes (`1.84 MiB`)** | — |
| **Normalized Dims (Blender XYZ)** | `[1.0000, 0.2834, 0.9308]` | `[1.0000, 0.2683, 0.9852]` | `max_extent == 1.0`, `Z_min == 0.0` |
| **Shelf Footprint (`max_m`)** | `0.816 m` | `0.816 m` (normalized to `1.0`) | Facing `-Y` Blender (`+Z` glTF) |

## Anatomy & Visual Fidelity

- **Expansive Plush Velvet Moth Wings (Front & Back Painted)**: Four pillowed airfoil-cambered moth wings (broad scalloped upper forewings + tapered swallowtail hindwings) with non-overlapping planar front/back UVs displaying rust-mahogany velvet fur grain, soft cream scalloped borders, glowing emerald-teal velvet eyespots framed in dark charcoal & cream halos, and three crisp luminous mint-teal concentric target rings on both upper forewings (`emissive`).
- **Silk-Moth Fairy Head, Starry Eyes & Feathery Antennae**: Round ivory-peach moth-girl head with rosy cheek blush, dainty cat-moth smile, bold dark lashes, huge glossy obsidian-black eyes with glowing white 4-point star sparkles, wavy cream-champagne bob hair, plush cream moth-fur neck collar ruff, and two broad arching creamy-ivory feathery pectinate moth antennae with warm cinnamon rachis spines.
- **Cozy Cable-Knit Sweater & Fringed Burnt-Rust Scarf**: Oversized oatmeal wool sweater textured with vertical braided cable-knit columns and ribbed hem/cuffs, two bent sleeves raised shyly toward her chin with tiny peeking hands, and a burnt-rust knit scarf wrapped around the neck with two fuller fringed tails draping down viewer's right (`+X`).
- **Pleated Espresso Velvet Skirt, Cream Ribbed Tights & Laced Leather Boots**: Deeply pleated 8-fold dark-espresso velvet skirt flaring over warm cream ribbed knit legs and tall burnished chocolate-brown leather lace-up boots with criss-cross front laces and stitched toes grounded cleanly at `Z = 0.0`.

## Validator Verification (All 3 Mandatory Gates — ZERO Defects)

1. **`tools/check-sculpt.mjs`** — Exit `0`:
   ```text
   art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lumi_velvet/lumi_velvet.glb
     2172 triangles, 1638 positions, 1638 normals, 1638 UV0
     Mesh-local XYZ [-0.5, 0, -0.134174] to [0.5, 0.985174, 0.134174], size [1, 0.985174, 0.268347]
     4 embedded images baseColor → #3 image/png 1024×1024, metallicRoughness → #2 image/png 1024×1024, normal → #1 image/png 1024×1024, occlusion → #2 image/png 1024×1024, emissive → #0 image/png 1024×1024
   ```
2. **`check-vendor-mesh.mjs`** — **PASS**:
   ```text
   PASS lumi_velvet 2172 triangles 30 outward shells
   ```
3. **`neon_preflight.py --model lumi_velvet --expected-assemblies 1`** — **12/12 PASS** (`all_passed: true`, saved to `preflight.json`):
   - `non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`
   - `opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.594688`, `min_dot_corner: 0.122841`, `degenerate_faces: 0`
   - `same_shell_non_adj: 0`, `same_shell_shared1v: 0`
   - `contact_components: 1` (`expected_assemblies: 1`)
   - `exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`

## Deliverables

- `build_lumi_velvet.py` — Deterministic Blender 5.3 + NumPy/Pillow production builder
- `lumi_velvet.glb` — Final validated single-draw-call OPAQUE PBR glTF 2.0 binary
- `proof_sheet.png` — 2×5 studio & BOPIS Cart 2.0m comparison proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12/12 `neon_preflight.py` report
- `metrics.json` — Re-imported GLB geometry, topology, UV, and shell breakdown
- `textures/lumi_velvet_{albedo,orm,normal,emissive}.png` — 4×1K packed source textures (6px UV gutter dilation)
