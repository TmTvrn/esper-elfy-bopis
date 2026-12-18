# Gourdmaestro (`gourdmaestro`, Gallery `#308` — OrchestraKits)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`gourdmaestro`** (**Gourdmaestro**, Gallery Source `#308`, home: `orchestraKits`, `scenery/station.glb`, `max_m: 0.773`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`gourdmaestro.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `1,899` | **`1,064`** | **`-43.97%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Gourdmaestro`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,570,976` bytes (`1.50 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,394` / `580` (`24` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.817, 0.466, 1.000]` | `[0.815, 0.435, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Faceted retro-painted terracotta gourd orchestra conductor facing straight `-Y` (`+Z` glTF), balancing cleanly on a stepped spinning-top finial (`Z = 0.000`), crowned by a fluted baroque accordion ruff collar, barred terracotta organ-grille head, and twin hexagonal glowing cat-slit stalk-eyes, raising both angular wooden conducting arms in grand asymmetrical maestro flair — matching the `[0.817, 0.466, 1.000]` shelf footprint of `scenery/station.glb` to within `0.15%` in width (`[0.815, 0.435, 1.000]`).
- **Key Anatomy (`24` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Stepped Spinning-Top Finial (`base_finial`):** Faceted octagonal terracotta, verdigris-teal, and antique ochre-gold tiered finial tapering to a flat balancing point on `Z = 0.000`.
  - **Plump Faceted Terracotta Gourd Body (`gourd_body`):** Ten-ribbed mottled earthenware amphora (`U = 0.50` dead-center `-Y`) featuring **5 glowing tall pointed-hexagonal amber sound holes** (1 large central resonance window + 4 flanking windows), an ornate pointed teal-and-gold chest bib, and scalloped teal-and-gold lower base trim.
  - **Baroque Verdigris-Teal Cloak & Aztec Shoulder Pauldrons (`cape_back`, `cape_r/l`, `pauldron_r/l`):** Gold-bordered dark-teal mantle wrapping cleanly around the rear hemisphere and flaring out into crisp angled side flaps beneath twin domed shoulder pauldrons patterned with terracotta crowns and stepped ochre-gold key-fret borders.
  - **Fluted 10-Pleat Baroque Ruff Collar & Brass Neck Band (`ruff_collar`, `neck_collar_ring`):** Actual 3D star-pleated accordion ruff flaring around the head with deep light-catching radial grooves, cinched by an octagonal brass-gold collar ring.
  - **Barred Organ-Grille Head & Hexagonal Cat-Slit Stalk-Eyes (`head_box`, `eye_stalk_r/l`, `eye_pod_r/l`):** Chamfered terracotta clay head with a bold recessed dark-cavity glowing amber organ mouth crossed by 4 bright vertical resonator bars, topped by twin angled wooden stalks carrying hexagonal terracotta-and-teal eye pods with incandescent amber irises and sharp vertical diamond black cat-slit pupils.
  - **Angular Conductor Arms, Striped Cuffs & 3-Pronged Hands (`arm_r/l`, `cuff_r/l`, `hand_r/l_outer/mid/thumb`):** Faceted wooden arms raised in dynamic asymmetrical conducting poses, fitted with striped teal-and-gold wrist cuffs and expressive 3-pronged wooden conducting hands.
- **Single OPAQUE PBR Material (`M_Gourdmaestro`, `4 × 1024×1024` PNGs):**
  - Painterly mottled terracotta earthenware (`roughness 0.68–0.88`), oxidized verdigris-teal enamel (`roughness 0.48–0.66`), antique ochre-gold trim (`metallic 0.35–0.58`, `roughness 0.28–0.48`), aged carved wood (`roughness 0.52–0.86`), and glowing warm molten-amber sound holes, organ grille, and cat-slit eyes (`Emission Strength 1.45`).
  - Deterministic disjoint UV atlas across all 24 shells with **`16.4px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"gourdmaestro"`, `extras: {"model": "gourdmaestro", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS gourdmaestro 1064 triangles 24 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 24 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces).
   - `watertight_manifold`: `24` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`gourdmaestro.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `1,899`-tri `station.glb` asset.

## Deliverables

- `gourdmaestro.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_gourdmaestro.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/gourdmaestro_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
