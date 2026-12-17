# Rollergeist (`rollergeist`) — Neon Vendor Sculpt Replacement

- **Cast ID / Root Node:** `rollergeist`
- **Display Name:** Rollergeist (Gallery Source `#41`, Motor)
- **Source Scenery:** `scenery/collectibles.glb` (`5` pickable placements up to `1.444 m`)
- **Study:** `neon-vendor-sculpts`
- **Material:** 1 OPAQUE PBR material (`M_Rollergeist`), 4 × 1024×1024 PNG textures (`albedo`, `orm`, `normal`, `emissive`) packed into `rollergeist.glb` and saved under `textures/`

## Proof Sheet

![Rollergeist (rollergeist) Proof Sheet](proof_sheet.png)

## Geometry & Footprint Summary (vs. `collectibles.glb` `rollergeist`)

| Metric | Original (`collectibles.glb`) | New Replacement (`rollergeist.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 2,564 (vertex-color only) | **2,080** | **−18.88%** |
| Welded Vertices (`1e-5`) | 3,180 | **1,150** (58 watertight shells, 1 assembly) | Watertight manifold |
| Blender BBox Dims `(W × D × H)` | `0.9538 × 0.7511 × 1.0000` | **`0.9349 × 0.7214 × 1.0000`** | `Δ = [0.0188, 0.0297, 0.0000]` |
| Origin / Grounding | `Z_min = 0.0` | **`(0, 0, 0)`, `Z_min = 0.0` (all 3 wheels grounded)** | Exact |
| Materials / Textures | Vertex color only (`COLOR_0`) | **1 OPAQUE PBR (`M_Rollergeist`, 4×1K PNG)** | Full PBR upgrade |
| File Size | — | **1,065,856 bytes (~1.02 MB)** | Compact |

### Key Iconic Features
- **Beveled Teal Graffiti Boombox Chassis:** Rich satin turquoise metal body with raised glossy hot-pink & acid-lime graffiti paint drips, roof lime lightning bolt, rear boombox vent grill, rear golden-yellow spoiler fin spikes, and metallic silver hex bolts.
- **Asymmetric Hexagonal Speaker-Cone Eyes:** Two oversized hot-pink hexagonal hollow bezels with all 6 metallic silver corner bolts, real 3D recessed dark-charcoal faceted woofer cones, and glowing golden-yellow speaker-dome pupils.
- **Cheeky Tapered Yellow Grin:** Real 3D hollow golden-yellow trapezoidal grin bezel framing a dark mouth pocket and 5 chunky 3D cream-white blocky teeth.
- **Three Grounded Retro Trike Wheels:** 1 front + 2 rear 12-sided dark charcoal rubber tires painted with bright golden-yellow lightning bolts, recessed hot-pink rims, metallic silver hex hub nuts, and chunky golden-yellow fork & angled suspension struts — all 3 tires resting solidly on `Z = 0.0`.
- **Bent Striped Roof Antenna:** Hexagonal golden-yellow roof collar, bent dark-charcoal & hot-pink striped stalk, and sharp golden-yellow/hot-pink lightning-arrow tip.

## Zero-Defect Preflight Verification (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs rollergeist.glb`: **EXIT 0**
- `neon_preflight.py --model rollergeist --expected-assemblies 1`: **`all_passed: true`**
  - Root node name: `rollergeist`, `extras`: `{"model": "rollergeist", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
  - Scene hygiene: 1 scene, 1 node, 1 mesh, 1 material (`OPAQUE`), identity transform
  - Normalization: origin `(0, 0, 0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Topology: `0` non-manifold edges, `0` boundary edges, `0` inverted shells, `0` degenerate faces
  - Normals: `0` opposing mean normals, `0` opposing corner normals (`min_dot_corner = 1.0`)
  - Self-intersections: `0` non-adjacent, `0` shared-1v
  - Assemblies: `1` contact component (`expected_assemblies = 1`)
  - UVs: `0` exact 2D overlaps, `0` OOB, `0` zero-area triangles

## Rebuild

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rollergeist/build_rollergeist.py
```
