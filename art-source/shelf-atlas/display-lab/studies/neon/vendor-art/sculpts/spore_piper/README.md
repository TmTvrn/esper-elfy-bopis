# Sowerby Drift (`spore_piper`) — Neon Vendor-Art Sculpt

- **Gallery Source:** `#49` (`Thimble`)
- **Source Scenery Pack:** `art-source/shelf-atlas/display-lab/scenery/attic.glb` (`max_m: 0.446`)
- **Replacement GLB:** [`spore_piper.glb`](./spore_piper.glb) (`2,476,112` bytes / `~2.36 MB`)
- **Build Script:** [`build_spore_piper.py`](./build_spore_piper.py)
- **Proof Sheet:** [`proof_sheet.png`](./proof_sheet.png) (Color + Rec.709 Grayscale, Cycles CPU · Khronos PBR Neutral)

## Key Metrics (Re-imported GLB)

| Metric | Original (`attic.glb`) | New Sculpt (`spore_piper.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `12,323` | **`3,398`** | **`-72.43%` (`-8,925` tris)** |
| Raw / Welded (`1e-5`) Vertices | `12,538` | `2,794` / `1,779` | — |
| Connected Watertight Shells / Contact Assemblies | — | `41` shells / **`1`** solid assembly | Connected spore plume to gourd spout! |
| Dimensions (Blender XYZ, `max_extent == 1.0`) | `1.0000 × 0.6770 × 0.9705` | **`1.0000 × 0.5773 × 0.9602`** | Matched footprint & shelf pose |
| Materials / Alpha Mode | `1` (`Material_0`) | **`1` OPAQUE PBR (`M_SporePiper`)** | `alphaMode == OPAQUE` |
| Embedded Textures | — | `4 × 1024×1024` PNG (`albedo`, `orm`, `normal`, `emissive`) | Verified 6px UV gutter dilation |

## Sculpt & Material Fidelity

- **Spotted Mushroom-Frog Body & Three Glossy Eyestalks:** Plump mottled violet-purple and creamy-ivory creature with sculpted sunken mushroom pores, a huge joyful wide-toothed laughing grin & rosy tongue, and three expressive glossy eyestalks (tall hero center stalk flanked by left and right stalks).
- **Coarse Woven Mustard-Gold Burlap Poncho:** Ragged woven burlap sackcloth poncho with bunched collar scarf, visible warp/weft waffle weave, and wind-blown tattered left skirt flare.
- **Poppy Seed-Pods, Leather Strap & Wooden Gourd Bellows:** Stitched saddle-brown leather crossbody strap and shoulder quiver holding three striated dried poppy seed-pods with scalloped starburst crowns, linked to a carved chestnut-wood gourd bellows and curved spout.
- **Connected Bioluminescent Spore Plume:** Expanding chartreuse/lime-green spore jet and three overlapping billowing spore cloud lobes anchored solidly into the gourd nozzle (`contact_components == 1`), illuminated via the emissive map with yellow pollen flecks while staying 100% `OPAQUE` PBR.
- **Dancing Frog Limbs & Bulbous-Tipped Fingers:** Joyfully waving left arm with 4 bulbous-tipped frog fingers, right arm pressing 3 bulbous-tipped fingers onto the gourd bellows, sturdy 2-toed left frog foot grounded flat on `Z = 0.0`, and kicked-up prancing right foot.
- **Zero Seam Bleed & Verified Outward Cap Winding:** Every shell passes programmatic manifold directed-edge & positive-signed-volume cap-winding assertions and verified `6px` non-overlapping UV gutter dilation across all 41 islands.

## Validation Gates (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs`: **PASS (exit 0)**
- `neon_preflight.py --model spore_piper --expected-assemblies 1`: **`all_passed: true` (12 / 12 PASS)**
  - Root node `"spore_piper"`, `extras: {"model": "spore_piper", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` (no `spore_piper_shell` exists in `attic.glb`)
  - Clean scene graph (`1` scene / `1` node / `1` mesh / `1` material, identity transform), `alphaMode: ["OPAQUE"]`
  - `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Zero opposing normals (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_corner: 0.3473`, `degenerate_faces: 0`)
  - Watertight manifold (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - Zero same-shell self-intersections (`0 / 0`), `contact_components: 1`
  - Clean UVs (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`)
