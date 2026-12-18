# Abbess Sere (`abbess_sere`, Gallery `#590` — Market)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`abbess_sere`** (**Abbess Sere**, Gallery Source `#590`, home: `market`, `scenery/attic.glb`, `max_m: 0.877`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`abbess_sere.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `2,628` | **`1,382`** | **`-47.41%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_AbbessSere`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`3,577,424` bytes (`3.41 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,029` / `747` (`28` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.938, 0.568, 1.000]` | `[0.936, 0.546, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Spectral shrouded abbess facing straight `-Y` (`+Z` glTF), balancing on a sharp ghostly tapered torso point grounded cleanly on `Z = 0.000`, her bowed pale alabaster face framed by a ribbed dark charcoal turban and cream-lined habit cloak, pressing her slender right hand (emerging from a 3-stripe liturgical bell-sleeve) gently to her chest above an iron crescent medallion, while her left shoulder erupts into a monumental sweeping shattered-stone claw arm pulsing with deep arcane violet crevices — matching the `[0.938, 0.568, 1.000]` shelf footprint and tall `max_m = 0.877` presence of `scenery/attic.glb`.
- **Key Anatomy (`28` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Spectral Tapered Torso (`torso_body`):** Pale weathered ashen-grey torso tapering cleanly to a ghostly point on `Z = 0.000` (`U = 0.50` dead-center `-Y`), detailed with subtle sternum/clavicle hollows, vertical lower spectral skin pleats, diagonal old scars across the lower abdomen, and a cracked stone-to-flesh transition at the left shoulder.
  - **Bowed Solemn Head & Ribbed Turban (`head_egg`, `head_wrap`):** Gently bowed (`+16°` X) and sorrowfully tilted (`-10°` Y) elongated alabaster ovoid head with upturned mournful dark eyebrows, deeply closed downcast eyes framed by bruised amethyst-violet shadows, faint forehead suture seam, delicate nose ridge, and small serene lips, crowned by a tall ribbed dark charcoal wrapped headscarf up to `Z = 1.000`.
  - **Layered Draped Nun's Habit (`cloak_back`, `lapel_r`, `lapel_l`):** Three strictly convex watertight draped panels forming a wide matte dark charcoal-wool mantle with crisp folded bone-ivory inner lining borders framing her neck, shoulders, and trailing lower left hem.
  - **Striped Bell-Sleeve & Graceful Right Hand (`sleeve_r`, `arm_r_fore`, `hand_r_palm`, `finger_r_0..2`):** Flared dark charcoal sleeve ringed with **3 crisp parallel bone-ivory liturgical cuff stripes**, opening onto a slender pale forearm, sculpted palm, and three elongated skeletal fingers resting solemnly over her heart.
  - **Forged-Iron Crescent Medallion (`neck_cord_r/l`, `pendant_crescent`):** Twin dark wrought-iron cords suspending a beveled open-bottom horseshoe/crescent ring pendant flush against her upper abdomen.
  - **Monumental Shattered-Stone Arcane Claw Arm (`claw_core_arc`, `claw_palm`, `shard_0..6`, `talon_thumb/index/mid/pinky`):** Sweeping jagged fractured-slate arm arch, craggy knuckle palm, seven angled overlapping rocky debris plates, and four colossal hooked stone talons reaching menacingly across `+X` and forward (`-Y`) — 100% physically bridged into a single contact assembly with zero disconnected floating fragments.
- **Single OPAQUE PBR Material (`M_AbbessSere`, `4 × 1024×1024` PNGs):**
  - Matte weathered alabaster-ashen flesh (`roughness 0.46–0.88`), deep charcoal woven wool habit & bone-ivory lining (`roughness 0.68–0.94`), hammered tarnished wrought iron (`metallic 0.62–0.92`, `roughness 0.28–0.64`), and dark fractured lavender-slate granite (`roughness 0.24–0.94`) veined with tight concentrated emissive arcane amethyst crevices (`Emission Strength 1.65`).
  - Deterministic disjoint UV atlas across all 28 shells with **`16.4px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"abbess_sere"`, `extras: {"model": "abbess_sere", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS abbess_sere 1382 triangles 28 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 28 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.750712`, `min_dot_corner = 0.564285`, `0` degenerate faces).
   - `watertight_manifold`: `28` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`abbess_sere.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`, `max_m=0.877`) side-by-side vs original `2,628`-tri `attic.glb` asset.

## Deliverables

- `abbess_sere.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_abbess_sere.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/abbess_sere_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
