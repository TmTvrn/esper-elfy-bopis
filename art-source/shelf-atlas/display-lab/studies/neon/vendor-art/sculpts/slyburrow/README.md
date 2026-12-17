# Slyburrow (`slyburrow`) — Neon Low-Poly Save Sparky Sculpt

- **Gallery Source:** `#197` — **Slyburrow** (`marionettes`, `scenery/attic.glb`, `2,989` raw tris, `max_m: 0.617`, `0` glass nodes)
- **Deliverable:** Single-draw-call, low-poly OPAQUE PBR glTF 2.0 binary (`slyburrow.glb`) with packed `4 × 1024×1024` PNG textures (`6 px` UV gutter dilation).

## Key Verified Metrics

| Metric | Packed (`scenery/attic.glb`) | New Neon Sculpt (`slyburrow.glb`) | Delta / Status |
| :--- | ---: | ---: | :--- |
| Triangles | `2,989` | **`2,386`** | **`-20.17%`** |
| Welded Vertices / Shells | — | `1,281` / `44` watertight shells | `0` open / `0` non-manifold / `0` inverted |
| Materials / Draw Calls | — | `1` (`M_Slyburrow`, `OPAQUE`) | Single draw call |
| Embedded Textures | — | `4 × 1024×1024` PNG (Albedo, ORM, Normal, Emissive) | `6 px` UV gutter dilation |
| Dimensions (Blender XYZ) | `0.684 × 0.526 × 1.000` | `0.515 × 0.551 × 1.000` | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` |
| GLB File Size | — | `2,172,680` bytes (`2.07 MiB`) | Self-contained GLB |
| `neon_preflight.py` | — | **`12 / 12 PASS`** | `contact_components = 1`, `uv_overlaps = 0` |
| `tools/check-sculpt.mjs` | — | **Exit `0` (PASS)** | Clean scene graph & attributes |
| `check-vendor-mesh.mjs` | — | **`PASS`** (`2386 triangles 44 outward shells`) | `0` inconsistent/same-direction cap or shell edges |

## Structural & Artistic Highlights

- **Hunched Victorian Waistcoat Silhouette (`vest_body`, `pelvis_base`, `collar_r/l`, `btn_0..2`, `watch_chain`):** Forward-tilted fine olive-ochre tweed tartan plaid waistcoat with cream pointed shirt collar lapels, 3 antique brass buttons seated directly on the front placket, and a curved brass pocket-watch chain.
- **Expressive Marionette Head & Bowler Hat (`head_skull`, `snout_tip`, `eye_r/l`, `lid_r/l`, `hat_brim`, `hat_crown`):** Angular stylized wedge skull with sleek parchment-to-rosy pointed snout, wide upturned sly smirk, half-lidded scheming golden-yellow eyes, and a jaunty dark charcoal-brown felt bowler derby hat with burnt-rust ribbon band (`Z_max = 1.000`).
- **Slender Hanging Lop Ears (`ear_r`, `ear_l`):** Watertight curved teardrop ear slabs (`make_slab`) draping cleanly past the waist with warm dusty rose-pink inner ear skin framed by tan-brown fur edges and pale cream tips, leaving the plaid waistcoat and pocket chain cleanly readable.
- **Expressive Marionette Pose (`arm_r_*`, `hand_r_*`, `arm_l_*`, `hand_l_*`, `thigh_*`, `shin_*`, `foot_*`, `toe_*`):** Gangly right arm hanging loose with a 4-digit skeletal hand, bent thinking left arm stroking the chin, and bent-knee spindly legs planted on broad flat-bottomed 3-toed burrow feet grounded squarely at `Z = 0.000`.
- **Cap & Shell Winding Audit:** Every flat sole, toe bottom, bowler brim/crown, button cap, and curved lop-ear slab passes explicit positive-volume and outward cap normal assertions (`min_dot_mean = 0.8116`, `min_dot_corner = 0.5416`, `0` opposing normals, `0` inverted shells, `0` inconsistent shared edges).

## Files

- `slyburrow.glb` — Final normalized OPAQUE PBR GLB (`extras: {"model": "slyburrow", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`).
- `build_slyburrow.py` — End-to-end headless Blender 5.3 builder, PBR painter, glTF exporter, 3-validator runner, and Cycles proof-sheet renderer.
- `proof_sheet.png` — 2×5 Cycles CPU (`Khronos PBR Neutral`, `#808080` studio) Color + Rec.709 Grayscale proof (`Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0 m Packed vs New`).
- `preflight.json` — Full 12-gate `neon_preflight.py` verification report.
- `metrics.json` — Complete mesh, shell, UV, and comparison telemetry.
- `textures/` — Source `1024×1024` PNG PBR maps (`albedo`, `orm`, `normal`, `emissive`).

## Rebuild & Verify

```bash
/home/antigravity/.neon-tools/.venv/bin/python art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/slyburrow/build_slyburrow.py
node tools/check-sculpt.mjs art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/slyburrow/slyburrow.glb
/home/antigravity/.neon-tools/.venv/bin/python art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/slyburrow/slyburrow.glb --model slyburrow --expected-assemblies 1
```
