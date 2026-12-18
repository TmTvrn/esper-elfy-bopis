# Polisher (`polisher`, Gallery `#330` — Bubble Tricks)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`polisher`** (**Polisher**, Gallery Source `#330`, home: `bubble-tricks`, `scenery/station.glb`, `max_m: 0.389`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`polisher.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `4,096` | **`1,964`** | **`-52.05%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Polisher`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,833,908` bytes (`1.75 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `4,940` | `3,475` / `1,084` (`52` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.607, 0.796]` | `[1.000, 0.571, 0.782]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Wide-splayed six-armed soapy ceramic cleaning automaton facing straight `-Y` (`+Z` glTF), grounded cleanly on a flared 12-pleat slate-blue mop skirt at `Z = 0.000`, crowned with a radial scalloped teapot-lid cap and teal-windowed steamer finial, and wielding six distinct soapy brushes, sponges, mops, and buffing pads — faithfully matching the `[1.000, 0.607, 0.796]` shelf footprint of `scenery/station.glb` (`max_m: 0.389`).
- **Key Anatomy (`52` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **12-Pleat Fluted Slate-Blue Mop Skirt (`skirt_body`):** Crisp 24-segment alternating ridge/valley pleated cone flaring to `Z = 0.000`, textured with vertical bristle grain and organic dappled seafoam-mint soap suds along the hem.
  - **8 Pointed Ceramic Chevron Apron Flaps (`apron_tab_0..7`):** Eight beveled pentagonal cream-ceramic shield tiles arranged symmetrically around the waist with dark charcoal outer edges and inset seafoam-teal chevron trim.
  - **Segmented Gunmetal Waist Belt (`waist_belt`):** Metallic dark slate mechanical girdle ringed with alternating weathered ceramic buckle plates and metallic rivets.
  - **Domed Ceramic Bell Torso (`torso_dome`):** Smooth weathered putty-cream porcelain hull (`U = 0.50` dead-center `-Y`) featuring hull panel seams, triple upper-chest louver vents, playful seafoam-teal soap bubble splatters on both cheeks, a cheeky wide ivory-toothed grin beneath the eye, and a rear louvered maintenance panel.
  - **Protruding Cyclops Camera-Shutter Eye (`eye_bezel`, `eye_iris`):** Chunky weathered slate-stone bezel framing a dedicated full-disc polar UV iris painted with **8 high-contrast swirling jade-turquoise overlapping aperture blades** and a bold happy squinting dark crescent pupil.
  - **Scalloped Ceramic Crown Hat & Steamer Finial (`crown_lid`, `crown_knob`):** Twelve radial ceramic pleats accented with a seafoam-teal lower rim, topped by an octagonal cream-and-teal windowed knob finial.
  - **6 Articulated Mechanical Arms (`upper_arm_*`, `elbow_*`, `forearm_*`):** Six square-chamfered ceramic struts accented with triple turquoise indicator slots and joined by chunky metallic gunmetal hex-drum elbow joints.
  - **6 Unique Cleaning Tools (`19` shells):**
    - *Upper-Left:* Tilted circular marbled soapy buffing pad (`tool_ul_base`, `tool_ul_pad`)
    - *Mid-Left:* Studded circular scrub-disc with 7 raised turquoise bristle nubs (`tool_ml_base`, `tool_ml_nub_0..6`)
    - *Lower-Left:* Scalloped ceramic cuff holding a plump 6-lobed bubbly pom-pom mop (`tool_ll_cuff`, `tool_ll_mop`)
    - *Upper-Right:* Wide rectangular deck scrub-brush with dark top grip cap and dense teal bristles (`tool_ur_cap`, `tool_ur_block`, `tool_ur_bristles`)
    - *Mid-Right:* Chunky rectangular porous seafoam-teal sponge on a slate backing plate (`tool_mr_base`, `tool_mr_sponge`)
    - *Lower-Right:* Round ceramic cup buffer topped with a frothy turquoise buffing pad (`tool_lr_base`, `tool_lr_pad`)
- **Single OPAQUE PBR Material (`M_Polisher`, `4 × 1024×1024` PNGs):**
  - Weathered antique putty-cream ceramic (`roughness 0.36–0.80`), metallic gunmetal-slate belt/elbows/caps (`metallic 0.40–0.78`, `roughness 0.24–0.64`), glossy jade-turquoise aperture blades (`roughness 0.18–0.58`, subtle emissive accent), and tactile soapy foam/bristle/sponge normal depth.
  - Deterministic disjoint UV atlas across all 52 shells with **`15.4px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"polisher"`, `extras: {"model": "polisher", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS polisher 1964 triangles 52 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 52 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.855401`, `min_dot_corner = 0.723495`, `0` degenerate faces).
   - `watertight_manifold`: `52` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`polisher.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `4,096`-tri `station.glb` asset.

## Deliverables

- `polisher.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_polisher.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/polisher_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
