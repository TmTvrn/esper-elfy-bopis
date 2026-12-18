# Nova Twinkle (`nova_twinkle`) — Neon Vendor Sculpt

Save Sparky low-poly OPAQUE PBR replacement sculpt for **Nova Twinkle** (`nova_twinkle`, Gallery `#685`, home category: `charms`, `scenery/attic.glb`).

## Summary Metrics (Re-Imported GLB)

| Metric | Original (`attic.glb`) | New Sculpt (`nova_twinkle.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `7,222` | **`2,658`** | **`-4,564` (`-63.20%`)** |
| **Raw glTF Vertices** | — | `2,177` (`1,415` welded @ `1e-5`) | — |
| **Connected Outward Shells** | — | `45` (`1` contact assembly) | Watertight |
| **Materials / Draw Calls** | `1` (`HASHED`) | **`1` (`OPAQUE` PBR, `M_NovaTwinkle`)** | `1` OPAQUE |
| **Packed Textures** | — | `4 × 1024×1024` PNG (`albedo`, shared `orm`, `normal`, `emissive`) | `6px` UV gutter |
| **GLB File Size** | — | **`1,093,012` bytes (`1.04 MiB`)** | — |
| **Normalized Dims (Blender XYZ)** | `[0.7989, 0.4751, 1.0000]` | `[0.8091, 0.2983, 1.0000]` | `max_extent == 1.0`, `Z_min == 0.0` |
| **Shelf Footprint (`max_m`)** | `1.006 m` | `1.006 m` (normalized to `1.0`) | Facing `-Y` Blender (`+Z` glTF) |

## Anatomy & Visual Fidelity

- **Sapphire-Periwinkle Space-Pixie Head & Star Antennae**: Heart-shaped periwinkle-blue head with golden star freckles across cheeks/nose, wide playful grin, large luminous neon-magenta starry cat-eyes framed in bold black winged eyeliner (`emissive` star catchlights), pointed elf ears, and two curved blue forehead antennae crowned with crisp faceted 3D metallic gold 5-point stars.
- **Platinum-White to Golden-Blonde Windswept Hair**: Voluminous platinum-white crown framing both temples and sweeping dynamically to viewer's right (`+X`) in 5 layered S-wave ribbons transitioning smoothly into gleaming golden-blonde flame tips.
- **Retro-Futuristic White Cropped Jacket & Hot-Pink Flared Pop-Collar**: Tailored pearlescent-white cropped jacket with twin open front panels, gold zipper trim, hot-pink inner lining edge, and dramatic flared pop-collar (crisp white exterior, vivid hot-pink interior) over a fitted white scoop-neck crop tank and star-freckled blue upper chest.
- **Hot-Pink Gloved Hands & Floating Cratered Moon Ring**: Right hand (`-X`) upturned with graceful splayed pink fingers cradling a tilted metallic gold orbit ring threaded with three cratered pearl-grey mini-moons (physically connected at the fingertip tangent so `contact_components == 1`); left hand (`+X`) raised in a cheerful splayed-finger wave.
- **High-Waisted Bubblegum-Pink Shorts & Golden Stardust Waist Halo**: Curvy high-waisted pink shorts with stitched waistband and gold button, encircled by a tilted metallic gold orbit ring studded with 4 gleaming stardust beads (gently anchored at the rear hip seam for a single unified assembly).
- **Pearl-Lavender Tights & Gold-Tipped White Go-Go Boots**: Shimmery iridescent mid-silver-lavender tights providing clear tonal value separation into knee-high crisp white leather go-go boots with gold side zippers and gleaming metallic gold toe caps grounded at `Z = 0.0`.

## Validator Verification (All 3 Mandatory Gates — ZERO Defects)

1. **`tools/check-sculpt.mjs`** — Exit `0`:
   ```text
   art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/nova_twinkle/nova_twinkle.glb
     2658 triangles, 2177 positions, 2177 normals, 2177 UV0
     Mesh-local XYZ [-0.40454, 0, -0.149145] to [0.40454, 1, 0.149145], size [0.80908, 1, 0.298291]
     4 embedded images baseColor → #3 image/png 1024×1024, metallicRoughness → #2 image/png 1024×1024, normal → #1 image/png 1024×1024, occlusion → #2 image/png 1024×1024, emissive → #0 image/png 1024×1024
   ```
2. **`check-vendor-mesh.mjs`** — **PASS**:
   ```text
   PASS nova_twinkle 2658 triangles 45 outward shells
   ```
3. **`neon_preflight.py --model nova_twinkle --expected-assemblies 1`** — **12/12 PASS** (`all_passed: true`, saved to `preflight.json`):
   - `non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`
   - `opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.726414`, `min_dot_corner: 0.239091`, `degenerate_faces: 0`
   - `same_shell_non_adj: 0`, `same_shell_shared1v: 0`
   - `contact_components: 1` (`expected_assemblies: 1`)
   - `exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`

## Deliverables

- `build_nova_twinkle.py` — Deterministic Blender 5.3 + NumPy/Pillow production builder
- `nova_twinkle.glb` — Final validated single-draw-call OPAQUE PBR glTF 2.0 binary
- `proof_sheet.png` — 2×5 studio & BOPIS Cart 2.0m comparison proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12/12 `neon_preflight.py` report
- `metrics.json` — Re-imported GLB geometry, topology, UV, and shell breakdown
- `textures/nova_twinkle_{albedo,orm,normal,emissive}.png` — 4×1K packed source textures (6px UV gutter dilation)
