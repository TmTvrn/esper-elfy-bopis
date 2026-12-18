# Maul Granite (`maul_granite`, Gallery `#492` — Relay)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`maul_granite`** (**Maul Granite**, Gallery Source `#492`, home: `relay`, `scenery/loop.glb`, `max_m: 0.54`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`maul_granite.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `3,946` | **`1,876`** | **`-52.46%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_MaulGranite`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,507,508` bytes (`3.35 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `5,826` | `3,131` / `1,018` (`40` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.755, 0.456, 1.000]` | `[0.809, 0.414, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Half-sculpted, self-carving granite golem facing straight `-Y` (`+Z` glTF) in a wide heroic planted stance on `Z = 0.000`, raising a seasoned hardwood sculptor's mallet overhead in his polished sculpted right fist (`-X`) while holding a dark forged-iron chisel in his raw unfinished left fist (`+X`) actively carving his own left collarbone — closely matching the `[0.755, 0.456, 1.000]` shelf footprint of `scenery/loop.glb`.
- **Key Anatomy (`40` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Half-Sculpted / Half-Raw Split Torso (`torso_r`, `pec_r`, `abs_r`, `torso_l`, `pelvis`):** Smooth-shaded glossy speckled granite right ribcage, bulging pectoral, and sculpted abs (`-X`) juxtaposed sharply against a flat-shaded angular chiseled raw-granite left chest/shoulder block (`+X`).
  - **Blocky Split Granite Head, Single Glowing Eye & Bandana (`head`, `jaw`, `eye_r`, `bandana`):** Tilted chamfered granite block head with a single bright glowing white-ice eye recessed into its carved right socket, rough uncarved stone on the left half, a wide roaring sawtooth-toothed mouth cavity above a chunky faceted chin, and a draped charcoal cloth neck kerchief.
  - **Raised Sculpted Right Arm, Hemp Rope & Hardwood Mallet (`delt_r`, `bicep_r`, `forearm_r`, `rope_r`, `fist_r`, `mallet_handle`, `mallet_head`):** Bulging glossy speckled granite deltoid, flexed bicep, and muscular forearm wrapped with coiled braided hemp rope at the wrist, hoisting a beveled walnut-oak sculptor's mallet cleanly above the head.
  - **Rough Raw-Granite Left Arm, Hemp Rope & Forged-Iron Chisel (`arm_l_upper`, `arm_l_fore`, `rope_l`, `fist_l`, `chisel`):** Flat-shaded faceted raw stone arm wrapped in matching coiled hemp rope, gripping a hammered forged-iron chisel whose honed steel edge bites directly into the unfinished left collarbone.
  - **Distressed Leather Sculptor's Apron & Tool Pockets (`apron_belt`, `apron_front`, `apron_side_r`, `pocket_r`, `pocket_l`):** Warm chestnut-saddle distressed leather waist belt, convex watertight draped front apron flap, right-hip wrap flap, and twin stitched rectangular front tool pockets.
  - **Wide-Stance Split Legs & 8 Blocky Granite Toes (`thigh_r/l`, `shin_r/l`, `foot_r/l`, `toe_r0..3`, `toe_l0..3`):** Forward-stepped glossy sculpted right leg (`-X`) and back-braced flat-shaded raw stone left leg (`+X`), both ending in chunky flat-soled feet with four individually sculpted blocky toes resting cleanly on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_MaulGranite`, `4 × 1024×1024` PNGs):**
  - High-frequency salt-and-pepper igneous granite speckle contrasting mirror-buffed right muscles (`roughness 0.08–0.20`) against matte chiseled raw left stone (`roughness 0.80–0.96`) with diagonal chisel-tooling normal relief, plus draped charcoal cloth, braided sandy-tan hemp rope, seasoned hardwood grain, metallic forged iron (`metallic 0.78–0.95`), distressed stitched leather, and a bright emissive glowing eye (`Emission Strength 2.6`).
  - Deterministic disjoint UV atlas across all 40 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"maul_granite"`, `extras: {"model": "maul_granite", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS maul_granite 1876 triangles 40 outward shells`** (`0` opposing corner normals, `0` open/non-manifold edges, consistent outward shell and cap winding across all 40 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.827103`, `min_dot_corner = 0.509138`, `0` degenerate faces).
   - `watertight_manifold`: `40` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`maul_granite.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `3,946`-tri `loop.glb` asset.

## Deliverables

- `maul_granite.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_maul_granite.py` — Deterministic Blender (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/maul_granite_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
