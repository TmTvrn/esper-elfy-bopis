# Isolde Coldfire (`frost_puff`) — Neon Vendor Sculpt Replacement

- **Cast ID / Root Node:** `frost_puff`
- **Display Name:** Isolde Coldfire
- **Gallery Source:** `#77` (`art-source/shelf-atlas/display-lab/casting/refs/frost_puff.jpg`)
- **Department / Placements:** Frost / Frostbound (`4` pickable placements up to `1.294 m`)
- **Roster Note:** *"Mittens dangle beside an ice flame and a quilted white coat"*
- **Study Tag:** `neon-vendor-sculpts`

---

## Summary Metrics (Fresh Reimported GLB Audit)

| Metric | Original (`collectibles.glb`) | Replacement (`frost_puff.glb`) | Delta |
|---|---:|---:|---|
| **Triangles (raw)** | 5,475 | **3,276** | **-40.16%** |
| **Raw glTF Vertices** | 6,656 | **4,014** *(1,746 welded)* | Clean smooth surfaces |
| **Connected Components / Assemblies** | 84 *(66 detached fragments)* | **1** *(55 solidly embedded shells)* | **0 floating parts** |
| **Welded Non-Manifold / Boundary Edges** | 763 NM / 763 B | **0 NM / 0 B** | **100% watertight** |
| **Same-Shell Self-Intersections** | — | **0 / 0** | Zero crossings |
| **Opposing Normals (Mean / Corner)** | 29.8% inward | **0 / 0** (`min_dot_corner = 0.6310`) | Clean outward |
| **UV Layers & Exact 2D Overlaps** | 0 UVs (`COLOR_0` only) | **1 UV0 · 0 overlaps · 0 OOB · 0 zero-area** | Full 1K PBR atlas |
| **Materials / Alpha Mode** | 1 vertex-color | **1 (`M_FrostPuff`) · `OPAQUE`** | 4×1024×1024 packed PNGs |
| **Dimensions (Blender X × Y × Z)** | `0.659 × 0.357 × 1.000` | **`0.671 × 0.351 × 1.000`** | Matched shelf footprint |
| **GLB File Size** | — | **3,195,408 bytes (3.05 MB)** | 4×1K PNG embedded |

---

## Sculpt & Material Design

1. **Frost-Blue Face, Starry Ice Eyes & Sweeping Ice-Flame Hair (`head`, `eye_*`, `lips`, `hair_lock_*`):** Luminous frosted sky-blue skin with delicate sparkling flecks, vivid rosy-violet blush cheeks, glossy starry pale-ice eyes with dark lash framing, pursed sapphire "ooh" lips, and 8 sweeping crystalline sapphire-to-diamond flame hair locks.
2. **Hero Crystalline Blue Ice Flame (`ice_flame_0..4`):** Five sinuous faceted electric-sapphire-to-diamond-white flame spires leaping from her upturned left palm (`-X`), all solidly rooted into the palm base for `contact_components == 1` with luminous cool-cyan emissive glow.
3. **Flared Diamond-Quilted White Capelet, Lush Faux-Fur Collar & 3 Rose-Copper Toggles (`capelet`, `fur_collar`, `toggle_*`):** Pearlescent satin puffer capelet (`roughness 0.26–0.46`) with crisp normal-mapped diamond quilting, front center split, matte hem trim, fluffy matte white faux-fur collar (`roughness 0.90`), and 3 warm metallic rose-copper toggles (`metallic = 0.88`).
4. **Two Dangling Cream Cable-Knit Mittens (`cord_*`, `mitten_*`):** Plump diamond/ribbed knit mittens with thumbs suspended cleanly on wrist cords from both sides (zero floating shells).
5. **Curvy Heather-Lavender Cable-Knit Leggings (`pelvis_knit`, `leg_knit_*`):** Voluptuous crossed-ankle silhouette with crisp braided cable-knit normal relief and matte wool roughness (`0.80–0.96`).
6. **Chunky Glossy White Platform Snow Boots & Icy Crystal Tread (`boot_*`, `*_spike_*`):** Satin-gloss white winter boots (`roughness 0.28`) grounded strictly flat at `Z_min == 0.0` with 10 glinting faceted icy-blue crystal crampon spikes around the lower platform tread.

---

## Validation & Reproduction

All 12 zero-defect preflight checks (`preflight.json`) and `tools/check-sculpt.mjs` pass 100%:

```bash
# Rebuild GLB, 4x1K PBR textures, metrics.json, preflight.json, and proof_sheet.png
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/frost_puff/build_frost_puff.py

# Standalone checks
node tools/check-sculpt.mjs \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/frost_puff/frost_puff.glb

/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/frost_puff/frost_puff.glb \
  --model frost_puff --expected-assemblies 1
```

---

## Deliverables

- `frost_puff.glb` — Production OPAQUE glTF 2.0 binary (`M_FrostPuff`, 4×1024px packed PNGs)
- `build_frost_puff.py` — Deterministic Blender 5.3 `bpy` build, PBR texture painter, validator, and Cycles proof-sheet renderer
- `textures/` — `frost_puff_albedo.png`, `frost_puff_orm.png`, `frost_puff_normal.png`, `frost_puff_emissive.png` (4×1024×1024)
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Orig vs New)
- `metrics.json` — Complete reimported-GLB geometry, topology, UV, normal, and reduction metrics
- `preflight.json` — Raw `neon_preflight.py` 12-gate pass report
- `README.md` — Asset summary and reproduction notes
