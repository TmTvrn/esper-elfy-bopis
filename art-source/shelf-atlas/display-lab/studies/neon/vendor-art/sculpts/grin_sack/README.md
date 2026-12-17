# Grinlump (`grin_sack`) — Neon Vendor-Art Sculpt

- **Gallery Source:** `#27` (`Replay`)
- **Source Scenery Pack:** `art-source/shelf-atlas/display-lab/scenery/loop.glb` (`max_m: 0.474`)
- **Replacement GLB:** [`grin_sack.glb`](./grin_sack.glb) (`1,376,908` bytes / `~1.31 MB`)
- **Build Script:** [`build_grin_sack.py`](./build_grin_sack.py)
- **Proof Sheet:** [`proof_sheet.png`](./proof_sheet.png) (Color + Rec.709 Grayscale, Cycles CPU · Khronos PBR Neutral)

## Key Metrics (Re-imported GLB)

| Metric | Original (`loop.glb`) | New Sculpt (`grin_sack.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles (vs `7,200` raw / `6,525` packed) | `7,200` raw / `6,525` packed | **`2,260`** | **`-68.61%` vs raw (`-65.36%` vs packed)** |
| Raw / Welded (`1e-5`) Vertices | `6,330` | `1,634` / `1,178` | — |
| Connected Watertight Shells / Contact Assemblies | — | `25` shells / **`1`** solid assembly | Fixed floating detached front shoe! |
| Dimensions (Blender XYZ, `max_extent == 1.0`) | `0.8897 × 0.5843 × 1.0000` | **`0.8327 × 0.5736 × 1.0000`** | Matched footprint & skipping pose |
| Materials / Alpha Mode | `1` (`Material_0`) | **`1` OPAQUE PBR (`M_GrinSack`)** | `alphaMode == OPAQUE` |
| Embedded Textures | — | `4 × 1024×1024` PNG (`albedo`, `orm`, `normal`, `emissive`) | Verified 6px UV gutter dilation |

## Sculpt & Material Fidelity

- **Carved Papier-Mâché Folk-Art Sack & Ruffled Bell-Skirt:** Jauntily leaning sack-lump body with a 7-lobe flared ruffled bell-skirt base, painted over a weathered chiseled stone-taupe surface with bold cobalt-blue cheek bullseyes and front/back folk-art spirals, antique mustard-ochre wavy ribbons, and crimson skirt trim.
- **3D Sculpted Giant Laughing Face:** Thick closed-loop weathered rose-crimson lip ring framing a deep dark-maroon laughing maw cavity, prominent sculpted blocky coral-pink upper and lower tooth arches with dark tooth dividers, bulbous coral clown nose, expressive warm-yellow half-moon cartoon eyes with pinpoint pupils, and heavy carved stone brow ridges.
- **Outstretched Starfish Hands & Skipping Clown Shoes:** Stone-taupe arms with crimson wrist bands and antique-ochre 4-fingered starfish hands tipped in rose-pink; stubby striped legs solidly anchored into chunky crimson-rose clown shoes (right shoe firmly planted on `Z = 0.0`, left shoe skipping cleanly with zero floating geometry).
- **Zero Seam Bleed & Verified Outward Cap Winding:** Every shell passes programmatic manifold directed-edge & positive-signed-volume cap-winding assertions and verified `6px` non-overlapping UV gutter dilation across all 25 islands.

## Validation Gates (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs`: **PASS (exit 0)**
- `neon_preflight.py --model grin_sack --expected-assemblies 1`: **`all_passed: true` (12 / 12 PASS)**
  - Root node `"grin_sack"`, `extras: {"model": "grin_sack", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` (no `grin_sack_shell` exists in `loop.glb`)
  - Clean scene graph (`1` scene / `1` node / `1` mesh / `1` material, identity transform), `alphaMode: ["OPAQUE"]`
  - `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Zero opposing normals (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_corner: 0.4870`, `degenerate_faces: 0`)
  - Watertight manifold (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - Zero same-shell self-intersections (`0 / 0`), `contact_components: 1`
  - Clean UVs (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`)
