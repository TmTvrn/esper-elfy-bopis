# Wickerwight (`wickerwight`) — Neon Vendor Sculpt Replacement

- **Cast ID / Root Node:** `wickerwight`
- **Display Name:** Wickerwight (Gallery Source `#87`, Paper)
- **Source Scenery:** `scenery/station.glb` (up to `0.906 m`, `4,389` packed tris)
- **Study:** `neon-vendor-sculpts`
- **Material:** 1 OPAQUE PBR material (`M_Wickerwight`), 4 × 1024×1024 PNG textures (`albedo`, `orm`, `normal`, `emissive`) packed into `wickerwight.glb` and saved under `textures/`

## Proof Sheet

![Wickerwight (wickerwight) Proof Sheet](proof_sheet.png)

## Geometry & Footprint Summary (vs. `station.glb` `wickerwight`)

| Metric | Original (`station.glb`) | New Replacement (`wickerwight.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 4,389 (vertex-color only) | **3,152** | **−28.18%** |
| Welded Vertices (`1e-5`) | 6,026 | **1,666** (66 watertight shells, 1 assembly) | Watertight manifold |
| Blender BBox Dims `(W × D × H)` | `0.7025 × 0.5111 × 1.0000` | **`0.7603 × 0.4545 × 1.0000`** | `Δ = [0.0578, 0.0566, 0.0000]` |
| Origin / Grounding | `Z_min = 0.0` | **`(0, 0, 0)`, `Z_min = 0.0` (all 3 tripod feet grounded)** | Exact |
| Materials / Textures | Vertex color only (`COLOR_0`) | **1 OPAQUE PBR (`M_Wickerwight`, 4×1K PNG)** | Full PBR upgrade |
| File Size | — | **1,661,924 bytes (~1.58 MB)** | Compact |

### Key Iconic Features
- **Woven Wicker Dome Head & V-Tapered Basket Torso:** Thick overhanging wicker hood brow, recessed chin basket, broad V-tapered shoulders, cinched waist, and rounded hip basket textured with a high-detail procedural over-under basket-weave albedo, deep interstitial ambient occlusion, and crisp tangent-space normal relief (`roughness 0.78–0.94`, `metallic 0.0`).
- **Hooded Shadow Cavity & Blazing Ember Eyes:** Deep velvety charcoal inner face core framed by the scowling wicker hood opening, illuminating two sharp angled molten-amber glowing eyes via both `albedo` and `emissive` channels (`Emission Strength 1.8`).
- **Criss-Crossed Twisted Hemp Rope Harness:** Helical 3-ply twisted dark-umber rope bindings with baked strand normals wrapping the topknot crown, diagonal chest sashes, double waist cinch, hip X-wrap, shoulder/elbow joints, thick double-coil wrists, and leg knee/ankle cuffs.
- **Jointed Bamboo Limbs, Twin Forearms & Broom-Straw Fists:** Faceted golden-straw bamboo upper arms with internode ridges, signature **twin parallel lashed bamboo forearm canes** on both sides, spiky fanned straw shoulder & topknot tufts, and heavy two-tier broom-straw hands hovering cleanly above the shelf.
- **Grounded Tripod Bamboo Stance:** Three splayed hexagonal bamboo legs (1 front `-Y`, 2 rear-left/rear-right `+Y`) with mid-shin node bulges, rope cuffs, and flat horizontal foot cuts resting flush on `Z = 0.0` as `1` connected contact assembly.

## Zero-Defect Preflight Verification (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs wickerwight.glb`: **EXIT 0**
- `neon_preflight.py wickerwight.glb --model wickerwight --expected-assemblies 1`: **`all_passed: true`**
  - Root node name: `wickerwight`, `extras`: `{"model": "wickerwight", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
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
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/wickerwight/build_wickerwight.py
```
