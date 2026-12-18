# Festival Herald (`festival_herald`, Gallery #305, Prize-Acts)

Low-poly OPAQUE PBR vendor-art replacement sculpt for **`festival_herald`** (`scenery/loop.glb`, `shelf_max_m: 0.619`).

## Summary Metrics

| Metric | Original (`scenery/loop.glb`) | New Replacement (`festival_herald.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | 5,508 | **2,032** | **-63.11%** |
| **Draw Calls / Materials** | — | **1** (`M_FestivalHerald`, `OPAQUE`) | Single draw call |
| **Packed Textures** | — | **4 × 1024×1024 PNG** (`albedo`, `orm`, `normal`, `emissive`, 6px UV gutter dilation) | 0 UV overlaps |
| **Watertight Outward Shells** | — | **57** (`contact_components = 1 / 1`) | 0 boundary/non-manifold/inverted |
| **Normalized Dims (Blender XYZ)** | `[1.000, 0.636, 0.954]` | **`[0.978, 0.517, 1.000]`** (`Z_min == 0.0`, `max_extent == 1.0`) | Matches shelf footprint |
| **GLB File Size** | — | **2,886,332 bytes (2.75 MiB)** | — |

## Design & Sculpt Notes

- **True 3D Cutout Smiling Mask Disc (`head_disc`):** Genus-3 watertight manifold extruded oval disc tilted `+46°` forward with real 3D through-cutout oval eyes and a wide joyful D-shaped smile (168 tris total, using 4 disjoint UV atlas regions for front starburst, back sunburst, outer rim, and glowing inner cutout walls). Neck anchors strictly into the solid wooden chin margin (`y_d = -0.188`), keeping all three cutouts completely clear from every angle.
- **Vintage Folk Papier-Mâché Finish:** Hand-painted antique parchment cream and dusty mulberry-plum radial cheek starburst petals, forehead teardrop diamond, scalloped outer border ticks, warm golden-amber glowing cutout halos, and dappled organic limb mottling.
- **Waist Lantern Belt & Pleated Festival Garments:** Braided waist sash encircling 8 chunky ribbed fiery-orange glowing festival lantern gourds (`lantern_0..7`), scalloped shoulder capelet, 2-tier faceted pleated skirts, and 28 wooden beaded fringe tassels (`8` capelet + `10` upper skirt + `10` lower skirt) embedded directly into each hem for `contact_components == 1`.
- **Joyful Pose & Iconic Fan Hands:** Raised cheer arms ending in bold 3-blade flaring rectangular fan-paddle hands, paired with tall prancing banded legs and crisp angular wedge jester shoes (left shoe flat-grounded on `Z = 0.000`, right leg kicked joyfully upward).

## Validation Results (ZERO Defects)

1. `node tools/check-sculpt.mjs art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/festival_herald/festival_herald.glb` — **EXIT 0** (`2032 triangles, 4882 positions/normals/UV0`, 4×1K PNGs).
2. `check-vendor-mesh.mjs` — **`PASS festival_herald 2032 triangles 57 outward shells`** (0 inconsistent/open/non-manifold edges).
3. `neon_preflight.py --model festival_herald --expected-assemblies 1` — **12/12 PASS (`all_passed: true`)**, saved to `preflight.json`.

## Deliverables

- [`build_festival_herald.py`](./build_festival_herald.py) — Reproducible Blender 5.3 procedural geometry, PBR painter, validator, and proof-sheet generator
- [`festival_herald.glb`](./festival_herald.glb) — Final single-draw-call OPAQUE PBR GLB
- [`proof_sheet.png`](./proof_sheet.png) — 2×5 Cycles CPU Khronos PBR Neutral Color + Rec.709 Grayscale + BOPIS Cart 2.0m comparison
- [`preflight.json`](./preflight.json) — 12/12 PASS preflight report
- [`metrics.json`](./metrics.json) — Full reimported GLB geometry, topology, and comparison metrics
- [`textures/`](./textures/) — `festival_herald_{albedo,orm,normal,emissive}.png`
