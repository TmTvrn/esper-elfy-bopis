# Tendril Plait (`tendril_plait`) — Neon Vendor-Art Production Sculpt

- **Gallery ID:** `#548`
- **Collection / Home:** `Thimble` (`scenery/attic.glb`)
- **Shelf Scale (`max_m`):** `0.399 m`
- **Root Node Name:** `tendril_plait`
- **glTF Extras:** `{"model": "tendril_plait", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`

## Summary Metrics (Re-imported GLB)

| Metric | Original (`scenery/attic.glb`) | New Replacement (`tendril_plait.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `7,001` | **`2,528`** | **`-4,473` (`-63.89%`)** |
| **Raw glTF Vertices** | `7,053` | `2,833` | `-59.83%` |
| **Welded (`1e-5`) Vertices** | — | `1,342` (`41` watertight outward shells) | 0 open / non-manifold |
| **Draw Calls / Materials** | `1` (`Material_0`) | `1` OPAQUE PBR (`M_TendrilPlait`) | 1 draw call |
| **Embedded Textures** | — | `4 × 1024×1024` PNGs (`albedo`, `orm`, `normal`, `emissive`) | `6 px` UV gutter dilation |
| **Normalized Dims (Blender XYZ)** | `[0.3933, 1.0000, 0.8313]` | `[0.3072, 1.0000, 0.8303]` | `Z_min == 0.0`, `max_extent == 1.0` |
| **File Size** | — | `2,622,336` bytes (`2.50 MiB`) | — |

## Silhouette, Anatomy & Material Fidelity

Built procedurally in Blender 5.3 (`build_tendril_plait.py`) matching `casting/refs/tendril_plait.jpg` and the exact packed pose/orientation of `tendril_plait` in `scenery/attic.glb` (facing `-Y` Blender / `+Z` glTF):

- **Carved-Wood Teardrop Head & Expressive Face:** Plump warm honey-tan carved birch/walnut onion head sweeping up and backward into a graceful curved wooden crest, with flowing wood-grain PBR texture, glossy espresso-chestnut almond eyes angled expressively inward, rosy cheek blush, and a sweet carved smile.
- **Cornflower-Blue Scalloped 8-Petal Dress:** Soft felt sleeveless V-neck tunic sculpted with 8 plump rounded flower-petal scallops around the flared hem.
- **Cracked Terracotta Clay Pot Backpack:** Kiln-fired matte terracotta amphora pot with hairline ceramic crackle texture, rolled lip, potting-soil interior, and dark-brown stitched leather shoulder/waist harness straps.
- **True 3-Strand Braided Spring-Green Thorny Vines & 4 Plump Leaf-Buds:** Two arching rear bud stems rise out the back of the pot while three long thorny spring-green vines arch forward over her head and weave together in a true mathematical 3D figure-8 braided plait supported by her outstretched left hand (`+X`), ending in two plump layered green leaf-buds and accented by five silhouette thorns.
- **Slender Wooden Limbs, Stacked Cobalt Bangles & Ivory Pruning Hook:** Outstretched left arm (`+X`) and bent right arm (`-X`) each wear 4 stacked glossy cobalt-blue wrist bangles; her left fingers delicately cradle the braid tip while her right hand holds a tiny ivory crescent pruning-hook on a green stem; mid-skip carved-wood legs plant the rear foot cleanly on `Z = 0.0`.

## Mandatory Triple-Validator Verification (ALL PASS — ZERO DEFECTS)

1. **`node tools/check-sculpt.mjs .../tendril_plait.glb`** — **Exit `0`**
   - `2528 triangles, 2833 positions, 2833 normals, 2833 UV0`
   - `Mesh-local XYZ [-0.153597, 0, -0.5] to [0.153597, 0.830259, 0.5], size [0.307194, 0.830259, 1]`
   - `4 embedded images ... 1024×1024`
2. **`node .../check-vendor-mesh.mjs .../tendril_plait.glb`** — **Exit `0`**
   - `PASS tendril_plait 2528 triangles 41 outward shells` (`0` inconsistent, open, or non-manifold edges)
3. **`neon_preflight.py .../tendril_plait.glb --model tendril_plait --expected-assemblies 1`** — **12/12 PASS (`all_passed: true`)**
   - `normals`: `0` opposing mean/corner (`min_dot_mean = 0.645015`, `min_dot_corner = 0.302805`, `0` degenerate)
   - `welded_topology`: `41` shells, `0` non-manifold, `0` boundary, `0` inverted
   - `self_intersections`: `0` non-adjacent, `0` shared-1v
   - `assemblies`: `1 / 1`
   - `uvs`: `0` overlaps, `0` OOB, `0` zero-area

## Deliverables

- `build_tendril_plait.py` — deterministic Blender 5.3 (`bpy`) builder, PBR painter, validator harness, and proof-sheet renderer
- `tendril_plait.glb` — production single-draw-call OPAQUE PBR GLB
- `proof_sheet.png` — 2×5 Cycles CPU (Khronos PBR Neutral) Color + Rec.709 Grayscale + BOPIS Cart 2.0m comparison (`max_m = 0.399 m`)
- `preflight.json` — full `neon_preflight.py` 12/12 PASS report
- `metrics.json` — detailed mesh, topology, UV, and shell breakdown
- `textures/tendril_plait_{albedo,orm,normal,emissive}.png` — 4×1K PBR texture maps (`6 px` UV gutter dilation)
