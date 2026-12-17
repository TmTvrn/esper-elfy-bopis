# Star Gloom / Smudgehex (`star_gloom`) — Low-Poly OPAQUE PBR Replacement Sculpt

- **Gallery Source:** `#26` (**Smudgehex**, Witching, `max_m: 0.464`)
- **Source Reference:** [`star_gloom.jpg`](../../../../casting/refs/star_gloom.jpg) & `scenery/loop.glb` (`star_gloom` node, `19,374` packed tris, `0.8762 × 0.5730 × 1.0000`, `glass_nodes: 0` — no `star_gloom_shell`)
- **Material:** Single OPAQUE PBR material (`M_StarGloom`) with 4 packed `1024×1024` PNG textures (`albedo`, `orm`, `normal`, `emissive`) featuring generous UV gutters and 7px texture dilation (zero seam bleed)
- **GLB Contract:** Root node `"star_gloom"`, `extras: {"model": "star_gloom", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, 1 scene, 1 node, 1 mesh, identity transform, `alphaMode == OPAQUE`, origin `(0, 0, 0)`, `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)

## Final Metrics (Re-imported GLB)

| Metric | Value | Comparison vs `loop.glb` |
| --- | ---: | --- |
| Triangles | **`2,492`** | **`-87.14%`** vs `19,374` packed tris (`-16,882` tris!) |
| Raw glTF Vertices | `4,246` | — |
| Welded `1e-5` Vertices / Shells | `1,322` / `39` | Watertight (`NM = 0`, `B = 0`, `inverted = 0`) |
| Dimensions (`W × D × H`, Blender) | `0.9283 × 0.4164 × 1.0000` | Matches `0.8762 × 0.5730 × 1.0000` footprint |
| Normals | `0` opposing, `0` degenerate | `min_dot_mean = 0.9001`, `min_dot_corner = 0.6314` |
| Self-Intersections | `0` non-adjacent, `0` shared-1v | Clean |
| Contact Assemblies | `1` (expected `1`) | Single connected grounded contact assembly |
| Flat-Sole Cap Winding | Verified `(0, 0, -1)` | Checked on both flat-soled feet & all 6 toe claws at `Z = 0.0` |
| UV Health | `0` overlaps, `0` OOB, `0` zero-area | Deterministic 1K atlas with 7px gutter dilation |
| File Size | `1,406,740` bytes (~1.34 MiB) | Includes 4 packed `1024×1024` PNGs |
| `check-sculpt.mjs` | **PASS** (exit `0`) | — |
| `neon_preflight.py` | **12 / 12 PASS** | `all_passed: true` |

## Sculpt & PBR Highlights

- **True Genus-1 Watertight See-Through Star-Hole Torso:** Clean `20 × 8` topological-torus torso piercing straight through the chest with a crisp 5-pointed star opening lined by a blazing glowing crimson-red beveled rim (`emissive`) and 6 dripping ink globules hanging off the hem and right armpit — zero boolean shards, 100% watertight manifold.
- **Tilted Ink-Charcoal Head & 6 Spiral Curls:** Plump mischievous tilted head ringed by 6 chunky curling ink-tendrils, painted with deep velvety charcoal ink, arcane purple-magenta forehead & cheek spirals, two huge blazing sunny-gold circular eyes (`emissive`), and the iconic glowing golden zig-zag jack-o'-lantern grin.
- **Spooky Crimson-Clawed Hands & Flat-Soled Stance:** Raised left arm (`+X`) with 3 huge hooked crimson-tipped claws, lowered right arm (`-X`) with 3 splayed crimson claws, wide bow-legged squat with painted purple knee spirals, and two huge chunky flat-soled 3-clawed crimson-tipped feet grounded cleanly at `Z = 0.0`.

## Deliverables

- `star_gloom.glb` — Final validated low-poly OPAQUE PBR glTF 2.0 binary
- `build_star_gloom.py` — Deterministic Blender 5.3 `bpy` build, PBR texture painter (7px dilation), preflight validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale visual QA sheet (Gallery Ref, Matched 3/4, Front, Side/Back 3/4, BOPIS Cart 2.0m Original vs New)
- `metrics.json` — Re-imported GLB geometry, topology, and comparison metrics
- `preflight.json` — Full 12-gate `neon_preflight.py` verification report
- `textures/` — `star_gloom_albedo.png`, `star_gloom_orm.png`, `star_gloom_normal.png`, `star_gloom_emissive.png`
