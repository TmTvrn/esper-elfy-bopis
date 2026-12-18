# Leechbloom (`leechbloom`) — Neon Vendor-Art Sculpt

- **Gallery Source:** `#236` (`Thimble`)
- **Source Scenery Pack:** `art-source/shelf-atlas/display-lab/scenery/attic.glb` (`max_m: 0.446`, `glass_nodes: 0`)
- **Replacement GLB:** [`leechbloom.glb`](./leechbloom.glb) (`2,629,864` bytes / `~2.51 MB`)
- **Build Script:** [`build_leechbloom.py`](./build_leechbloom.py)
- **Proof Sheet:** [`proof_sheet.png`](./proof_sheet.png) (Color + Rec.709 Grayscale, Cycles CPU · Khronos PBR Neutral)

## Key Metrics (Re-imported GLB)

| Metric | Original (`attic.glb`) | New Sculpt (`leechbloom.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `1,331` | **`2,152`** | `+821` tris (within `1,400–2,200` budget) |
| Raw / Welded (`1e-5`) Vertices | `2,131` | `1,611` / `1,132` | — |
| Connected Watertight Shells / Contact Assemblies | — | `29` outward shells / **`1`** solid assembly | Zero crossings, zero gaps |
| Dimensions (Blender XYZ, `max_extent == 1.0`) | `1.0000 × 0.5661 × 0.9861` | **`1.0000 × 0.5317 × 0.9620`** | Matched shelf footprint & pose |
| Materials / Alpha Mode | `1` (`OPAQUE`) | **`1` OPAQUE PBR (`M_Leechbloom`)** | `alphaMode == OPAQUE` |
| Embedded Textures | — | `4 × 1024×1024` PNG (`albedo`, `orm`, `normal`, `emissive`) | Verified `6px` UV gutter dilation |

## Sculpt & Material Fidelity

- **Seven Pointed Curved Fleshy Petals:** Solid watertight 8-vertex rounded-lens petals arranged around the upturned (`+34°`) carnivorous bloom with a natural lower stalk gap, subtle midrib V-cupping, hooked claw tips, and weathered dusty parchment-bone flesh laced with directional branching dark-wine capillaries and bruised plum bases/margins.
- **Warty Mulberry-Plum Maw Collar & Recessed Gullet:** Thick organically lobed fleshy sphincter torus textured with cellular wet mulberry nodules and deep crevices framing a wide, recessed ultra-matte pitch-black central throat pit.
- **Twelve Gleaming Honey-Gold Leech Teeth:** Twelve curved conical antique-gold teeth anchored inside the inner maw lip and plunging inward into the dark funnel cavity, finished with low wet roughness (`0.18–0.34`) and subtle golden emissive ridge accents so the signature maw reads cleanly at `2.0m` BOPIS shelf distance.
- **Gnarled Veined S-Curved Stalk & Six Spider-Tendril Roots:** Bulbous gnarled stalk curving into the bruised calyx cup behind the bloom, supported by six arching veined tendril-roots (including the looping back tendrils, dramatic far-left arch, dipping S-curved far-right tendril, and grounded front claws resting solidly on `Z = 0.0`).
- **Zero Seam Bleed & Verified Outward Manifold Winding:** Every one of the 29 shells passes programmatic positive-signed-volume and directed-edge manifold assertions plus verified `6px` non-overlapping UV gutter dilation across all 29 atlas islands.

## Validation Gates (ALL PASS · ZERO DEFECTS)

- `node tools/check-sculpt.mjs`: **PASS (exit 0)** — `2,152` tris, `1,611` positions/normals/UV0, 4 embedded `1024×1024` PNGs (`albedo`, shared `orm` for `metallicRoughness` + `occlusion`, `normal`, `emissive`)
- `node .../check-vendor-mesh.mjs`: **PASS** — `PASS leechbloom 2152 triangles 29 outward shells` (`0` inconsistent edges)
- `neon_preflight.py --model leechbloom --expected-assemblies 1`: **`all_passed: true` (`12 / 12 PASS`)** — saved to [`preflight.json`](./preflight.json)
  - Root node `"leechbloom"`, `extras: {"model": "leechbloom", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
  - Clean scene graph (`1` scene / `1` node / `1` mesh / `1` material, identity transform), `alphaMode: ["OPAQUE"]`
  - `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Zero opposing normals (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.5295`, `min_dot_corner: 0.0589`, `degenerate_faces: 0`)
  - Watertight manifold (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - Zero same-shell self-intersections (`0 / 0`), `contact_components: 1`
  - Clean UVs (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`)
