# Truffle Dot (`truffle_dot`, Gallery `#687` — Charms)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`truffle_dot`** (**Truffle Dot**, Gallery Source `#687`, home: `charms`, `scenery/attic.glb`, `max_m: 0.692`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`truffle_dot.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `4,835` | **`1,972`** | **`-59.21%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_TruffleDot`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,873,180` bytes (`1.79 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,367` / `1,050` (`32` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.761, 0.543, 1.000]` | `[0.776, 0.616, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Playful winking woodland mushroom-cap fairy maiden facing straight `-Y` (`+Z` glTF), crowned by an oversized tilted emerald-teal spotted mushroom cap, left hand daintily pinching the dipped cap rim, right palm raised cradling a rising arc of 5 spotted teal spore-orbs, swinging pleated coral-terracotta dirndl skirt over a ruffled cream petticoat, and chunky cuffed leather ankle boots planted squarely on `Z = 0.000` — faithfully matching the `[0.761, 0.543, 1.000]` shelf footprint of `scenery/attic.glb`.
- **Key Anatomy (`32` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Oversized Tilted Mushroom Cap (`mush_cap`):** Rolled emerald-teal dome painted with warm cream polka dots on top and crisp radial cream mushroom gills lining the concave underside.
  - **Winking Pixie Face, Cream Hair Bangs & Neck (`head`, `hair_bangs`, `neck`):** Porcelain-peach head framed by fluted cream bangs blending into the cap gills, featuring one large sparkling golden-amber almond eye with lush lashes, one cheeky winking eyelash arc, rosy coral cheeks, button nose, and sweet smile.
  - **Peasant Blouse, Teal Satin Bow, Laced Corset & Swinging Dirndl Skirt (`blouse_chest`, `sleeve_r/l`, `bow_l/r`, `bow_tail_l/r`, `corset`, `strap_r/l`, `skirt_coral`, `petticoat`):** Cream puff-sleeve blouse with a snugly seated teal satin neck bow under a fitted coral-terracotta laced hourglass corset and shoulder straps, opening into a wide joyfully pleated swinging skirt over a ruffled cream petticoat.
  - **Blushed Arms, Hands & 5 Cascading Spore-Orbs (`arm_r/l`, `hand_r/l`, `orb_0..4`, `spore_arc`):** Porcelain arms blushing warmly into coral hands; left hand pinching the tilted cap rim, upturned right palm cradling 5 graduated spotted teal mushroom spore-orbs linked cleanly by a slender shimmering mycelial filament.
  - **Stockinged Legs & Cuffed Ankle Boots (`leg_r/l`, `boot_cuff_r/l`, `boot_r/l`):** Plump ribbed cream-stockinged legs with soft rosy knees stepping into chunky folded-cuff chocolate-brown leather boots with flat lug soles grounded on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_TruffleDot`, `4 × 1024×1024` PNGs):**
  - Velvety emerald-teal mushroom dome (`roughness 0.46–0.64`) and matte radial cream gills (`roughness 0.78`), porcelain skin with glossy eye highlights (`roughness 0.10–0.48`), woven coral linen (`roughness 0.84`), stitched chocolate leather (`roughness 0.42–0.56`), and subtle emissive catchlights on the iris and spotted teal spore-orbs.
  - Deterministic disjoint UV atlas across all 32 shells with **`>= 14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"truffle_dot"`, `extras: {"model": "truffle_dot", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS truffle_dot 1972 triangles 32 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 32 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.789162`, `min_dot_corner = 0.437026`, `0` degenerate faces).
   - `watertight_manifold`: `32` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`truffle_dot.jpg`), Matched 3/4, Front (`-Y`), Side/Back 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `4,835`-tri `attic.glb` asset.

## Deliverables

- `truffle_dot.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_truffle_dot.py` — Deterministic Blender (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/truffle_dot_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
