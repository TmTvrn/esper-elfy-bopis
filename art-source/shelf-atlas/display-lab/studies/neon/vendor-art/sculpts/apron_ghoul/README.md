# Tallowgob (`apron_ghoul`) — Low-Poly OPAQUE PBR Sculpt

- **Gallery Source:** `#20` — **Tallowgob** (*Cabinet 13 / Midnight Cabinet • Split Grins family*)
- **Original Pack Source:** `art-source/shelf-atlas/display-lab/scenery/loop.glb` (`2` placements up to `0.807 m`)
- **Replacement Triangles:** **`2,854` tris** (**`-50.93%`** vs `5,816` raw tris in `loop.glb`)
- **Material & Textures:** `1` OPAQUE PBR material (`M_ApronGhoul`), `4 × 1024×1024` PNGs (`albedo`, `orm`, `normal`, `emissive`) packed into `apron_ghoul.glb` and saved under `textures/`
- **GLB Contract:** Root node `"apron_ghoul"`, `extras: {"model": "apron_ghoul", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` material, identity transform, `alphaMode == OPAQUE`, origin `(0, 0, 0)`, `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)

## Metrics & Preflight Summary

| Metric | Original (`loop.glb`) | New Sculpt (`apron_ghoul.glb`) |
| --- | ---: | ---: |
| Triangles | `5,816` | **`2,854`** (`-50.93%`) |
| Welded Vertices | — | **`1,543`** |
| Welded Non-Manifold / Boundary Edges | — | **`0` / `0`** |
| Inverted Shells / Opposing Normals | — | **`0` / `0`** (`min_dot_mean = 0.7613`, `min_dot_corner = 0.3308`) |
| Same-Shell Crossings | — | **`0`** |
| Contact Assemblies | — | **`1`** (connected, grounded `Z = 0.0`) |
| UV Overlaps / OOB / Zero-Area | — | **`0` / `0` / `0`** (`59` disjoint islands) |
| Dimensions (`X × Y × Z` Blender) | `0.756 × 0.531 × 1.000` | **`0.767 × 0.455 × 1.000`** |
| GLB Size | — | **`1.56 MiB`** (`1,637,028` bytes) |
| `tools/check-sculpt.mjs` | — | **EXIT 0 (PASS)** |
| `neon_preflight.py` (12 Gates) | — | **12 / 12 PASS (`all_passed: true`)** |

## Visual & Design Highlights

1. **Cabinet 13 Pose & Footprint Match:** Matches `loop.glb`'s exact Cabinet 13 shelf orientation and footprint (`0.767 × 0.455 × 1.000` vs `0.756 × 0.531 × 1.000` original) with raised waving yellow-gloved hand on `+X`, dropped reaching yellow-gloved hand on `-X`, forward-bent knee on `+X`, and trailing stalking leg on `-X`.
2. **Split Grins Vertical-Maw Head:** Large tilted pale weathered tallow head split straight down the front centerline into a deep wet dark-maroon vertical canyon flanked by bruised lip ridges and lined with `16` tightly interlocking sculpted yellowed conical teeth.
3. **Heavy Stained Butcher's Apron (Matte Canvas):** Grime-weathered burlap-weave parchment bib and `3` overlapping jagged-hem tattered skirt panels splattered with aged dark maroon-rust butcher stains, anchored by `2` dark tarnished cast-iron bib rivet buttons, shoulder straps, waist belt, and a sculpted back bow knot with dangling tie tails.
4. **Glossy Mustard-Yellow Rubber Gauntlets:** Flared glossy latex butcher gloves (`roughness 0.24`) with dark butcher grime smears and stained fingertips (`5` splayed waving fingers raised on `+X`, `5` hooked downward-clawing fingers on `-X`), providing bold material and silhouette contrast against the dry matte apron and necrotic skin.
5. **Gaunt Stalking Anatomy:** Emaciated ribby ghoul torso and spindly angular legs connected seamlessly into tapered, mud-stained angular pointed ghoul feet resting dead-flush on `Z = 0.0`.

## Deliverables

- `apron_ghoul.glb` — Production-ready OPAQUE PBR glTF 2.0 binary
- `build_apron_ghoul.py` — Deterministic Blender 5.3 `bpy` generator, PBR texture painter, validator, and Cycles proof-sheet renderer
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale comparison (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Orig vs New)
- `metrics.json` — Re-imported GLB geometry, topology, UV, and comparison metrics
- `preflight.json` — Full `neon_preflight.py` 12/12 zero-defect verification report
- `textures/` — `apron_ghoul_albedo.png`, `apron_ghoul_orm.png`, `apron_ghoul_normal.png`, `apron_ghoul_emissive.png` (`1024×1024`)
