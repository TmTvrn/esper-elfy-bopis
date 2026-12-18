# Knotwright Belay (`knotwright_belay`) — Neon Vendor Sculpt

Save Sparky low-poly OPAQUE PBR replacement sculpt for **Knotwright Belay** (`knotwright_belay`, Gallery `#508`, home category: `relay`, `scenery/loop.glb`).

## Summary Metrics (Re-Imported GLB)

| Metric | Original (`loop.glb`) | New Sculpt (`knotwright_belay.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `7,464` | **`2,408`** | **`-5,056` (`-67.74%`)** |
| **Raw glTF Vertices** | — | `1,769` (`1,262` welded @ `1e-5`) | — |
| **Connected Outward Shells** | — | `31` (`1` contact assembly) | Watertight |
| **Materials / Draw Calls** | `1` (`HASHED`) | **`1` (`OPAQUE` PBR, `M_KnotwrightBelay`)** | `1` OPAQUE |
| **Packed Textures** | — | `4 × 1024×1024` PNG (`albedo`, shared `orm`, `normal`, `emissive`) | `6px` UV gutter |
| **GLB File Size** | — | **`2,484,384` bytes (`2.37 MiB`)** | — |
| **Normalized Dims (Blender XYZ)** | `[1.0000, 0.3914, 0.9185]` | `[1.0000, 0.2944, 0.9714]` | `max_extent == 1.0`, `Z_min == 0.0` |
| **Shelf Footprint (`max_m`)** | `0.662 m` | `0.662 m` (normalized to `1.0`) | Facing `-Y` Blender (`+Z` glTF) |

## Anatomy & Visual Fidelity

- **Braided Dark-Hemp Monkey's-Fist Head & Cyclops Eye**: Compact, organically wrapped 3-pass monkey's-fist rope head with recessed front socket pocket housing a single luminous glossy honey-amber glass eye (`emissive` + crisp specular catchlight).
- **Weathered Sleeveless Burlap Tunic & Rigger's Gear**: Mid-tone oatmeal sailcloth tunic with raised sleeveless shoulder straps, scooped neckline revealing the braided rope neck, tightly cinched waist under a stitched dark saddle-brown leather belt, brushed metallic pewter rectangular buckle, sheathed rigger's marlinspike dagger with rounded pewter pommel, and wind-swept 6-pleat flared tattered skirt.
- **Five Knotted Dark-Hemp Arms & Crimson Armband**: Full 5-arm nautical rigger silhouette (3 left, 2 right) with sculpted elbow/wrist knot cuffs and hooked rope hand claws, plus the signature tied crimson-red cloth armband with two fluttering frayed tails on the upper-right arm.
- **Wide-Striding Knotted Legs & Clawed Feet**: Two wide athletic knotted dark-hemp legs with sculpted knee/ankle knot cuffs and curved 2-pronged rope talons grounded cleanly at `Z = 0.0`.
- **Sweeping Golden Manila Hemp Lasso, Monkey's-Fist Ball & Heavy Coil Bundle**: Continuous overhead golden hemp belay line anchored into a large upper-right 3-pass braided golden monkey's-fist knot ball, sweeping through all upper/mid hands across the waist to three lush sagging multi-strand golden rope coils cradled between the lower hands.

## Validator Verification (All 3 Mandatory Gates — ZERO Defects)

1. **`tools/check-sculpt.mjs`** — Exit `0`:
   ```text
   art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/knotwright_belay/knotwright_belay.glb
     2408 triangles, 1769 positions, 1769 normals, 1769 UV0
     Mesh-local XYZ [-0.5, 0, -0.147221] to [0.5, 0.971396, 0.147221], size [1, 0.971396, 0.294442]
     4 embedded images baseColor → #3 image/png 1024×1024, metallicRoughness → #2 image/png 1024×1024, normal → #1 image/png 1024×1024, occlusion → #2 image/png 1024×1024, emissive → #0 image/png 1024×1024
   ```
2. **`check-vendor-mesh.mjs`** — **PASS**:
   ```text
   PASS knotwright_belay 2408 triangles 31 outward shells
   ```
3. **`neon_preflight.py --model knotwright_belay --expected-assemblies 1`** — **12/12 PASS** (`all_passed: true`, saved to `preflight.json`):
   - `non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`
   - `opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.64168`, `min_dot_corner: 0.155624`, `degenerate_faces: 0`
   - `same_shell_non_adj: 0`, `same_shell_shared1v: 0`
   - `contact_components: 1` (`expected_assemblies: 1`)
   - `exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`

## Deliverables

- `build_knotwright_belay.py` — Deterministic Blender 5.3 + NumPy/Pillow production builder
- `knotwright_belay.glb` — Final validated single-draw-call OPAQUE PBR glTF 2.0 binary
- `proof_sheet.png` — 2×5 studio & BOPIS Cart 2.0m comparison proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12/12 `neon_preflight.py` report
- `metrics.json` — Re-imported GLB geometry, topology, UV, and shell breakdown
- `textures/knotwright_belay_{albedo,orm,normal,emissive}.png` — 4×1K packed source textures (6px UV gutter dilation)
