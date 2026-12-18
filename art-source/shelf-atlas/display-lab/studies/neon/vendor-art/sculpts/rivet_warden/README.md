# Rivet Warden (`rivet_warden`) — Neon Low-Poly Save Sparky Sculpt

- **Gallery Source:** `#49` — **Rivet Warden** (`robotShop`, `scenery/station.glb`, `1,375` raw tris, `2` pickable placements, `max_m: 0.535`, `0` glass nodes)
- **Deliverable:** Single-draw-call, lean hard-surface OPAQUE PBR glTF 2.0 binary (`rivet_warden.glb`) with packed `4 × 1024×1024` PNG textures (`6 px` UV gutter dilation).

## Key Verified Metrics

| Metric | Packed (`scenery/station.glb`) | New Neon Sculpt (`rivet_warden.glb`) | Delta / Status |
| :--- | ---: | ---: | :--- |
| Triangles | `1,375` | **`1,792`** | Lean hard-surface fidelity upgrade (`+30.3%` vs raw, well within `1,400–2,400` target) |
| Welded Vertices / Shells | — | `1,000` / `52` watertight shells | `0` open / `0` non-manifold / `0` inverted |
| Materials / Draw Calls | — | `1` (`M_RivetWarden`, `OPAQUE`) | Single draw call |
| Embedded Textures | — | `4 × 1024×1024` PNG (Albedo, ORM, Normal, Emissive) | `6 px` UV gutter dilation |
| Dimensions (Blender XYZ) | `0.730 × 0.687 × 1.000` | `0.752 × 0.614 × 1.000` | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` |
| GLB File Size | — | `1,785,560` bytes (`1.70 MiB`) | Self-contained GLB |
| `neon_preflight.py` | — | **`12 / 12 PASS`** | `contact_components = 1`, `uv_overlaps = 0` |
| `tools/check-sculpt.mjs` | — | **Exit `0` (PASS)** | Clean scene graph & attributes |
| `check-vendor-mesh.mjs` | — | **`PASS`** (`1792 triangles 52 outward shells`) | `0` inconsistent/same-direction cap or shell edges |

## Structural & Artistic Highlights

- **Chamfered Octagonal Mech Chassis (`chassis_hull`, `top_hatch`, `handle_*`):** Watertight X-extruded beveled olive-drab armored hull with metallic edge-chip wear, safety-orange & charcoal diagonal hazard chin stripes, top orange-trimmed vent hatch, rear U-shaped steel lifting handle (`Z_max = 1.000`), and **6 flush 3D cream-tan diagonal flank stencil bars (`///`)**.
- **Glowing Cyclops Optic & Scowling Brow (`eye_bezel`, `eye_lens`, `eye_hood`):** Recessed dark-gunmetal optic collar housing a smooth glossy crimson-red emissive domed eye lens, hooded by a steeply slanted riveted olive-drab eyebrow plate.
- **Trapezoidal Slotted Mouth Grille (`grille_frame`, `grille_back`, `grille_bar_0..4`):** Warm brushed pewter-tan beveled trapezoidal frame with 5 real 3D vertical metallic grille bars over a deep recessed backing.
- **Twin Orange Weapon Pods & Hollow-Bore Blaster Cannons (`pod_l/r`, `barrel_l/r`, `rivet_0..13`):** Beveled hexagonal safety-orange shoulder housings (with 3 metallic hex rivets per side flank) mounting watertight recessed-bore dark-gunmetal hexagonal blaster barrels with cooling slots.
- **Reverse-Jointed Walker Legs & Grounded Stomper Feet (`hip_*`, `thigh_*`, `knee_*`, `shin_*`, `foot_*`, `heel_*`):** Angled gunmetal hips, olive/orange thighs, cylindrical gunmetal knee drums, reverse shins, and flat-bottomed armored stomper feet (chipped orange sloped toe-caps + rear stabilizer heels) planted squarely at `Z = 0.000`.
- **Cap & Shell Winding Audit:** Every flat sole, rivet cap, hollow-bore barrel, chamfered hull cap, and strut passes explicit positive-volume and outward cap normal assertions (`min_dot_mean = 0.9811`, `min_dot_corner = 0.9007`, `0` opposing normals, `0` inverted shells, `0` inconsistent shared edges).

## Files

- `rivet_warden.glb` — Final normalized OPAQUE PBR GLB (`extras: {"model": "rivet_warden", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`).
- `build_rivet_warden.py` — End-to-end headless Blender 5.3 builder, PBR painter, glTF exporter, 3-validator runner, and Cycles proof-sheet renderer.
- `proof_sheet.png` — 2×5 Cycles CPU (`Khronos PBR Neutral`, `#808080` studio) Color + Rec.709 Grayscale proof (`Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0 m Packed vs New`).
- `preflight.json` — Full 12-gate `neon_preflight.py` verification report.
- `metrics.json` — Complete mesh, shell, UV, and comparison telemetry.
- `textures/` — Source `1024×1024` PNG PBR maps (`albedo`, `orm`, `normal`, `emissive`).

## Rebuild & Verify

```bash
/home/antigravity/.neon-tools/.venv/bin/python art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rivet_warden/build_rivet_warden.py
node tools/check-sculpt.mjs art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rivet_warden/rivet_warden.glb
/home/antigravity/.neon-tools/.venv/bin/python art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/rivet_warden/rivet_warden.glb --model rivet_warden --expected-assemblies 1
```
