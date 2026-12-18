# Boss Glower (`boss_glower`, Gallery `#576` — Pit)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`boss_glower`** (**Boss Glower**, Gallery Source `#576`, home: `pit`, `scenery/station.glb`, `max_m: 0.506`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`boss_glower.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `4,784` | **`1,942`** | **`-59.41%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_BossGlower`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`1,505,156` bytes (`1.44 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | — | `2,480` / `1,055` (`46` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[1.000, 0.723, 0.901]` | `[0.963, 0.665, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Broad-shouldered dark basalt pit-boss brawler facing straight `-Y` (`+Z` glTF) with massive crossed granite arms, steel finger rings, yellow knotted bandana headband, glowing red furrowed eyes, protruding jagged underbite tusks, dark high-collared cape with golden interior lining, and twin floating crimson slit-pupil emblem eyes anchored into a single connected assembly on discreet dark struts.
- **Single OPAQUE PBR Material (`M_BossGlower`, `4 × 1024×1024` PNGs):**
  - Chiseled dark charcoal-slate stone skin, woven golden-yellow bandana & cape lining, matte soot-slate cape exterior, brushed metallic steel knuckle rings, ivory fangs/claws, and emissive glowing crimson eyes.
  - Deterministic disjoint UV atlas across all 46 watertight shells with `6px` UV gutter dilation (`0` overlaps, `0` OOB).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"boss_glower"`, `extras: {"model": "boss_glower", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` `OPAQUE` material, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS boss_glower 1942 triangles 46 outward shells`** (`0` inconsistent/open/non-manifold edges).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):** Zero opposing normals, zero same-shell crossings, `contact_components = 1 / 1`, clean UVs.
4. **Visual QA (`proof_sheet.png`):** Verified in Color & Rec.709 Grayscale across Gallery Ref (`boss_glower.jpg`), Matched 3/4, Front (`-Y`), Back/Side 3/4, and BOPIS Cart side-by-side vs original `4,784`-tri `station.glb` asset.

## Deliverables

- `boss_glower.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_boss_glower.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/boss_glower_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
