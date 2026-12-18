# Longsight (`longsight`, Gallery `#457` — Expedition)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`longsight`** (**Longsight**, Gallery Source `#457`, home: `expedition`, `scenery/loop.glb`, `max_m: 0.796`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`longsight.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `2,737` | **`1,438`** | **`-47.46%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Longsight`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,996,828` bytes (`2.86 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `1,774` / `783` (`32` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.957, 1.000, 0.653]` | `[0.887, 1.000, 0.629]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Crouching sniper-chameleon stalker oriented toward `-Y` (`+Z` glTF) on a braced tripod stance with all nine dark curved talons planted cleanly on `Z = 0.000`, crowned by a sweeping high-arching whip tail and dorsal bone ridge spines, aiming a stepped gunmetal telephoto cyclops eye and a long gnarled fenestrated ivory-bone blunderbuss arm forward toward the viewer — closely matching the `[0.957, 1.000, 0.653]` shelf footprint and `max_m = 0.796` scale of `scenery/loop.glb`.
- **Key Anatomy (`32` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Crouching Scaly Reptile Torso (`torso`):** Muscular hunched desert-lizard body textured with mottled olive-khaki diamond scales, darker camouflage striping, and reddish battle scars.
  - **Spotted Shed-Skin Ghillie Hood & Tattered Shawls (`hood`, `shawl_r`, `shawl_l`):** Ragged, scalloped papery shed-skin cowl arched over the skull and eye socket with bold dark olive-brown leopard spots, frayed lower hems, and draping flank/dorsal camouflage flaps.
  - **Wrinkled Eye Socket, Stepped Gunmetal Telephoto Lens & Crimson Iris (`eye_socket`, `lens_outer`, `lens_inner`, `eye_iris`):** Fleshy reddish-brown wrinkled orbital ring gripping two stepped dark brushed-gunmetal optical cylinders, framing a glossy convex blood-crimson radial striated iris with jet-black pupil and restrained optical emissive gleam.
  - **Sniper-Arm & Fenestrated Ivory-Bone Cannon (`arm_cannon_upper`, `barrel_core`, `barrel_strut_0..2`, `muzzle_bell`):** Scarred, bandaged right forearm fusing into three bowed skeletal ivory-bone struts wrapping a dark recessed marrow core, flaring into a pitted, weathered hollow-bore bone muzzle bell.
  - **Three Braced Reptilian Legs & 9 Splayed Dark Talons (`leg_fl/rr/rl`, `claw_fl/rr/rl_0..2`):** Angular crouched front-left, rear-right, and stabilizing rear-left legs terminating in splayed obsidian-charcoal curved claws planted solidly on `Z = 0.000`.
  - **High-Arching Whip Tail & Dorsal Ridge Spines (`tail`, `spine_0..4`):** Long sweeping tapered chameleon tail rising into a dramatic overhead arch, lined along the back and tail base with five sharp weathered bone spines.
- **Single OPAQUE PBR Material (`M_Longsight`, `4 × 1024×1024` PNGs):**
  - Matte papery shed-skin ghillie camo (`roughness 0.66–0.95`), scaled mottled desert hide with crimson battle scars (`roughness 0.40–0.88`), wrinkled satin orbital flesh, machined dark brushed gunmetal (`metallic 0.74–0.96`, `roughness 0.18–0.52`), porous bleached ivory bone with pitted craters and deep occluded black bore, slick obsidian talons (`roughness 0.18–0.52`), and glossy radial crimson optics (`roughness 0.06–0.22`, `Emission Strength 0.85`).
  - Deterministic disjoint UV atlas across all 32 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"longsight"`, `extras: {"model": "longsight", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS longsight 1438 triangles 32 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 32 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.617815`, `min_dot_corner = 0.304092`, `0` degenerate faces).
   - `watertight_manifold`: `32` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`longsight.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`, `max_m=0.796`) side-by-side vs original `2,737`-tri `loop.glb` asset.

## Deliverables

- `longsight.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_longsight.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/longsight_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
