# Prisma Donna (`prisma_donna`, Gallery `#478` — Runway)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`prisma_donna`** (**Prisma Donna**, Gallery Source `#478`, home: `runway`, `scenery/attic.glb`, `max_m: 0.761`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`prisma_donna.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `2,092` | **`1,154`** | **`-44.84%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_PrismaDonna`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,742,988` bytes (`2.62 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `3,045` | `3,394` / `673` (`48` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.634, 0.675, 1.000]` | `[0.661, 0.444, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** High-fashion faceted rose-quartz crystal runway diva facing straight `-Y` (`+Z` glTF), balancing gracefully en pointe on a razor-sharp rose-quartz crystal toe resting cleanly on `Z = 0.000`, crowned by a sleek diamond-faceted crystal mask with twin glowing white-opal eyes and a swept gold-trimmed tiara, framed behind her shoulders by a dramatic radiating 8-spire peacock fan of rose-quartz crystal plumes reaching `Z = 1.000`, and dressed in a flared asymmetrical couture crystal-petal skirt inlaid with slender opalescent pearl-rose panels and burnished champagne-gold filigree.
- **Key Anatomy (`48` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Poised Ballet Crystal Legs (`leg_r/l_thigh`, `leg_r/l_calf`):** Faceted rose-quartz thighs and sculpted calves banded in metallic gold trim, with her supporting right leg tapering to a crisp crystal pointe tip on `Z = 0.000` and her left leg tucked gracefully behind.
  - **Hourglass Crystal Bodice, Gold Belt & Couture Pauldrons (`torso`, `pelvis`, `waist_belt`, `pauldron_r/l`):** Angular faceted rose-quartz corset bodice inlaid with slender opalescent pearl-rose panels and gold filigree ribs, cinched by an octagonal metallic gold waist belt and topped by upturned swept crystal shoulder pauldrons.
  - **Faceted Crystal Mask, Glowing Diamond Eyes & Tiara (`neck`, `head_mask`, `eye_r/l`, `crown_center`, `crown_r/l`):** Gold-choker-collared neck supporting a heart-diamond rose-quartz crystal mask with a crisp golden brow rim, twin blazing white-opal diamond eyes, a tall central crystal tiara spire, and swept flanking golden tiara horns.
  - **Radiating 8-Spire Peacock Crystal Fan (`back_hub`, `wing_0..7`):** Ornate metallic gold dorsal hub anchoring 8 slender faceted rose-quartz plumes (6 sweeping wide to `-X/+Z` up to `Z = 1.000` and 2 balancing `+X` plumes) adorned with scrolling gold shaft filigree and slender pearl inner veins.
  - **Flared Crystal-Petal Skirt & Hip Crests (`petal_0..8`, `hip_crest_r/l`):** Nine asymmetrical curved faceted rose-quartz gown petals and twin upper peplum hip crests sweeping dramatically outward and trailing down behind her poised ballet legs.
  - **Expressive Runway Arms & Splayed Gold-Ringed Crystal Hands (`arm_r/l_upper`, `arm_r/l_fore`, `hand_r/l_palm`, `hand_r_f0..3`, `hand_l_f0..1`):** Outstretched right arm (`-X`) ending in 4 slender splayed pink crystal fingers ringed with metallic gold bands, balanced by her bent left arm (`+X`) resting daintily across her collarbone.
- **Single OPAQUE PBR Material (`M_PrismaDonna`, `4 × 1024×1024` PNGs):**
  - Multifaceted luminous rose-quartz crystal (`roughness 0.10–0.32`) with crystalline internal facet shading and subtle warm rose emission, delicate iridescent pearl-rose inlays, burnished champagne-gold filigree (`metallic 0.82–0.96`, `roughness 0.14–0.38`), and blazing incandescent white-diamond eyes (`Emission Strength 1.85`).
  - Deterministic disjoint UV atlas across all 48 shells with **`>=14px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"prisma_donna"`, `extras: {"model": "prisma_donna", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS prisma_donna 1154 triangles 48 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 48 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces).
   - `watertight_manifold`: `48` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`prisma_donna.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `2,092`-tri `attic.glb` asset.

## Deliverables

- `prisma_donna.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_prisma_donna.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/prisma_donna_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
