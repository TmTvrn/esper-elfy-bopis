# Hushblade (`hushblade`, Gallery #467, Heroes)

Low-poly OPAQUE PBR vendor-art replacement sculpt for **`hushblade`** (`scenery/loop.glb`, `shelf_max_m: 0.531`).

## Summary Metrics

| Metric | Original (`scenery/loop.glb`) | New Replacement (`hushblade.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | 4,974 | **1,872** | **-62.36%** |
| **Draw Calls / Materials** | — | **1** (`M_Hushblade`, `OPAQUE`) | Single draw call |
| **Packed Textures** | — | **4 × 1024×1024 PNG** (`albedo`, `orm`, `normal`, `emissive`, 6px UV gutter dilation) | 0 UV overlaps |
| **Watertight Outward Shells** | — | **46** (`contact_components = 1 / 1`) | 0 boundary/non-manifold/inverted |
| **Normalized Dims (Blender XYZ)** | `[0.785, 0.634, 1.000]` | **`[0.974, 0.629, 1.000]`** (`Z_min == 0.0`, `max_extent == 1.0`) | Matches shelf footprint |
| **GLB File Size** | — | **2,165,040 bytes (2.06 MiB)** | — |

## Design & Sculpt Notes

- **Swept Blade-Crest Assassin Helmet (`head_helm`, `eye_r`, `eye_l`):** Sleek sculpted matte-obsidian aerodynamic visor helmet sweeping back to a dorsal blade crest over the nape, featuring twin narrow slanted pure-white emissive predator eye slits.
- **Crouching Shadow-Assassin Anatomy (`torso`, `pelvis`, `arm_r`, `arm_l`, `leg_r`, `leg_l`):** Athletic hunched 3-point predatory crouch in smooth matte-satin obsidian-charcoal musculature with interlocking dark gunmetal V-chevron rib plates down the chest, right 4-clawed hand and both 3-clawed digitigrade feet planted squarely on `Z = 0.000`, and left strike claw poised menacingly in mid-air.
- **Brushed Dark-Gunmetal Armor Fin Blades & 14 Talons (`blade_sh_r/l`, `blade_back`, `blade_elbow_r`, `blade_knee_r/l`, `claw_*`):** Diamond-section swept metallic scythe fins and curved steel talons with honed narrow silver cutting-edge glints.
- **Weathered Ash-Grey Linen Bandage Wraps & Tattered Ribbons (`scarf_wrap`, `cloth_tail_0..1`, `wrap_*`):** Draped shoulder cowl scarf, two hanging frayed loincloth sash ribbons, and 6 textured limb wraps providing crisp high-contrast value rhythm in both Color and Rec.709 Grayscale.
- **Arching Bandaged Scorpion-Scythe Tail (`tail_body`, `tail_guard`, `tail_barb`, `tail_scythe`):** Long sinuous tail painted with spiraling diagonal ash-grey linen wraps arcing high overhead into a barbed gunmetal hilt collar and broad razor-thin curved steel crescent scythe blade.

## Validation Results (ZERO Defects)

1. `node tools/check-sculpt.mjs art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/hushblade/hushblade.glb` — **EXIT 0** (`1872 triangles, 3362 positions/normals/UV0`, 4×1K PNGs).
2. `check-vendor-mesh.mjs` — **`PASS hushblade 1872 triangles 46 outward shells`** (0 inconsistent/open/non-manifold edges).
3. `neon_preflight.py --model hushblade --expected-assemblies 1` — **12/12 PASS (`all_passed: true`)**, saved to `preflight.json`.

## Deliverables

- [`build_hushblade.py`](./build_hushblade.py) — Reproducible Blender 5.3 procedural geometry, PBR painter, validator, and proof-sheet generator
- [`hushblade.glb`](./hushblade.glb) — Final single-draw-call OPAQUE PBR GLB
- [`proof_sheet.png`](./proof_sheet.png) — 2×5 Cycles CPU Khronos PBR Neutral Color + Rec.709 Grayscale + BOPIS Cart 2.0m comparison
- [`preflight.json`](./preflight.json) — 12/12 PASS preflight report
- [`metrics.json`](./metrics.json) — Full reimported GLB geometry, topology, and comparison metrics
- [`textures/`](./textures/) — `hushblade_{albedo,orm,normal,emissive}.png`
