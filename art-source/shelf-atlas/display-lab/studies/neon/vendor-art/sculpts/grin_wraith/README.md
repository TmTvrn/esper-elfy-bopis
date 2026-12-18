# Clasp Umber (`grin_wraith`) — Neon Vendor-Art Sculpt

- **Gallery Source:** `#66` (`Marionettes`)
- **Source Scenery Pack:** `art-source/shelf-atlas/display-lab/scenery/attic.glb` (up to `0.832 m`)
- **Replacement GLB:** [`grin_wraith.glb`](./grin_wraith.glb) (`1,836,012` bytes / `~1.75 MB`)
- **Build Script:** [`build_grin_wraith.py`](./build_grin_wraith.py)
- **Proof Sheet:** [`proof_sheet.png`](./proof_sheet.png) (Color + Rec.709 Grayscale, Cycles CPU · Khronos PBR Neutral)

## Key Metrics (Re-imported GLB)

| Metric | Original (`attic.glb`) | New Sculpt (`grin_wraith.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `10,707` | **`3,630`** | **`-66.10%` (`-7,077` tris)** |
| Raw / Welded (`1e-5`) Vertices | `9,673` | `3,441` / `1,925` | — |
| Connected Watertight Shells / Contact Assemblies | — | `58` shells / **`1`** solid assembly | — |
| Dimensions (Blender XYZ, `max_extent == 1.0`) | `1.0000 × 0.3767 × 0.8750` | **`1.0000 × 0.3392 × 0.8684`** | Matched footprint & shelf pose |
| Materials / Alpha Mode | `1` (`Material_0`) | **`1` OPAQUE PBR (`M_GrinWraith`)** | `alphaMode == OPAQUE` |
| Embedded Textures | — | `4 × 1024×1024` PNG (`albedo`, `orm`, `normal`, `emissive`) | Packed in GLB |

## Sculpt & Material Fidelity

- **Crooked Gooseneck & Iconic Grinning Head:** Smooth tilted ochre marionette sphere on a graceful S-curved gooseneck ringed with twin matte charcoal bands, featuring two proud sculpted cream-white cartoon eyeballs with pinpoint pupils, dark arched eyebrows, freckles, and an ear-to-ear ivory-toothed grin.
- **Pleated Ochre Shroud & Clasped Hands ("Clasp Umber"):** Tapered folded amber-ochre cloth cone grounded cleanly on `Z = 0.0` with three layered diagonal drapery pleats, slender bony ochre arms bending at sharp elbows to interlaced clasped hands at chest center, and a dark wrist cord suspending a weathered brushed-steel rectangular dog-tag (`metallic = 0.88`, `roughness = 0.28`).
- **High-Collared Tattered Cloak:** Thick, watertight dual-sided curved cape assembly (upturned collar, billowing back cape, flared left/right wings, and shoulder mantles) pairing dark weathered charcoal outer fabric with deep royal-violet/magenta velvet inner lining and sculpted tattered hem points.
- **Five Glowing-Rimmed Shadow-Claw Arms:** Three reaching shadow arms on viewer's left (`-X`) and two on viewer's right (`+X`), anchored solidly into the back cape with meaty palms and 20 splayed curved talons — deep velvety violet-black cores outlined with crisp emissive electric-purple rim aura while remaining 100% `OPAQUE` PBR.

## Validation Gates (`12 / 12 PASS`)

- `node tools/check-sculpt.mjs`: **PASS (exit 0)**
- `neon_preflight.py --model grin_wraith --expected-assemblies 1`: **`all_passed: true` (12 / 12 PASS)**
  - Root node `"grin_wraith"`, `extras: {"model": "grin_wraith", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
  - Clean scene graph (`1` scene / `1` node / `1` mesh / `1` material, identity transform), `alphaMode: ["OPAQUE"]`
  - `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
  - Zero opposing normals (`opposing_mean_vn: 0`, `opposing_any_corner: 0`, `min_dot_corner: 0.0817`, `degenerate_faces: 0`)
  - Watertight manifold (`non_manifold_edges: 0`, `boundary_edges: 0`, `inverted_shells: 0`)
  - Zero same-shell self-intersections (`0 / 0`), `contact_components: 1`
  - Clean UVs (`exact_2d_overlaps: 0`, `oob_uvs: 0`, `zero_area_uv_tris: 0`)
