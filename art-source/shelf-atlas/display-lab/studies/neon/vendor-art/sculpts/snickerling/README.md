# Snickerling (`snickerling`, Gallery `#165`, Circus / `scenery/collectibles.glb`)

Low-poly, single-draw-call OPAQUE PBR replacement sculpt for **`snickerling`** built in headless Blender 5.3 (`bpy`) for the Save Sparky / BOPIS shelf display pipeline.

## Summary Metrics

| Metric | Original (`collectibles.glb`) | New Sculpt (`snickerling.glb`) | Delta |
| :--- | :---: | :---: | :---: |
| **Triangles** | `4,306` | **`2,456`** | **`-42.96%` (`-1,850` tris)** |
| **Materials / Draw Calls** | 1 | **1 (`M_Snickerling`, `OPAQUE`)** | Single PBR draw call |
| **Glass Shell Nodes** | `0` (verified none in `collectibles.glb`) | **`0`** | Direct drop-in |
| **Textures** | — | **4 × `1024×1024` PNGs (`albedo`, `orm`, `normal`, `emissive`)** | `6 px` UV gutter dilation, `>= 18 px` inter-zone gaps |
| **Normalized BBox (Blender XYZ)** | `0.8880 × 0.5215 × 1.0000` | **`0.9279 × 0.5571 × 1.0000`** | Faithful floating imp + grounded tail spade |
| **Shelf Scale (`max_m`)** | `1.101 m` | `1.101 m` | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF) |
| **GLB File Size** | — | **`649,612` bytes (`634 KiB`)** | Packed PNGs |
| **Connected Assemblies** | — | **`1` (`20` watertight outward shells)** | `0` open / non-manifold / opposing edges |

## Design & Likeness Highlights

- **Faceted Retro Low-Poly Imp Orb:** Deliberately faceted `24×14` vibrant lime-green spherical orb with bold royal-purple zigzag crown and belly bands, angular forehead square-spiral emblem, large slanted purple-framed mischievous eyes with glossy violet irises and subtle emissive catchlights, hot-pink circular spiral blush cheeks, and wide sharp-toothed snickering grin.
- **Giant Angular Spiral Ears:** Two watertight thick faceted flared ears with chunky royal-purple outer borders framing crisp white/purple geometric square spirals and lime inner-edge accents on the front, backed by solid faceted royal purple.
- **Expressive Oversized White Cartoon Hands:** Thin lime-green articulated arms carrying oversized cool-lavender-shaded white 4-fingered hands — the right hand tucked playfully across the center-right of the grinning mouth (classic *"snickering!"* gesture, leaving both sly eyes 100% unobstructed) and the left hand curled outward-right in a mischievous C-claw.
- **Striped Imp Tail & Grounded Spiral Spade:** Smooth alternating lime-and-purple arched tail sweeping outward-left and down to a watertight diamond spade fin (crisp white-on-purple square spiral front, solid purple back) anchoring `Z_min == 0.0`.

## Zero-Defect Validation Results (3 / 3 PASS)

1. **`tools/check-sculpt.mjs`:** **PASS (`exit 0`)** — `2,456` tris, `6,042` verts/normals/UV0, 4 embedded `1024×1024` PNG textures (`baseColor`, `metallicRoughness`, `normal`, `occlusion`, `emissive`).
2. **`check-vendor-mesh.mjs`:** **PASS (`exit 0`)** — `PASS snickerling 2456 triangles 20 outward shells` (`0` open, `0` same-direction, `0` non-manifold edges, valid non-zero `emissiveFactor`).
3. **`neon_preflight.py`:** **12 / 12 PASS (`all_passed: true`)** — exact root node `"snickerling"`, `extras.model == "snickerling"`, `OPAQUE` only, `Z_min == 0.0`, `max_extent == 1.0`, `0` opposing normals (`min_dot_mean == 1.0`), `0` non-manifold/boundary/inverted shells, `0` same-shell crossings, `contact_components == 1`, `0` UV overlaps/OOB/zero-area tris.

## Deliverables

- `snickerling.glb` — Production glTF 2.0 binary asset
- `build_snickerling.py` — Deterministic Blender 5.3 build, PBR paint, validation, and proof-sheet script
- `proof_sheet.png` — 2×5 Cycles CPU (`Khronos PBR Neutral`, `#808080` studio) Color + Rec.709 Grayscale QA sheet including `2.0 m` BOPIS cart shelf pickup comparison at `1.101 m` scale
- `preflight.json` — Full 12-gate `neon_preflight.py` report
- `metrics.json` — Re-imported GLB metrics and per-shell breakdown
- `textures/` — `snickerling_albedo.png`, `snickerling_orm.png`, `snickerling_normal.png`, `snickerling_emissive.png` (`1024×1024` PNGs)
