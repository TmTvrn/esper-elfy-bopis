# Cindermaw (`magma_boulder`) — Neon Vendor Sculpt Replacement

- **Cast ID / Root Node:** `magma_boulder`
- **Display Name:** Cindermaw
- **Gallery Source:** `#8` (`art-source/shelf-atlas/display-lab/casting/refs/magma_boulder.jpg`)
- **Scale Tier / Department:** `mini` · Sky Forge (Frostfire display max `0.497 m`)
- **Roster Note:** *"A glowing orange grin cuts across a round lump of basalt"*
- **Study Tag:** `neon-vendor-sculpts`

---

## Summary Metrics (Fresh Reimported GLB Audit)

| Metric | Original (`station.glb`) | Replacement (`magma_boulder.glb`) | Delta |
|---|---:|---:|---|
| **Triangles (raw)** | 4,606 *(50% back-to-back dupes)* | **2,290** | **-50.28%** |
| **Unique Triangles** | 2,303 | **2,290** | Clean single-sided |
| **Raw glTF Vertices** | 2,805 | **5,078** *(1,237 welded)* | Crisp flat rock bevels |
| **Connected Components / Assemblies** | 73 *(41 detached fragments)* | **1** *(46 solidly embedded shells)* | **0 floating parts** |
| **Welded Non-Manifold / Boundary Edges** | 631 NM / 629 B | **0 NM / 0 B** | **100% watertight** |
| **Same-Shell Self-Intersections** | — | **0 / 0** | Zero crossings |
| **Opposing Normals (Mean / Corner)** | 50% inward | **0 / 0** (`min_dot_corner = 0.7227`) | Clean outward |
| **UV Layers & Exact 2D Overlaps** | 0 UVs (`COLOR_0` only) | **1 UV0 · 0 overlaps · 0 OOB · 0 zero-area** | Full 1K PBR atlas |
| **Materials / Alpha Mode** | 1 vertex-color | **1 (`M_MagmaBoulder`) · `OPAQUE`** | 4×1024×1024 packed PNGs |
| **Dimensions (Blender X × Y × Z)** | `0.922 × 0.863 × 1.000` | **`0.951 × 0.913 × 1.000`** | Matched shelf footprint |
| **GLB File Size** | — | **3,255,660 bytes (3.10 MB)** | 4×1K PNG embedded |

---

## Sculpt & Material Design

1. **Deep Recessed Molten-Furnace Core (`magma_core`, 528 tris):** Star-shaped radial faceted boulder core with a deeply sculpted `-Y` furnace mouth cavern (mathematically self-intersection free), grading from deep volcanic crimson-orange along the upper cavern arch to blazing molten amber-gold in the lower hearth.
2. **21 Spherical-Voronoi Basalt Armor Plates (`basalt_*`):** Hand-curated spherical Voronoi cells inset cleanly around the core to expose glowing magma fissures across the crown, cheeks, chin, flanks, and rear basalt mosaic — leaving the front grin wide open. Each plate is flat-shaded with chiseled off-center rock peaks, vesicular basalt grain/pitting, subtle dusty-ash edge wear, and warm scorched ember bounce along the fissure skirts.
3. **10 Broad Interlocking Basalt Fangs (`tooth_upper_0..4`, `tooth_lower_0..4`):** Chunky chiseled triangular rock fangs bridging the upper brow and lower underbite jaw across the glowing furnace opening.
4. **Dark Crusted Molten Lava Brow Apron & 9 Bulbous Drips (`lava_*`):** Smooth-shaded glossy vitreous lava (`roughness 0.16–0.36`) contrasting against matte basalt (`roughness 0.78–0.96`), transitioning from cooling dark mahogany-crimson crust on the brow to incandescent glowing tangerine droplet tips — including the iconic long left-cheek drip and central angry-V brow drip.
5. **Two Fierce Glowing Slanted Eyes (`eye_left`, `eye_right`):** Angled incandescent amber-gold furnace orbs nestled cleanly beneath the overhanging lava brow.
6. **Three Stocky Grounded Tripod Legs (`leg_fl`, `leg_fr`, `leg_bk`):** Flat-grounded (`Z_min == 0.0`) 7-sided chiseled basalt rock pillars embedded deeply into the boulder core (eliminating the detached floating legs of `station.glb`), painted with razor-sharp glowing Y-shaped lava fissures and carved normal-mapped crack bevels.

---

## Validation & Reproduction

All 12 zero-defect preflight checks (`preflight.json`) and `tools/check-sculpt.mjs` pass 100%:

```bash
# Rebuild GLB, 4x1K PBR textures, metrics.json, preflight.json, and proof_sheet.png
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/magma_boulder/build_magma_boulder.py

# Standalone checks
node tools/check-sculpt.mjs \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/magma_boulder/magma_boulder.glb

/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/magma_boulder/magma_boulder.glb \
  --model magma_boulder --expected-assemblies 1
```

---

## Deliverables

- `magma_boulder.glb` — Production OPAQUE glTF 2.0 binary (`M_MagmaBoulder`, 4×1024px packed PNGs)
- `build_magma_boulder.py` — Deterministic Blender 5.3 `bpy` build, PBR texture painter, validator, and Cycles proof-sheet renderer
- `textures/` — `magma_boulder_albedo.png`, `magma_boulder_orm.png`, `magma_boulder_normal.png`, `magma_boulder_emissive.png` (4×1024×1024)
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Orig vs New)
- `metrics.json` — Complete reimported-GLB geometry, topology, UV, normal, and reduction metrics
- `preflight.json` — Raw `neon_preflight.py` 12-gate pass report
- `README.md` — Asset summary and reproduction notes
