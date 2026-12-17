# Redline Lurker (`redline_lurker`) — Neon Vendor Sculpt

- **Gallery Source:** `#102` · **Department:** Glitch · **Source Pack:** `scenery/loop.glb` (`2` placements up to `0.804 m`)
- **Deliverable GLB:** [`redline_lurker.glb`](./redline_lurker.glb) (`2,752` tris, `729 KB`, `1` OPAQUE PBR material `M_RedlineLurker`, `4 × 1024×1024` packed PNGs)

## Key Metrics & Comparison vs. Original

| Metric | Original (`loop.glb`) | New Neon Sculpt (`redline_lurker.glb`) |
| --- | --- | --- |
| Triangles | `8,711` | **`2,752`** (**`-68.41%`** raw reduction!) |
| Materials / Alpha Mode | Vertex-color only (`0` UVs, unlit flat-black back) | **`1` OPAQUE PBR (`M_RedlineLurker`)**, `4 × 1024×1024` PNGs |
| Dimensions (Blender W×D×H) | `1.000 × 0.515 × 0.857` | **`1.000 × 0.453 × 0.806`** (`Z_min = 0.0`, `max_extent = 1.0`) |
| Normals / Topology | Subdivided vertex-color strips | **`0` opposing normals (`min_dot_corner = 1.0`), `0` non-manifold/boundary edges, `0` inverted shells** |
| Contact Assemblies | Disconnected floating hands | **`1` connected contact assembly** (`56` watertight shells, `0` self-intersections) |
| UV Integrity | `0` UV layers | **`0` 2D overlaps, `0` OOB UVs, `0` zero-area UV tris** |
| Preflight (`neon_preflight.py` + `check-sculpt.mjs`) | N/A | **`12 / 12` PASS** (`all_passed: true`, exit `0`) |

## Sculpt & Material Design

1. **8-Sided Obsidian-Crimson Diamond Head:** Crisp flat-shaded faceted bipyramid with recessed 3D grinning mouth cavity, fine horizontal CRT red scanlines across dark metallic-obsidian panels (`metallic ~0.45`, `roughness ~0.34`), and razor-sleek 3D blazing neon-red wireframe ribs (split into 8 upper + 8 lower meridian spines + 3 horizontal trim rails) with full 360° wireframe detail around the back.
2. **4 Blazing Octagonal LED Eyes & 16 Blocky Glitch Teeth:** Four solid glowing scarlet-to-orange-red faceted LED eye pods set in sleek dark satin-metallic bezels, above 16 sculpted 3D beveled blocky neon-red teeth (8 upper, 8 lower) gleaming unobstructed inside the pitch-black mouth slot.
3. **2 Chunky 3-Clawed Glitch Hands & Angular Waveform Tethers:** Bold faceted 6-sided curved claws tapering to blazing neon-red razor tips grounded cleanly on `Z = 0.0`, linked cleanly to the lower-back diamond flanks via sleek angular redline glitch-waveform energy tethers (`expected_assemblies: 1`).

## Files

- [`redline_lurker.glb`](./redline_lurker.glb) — Final OPAQUE PBR GLB (`root: "redline_lurker"`, `extras: {"model": "redline_lurker", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`)
- [`build_redline_lurker.py`](./build_redline_lurker.py) — Deterministic Blender 5.3 `bpy` build, PBR texture painter, preflight runner, and proof-sheet renderer
- [`proof_sheet.png`](./proof_sheet.png) — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m)
- [`metrics.json`](./metrics.json) — Full reimported GLB geometry, topology, UV, and comparison metrics
- [`preflight.json`](./preflight.json) — `neon_preflight.py` 12/12 zero-defect validation report
- `textures/redline_lurker_{albedo,orm,normal,emissive}.png` — 4×1024×1024 PBR maps packed into the GLB
