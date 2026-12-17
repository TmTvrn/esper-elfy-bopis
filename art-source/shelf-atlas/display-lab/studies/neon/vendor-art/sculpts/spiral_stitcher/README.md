# Hexgrin (`spiral_stitcher`) — Neon Vendor Sculpt

- **Gallery Source:** `#25` · **Department:** Decoder / Puzzle Palace · **Source Pack:** `scenery/attic.glb` (up to `0.647 m`)
- **Caption:** *"Striped arms frame spiral palms dotted with ten green lights"*
- **Deliverable GLB:** [`spiral_stitcher.glb`](./spiral_stitcher.glb) (`2,608` tris, `3.03 MB`, `1` OPAQUE PBR material `M_SpiralStitcher`, `4 × 1024×1024` packed PNGs with `6px` UV gutter dilation)

## Key Metrics & Comparison vs. Original

| Metric | Original (`attic.glb`) | New Neon Sculpt (`spiral_stitcher.glb`) |
| --- | --- | --- |
| Triangles | `6,744` | **`2,608`** (**`-61.33%`** raw reduction!) |
| Materials / Alpha Mode | Vertex-color only (`0` UVs, collapsed checker face/palms) | **`1` OPAQUE PBR (`M_SpiralStitcher`)**, `4 × 1024×1024` PNGs (`6px` gutter dilation) |
| Dimensions (Blender W×D×H) | `0.837 × 0.524 × 1.000` | **`1.000 × 0.288 × 0.938`** (`Z_min = 0.0`, `max_extent = 1.0`) |
| Normals / Topology | Subdivided vertex-color soup | **`0` opposing normals (`min_dot_corner = 1.0`), `0` non-manifold/boundary edges, `0` inverted shells** |
| Contact Assemblies | Fragmented puppet parts | **`1` connected contact assembly** (`36` watertight shells, `0` self-intersections) |
| UV Integrity | `0` UV layers | **`0` 2D overlaps, `0` OOB UVs, `0` zero-area UV tris** |
| Preflight (`neon_preflight.py` + `check-sculpt.mjs`) | N/A | **`12 / 12` PASS** (`all_passed: true`, exit `0`) |

## Sculpt & Material Design

1. **Stitched Parchment Ragdoll Head & Double Spiral Jester Horns:** Weathered antique parchment burlap (`roughness ~0.90`, burlap weave normals) painted with crisp ink-black round button eyes, radial stitched lashes, vertical stitched forehead seam, and wide manic stitched Cheshire grin; topped by two black-and-parchment striped jester hat horns coiling into curly spiral tips, above 5 jagged stitched collar points.
2. **Corkscrew Ribbon Torso & Spindly Striped Stilt Legs:** 2.5-turn helical stitched parchment ribbon wrapping a dark charcoal core spine, standing on two angular zig-zag black-and-parchment striped stilt legs tapering cleanly to `Z = 0.0`.
3. **Angular Striped Arms, Huge Spiral Palms & 10 Glowing Green Lights:** Two long zig-zag striped puppet arms framing two large open parchment palms painted with bold ink-black Archimedean spirals and perimeter stitches, with 10 quirky crooked striped fingers (5 per hand) each crowned by a glossy glowing lime-green faceted orb light (`roughness 0.10`, vivid `emissive` glow).
4. **Zero Seam Bleed:** Every UV island uses `>= 7px` atlas gutters and `6px` gutter dilation across all 4 PBR maps.

## Files

- [`spiral_stitcher.glb`](./spiral_stitcher.glb) — Final OPAQUE PBR GLB (`root: "spiral_stitcher"`, `extras: {"model": "spiral_stitcher", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- [`build_spiral_stitcher.py`](./build_spiral_stitcher.py) — Deterministic Blender 5.3 `bpy` build, PBR texture painter, preflight runner, and proof-sheet renderer
- [`proof_sheet.png`](./proof_sheet.png) — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m)
- [`metrics.json`](./metrics.json) — Full reimported GLB geometry, topology, UV, and comparison metrics
- [`preflight.json`](./preflight.json) — `neon_preflight.py` 12/12 zero-defect validation report
- `textures/spiral_stitcher_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PBR maps packed into the GLB
