# Scrapjaw (`scrapjaw`) — Neon Vendor Low-Poly Replacement Sculpt

- **Display Name:** Scrapjaw
- **Gallery Source:** `#72` (`casting/refs/scrapjaw.jpg`)
- **Home / Category:** `pit` (`scenery/station.glb`, `max_m: 0.504`, `glass_nodes: 0`)
- **Study:** `neon-vendor-sculpts`
- **Root Node / Extras:** `scrapjaw` (`{"model": "scrapjaw", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)

## Geometry & Optimization Metrics (Re-Imported GLB)

| Metric | Original (`station.glb` / Raw) | New Replacement (`scrapjaw.glb`) | Delta |
| --- | ---: | ---: | ---: |
| Triangles | `4,020` raw (`4,018` packed) | **`2,536`** | **`-36.92%`** (`-1,484` tris) |
| Draw Calls / Materials | Multi-part packed | **`1` OPAQUE PBR (`M_Scrapjaw`)** | Single draw call |
| Connected Contact Assemblies | `1` | **`1`** | Matches |
| Welded Watertight Shells (`1e-5`) | — | **`29` outward shells** (`0` inverted, `0` non-manifold, `0` boundary) | 100% manifold |
| Normals (`min_dot_corner` / `min_dot_mean`) | — | **`0.723749` / `0.877965`** (`0` opposing, `0` degenerate) | Clean outward |
| Self-Intersections (`non_adj` / `shared1v`) | — | **`0 / 0`** | Zero crossings |
| UVs (`overlaps` / `oob` / `zero_area`) | — | **`0 / 0 / 0`** (`6px` verified gutter dilation) | Zero seam bleed |
| Normalized Bounds (Blender XYZ) | `0.9154 × 0.9154 × 1.0000` | **`0.98694 × 0.98694 × 1.00000`** (`Z_min = 0.0`) | Matches `+45°` shelf yaw |
| GLB File Size | — | **`1,754,212` bytes (`1.67 MB`)** | `4×1024×1024` packed PNGs |

## Material & Silhouette Notes

- **Barrel Chassis & Armor:** Ribbed weathered rust-crimson riveted steel oil drum with gunmetal hoop bands, weathered yellow hazard side stripe, bolted steel side patches, and recessed rear drum bolts.
- **Face & Scrap Jaw:** Recessed dark furnace maw framed by a curved battered steel underbite jaw bumper with 5 chunky flat-faceted steel square teeth, angry V-angled red sheet-metal brows, and mismatched glowing headlights (cool white spiderweb-cracked left lens, warm fluted amber right lens).
- **Industrial Hardware & Drivetrain:** Twin upward-kinked metallic exhaust stacks with dark iron collars, dual-strut tattered mustard-yellow rear spoiler banner, oversized 14-lug flat-faceted rear tractor wheels, medium mid-axle steel wheels, and a small front caster wheel with fork and stem — all grounded cleanly on `Z = 0.0` as one connected assembly and baked with `station.glb`'s exact `+45.0°` Z shelf yaw.
- **No Transparent Shell:** Verified `0` `scrapjaw_shell` nodes in `scenery/station.glb`.

## Validation Suite (100% PASS)

1. **`node tools/check-sculpt.mjs`**: **Exit `0`** — `2536 triangles, 5103 positions, 5103 normals, 5103 UV0`, `4 embedded images 1024×1024`.
2. **`neon_preflight.py`**: **`12/12` PASS** (`all_passed: true`) — recorded in `preflight.json`.
3. **Astra `check-vendor-mesh.mjs`**: **`PASS scrapjaw 2536 triangles 29 outward shells`** (`0` inconsistent/same-direction cap or shell edges).

## Deliverables

- `build_scrapjaw.py` — Reproducible Blender 5.3 (`bpy`) + NumPy/PIL generator & Cycles CPU proof-sheet renderer
- `scrapjaw.glb` — Final single-draw-call OPAQUE PBR glTF Binary
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio comparison sheet (Gallery Ref | Matched 3/4 | Face Head-On | Turned Rear/Side 3/4 | BOPIS Cart 2.0m vs Original)
- `metrics.json` — Re-imported GLB geometry, UV, topology, and per-shell summary metrics
- `preflight.json` — Full 12-gate `neon_preflight.py` report
- `textures/scrapjaw_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PBR texture maps (`6px` gutter dilation)
