# Capblade (`cap_ronin`, Gallery `#35`, Thimble / `scenery/attic.glb`)

Low-poly, single-draw-call OPAQUE PBR replacement sculpt for **`cap_ronin`** built in headless Blender 5.3 (`bpy`) for the Save Sparky / BOPIS shelf display pipeline.

## Summary Metrics

| Metric | Original (`attic.glb` / Raw Inventory) | New Sculpt (`cap_ronin.glb`) | Delta |
| :--- | :---: | :---: | :---: |
| **Triangles** | `3,018` raw (`2,910` packed) | **`2,020`** | **`-33.07%` vs raw (`-30.58%` vs packed)** |
| **Materials / Draw Calls** | 1 | **1 (`M_CapRonin`, `OPAQUE`)** | Single PBR draw call |
| **Glass Shell Nodes** | `0` (verified none in `attic.glb`) | **`0`** | Direct drop-in |
| **Textures** | — | **4 × `1024×1024` PNGs (`albedo`, `orm`, `normal`, `emissive`)** | `6 px` UV gutter dilation, `>= 18 px` inter-zone gaps |
| **Normalized BBox (Blender XYZ)** | `0.9760 × 0.7094 × 1.0000` | **`0.9843 × 0.6706 × 1.0000`** | Faithful tripod-crouch silhouette |
| **Shelf Scale (`max_m`)** | `0.399 m` | `0.399 m` | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF) |
| **GLB File Size** | — | **`1,493,392` bytes (`1.42 MiB`)** | Packed PNGs |
| **Connected Assemblies** | — | **`1` (`49` watertight outward shells)** | `0` open / non-manifold / opposing edges |

## Design & Likeness Highlights

- **Forward-Pitched Mushroom Kasa Hat & Gill-Beak Face:** Low-conical faceted dark burgundy-crimson mushroom cap (`cap_hat`) tilted diagonally down-left / up-right with forward brow pitch (`+0.16 rad`), organically notched rim, radial pale-tan bark streaks, and fluted cream-tan radiating gill underside framing a shadowed eye recess with **3 glowing acid-lime slit eyes** above a pointed fluted gill chin.
- **Windswept Tattered Fungal Mantle:** Watertight thick curved cape (`cape_main`) anchored across the upper back and right shoulder, billowing dramatically up-left with sculpted jagged sawtooth torn bottom teeth, weathered parchment interior, dark veins, and crimson-stained margins.
- **Woven Ronin Sash, Obi Belt & Tattered Loincloth:** Earthy dark-burlap woven diagonal chest sash, wrapped waist obi belt, and jagged hanging loincloth tabard with crimson spore hem stains.
- **6 Overlapping Acid-Lime Forearm Blade-Fins:** 3 sleek swept blade-fins along the planted right forearm (`-X`) and 3 along the raised left forearm (`+X`), transitioning from dark burgundy roots through weathered tan ridges to glowing chartreuse/acid-lime cutting edges.
- **Grounded Tripod Crouch:** Planted 3-clawed right hand (`-X, -Y`), high-bent left front leg (`+X, -Y`) with prominent angular bony knee guard, 3 shin ridge spurs, and grounded 3-clawed foot, plus deep-crouched right back foot (`-X, +Y`) and poised hooked left claw hand (`+X`), all grounded cleanly on `Z = 0.0`.

## Zero-Defect Validation Results (3 / 3 PASS)

1. **`tools/check-sculpt.mjs`:** **PASS (`exit 0`)** — `2,020` tris, `5,113` verts/normals/UV0, 4 embedded `1024×1024` PNG textures (`baseColor`, `metallicRoughness`, `normal`, `occlusion`, `emissive`).
2. **`check-vendor-mesh.mjs`:** **PASS (`exit 0`)** — `PASS cap_ronin 2020 triangles 49 outward shells` (`0` open, `0` same-direction, `0` non-manifold edges).
3. **`neon_preflight.py`:** **12 / 12 PASS (`all_passed: true`)** — exact root node `"cap_ronin"`, `extras.model == "cap_ronin"`, `OPAQUE` only, `Z_min == 0.0`, `max_extent == 1.0`, `0` opposing normals, `0` non-manifold/boundary/inverted shells, `0` same-shell crossings, `contact_components == 1`, `0` UV overlaps/OOB/zero-area tris.

## Deliverables

- `cap_ronin.glb` — Production glTF 2.0 binary asset
- `build_cap_ronin.py` — Deterministic Blender 5.3 build, PBR paint, validation, and proof-sheet script
- `proof_sheet.png` — 2×5 Cycles CPU (`Khronos PBR Neutral`, `#808080` studio) Color + Rec.709 Grayscale QA sheet including `2.0 m` BOPIS cart shelf pickup comparison at `0.399 m` scale
- `preflight.json` — Full 12-gate `neon_preflight.py` report
- `metrics.json` — Re-imported GLB metrics and per-shell breakdown
- `textures/` — `cap_ronin_albedo.png`, `cap_ronin_orm.png`, `cap_ronin_normal.png`, `cap_ronin_emissive.png` (`1024×1024` PNGs)
