# Tollmother Gong (`tollmother_gong`, Gallery `#482` — Choir)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`tollmother_gong`** (**Tollmother Gong**, Gallery Source `#482`, home: `choir`, `scenery/attic.glb`, `max_m: 0.776`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`tollmother_gong.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `6,368` | **`2,024`** | **`-68.22%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_TollmotherGong`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,840,428` bytes (`2.71 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `6,736` | `2,302` / `1,072` (`33` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.755, 0.939]` | `[1.000, 0.729, 0.985]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Hulking four-legged wrinkled sage-green toll-keeping matriarch facing straight `-Y` (`+Z` glTF), braced on four sturdy elephantine pillar legs planted strictly flat on `Z = 0.000`, wearing a full distressed caramel-brown leather work apron and rough-hewn oak shoulder yoke suspending twin brass hand-bells, resting a massive burnished-bronze gong mallet over her right shoulder (`-X`) while extending a diamond-quilted oven-mittened left hand (`+X`) palm-up — faithfully matching the `[1.000, 0.755, 0.939]` shelf footprint of `scenery/attic.glb`.
- **Key Anatomy (`33` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Hunched Mottled Sage Body-Dome (`body_dome`):** Massive neckless elephantine troll body-dome (`U = 0.50` centered `-Y`) with organic weathered moss-sage skin mottling, **5 horizontal glowing amber-orange eyes** in sunken dark sockets, and a wide grumpy downturned fleshy frown mouth.
  - **4 Sturdy Elephantine Pillar Legs & 10 Stubby Toenails (`leg_fr`, `leg_fl`, `leg_br`, `leg_bl`, `toe_0..9`):** True quadrupedal stance with two front and two rear wrinkled sage pillar legs resting flat on `Z = 0.000`, fitted with blunt worn ivory toenails across all four feet.
  - **Distressed Saddle-Brown Leather Work Apron (`apron_bib`, `apron_strap_r`, `apron_strap_l`, `apron_tie`):** Full curved thick leather bib draping proudly from upper chest down to the knees (with weathered scorched hole detail near the lower-right hem), twin leather shoulder straps running over both shoulders onto her upper back, and a rear leather waist tie.
  - **Arched Oak Shoulder Yoke & Twin Hanging Brass Bells (`yoke_beam`, `ring_r/l`, `bell_r/l`, `clapper_r/l`):** Rough-hewn chamfered oak shoulder yoke extending past both shoulders and suspending two burnished-brass hand-bells complete with hanging loops, recessed interiors, and hanging clapper balls.
  - **Giant Burnished-Bronze Gong Mallet (`arm_r`, `mallet_handle`, `mallet_collar`, `mallet_head`):** Thick bent sage right arm gripping a turned pale-oak shaft topped by a massive gleaming spherical bronze gong striker ball.
  - **Oversized Diamond-Quilted Oven Mitt (`arm_l`, `mitt_palm`, `mitt_thumb`):** Thick sage left arm extending into a chunky diamond-stitched tan canvas oven mitt held palm-up with raised thumb.
- **Single OPAQUE PBR Material (`M_TollmotherGong`, `4 × 1024×1024` PNGs):**
  - Organic mottled weathered sage hide (`roughness 0.60–0.94`), emissive glowing amber eyes (`Emission Strength 1.65`), oiled distressed caramel leather (`roughness 0.52–0.92`), puffy diamond-quilted tan canvas (`roughness 0.70–0.94`), rough-hewn oak yoke and turned pale wood handle, and gleaming metallic burnished bronze (`metallic 0.78–0.96`, `roughness 0.14–0.48`).
  - Deterministic disjoint UV atlas with **`>=14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"tollmother_gong"`, `extras: {"model": "tollmother_gong", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS tollmother_gong 2024 triangles 33 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 33 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.538168`, `min_dot_corner = 0.081565`, `0` degenerate faces).
   - `watertight_manifold`: `33` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`tollmother_gong.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `6,368`-tri `attic.glb` asset.

## Deliverables

- `tollmother_gong.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_tollmother_gong.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/tollmother_gong_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
