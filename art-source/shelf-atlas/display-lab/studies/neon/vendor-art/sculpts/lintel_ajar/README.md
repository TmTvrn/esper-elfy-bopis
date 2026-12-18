# Lintel Ajar (`lintel_ajar`, Gallery #554, Starclock)

Low-poly OPAQUE PBR vendor-art replacement sculpt for **`lintel_ajar`** (`scenery/attic.glb`, `shelf_max_m: 0.595`).

## Summary Metrics

| Metric | Original (`scenery/attic.glb`) | New Replacement (`lintel_ajar.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles** | 5,242 | **2,004** | **-61.77%** |
| **Draw Calls / Materials** | — | **1** (`M_LintelAjar`, `OPAQUE`) | Single draw call |
| **Packed Textures** | — | **4 × 1024×1024 PNG** (`albedo`, `orm`, `normal`, `emissive`, 6px UV gutter dilation) | 0 UV overlaps |
| **Watertight Outward Shells** | — | **34** (`contact_components = 1 / 1`) | 0 boundary/non-manifold/inverted |
| **Normalized Dims (Blender XYZ)** | `[0.945, 0.358, 1.000]` | **`[0.855, 0.190, 1.000]`** (`Z_min == 0.0`, `max_extent == 1.0`) | Matches shelf footprint |
| **GLB File Size** | — | **2,208,084 bytes (2.11 MiB)** | — |

## Design & Sculpt Notes

- **Tilted Arched Honey-Birch Oak Plank (`plank_body`):** Beveled semicircular-arch wooden lintel leaning playfully `-14.5°` counter-clockwise, painted with silky sunlit cathedral honey-birch wood grain and a cheerful carved asymmetric crescent grin with normal-bumped recess and cheek dimple.
- **Brass Peephole Eye, Olive Headband & Wooden Shim (`peephole_rim`, `peephole_lens`, `headband`, `shim_wedge`):** Turned antique-brass bezel framing a glossy convex silver-glass peephole lens with sky reflection and specular catchlight; snug plank-hugging superellipse olive-green canvas headband with a tapered blonde wooden doorstop shim wedge tucked vertically at the temple.
- **Crossbody Bandolier Satchel & 4 Turned Hinge Pins (`satchel_strap`, `satchel_back`, `pocket_0..3`, `peg_0..3`):** Stitched olive canvas crossbody strap (open zero-self-crossing loop wrapping over the `+X` shoulder and across the back), tilted satchel with 4 individual plump pockets, and 4 turned wooden baluster hinge pins topped with rounded acorn finials.
- **Grand Floating Oval Starlight Portal Door (`portal_frame`, `portal_core`, `hinge_barrel_0..1`, `hinge_leaf_0..1`):** Uniform-cross-section beveled oval oak door frame angled open `-16°` with 2 stacked-knuckle antique-brass hinges on the inner edge, double-sided opaque deep-space royal-violet cosmic nebula & twinkling starfield interior, luminous electric-lavender inner rim, and a delicate glowing ripple tightly aligned to where Lintel Ajar's left arm (`arm_l`) plunges directly into the portal (naturally uniting the portal and character into `contact_components == 1`).
- **Pose & Grounding:** Right arm cocked jauntily on hip with 4 curved wooden fingers gripping the satchel edge; striding wooden stick legs wrapped in olive cloth ankle wraps ending in sculpted bare wooden feet planted flat on `Z = 0.000`.

## Validation Results (ZERO Defects)

1. `node tools/check-sculpt.mjs art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/lintel_ajar/lintel_ajar.glb` — **EXIT 0** (`2004 triangles, 2313 positions/normals/UV0`, 4×1K PNGs).
2. `check-vendor-mesh.mjs` — **`PASS lintel_ajar 2004 triangles 34 outward shells`** (0 inconsistent/open/non-manifold edges).
3. `neon_preflight.py --model lintel_ajar --expected-assemblies 1` — **12/12 PASS (`all_passed: true`)**, saved to `preflight.json`.

## Deliverables

- [`build_lintel_ajar.py`](./build_lintel_ajar.py) — Reproducible Blender 5.3 procedural geometry, PBR painter, validator, and proof-sheet generator
- [`lintel_ajar.glb`](./lintel_ajar.glb) — Final single-draw-call OPAQUE PBR GLB
- [`proof_sheet.png`](./proof_sheet.png) — 2×5 Cycles CPU Khronos PBR Neutral Color + Rec.709 Grayscale + BOPIS Cart 2.0m comparison
- [`preflight.json`](./preflight.json) — 12/12 PASS preflight report
- [`metrics.json`](./metrics.json) — Full reimported GLB geometry, topology, and comparison metrics
- [`textures/`](./textures/) — `lintel_ajar_{albedo,orm,normal,emissive}.png`
