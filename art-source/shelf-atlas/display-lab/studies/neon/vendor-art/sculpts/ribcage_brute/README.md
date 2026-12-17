# Gorehusk (`ribcage_brute`, Gallery `#3` — Cabinet)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`ribcage_brute`** (**Gorehusk**, Gallery Source `#3`, Cabinet 13, `scenery/loop.glb`, up to `0.442 m` placement).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`ribcage_brute.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `1,108` (coarse faceted mesh) | **`2,580`** (within `1,600–2,600` target) | High-detail upgrade |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_RibcageBrute`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` (no `ribcage_brute_shell` in `loop.glb`) | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,212,976` bytes (`3.06 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `1,674` | `3,125` / `1,382` (`46` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.745, 0.587]` | `[1.000, 0.650, 0.623]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Pose:** Headless quadruped gorilla-stance ribcage horror facing straight `-Y` (`+Z` glTF), faithfully matching `ribcage_brute.jpg` and the shelf footprint of `scenery/loop.glb`.
- **Key Anatomy (`46` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Split-Chest Ribcage Torso (`torso_back`, `rib_wall_l/r`, `neck_stump`):** U-shaped split-front chest creating a genuine 3D recessed dark raw-blood chest chasm framed by curved exposed pale-bone ribs over flayed crimson muscle, crowned by the iconic decapitated spinal neck-stump collar.
  - **12 Iron-Tipped Rib-Spikes (`spike_l0..5`, `spike_r0..5`):** Conical bone-rooted spikes tapering to brushed metallic steel tips jutting sharply across the gaping chest-maw.
  - **Riveted Rusted-Iron Pauldrons & Glowing Red Eyes (`pauldron_l/r`, `eye_hood_l/r`, `red_eye_l/r`, `6` rivets):** Massive angular beveled rusted-iron shoulder plates tilted fiercely outward, each housing a dark recessed brow slit, a blazing emissive ruby-red demon eye, and 3 flush-anchored forged iron rivets.
  - **Gorilla Fore-Arms & Riveted Shackle-Block Fists (`arm_l/r`, `fist_l/r`, `12` rivets):** Muscular bent flayed-sinew forelimbs planted solidly into heavy square rusted-iron block fists (`6` corner rivets per fist) resting flat on `Z = 0.000` with explicit outward bottom-cap normal verification.
  - **Braced Hind Legs (`hind_l/r`):** Stout angular flayed-muscle rear legs planted flat on `Z = 0.000` with explicit outward bottom-cap normal verification.
- **Single OPAQUE PBR Material (`M_RibcageBrute`, `4 × 1024×1024` PNGs):**
  - Sharp PBR material separation between oxidized burnt-orange/charcoal rusted iron (`metallic 0.38–0.88, roughness 0.30–0.78`), brushed steel spike tips (`metallic 0.85, roughness 0.24`), matte pale bone ribs (`roughness 0.50`), wet dark crimson gore (`roughness 0.22–0.28`), and glassy emissive ruby-red pauldron eyes (`roughness 0.06`, `Emission Strength = 1.60`).
  - Deterministic disjoint UV atlas with **`>=14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"ribcage_brute"`, `extras: {"model": "ribcage_brute", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS ribcage_brute 2580 triangles 46 outward shells`** (**ZERO** repeated edge directions, **ZERO** open/non-manifold edges, consistent outward cap & shell winding on all 46 shells including both flat block fists and both flat hind feet).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.7553`, `min_dot_corner = 0.1770`, `0` degenerate faces).
   - `watertight_manifold`: `46` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero disconnected parts).
   - `uv_clean`: `0` exact overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref, Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) vs original `1,108`-tri `loop.glb` asset.

## Deliverables

- `ribcage_brute.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_ribcage_brute.py` — Deterministic Blender 5.3 (`bpy`) build, PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and telemetry report
- `textures/ribcage_brute_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
