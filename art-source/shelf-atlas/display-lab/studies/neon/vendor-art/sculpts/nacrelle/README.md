# Nacrelle (`nacrelle`) — Neon Vendor Low-Poly Replacement Sculpt

- **Gallery Source:** `#144` — **Nacrelle** (`front8`, `scenery/attic.glb`, `glass_nodes: 0`, `max_m: 0.682`)
- **Asset ID / Root Node:** `nacrelle` (`extras: {"model": "nacrelle", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- **Draw Calls / Material:** `1` OPAQUE PBR material (`M_Nacrelle`), `4 × 1024×1024` embedded PNG textures (`albedo`, `orm`, `normal`, `emissive`) with `6px` UV gutter dilation (`0` UV overlaps, `0` OOB UVs, `0` seam bleed).

## Geometry & Optimization Summary

| Metric | Original (`attic.glb`) | New Sculpt (`nacrelle.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `6,708` | **`2,684`** | **`-59.99%`** |
| **GLB File Size** | — | **`2,025,424` bytes (`1.93 MiB`)** | — |
| **Draw Calls / Materials** | Vertex-color (0 UVs) | **`1` OPAQUE PBR (`M_Nacrelle`)** | Full 4×1K PBR |
| **Normalized Dims (Blender X×Y×Z)** | `0.779 × 0.654 × 1.000` | **`0.761 × 0.485 × 1.000`** | Faithful footprint |
| **Connected Contact Assemblies** | — | **`1`** (`25` watertight outward shells) | `0` floating parts |
| **Transparent Shell Consolidation** | None (`glass_nodes: 0`) | N/A | Verified in `attic.glb` |

## Craft & Visual Fidelity Highlights

- **Art Nouveau Mother-of-Pearl & Cloisonné Crest Fan:** 7 lush, seamlessly overlapping cupped shell petals (`crest_petal_0..6`) with swirling pastel rose-pink, seafoam-mint, and lavender iridescent mother-of-pearl fronts, glossy obsidian-black scalloped crescent tips & reverse lacquer, delicate gold filigree scrolls, and gleaming metallic gold cloisonné wire borders (`metallic=0.92, roughness=0.20`).
- **Glossy Obsidian-Black Lacquer Face & Pearls:** Mirror-gloss black enamel head orb (`roughness=0.14`) with 2 luminous creamy-white pearl eyes, a sculpted metallic gold smile inlay, and a hero forehead pearl jewel framed inside a watertight sculpted metallic gold bezel torus (`pearl_bezel`).
- **Scalloped Collar Ruffles & 6 S-Curved Flowing Tail Streamers:** 5 overlapping gold-trimmed mother-of-pearl throat petals (including the signature upturned right cheek petal) plus 6 sinuous 3D ribbons cascading backward-left, with the hero black-and-pearl lower streamer grounding gracefully onto `Z = 0.0` as `1` continuous connected assembly.
- **Verified Outward Winding & Smooth Normals:** Every shell (all 25 watertight shells including the torus bezel, petals, and curved ribbons) passes strict opposite-edge manifold checks (`0` repeated edge directions, `0` inverted shells, `0` opposing normals, `0` same-shell intersections).

## Validation Gates (100% PASS)

1. **`node tools/check-sculpt.mjs nacrelle.glb`** — **PASS (exit 0)**: `2,684` tris, `1,909` verts/normals/UV0, 4 embedded `1024×1024` PNGs, `Z_min == 0.0`, `max_extent == 1.0`.
2. **`node check-vendor-mesh.mjs nacrelle.glb`** — **`PASS nacrelle 2684 triangles 25 outward shells`** (`0` inconsistent/same-direction cap or shell edges).
3. **`neon_preflight.py nacrelle.glb --model nacrelle --expected-assemblies 1`** — **`12 / 12 PASS` (`all_passed: true`)**:
   - `check_sculpt`, `exact_root_node_name`, `exact_extras_model`, `opaque_only`, `clean_scene_graph`, `z_min_zero`, `max_extent_one`, `normals_zero_opposing`, `watertight_manifold`, `zero_same_shell_crossings`, `expected_assembly_count`, `uv_clean`.

## Deliverables

- `nacrelle.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_nacrelle.py` — Deterministic Blender 5.3 procedural sculpt, PBR painter, 3-validator runner & Cycles proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral `#808080` Studio proof sheet (Top: Color, Bottom: Rec.709 Grayscale; Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m vs Original)
- `textures/nacrelle_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PNGs (6px gutter dilation)
- `preflight.json` & `metrics.json` — Full machine-verified geometry, UV, normal, and preflight telemetry
