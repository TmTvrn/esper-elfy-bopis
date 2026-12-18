# Yolk (`yolk`) — Neon Vendor-Art Sculpt

- **Gallery Source:** `#693` (`nursery`)
- **Source Scenery Pack:** `art-source/shelf-atlas/display-lab/scenery/loop.glb` (`max_m: 0.591`)
- **Replacement GLB:** [`yolk.glb`](./yolk.glb) (`1,940,868` bytes / `~1.85 MB`)
- **Build Script:** [`build_yolk.py`](./build_yolk.py)
- **Proof Sheet:** [`proof_sheet.png`](./proof_sheet.png) (Color + Rec.709 Grayscale, Cycles CPU · Khronos PBR Neutral)

## Key Metrics (Re-imported GLB)

| Metric | Original (`loop.glb`) | New Sculpt (`yolk.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `8,436` (`5,686` + `2,750` shell) | **`2,444`** | **`-71.03%` (`-5,992` tris)** |
| Raw / Welded (`1e-5`) Vertices | — | `1,902` / `1,290` | — |
| Connected Watertight Shells / Contact Assemblies | `2` meshes (`HASHED` + `BLEND`) | `36` outward shells / **`1`** solid assembly | Single draw call, zero gaps |
| Dimensions (Blender XYZ, `max_extent == 1.0`) | `0.9906 × 0.6244 × 1.0000` | **`0.9718 × 0.7761 × 1.0000`** | Matched footprint & shelf pose |
| Materials / Alpha Mode | `2` (`HASHED` + `BLEND`) | **`1` OPAQUE PBR (`M_Yolk`)** | `alphaMode == OPAQUE` |
| Embedded Textures | — | `4 × 1024×1024` PNG (`albedo`, `orm`, `normal`, `emissive`) | Verified `6px` UV gutter dilation |

## Sculpt & Material Fidelity

- **Glossy Honey-Amber Jelly Baby Body & Three Eyes:** Plump cherubic caramel-honey jelly body with low wet roughness (`0.10–0.22`), painted subsurface reddish-amber organic depth, soft glowing bioluminescent lime-green brain & chest orbs, two huge round glossy jet-black baby eyes with ivory sclera crescents & dual catchlights, a sleepy half-closed third forehead eye, tiny twin nostrils, and a wide-open laughing mouth with a rosy tongue & glistening pearly drool drop.
- **Draped White Egg-Membrane Tuft & Wide Cracked Eggshell Bowl:** Fibrous white egg-membrane hair tufts hugging the upper-left skull and flicking upward, paired with a wide thick-walled speckled cream-tan cracked eggshell bowl featuring genuine sculpted zigzag rim teeth and chalky fracture edges.
- **Braided Rope Necklace & Four Painted Mini-Eggshell Bell Charms:** Open non-crossing braided brown hemp necklace carrying four thick-walled jagged mini-eggshell bell charms in dusty slate-blue, mossy olive-green, dusty rose-pink, and speckled charcoal-black.
- **Four Orbiting Green-Edged Eggshell Shards:** Four curved speckled eggshell shards with electric lime-green emissive fractured rims orbiting above Yolk's raised right hand, linked cleanly into the raised hand via a sleek luminous lime-green telekinetic energy swirl (`contact_components == 1`) while staying 100% `OPAQUE` PBR.
- **Wrapped Four-Toed Jelly Feet:** Two plump amber legs poking out the front-bottom of the eggshell wrapped in crisscrossed white fibrous membrane ribbons topped with cute tied bows, ending in eight bulbous round amber jelly toes (four per foot) resting stably on `Z = 0.0`.
- **Zero Seam Bleed & Verified Outward Manifold Winding:** All 36 shells pass positive-signed-volume and directed-edge manifold assertions (`min_dot_corner: 0.1707`) plus verified `6px` non-overlapping UV gutter dilation across all 36 atlas islands.

## Validation Gates (ALL PASS · ZERO DEFECTS)

- `node tools/check-sculpt.mjs`: **PASS (exit 0)** — `2,444` tris, `1,902` positions/normals/UV0, 4 embedded `1024×1024` PNGs (`albedo`, shared `orm` for `metallicRoughness` + `occlusion`, `normal`, `emissive`)
- `node .../check-vendor-mesh.mjs`: **PASS** — `PASS yolk 2444 triangles 36 outward shells` (`0` inconsistent edges)
- `neon_preflight.py --model yolk --expected-assemblies 1`: **`all_passed: true` (`12 / 12 PASS`)** — saved to [`preflight.json`](./preflight.json)
  - Root node `"yolk"`, `extras: {"model": "yolk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
  - Clean scene graph (`1` scene / `1` node / `1` mesh / `1` material, identity transform), `alphaMode: ["OPAQUE"]`
  - `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Zero opposing normals (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.6425`, `min_dot_corner: 0.1707`, `degenerate_faces: 0`)
  - Watertight manifold (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - Zero same-shell self-intersections (`0 / 0`), `contact_components: 1`
  - Clean UVs (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`)
