# Tollmaster (`tollmaster`) — Neon Vendor-Art Production Sculpt

- **Gallery ID:** `#306`
- **Collection / Home:** `Island-Rail` (`scenery/station.glb`)
- **Shelf Scale (`max_m`):** `0.487 m`
- **Root Node Name:** `tollmaster`
- **glTF Extras:** `{"model": "tollmaster", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`

## Summary Metrics (Re-imported GLB)

| Metric | Original (`scenery/station.glb`) | New Replacement (`tollmaster.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `6,484` | **`2,108`** | **`-4,376` (`-67.49%`)** |
| **Raw glTF Vertices** | `9,149` | `3,529` | `-61.43%` |
| **Welded (`1e-5`) Vertices** | — | `1,150` (`52` watertight outward shells) | 0 open / non-manifold |
| **Draw Calls / Materials** | `1` (`Material_0`) | `1` OPAQUE PBR (`M_Tollmaster`) | 1 draw call |
| **Embedded Textures** | — | `4 × 1024×1024` PNGs (`albedo`, `orm`, `normal`, `emissive`) | `6 px` UV gutter dilation |
| **Normalized Dims (Blender XYZ)** | `[1.0000, 0.5744, 0.8466]` | `[1.0000, 0.5757, 0.8600]` | `Z_min == 0.0`, `max_extent == 1.0` |
| **File Size** | — | `3,098,420` bytes (`2.95 MiB`) | — |

## Silhouette, Anatomy & Material Fidelity

Built procedurally in Blender 5.3 (`build_tollmaster.py`) matching `casting/refs/tollmaster.jpg` and the exact packed pose/orientation of `tollmaster` in `scenery/station.glb` (facing `-Y` Blender / `+Z` glTF):

- **Aged Cedar-Oak Shingled Automaton Cloak:** Broad bell-shaped wooden-shingle coat topped by a layered shoulder mantle, sculpted with pointed 3D shingle hems and deep relief overlapping cedar-walnut roof-shingle PBR maps.
- **Domed Wooden Head, Brass Collar & Glowing Eyes:** Faceted wooden dome head emerging from a heavy beveled antique-brass collar, featuring two glowing warm-cream circular button eyes in brass bezels and a wide carved wedge grin.
- **Real 3D Brass Coin Slot & 5 Glowing Ruby-Red Indicator Orbs:** Chunky four-bar antique-brass coin slot framing a recessed pitch-black interior above a riveted trapezoidal dark-bronze panel housing five 3D domed glowing ruby-red emissive indicator lights.
- **Antique-Brass Utility Belt & 12 Hanging Coin-Tubes:** Heavy beveled brass belt with twin rectangular front buckles and twelve hanging ribbed brass coin canisters arrayed around his waist.
- **Iconic "Pay the Toll!" Reach & Squared Wooden Boots:** Outstretched left shingled arm (`+X`) with flared antique-brass cuff and forward-angled palm-up open wooden hand (thumb + 4 blocky splayed fingers), balanced by a relaxed shingled right arm (`-X`) and two sturdy squared wooden shoes grounded flat on `Z = 0.0`.

## Mandatory Triple-Validator Verification (ALL PASS — ZERO DEFECTS)

1. **`node tools/check-sculpt.mjs .../tollmaster.glb`** — **Exit `0`**
   - `2108 triangles, 3529 positions, 3529 normals, 3529 UV0`
   - `Mesh-local XYZ [-0.5, 0, -0.287828] to [0.5, 0.860021, 0.287828], size [1, 0.860021, 0.575656]`
   - `4 embedded images ... 1024×1024`
2. **`node .../check-vendor-mesh.mjs .../tollmaster.glb`** — **Exit `0`**
   - `PASS tollmaster 2108 triangles 52 outward shells` (`0` inconsistent, open, or non-manifold edges)
3. **`neon_preflight.py .../tollmaster.glb --model tollmaster --expected-assemblies 1`** — **12/12 PASS (`all_passed: true`)**
   - `normals`: `0` opposing mean/corner (`min_dot_mean = 0.850082`, `min_dot_corner = 0.551847`, `0` degenerate)
   - `welded_topology`: `52` shells, `0` non-manifold, `0` boundary, `0` inverted
   - `self_intersections`: `0` non-adjacent, `0` shared-1v
   - `assemblies`: `1 / 1`
   - `uvs`: `0` overlaps, `0` OOB, `0` zero-area

## Deliverables

- `build_tollmaster.py` — deterministic Blender 5.3 (`bpy`) builder, PBR painter, validator harness, and proof-sheet renderer
- `tollmaster.glb` — production single-draw-call OPAQUE PBR GLB
- `proof_sheet.png` — 2×5 Cycles CPU (Khronos PBR Neutral) Color + Rec.709 Grayscale + BOPIS Cart 2.0m comparison (`max_m = 0.487 m`)
- `preflight.json` — full `neon_preflight.py` 12/12 PASS report
- `metrics.json` — detailed mesh, topology, UV, and shell breakdown
- `textures/tollmaster_{albedo,orm,normal,emissive}.png` — 4×1K PBR texture maps (`6 px` UV gutter dilation)
