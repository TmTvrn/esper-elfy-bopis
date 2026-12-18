# Mimeograph (`mimeograph`, Gallery `#472` — Curios)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`mimeograph`** (**Mimeograph**, Gallery Source `#472`, home: `curios`, `scenery/loop.glb`, `max_m: 0.547`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`mimeograph.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `8,020` | **`2,300`** | **`-71.32%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Mimeograph`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,801,892` bytes (`1.72 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `8,051` | `3,109` / `1,222` (`37` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.870, 0.546, 1.000]` | `[0.924, 0.361, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Sleek mirror-chrome & bioluminescent lilac-violet mimic warrior in a wide athletic combat crouch facing `-Y` (`+Z` glTF), matching `scenery/loop.glb`'s shelf footprint (`max_m: 0.547`) with a **71.32% triangle reduction** (`8,020` → `2,300` tris).
- **Key Anatomy (`37` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Faceless Mirror-Chrome Helmet (`head`):** Smooth elongated chrome dome tilted intensely forward with a recessed gunmetal trough housing a razor-thin luminous lilac-violet visor slit.
  - **Upturned Royal Plum Collar & Winged Bio-Core Torso (`collar`, `torso`):** High swept silver-trimmed deep-plum cloth collar framing an athletic V-tapered gunmetal-chrome torso with a glowing winged lilac-violet bio-muscle chest inset split by a chrome sternum rib.
  - **Asymmetric Combat Arms (`uarm_r/farm_r/hand_r/rclaw_0..3` vs `pauldron_l/horn_l0..1/uarm_l/farm_l/hand_l/lclaw_0..3`):** Sleek poised chrome right arm raised in a 4-clawed martial guard vs mutated horned biomech left arm featuring dual sweeping crescent chrome shoulder horns, longitudinal glowing violet bio-muscle streams caged in silver ribs, and `4` oversized curved violet-tipped monster talons.
  - **Ornate Belt, Rune Tabard & Flowing Sashes (`belt`, `buckle_gem`, `tabard_f`, `sash_r`, `sash_l`):** Sculpted silver belt with central glowing lilac cabochon gem buckle, pointed silver-trimmed plum front loincloth emblazoned with Mimeograph's silver crescent-staff rune, and twin billowing silver-trimmed plum hip sashes.
  - **Wide-Stance Articulated Chrome Legs & Cloven 2-Toed Silver Hooves (`thigh_r/l`, `shin_r/l`, `wrap_r/l`, `foot_r/l`, `hoof_r0/r1/l0/l1`):** Pinch-free articulated chrome knees, flared boot cuffs with woven plum ankle wraps & silver buckle rings, and faithfully preserved cloven 2-toed pointed silver hoof-talons resting flat on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_Mimeograph`, `4 × 1024×1024` PNGs):**
  - High-contrast liquid chrome (`metallic 0.94–0.95`, `roughness 0.11–0.28`), matte woven royal plum cloth (`roughness 0.82`) with polished silver piping, and softly emissive pastel-lilac bio-muscle & visor highlights.
  - Deterministic disjoint 37-tile UV atlas (`>= 16px` clear inter-island gutters) with verified **`6px` UV gutter dilation** (`0` exact 2D overlaps, `0` OOB, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`2,300` triangles, `3,109` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS mimeograph 2300 triangles 37 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, all `37` shells strictly outward-wound).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"mimeograph"`
   - `exact_extras_model`: `{"model": "mimeograph", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material
   - `z_min_zero` & `max_extent_one`: `Z_min = 0.0`, `max_extent = 1.0`
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.808888`, `min_dot_corner = 0.43102`, `0` degenerate faces)
   - `watertight_manifold`: `37` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `contact_components = 1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Reference (`mimeograph.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side with original `8,020`-tri `loop.glb` asset.

## Deliverables

- `mimeograph.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_mimeograph.py` — Deterministic Blender 5.3 (`bpy`) build, 37-tile PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/mimeograph_{albedo,orm,normal,emissive}.png` — Unpacked `1024×1024` source PBR maps
