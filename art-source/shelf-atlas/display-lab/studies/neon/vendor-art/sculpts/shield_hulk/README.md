# Bulwark Oom (`shield_hulk`) — Neon Low-Poly Save Sparky Sculpt

- **Gallery Source:** `#40` — **Bulwark Oom** (`Island Fort`, `scenery/loop.glb`, `4,077` raw tris, `0` glass nodes, `max_m: 0.421`)
- **Deliverable:** Single-draw-call, low-poly OPAQUE PBR glTF 2.0 binary (`shield_hulk.glb`) with packed `4 × 1024×1024` PNG textures (`6 px` UV gutter dilation).

## Key Verified Metrics

| Metric | Packed (`scenery/loop.glb`) | New Neon Sculpt (`shield_hulk.glb`) | Delta / Status |
| :--- | ---: | ---: | :--- |
| Triangles | `4,077` | **`2,784`** | **`-31.71%`** |
| Welded Vertices / Shells | — | `1,484` / `46` watertight shells | `0` open / `0` non-manifold / `0` inverted |
| Materials / Draw Calls | — | `1` (`M_ShieldHulk`, `OPAQUE`) | Single draw call |
| Embedded Textures | — | `4 × 1024×1024` PNG (Albedo, ORM, Normal, Emissive) | `6 px` UV gutter dilation |
| Dimensions (Blender XYZ) | `1.000 × 0.893 × 0.766` | `1.000 × 0.925 × 0.787` | `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` |
| GLB File Size | — | `3,323,748` bytes (`3.17 MiB`) | Self-contained GLB |
| `neon_preflight.py` | — | **`12 / 12 PASS`** | `contact_components = 1`, `uv_overlaps = 0` |
| `tools/check-sculpt.mjs` | — | **Exit `0` (PASS)** | Clean scene graph & attributes |
| `check-vendor-mesh.mjs` | — | **`PASS`** (`2784 triangles 46 outward shells`) | `0` inconsistent/same-direction cap or shell edges |

## Structural & Artistic Highlights

- **Twin Interlocking Granite Fortress Shields (`shield_l`, `shield_r`):** Watertight closed rock slabs (`make_slab`) sculpted with a jagged dovetail zigzag center shadow cleft, bold angled rock strata ledges, carved battle scars, towering horned battlement wings, and solid internal back overlap (`contact_components == 1`).
- **Peeking Face Alcove (`brow_ridge`, `fluted_jaw`, `eye_l/c/r`):** Craggy triangular overhanging rock brow shadowing **three bright glowing amber-gold eyes** (emissive iris core) perched directly above the broad glossy dark-bronze vertically fluted ribbed chin-jaw plate.
- **Fortress Carapace & Mossy Shoulders (`torso_boulder`, `shoulder_l/r`, `crest_0..3`, `flank_fin_l/r`, `rump_fin_l/r`):** Flat-faceted weathered charcoal-granite boulder mass draped with deep earthy forest-olive moss mats and towering jagged dorsal & flanking granite ridge fins.
- **Grounded Elephantine Stance (`leg_*`, `foot_*`, `toe_*`):** Four thick wrinkled pillar legs with flat-bottomed stone feet and 16 chunky blunt granite toes grounded squarely at `Z = 0.000`.
- **Cap & Plate Winding Audit:** Every lathed sole, toe cap, and closed shield/crest slab passes explicit positive-volume and outward cap/plate normal assertions (`min_dot_mean = 0.8536`, `min_dot_corner = 0.7295`, `0` opposing normals, `0` inverted shells, `0` inconsistent shared edges).

## Files

- `shield_hulk.glb` — Final normalized OPAQUE PBR GLB (`extras: {"model": "shield_hulk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`).
- `build_shield_hulk.py` — End-to-end headless Blender 5.3 builder, PBR painter, glTF exporter, preflight runner, and Cycles proof-sheet renderer.
- `proof_sheet.png` — 2×5 Cycles CPU (`Khronos PBR Neutral`, `#808080` studio) Color + Rec.709 Grayscale proof (`Gallery Ref | Matched 3/4 | Front (-Y) | Side/Back 3/4 | BOPIS Cart 2.0 m Packed vs New`).
- `preflight.json` — Full 12-gate `neon_preflight.py` verification report.
- `metrics.json` — Complete mesh, shell, UV, and comparison telemetry.
- `textures/` — Source `1024×1024` PNG PBR maps (`albedo`, `orm`, `normal`, `emissive`).

## Rebuild & Verify

```bash
/home/antigravity/.neon-tools/.venv/bin/python art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/shield_hulk/build_shield_hulk.py
node tools/check-sculpt.mjs art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/shield_hulk/shield_hulk.glb
/home/antigravity/.neon-tools/.venv/bin/python art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/shield_hulk/shield_hulk.glb --model shield_hulk --expected-assemblies 1
```
