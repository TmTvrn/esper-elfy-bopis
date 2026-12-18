# Knuckle Vesper (`knuckle_vesper`) — Neon Vendor Sculpt

Save Sparky low-poly OPAQUE PBR replacement sculpt for **Knuckle Vesper** (`knuckle_vesper`, Gallery `#534`, home category: `titans`, `scenery/loop.glb`).

## Summary Metrics (Re-Imported GLB)

| Metric | Original (`loop.glb`) | New Sculpt (`knuckle_vesper.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | `5,488` | **`2,182`** | **`-3,306` (`-60.24%`)** |
| **Raw glTF Vertices** | — | `2,100` (`1,173` welded @ `1e-5`) | — |
| **Connected Outward Shells** | — | `42` (`1` contact assembly) | Watertight |
| **Materials / Draw Calls** | `1` (`HASHED`) | **`1` (`OPAQUE` PBR, `M_KnuckleVesper`)** | `1` OPAQUE |
| **Packed Textures** | — | `4 × 1024×1024` PNG (`albedo`, shared `orm`, `normal`, `emissive`) | `6px` UV gutter |
| **GLB File Size** | — | **`2,080,928` bytes (`1.98 MiB`)** | — |
| **Normalized Dims (Blender XYZ)** | `[1.0000, 0.5051, 0.7676]` | `[1.0000, 0.5970, 0.8885]` | `max_extent == 1.0`, `Z_min == 0.0` |
| **Shelf Footprint (`max_m`)** | `0.986 m` | `0.986 m` (normalized to `1.0`) | Facing `-Y` Blender (`+Z` glTF) |

## Anatomy & Visual Fidelity

- **Three-Horned Angular Jade-Stone Mask & Glowing Crimson Eyes**: Tall V-shield faceted slate-teal masked helm with chiseled median keel, sweeping left/right brow horns and tall central crown fin crest, fierce slanted glowing crimson eyes (`emissive`), and sharp inverted-V notched mouth slit.
- **Volcanic Obsidian-Jade Titan Musculature & Relic Pouch Necklace**: Hulking dark forest-teal cracked-stone torso and hunched trapezius shoulders laced with subtle pale turquoise mineral veins, draped with a braided hemp cord necklace carrying six gathered dark plum-charcoal tied relic pouches across the chest.
- **Enormous Bandaged Fists & Blazing Crimson Aura Flames**: Massive right fist thrust forward (`-X, -Y`) and cocked left fist (`+X`) wrapped in weathered cream linen martial-arts bandages with curled dark stone-jade knuckles, wreathed in seven sculpted opaque ruby-crimson energy flame waves (`emissive`).
- **Tied Cream Obi Waist Sash, Fluttering Banners & Bulbous Hip Sack**: Thick cream martial-arts obi belt with chunky woven front knot, hanging front apron tail, two wind-whipped fluttering banners streaming left (`-X`), and a large pleated dark plum-brown tied cloth sack slung behind the right hip.
- **Wide-Stanced Muscular Legs & Cloven Two-Toed Titan Hooves**: Powerful cracked-stone legs planted in a wide brawler stance ending in chunky cloven two-toed dark slate-jade titan hooves grounded cleanly at `Z = 0.0`.

## Validator Verification (All 3 Mandatory Gates — ZERO Defects)

1. **`tools/check-sculpt.mjs`** — Exit `0`:
   ```text
   art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/knuckle_vesper/knuckle_vesper.glb
     2182 triangles, 2100 positions, 2100 normals, 2100 UV0
     Mesh-local XYZ [-0.5, 0, -0.29849] to [0.5, 0.888503, 0.29849], size [1, 0.888503, 0.596981]
     4 embedded images baseColor → #3 image/png 1024×1024, metallicRoughness → #2 image/png 1024×1024, normal → #1 image/png 1024×1024, occlusion → #2 image/png 1024×1024, emissive → #0 image/png 1024×1024
   ```
2. **`check-vendor-mesh.mjs`** — **PASS**:
   ```text
   PASS knuckle_vesper 2182 triangles 42 outward shells
   ```
3. **`neon_preflight.py --model knuckle_vesper --expected-assemblies 1`** — **12/12 PASS** (`all_passed: true`, saved to `preflight.json`):
   - `non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`
   - `opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_mean: 0.623521`, `min_dot_corner: 0.136918`, `degenerate_faces: 0`
   - `same_shell_non_adj: 0`, `same_shell_shared1v: 0`
   - `contact_components: 1` (`expected_assemblies: 1`)
   - `exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`

## Deliverables

- `build_knuckle_vesper.py` — Deterministic Blender 5.3 + NumPy/Pillow production builder
- `knuckle_vesper.glb` — Final validated single-draw-call OPAQUE PBR glTF 2.0 binary
- `proof_sheet.png` — 2×5 studio & BOPIS Cart 2.0m comparison proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12/12 `neon_preflight.py` report
- `metrics.json` — Re-imported GLB geometry, topology, UV, and shell breakdown
- `textures/knuckle_vesper_{albedo,orm,normal,emissive}.png` — 4×1K packed source textures (6px UV gutter dilation)
