# Periscout (`goggle_strider`) — Neon Vendor Sculpt Replacement

- **Cast ID / Root Node:** `goggle_strider`
- **Display Name:** Periscout (Gallery Source `#19`, Little Inventors)
- **Lore:** *"Telescoping eyes tower over red stripes and four pointed legs"*
- **Source Scenery:** `scenery/collectibles.glb` (`3` inspectable placements up to `1.734 m`)
- **Study:** `neon-vendor-sculpts`
- **Material:** 1 OPAQUE PBR material (`M_GoggleStrider`), 4 × 1024×1024 PNG textures (`albedo`, `orm`, `normal`, `emissive`) packed into `goggle_strider.glb` and saved under `textures/`

## Proof Sheet

![Periscout (goggle_strider) Proof Sheet](proof_sheet.png)

## Geometry & Footprint Summary (vs. `collectibles.glb` `goggle_strider`)

| Metric | Original (`collectibles.glb`) | New Replacement (`goggle_strider.glb`) | Delta |
|---|---:|---:|---:|
| Triangles | 2,224 (vertex-color only) | **2,608** (within 2,000–3,600 budget) | Clean mechanical craft + 4×1K PBR |
| Welded Vertices (`1e-5`) | 2,294 | **1,416** (56 watertight shells, 1 assembly) | Watertight manifold |
| Blender BBox Dims `(W × D × H)` | `0.5228 × 0.5627 × 1.0000` | **`0.4970 × 0.5261 × 1.0000`** | `Δ = [0.0258, 0.0366, 0.0000]` |
| Origin / Grounding | `Z_min = 0.0` | **`(0, 0, 0)`, `Z_min = 0.0` (4 pointed feet grounded)** | Exact |
| Materials / Textures | Vertex color only (`COLOR_0`) | **1 OPAQUE PBR (`M_GoggleStrider`, 4×1K PNG)** | Full PBR upgrade |
| File Size | — | **2,155,804 bytes (~2.06 MB)** | Compact |

### Key Iconic Features
- **Towering 4-Stage Telescoping Neck:** Octagonal brushed brass/parchment shafts + 5 riveted collar flanges rising proudly from the front barrel.
- **Oversized Binocular Goggles & Surprised Toothy Snout:** 10-sided crimson-enameled goggle drums, crimson-and-brass riveted front bezels, smooth bulging glossy ivory optical lenses with crisp dark pupils & catchlights, plus riveted snout box with dark open mouth & 5 sharp little white teeth.
- **Red-Striped Saddle, Buckles & Swallowtail Flag:** Compact weathered leather barrel torso draped with a bold crimson-and-cream striped canvas saddle, side girth straps & gold-brass buckles, and a rear tilted wooden flagpole flying a crisp crimson swallowtail pennant.
- **Four Grounded Pointed Strider Legs:** Crimson hip brackets, octagonal upper femurs, riveted knee blocks, tapered double-red-striped shins, and dark burnished bronze-chestnut pointed peg tips resting cleanly on `Z = 0.0`.

## Zero-Defect Preflight Verification (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs goggle_strider.glb`: **EXIT 0**
- `neon_preflight.py --model goggle_strider --expected-assemblies 1`: **`all_passed: true`**
  - Root node name: `goggle_strider`, `extras`: `{"model": "goggle_strider", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
  - Scene hygiene: 1 scene, 1 node, 1 mesh, 1 material (`OPAQUE`), identity transform
  - Normalization: origin `(0, 0, 0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Topology: `0` non-manifold edges, `0` boundary edges, `0` inverted shells, `0` degenerate faces
  - Normals: `0` opposing mean normals, `0` opposing corner normals (`min_dot_corner = 0.8968`)
  - Self-intersections: `0` non-adjacent, `0` shared-1v
  - Assemblies: `1` contact component (`expected_assemblies = 1`)
  - UVs: `0` exact 2D overlaps, `0` OOB, `0` zero-area triangles

## Rebuild

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/goggle_strider/build_goggle_strider.py
```
