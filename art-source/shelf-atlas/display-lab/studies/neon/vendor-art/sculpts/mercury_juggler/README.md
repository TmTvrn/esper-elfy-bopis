# Argent Drover (`mercury_juggler`) — Neon Vendor Sculpt

- **Gallery Source:** `#61` · **Department:** Island-Clawbox · **Source Pack:** `scenery/loop.glb` (up to `0.786 m`)
- **Deliverable GLB:** [`mercury_juggler.glb`](./mercury_juggler.glb) (`3,304` tris, `2.84 MB`, `1` OPAQUE PBR material `M_MercuryJuggler`, `4 × 1024×1024` packed PNGs with `6px` UV gutter dilation)

## Key Metrics & Comparison vs. Original

| Metric | Original (`loop.glb`) | New Neon Sculpt (`mercury_juggler.glb`) |
| --- | --- | --- |
| Triangles | `9,460` | **`3,304`** (**`-65.07%`** raw reduction!) |
| Materials / Alpha Mode | Vertex-color only (`0` UVs) | **`1` OPAQUE PBR (`M_MercuryJuggler`)**, `4 × 1024×1024` PNGs (`6px` gutter dilation) |
| Dimensions (Blender W×D×H) | `0.807 × 0.406 × 1.000` | **`0.733 × 0.227 × 1.000`** (`Z_min = 0.0`, `max_extent = 1.0`) |
| Normals / Topology | Subdivided flat-faceted soup | **`0` opposing normals, `0` non-manifold/boundary edges, `0` inverted shells** |
| Contact Assemblies | Disconnected floating mercury orbs | **`1` connected contact assembly** (`32` watertight shells, `0` self-intersections) |
| UV Integrity | `0` UV layers | **`0` 2D overlaps, `0` OOB UVs, `0` zero-area UV tris** |
| Preflight (`neon_preflight.py` + `check-sculpt.mjs`) | N/A | **`12 / 12` PASS** (`all_passed: true`, exit `0`) |

## Sculpt & Material Design

1. **Unbroken Mirror-Chrome Liquid-Mercury Arc (`expected_assemblies: 1`):** Sculpted as a single continuous variable-radius pinched-droplet mirror-chrome stream (`metallic 0.98`, `roughness 0.04`) flowing seamlessly from the overhead metallic ladle cup through 6 graduated glossy mercury droplets linked by sleek surface-tension cohesion filaments straight into the open mouth of the hip flask — zero floating orbs!
2. **Sinuous Pewter Body & Expressive Head:** Smooth S-curved dark charcoal-pewter clay/rubber-hose body (`metallic 0.28`, `roughness ~0.34`), grinning elongated head with mirror-chrome bead eyes and silver smile arc, raised ladle-gripping arm, splayed 3-fingered balancing arm, and two dynamic bent legs grounded cleanly on `Z = 0.0`.
3. **Woven Terracotta Scarf, Leather Belt & Blackened-Steel Flask:** Rich matte woven burnt-terracotta linen (`roughness ~0.90`, crisp cross-hatch weave normals) across 3 neck coils, 3 undulating wind-swept scarf tails, and both wrist wraps; saddle-brown stitched leather hip belt (`roughness 0.60`); and glossy blackened-steel globular hip flask with flared neck and flipped-open hinged lid (`metallic 0.80`, `roughness 0.16`).
4. **Zero Seam Bleed:** Every UV island is laid out with `>= 8px` atlas gutters and painted with `6px` gutter dilation across all 4 PBR maps.

## Files

- [`mercury_juggler.glb`](./mercury_juggler.glb) — Final OPAQUE PBR GLB (`root: "mercury_juggler"`, `extras: {"model": "mercury_juggler", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- [`build_mercury_juggler.py`](./build_mercury_juggler.py) — Deterministic Blender 5.3 `bpy` build, PBR texture painter, preflight runner, and proof-sheet renderer
- [`proof_sheet.png`](./proof_sheet.png) — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m)
- [`metrics.json`](./metrics.json) — Full reimported GLB geometry, topology, UV, and comparison metrics
- [`preflight.json`](./preflight.json) — `neon_preflight.py` 12/12 zero-defect validation report
- `textures/mercury_juggler_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PBR maps packed into the GLB
