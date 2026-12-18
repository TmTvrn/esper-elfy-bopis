# Old Fathom (`old_fathom`, Gallery `#496` — Abyss)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`old_fathom`** (**Old Fathom**, Gallery Source `#496`, home: `abyss`, `scenery/loop.glb`, `max_m: 0.779`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`old_fathom.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `3,843` | **`1,758`** | **`-54.25%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_OldFathom`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,267,912` bytes (`3.12 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `4,930` | `2,619` / `967` (`45` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.783, 0.740, 1.000]` | `[0.801, 0.746, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Hunched abyssal pilgrim sculpted from bleached pale-ash gnarled driftwood draped in a heavy weathered grey-taupe patchwork burlap cloak and deep peaked hood facing straight `-Y` (`+Z` glTF), matching the `[0.783, 0.740, 1.000]` footprint of `scenery/loop.glb` with an outstretched 5-fingered offering right hand (`-X`), worn brown leather chest pouch, tall dark iron-shod walking staff gripped in his left hand (`+X`), and huge splayed 5-toed driftwood root-feet resting squarely on `Z = 0.000`.
- **Key Anatomy (`45` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Hunched Patchwork Burlap Cloak & Peaked Pilgrim Hood (`cloak_body`, `cloak_flap_r/l`, `hood_cowl`):** Broad hunched mantle flaring into a jagged diamond-pointed front hem, overhanging outer poncho sleeve flaps, and a wide peaked cowl framing the shadowed face cavity.
  - **Hollow Driftwood Tree-Knot Face & Glowing Pinprick Eye (`head_face_ring`, `head_void_core`, `abyss_spark`, `spark_stem`):** Concentric-grained vertical ovoid driftwood face framing a true recessed pitch-black hollow cavity housing a single warm incandescent golden-white pinprick eye locked internally into the head core (`contact_components = 1`).
  - **Worn Leather Drawstring Pouch (`pouch_body`, `pouch_neck`, `pouch_cord_r/l`):** Oiled dark-chestnut leather pouch with gathered drawstring neck suspended from twin thin cords tucked beneath the hood collar.
  - **Outstretched Gnarled Driftwood Right Arm & Offering Hand (`arm_r_{upper,fore}`, `hand_r_palm`, `hand_r_thumb`, `hand_r_f0..3`):** Heavy twisted driftwood arm thrusting a massive cupped 5-fingered open palm forward toward `-Y`.
  - **Left Driftwood Arm, Gripping Hand & Tall Iron-Shod Staff (`arm_l_{upper,fore}`, `hand_l_{palm,thumb,f0..2}`, `staff_shaft`, `staff_ferrule`):** Four chunky gnarled fingers gripping a tall organic charred-wood walking staff rising to `Z = 1.000` and capped at `Z = 0.000` with a tapered forged-iron ferrule spike.
  - **Bent Driftwood Legs & 10-Toed Root-Feet (`leg_r/l_{thigh,shin}`, `foot_r/l_base`, `foot_r/l_t0..4`):** Thick gnarled legs emerging beneath the lifted cloak thigh arches and flaring into wide 5-toed splayed driftwood feet planted cleanly on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_OldFathom`, `4 × 1024×1024` PNGs):**
  - Weathered charcoal-taupe coarse burlap (`roughness 0.76–0.96`) with organic stitched patchwork panels, bleached sinuous-grained pale-ash driftwood (`roughness 0.60–0.92`) with dark wormhole pits, oiled chestnut leather (`roughness 0.36–0.68`), dark charred bog-oak staff, hammered weathered iron ferrule (`metallic 0.84`, `roughness 0.26–0.62`), and blazing golden-white emissive abyssal eye spark (`Emission Strength 3.20`).
  - Deterministic disjoint UV atlas across all 45 shells with `>=14px` inter-island gutters and `6px` UV gutter dilation (`0` overlaps, `0` OOB, `0` zero-area UV triangles).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"old_fathom"`, `extras: {"model": "old_fathom", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS old_fathom 1758 triangles 45 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell winding across all 45 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.838684`, `min_dot_corner = 0.525382`, `0` degenerate faces).
   - `watertight_manifold`: `45` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`old_fathom.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `3,843`-tri `loop.glb` asset.

## Deliverables

- `old_fathom.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_old_fathom.py` — Deterministic Blender (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/old_fathom_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
