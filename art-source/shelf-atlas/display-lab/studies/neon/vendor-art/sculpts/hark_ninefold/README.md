# Hark Ninefold (`hark_ninefold`) — Neon Vendor-Art Sculpt

- **Gallery Source:** `#515` (`orchestraKits`)
- **Source Scenery Pack:** `art-source/shelf-atlas/display-lab/scenery/station.glb` (`max_m: 0.602`, `glass_nodes: 0`)
- **Replacement GLB:** [`hark_ninefold.glb`](./hark_ninefold.glb) (`1,869,536` bytes / `~1.78 MB`)
- **Build Script:** [`build_hark_ninefold.py`](./build_hark_ninefold.py)
- **Proof Sheet:** [`proof_sheet.png`](./proof_sheet.png) (Color + Rec.709 Grayscale, Cycles CPU · Khronos PBR Neutral)

## Key Metrics (Re-imported GLB)

| Metric | Original (`station.glb`) | New Sculpt (`hark_ninefold.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `11,705` (`8,825` + `2,880` shell) | **`3,388`** | **`-71.06%` (`-8,317` tris)** |
| Raw / Welded (`1e-5`) Vertices | `10,858` | `2,445` / `1,754` | — |
| Connected Watertight Shells / Contact Assemblies | `2` meshes (`HASHED` + `BLEND`) | `37` outward shells / **`1`** solid assembly | Single draw call, zero gaps |
| Dimensions (Blender XYZ, `max_extent == 1.0`) | `0.4467 × 1.0000 × 0.6876` | **`0.4523 × 1.0000 × 0.7586`** | Matched footprint & shelf pose |
| Materials / Alpha Mode | `2` (`HASHED` + `BLEND`) | **`1` OPAQUE PBR (`M_HarkNinefold`)** | `alphaMode == OPAQUE` |
| Embedded Textures | — | `4 × 1024×1024` PNG (`albedo`, `orm`, `normal`, `emissive`) | Verified `6px` UV gutter dilation |

## Sculpt & Material Fidelity

- **Nine-Trumpet Acoustic Crown ("Ninefold"):** Plump warm salmon-coral head/torso crowned with all **nine** curved fleshy acoustic ear-trumpets (including the giant 12-o'clock crown bell and broad rear acoustic bells), each sculpted watertight with rolled peach lips and deeply recessed fluted rose-magenta interiors.
- **Expressive Face & Knotted Carved Bone Horn:** Close-set glossy jet-black bead eyes with specular catchlights above puckered coral blowing lips gripping a carved weathered ivory-bone horn with a sculpted knotted mid-coil and recessed dark sepia bell throat.
- **Connected Luminous Neon-Magenta Soundwave Rings:** Four smooth 16-sided expanding circular/oval neon-magenta soundwave rings aligned cleanly along the `+21°` horn blast axis and anchored to the horn bell rim via a single ultra-sleek lower acoustic filament (`contact_components == 1`), illuminated via the emissive map while staying 100% `OPAQUE` PBR.
- **Indigo Woven Tunic, Leather Belt & Four Corked Clay Vials:** Bell-flared slate-indigo woven sleeveless smock with rolled armhole collars, stitched front square patch pocket, diagonal stitched saddle-brown leather belt, and four speckled toasted stoneware clay vials with stepped necks and porous cork stoppers hanging along the right hip.
- **Marching Stance & Wrapped Ankles:** Wide brass-band striding legs wrapped in chunky bunched indigo cloth puttees above cute rounded peach-coral bare feet planted flat on `Z = 0.0`.
- **Zero Seam Bleed & Verified Outward Manifold Winding:** All 37 shells pass positive-signed-volume and directed-edge manifold assertions (`min_dot_corner: 0.5152`) plus verified `6px` non-overlapping UV gutter dilation across all 37 atlas islands.

## Validation Gates (ALL PASS · ZERO DEFECTS)

- `node tools/check-sculpt.mjs`: **PASS (exit 0)** — `3,388` tris, `2,445` positions/normals/UV0, 4 embedded `1024×1024` PNGs (`albedo`, shared `orm` for `metallicRoughness` + `occlusion`, `normal`, `emissive`)
- `node .../check-vendor-mesh.mjs`: **PASS** — `PASS hark_ninefold 3388 triangles 37 outward shells` (`0` inconsistent edges)
- `neon_preflight.py --model hark_ninefold --expected-assemblies 1`: **`all_passed: true` (`12 / 12 PASS`)** — saved to [`preflight.json`](./preflight.json)
  - Root node `"hark_ninefold"`, `extras: {"model": "hark_ninefold", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
  - Clean scene graph (`1` scene / `1` node / `1` mesh / `1` material, identity transform), `alphaMode: ["OPAQUE"]`
  - `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Zero opposing normals (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.7918`, `min_dot_corner: 0.5152`, `degenerate_faces: 0`)
  - Watertight manifold (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - Zero same-shell self-intersections (`0 / 0`), `contact_components: 1`
  - Clean UVs (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`)
