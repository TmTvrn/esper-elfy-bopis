# Edgewright (`edgewright`, Gallery `#451` — Heroes)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`edgewright`** (**Edgewright**, Gallery Source `#451`, home: `heroes`, `scenery/loop.glb`, `max_m: 0.551`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`edgewright.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `1,894` | **`1,132`** | **`-40.23%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Edgewright`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,085,576` bytes (`1.99 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `2,132` | `2,656` / `634` (`36` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.759, 0.487, 1.000]` | `[0.779, 0.426, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Razor-sharp midnight indigo-steel blade-assassin facing canonical `-Y` (`+Z` glTF) with a predatory `+28°` hawk-beak helm, horizontally swept shark-fin & silver feather crests, broad bone-silver alloy gauntlet scythe-blades, billowing tattered crimson waist sash, and poised needle-point sabatons grounded cleanly on `Z = 0.000` — faithfully matching the `[0.759, 0.487, 1.000]` silhouette and `max_m = 0.551m` shelf scale of `scenery/loop.glb`.
- **Key Anatomy (`36` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Predatory Hawk-Beak Helm & Swept Crests (`helm_main`, `neck`, `helm_fin_top`, `helm_wing_r/l`, `helm_spur_r/l`):** Long narrow-beaked indigo-steel visor helm tilted slightly downward with a recessed obsidian visor slot, glowing ruby-magenta slanted eye-slit, silver chin guard, sweeping curved navy-steel dorsal shark-fin to `Z = 1.000`, twin swept-back silver-ivory temple wing-blades, and twin curved rear cheek spurs.
  - **Wasp-Waisted Ribbed Steel Torso & Winged Pauldrons (`torso`, `pauldron_r/l`):** Faceted V-tapered layered chevron-ribbed midnight-steel armor core featuring a crisp downward-pointing silver V-collar gorget and narrow sternum blade-crest, flanked by broad razor-tipped angular shoulder pauldrons.
  - **Cinched Crimson Waist Sash & 3 Flowing Tails (`sash_belt`, `sash_knot`, `sash_tail_0..2`):** Pleated matte carmine-crimson cloth waist wrap with prominent front knot billowing dynamically down-right into three layered weathered tattered cloth ribbons.
  - **Right Arm & Forearm Scythe (`upper_arm_r`, `forearm_r`, `blade_r`, `ring_r`, `hand_r`):** Sleek faceted steel right arm poised outward with a broad curved bone-silver outer forearm blade, signature ivory circular wrist collar ring, and curled clawed assassin hand.
  - **Left Arm & Massive Double-Tiered Scythe-Blade (`upper_arm_l`, `forearm_l`, `ring_l`, `hand_l`, `blade_l_main`, `blade_l_upper`):** Bent left arm drawing its clawed hand across the waist behind a white-ivory wrist ring, anchored to a massive sweeping double-tiered bone-silver alloy gauntlet scythe-blade flaring down-right across the silhouette.
  - **Hip Tassets, Faceted Legs, Silver Knee Fins & Needle Sabatons (`tasset_r/l`, `thigh_r/l`, `knee_r/l`, `shin_r/l`, `foot_r/l`):** Swept steel hip skirt blades, sculpted tapering greaves crowned by sharp upturned bone-silver knee blade guards, and needle-point clawed sabatons (right blade-tip planted cleanly on `Z = 0.000`, left poised dynamically behind).
- **Single OPAQUE PBR Material (`M_Edgewright`, `4 × 1024×1024` PNGs):**
  - Brushed midnight indigo-steel armor (`metallic 0.72–0.94`, `roughness 0.16–0.54`), gleaming honed bone-silver/ivory alloy blades and wrist rings (`metallic 0.65–0.92`, `roughness 0.14–0.46`), matte pleated carmine-crimson sash cloth (`metallic 0.0`, `roughness 0.68–0.95`), and fiercely glowing emissive ruby-magenta visor eye slit (`Emission Strength 2.6`).
  - Deterministic disjoint UV atlas across all 36 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"edgewright"`, `extras: {"model": "edgewright", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS edgewright 1132 triangles 36 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 36 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.971827`, `min_dot_corner = 0.841738`, `0` degenerate faces).
   - `watertight_manifold`: `36` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`edgewright.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`max_m=0.551m`, `Z=0.95m`, `75° vFOV`, `2.0m`) side-by-side vs original `1,894`-tri `loop.glb` asset.

## Deliverables

- `edgewright.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_edgewright.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale + BOPIS Cart 2.0m)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/edgewright_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
