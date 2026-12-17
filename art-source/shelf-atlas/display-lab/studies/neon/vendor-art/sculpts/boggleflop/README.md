# Boggleflop (`boggleflop`) — Neon Vendor Low-Poly Replacement Sculpt

- **Display Name:** Boggleflop
- **Gallery Source:** `#162` (`casting/refs/boggleflop.jpg`)
- **Home / Category:** `odd` (`scenery/collectibles.glb`, `max_m: 1.111`, `glass_nodes: 0`)
- **Study:** `neon-vendor-sculpts`
- **Root Node / Extras:** `boggleflop` (`{"model": "boggleflop", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)

## Geometry & Optimization Metrics (Re-Imported GLB)

| Metric | Original (`collectibles.glb` / Raw) | New Replacement (`boggleflop.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `2,720` raw | **`2,164`** | **`-20.44%`** (`-556` tris) |
| Draw Calls / Materials | Vertex-colored packed | **`1` OPAQUE PBR (`M_Boggleflop`)** | Full 4×1K PBR upgrade |
| Connected Contact Assemblies | `1` | **`1`** | Matches |
| Welded Watertight Shells (`1e-5`) | — | **`9` outward shells** (`0` inverted, `0` non-manifold, `0` boundary) | 100% manifold |
| Normals (`min_dot_corner` / `min_dot_mean`) | — | **`0.643192` / `0.837161`** (`0` opposing, `0` degenerate) | Clean outward |
| Self-Intersections (`non_adj` / `shared1v`) | — | **`0 / 0`** | Zero crossings |
| UVs (`overlaps` / `oob` / `zero_area`) | — | **`0 / 0 / 0`** (`6px` verified gutter dilation) | Zero seam bleed |
| Normalized Bounds (Blender XYZ) | `0.9692 × 0.9912 × 1.0000` | **`0.95518 × 0.98872 × 1.00000`** (`Z_min = 0.0`) | Exact canonical `-Y` pose |
| GLB File Size | — | **`~1.02 MB`** | `4×1024×1024` packed PNGs |

## Material & Silhouette Notes

- **Chartreuse Bell Body & Recessed Mouth:** Wide-flared bell-cone frog body with a true 3D recessed dark-plum gaping mouth cavity sculpted smoothly into the front `-Y` face, painted vibrant chartreuse-lime green with a 12-tooth bright tangerine-orange zig-zag skirt hem, purple hypnotic cheek spirals on both flanks, and playful purple stripes across the rear.
- **Giant Asymmetric Googly Spiral Eyes:** Two huge slightly asymmetric eye orbs perched atop sculpted royal-purple eye-socket collars, UV-oriented pole-forward along their gaze axes for distortion-free, razor-sharp purple hypnotic spirals on bright white sclera crowned by bright tangerine-orange upper/rear eyelid hoods.
- **Chunky Floppy Tongue & Tripod Stance:** Thick bubblegum-pink tongue with a subtle dorsal center groove arcing cleanly out of the recessed mouth over the lower lip, and Boggleflop's faithful **3-legged tripod anatomy** (`leg_fl`, `leg_fr`, `leg_back` — vivid purple stubby legs with zig-zag tangerine-orange flat feet grounded squarely on `Z = 0.0`) matching `scenery/collectibles.glb`.
- **No Transparent Shell:** Verified `0` `boggleflop_shell` nodes in `scenery/collectibles.glb`.

## Validation Suite (100% PASS)

1. **`node tools/check-sculpt.mjs`**: **Exit `0`** — `2164 triangles, 2019 positions, 2019 normals, 2019 UV0`, `4 embedded images 1024×1024`.
2. **Astra `check-vendor-mesh.mjs`**: **`PASS boggleflop 2164 triangles 9 outward shells`** (`0` inconsistent/same-direction cap or shell edges).
3. **`neon_preflight.py`**: **`12/12` PASS** (`all_passed: true`) — recorded in `preflight.json`.

## Deliverables

- `build_boggleflop.py` — Reproducible Blender 5.3 (`bpy`) + NumPy/PIL generator & Cycles CPU proof-sheet renderer
- `boggleflop.glb` — Final single-draw-call OPAQUE PBR glTF Binary
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio comparison sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Turned Rear/Side 3/4 | BOPIS Cart 2.0m vs Original)
- `metrics.json` — Re-imported GLB geometry, UV, topology, and per-shell summary metrics
- `preflight.json` — Full 12-gate `neon_preflight.py` report
- `textures/boggleflop_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PBR texture maps (`6px` gutter dilation)
