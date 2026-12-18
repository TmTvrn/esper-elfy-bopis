# Nod Corker (`nod_corker`, Gallery `#523` — Oddle)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`nod_corker`** (**Nod Corker**, Gallery Source `#523`, home: `oddle`, `scenery/attic.glb`, `max_m: 0.699`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`nod_corker.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `4,822` | **`1,982`** | **`-58.90%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_NodCorker`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,263,864` bytes (`2.16 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,051` / `1,053` (`32` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.898, 0.747, 1.000]` | `[1.000, 0.395, 0.980]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Sleepy velvety lilac-gray cyclops dream-bottler facing straight `-Y` (`+Z` glTF), balanced cleanly on a curled genie wisp tail resting on `Z = 0.000`, wearing a diamond-quilted cream-ivory sleeveless vest and long drooping nightcap tipped with an antique brass bell weight, holding an outstretched pear-shaped glowing violet dream-mist flask trailing ethereal swirling lavender vapor overhead, with a stitched saddle-brown leather backpack rack carrying four corked glass vials on its back-right.
- **Key Anatomy (`32` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Velvety Lilac-Gray Cyclops Body & Curled Genie Tail (`body`, `tail`):** Plump ghost torso (`U = 0.50` centered on `-Y`) with a painted dark rosy-plum oval yawning mouth and a gracefully tapered forward-curling tail grounded at `Z = 0.000`.
  - **Sleepy Cyclops Eye & Drooping Brow-Fold (`eye`, `brow_fold`):** Large glossy amethyst-violet iris with deep plum pupil, crisp dual specular catchlights, and a heavy diagonal velvety brow-lid hooding the upper-left eye.
  - **Diamond-Quilted Cream Vest & Frog-Loop Toggles (`vest`, `toggle_0..2`):** Puffy padded cream-ivory vest with recessed diamond stitching and three braided horizontal ivory frog-loop toggle clasps down the center front.
  - **Quilted Drooping Nightcap & Antique Brass Bell (`cap_brim`, `cap_cone`, `cap_bell`):** Rolled diamond-quilted brim cuff and long right-sweeping drooping nightcap cone terminating in a burnished turned antique-brass pear-drop finial.
  - **Chubby Arms & Sleepy Paws (`arm_r`, `hand_r`, `rfin_0..1`, `arm_l`, `hand_l`):** Extended right arm and two curled fingers gripping the dream-flask neck, plus a bent left arm tucking a dimpled sleepy paw beside the cheek.
  - **Stitched Leather Vial Harness & Four Corked Vials (`pack_base`, `pack_band`, `strap_l`, `strap_r`, `vial_0..3`, `cork_0..3`):** Curved saddle-brown leather cradle and retaining band strapped smoothly around the vest, fanning four glossy OPAQUE glass vials plugged with porous tan cork stoppers.
  - **Glowing Dream-Mist Flask & Swirling Vapor Ribbons (`flask`, `vapor_main`, `vapor_curl`):** Pear-shaped alchemist flask glowing with swirling violet-magenta dream potion, feeding two smooth Catmull-Rom luminous lavender-orchid vapor ribbons arcing over the forehead and nightcap.
- **Single OPAQUE PBR Material (`M_NodCorker`, `4 × 1024×1024` PNGs):**
  - Velvety fuzzy lilac-gray ghost skin (`roughness 0.74–0.94`), puffy diamond-quilted cream fabric (`roughness 0.74–0.96`), burnished antique brass (`metallic 0.55–0.94`, `roughness 0.18–0.55`), stitched saddle leather, porous natural cork, glossy OPAQUE specular glass (`roughness 0.07–0.18`), and controlled emissive violet dream-mist potion and vapor ribbons.
  - Deterministic disjoint UV atlas across all 32 shells with **`15.9px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"nod_corker"`, `extras: {"model": "nod_corker", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS nod_corker 1982 triangles 32 outward shells`** (`0` opposing corner normals, `0` open/non-manifold edges, consistent outward shell and cap winding across all 32 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.67167`, `min_dot_corner = 0.24726`, `0` degenerate faces).
   - `watertight_manifold`: `32` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`nod_corker.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `4,822`-tri `attic.glb` asset.

## Deliverables

- `nod_corker.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_nod_corker.py` — Deterministic Blender (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/nod_corker_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
