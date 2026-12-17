# Bow Spectra (`prism_titan`) — Neon Vendor Sculpt Replacement

- **Cast ID / Root Node:** `prism_titan`
- **Display Name:** Bow Spectra
- **Gallery Source:** `#64` (`art-source/shelf-atlas/display-lab/casting/refs/prism_titan.jpg`)
- **Department / Placements:** Prism Play (`3` inspectable placements up to `1.635 m`)
- **Roster Note:** *"A slate giant bends a full spectrum across one raised knee"*
- **Study Tag:** `neon-vendor-sculpts`

---

## Summary Metrics (Fresh Reimported GLB Audit)

| Metric | Original (`collectibles.glb`) | Replacement (`prism_titan.glb`) | Delta |
|---|---:|---:|---|
| **Triangles (raw)** | 5,744 | **3,272** | **-43.04%** |
| **Raw glTF Vertices** | 6,669 | **6,641** *(1,734 welded)* | Clean flat rock bevels |
| **Connected Components / Assemblies** | 57 *(45 detached fragments)* | **1** *(51 solidly embedded shells)* | **0 floating parts** |
| **Welded Non-Manifold / Boundary Edges** | 216 NM / 216 B | **0 NM / 0 B** | **100% watertight** |
| **Same-Shell Self-Intersections** | — | **0 / 0** | Zero crossings |
| **Opposing Normals (Mean / Corner)** | 37.3% inward | **0 / 0** (`min_dot_corner = 0.2540`) | Clean outward |
| **UV Layers & Exact 2D Overlaps** | 0 UVs (`COLOR_0` only) | **1 UV0 · 0 overlaps · 0 OOB · 0 zero-area** | Full 1K PBR atlas |
| **Materials / Alpha Mode** | 1 vertex-color | **1 (`M_PrismTitan`) · `OPAQUE`** | 4×1024×1024 packed PNGs |
| **Dimensions (Blender X × Y × Z)** | `1.000 × 0.495 × 0.984` | **`0.992 × 0.439 × 1.000`** | Matched shelf footprint |
| **GLB File Size** | — | **2,819,928 bytes (2.69 MB)** | 4×1K PNG embedded |

---

## Sculpt & Material Design

1. **Flat-Topped Slate Anvil Head & Sleek Glowing Rainbow Visor (`anvil_head`, `head_visor`):** Wide chiseled flat-topped slate-stone disc head overhanging a recessed luminous 6-color horizontal spectrum visor (violet-left to red-right).
2. **Hulking Chiseled Granite-Slate Body & Dynamic Raised-Knee Stance:** Broad heroic torso with sculpted paired pectorals, boulder deltoids, upper-back lats, grounded `-X` leg with flat `Z_min == 0.0` 3-toed stone foot, and high-raised `+X` knee bracing directly beneath the bent spectrum apex.
3. **Luminous 6-Band Faceted Rainbow Spectrum Arch (`prism_arch`):** Chamfered rectangular swept crystal beam with vivid Red-Orange-Yellow-Green-Blue-Violet bands (outer convex Red to inner concave Violet) including banded square cut-end cross-sections, glossy glass finish (`roughness = 0.14`), and calibrated emissive glow (`Emission Strength = 1.45`).
4. **Massive Gripping Slate Fists (`fist_l_*`, `fist_r_*`):** Sculpted palms, 3 curled fingers, and opposing thumbs firmly gripping both lower-left and upper-right ends of the bent rainbow bar.
5. **Cream Woven Linen Forearm Wraps, Waist Sash & Draped Loincloth (`wrap_*`, `waist_sash_*`, `loincloth_*`):** Unbleached matte linen (`roughness 0.76–0.94`) providing crisp value separation against the weathered granite-slate limbs.
6. **Diagonal Leather Baldric, Framed Bronze Buckle & Back Crystal Rod (`baldric_*`, `crystal_rod`, `rod_collar`):** Stitched saddle-brown leather chest/back strap with a metallic tarnished-bronze buckle (`metallic = 0.84`) and an OPAQUE high-gloss silvery-glass cylinder rod holstered behind the left shoulder.

---

## Validation & Reproduction

All 12 zero-defect preflight checks (`preflight.json`) and `tools/check-sculpt.mjs` pass 100%:

```bash
# Rebuild GLB, 4x1K PBR textures, metrics.json, preflight.json, and proof_sheet.png
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/prism_titan/build_prism_titan.py

# Standalone checks
node tools/check-sculpt.mjs \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/prism_titan/prism_titan.glb

/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/prism_titan/prism_titan.glb \
  --model prism_titan --expected-assemblies 1
```

---

## Deliverables

- `prism_titan.glb` — Production OPAQUE glTF 2.0 binary (`M_PrismTitan`, 4×1024px packed PNGs)
- `build_prism_titan.py` — Deterministic Blender 5.3 `bpy` build, PBR texture painter, validator, and Cycles proof-sheet renderer
- `textures/` — `prism_titan_albedo.png`, `prism_titan_orm.png`, `prism_titan_normal.png`, `prism_titan_emissive.png` (4×1024×1024)
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Orig vs New)
- `metrics.json` — Complete reimported-GLB geometry, topology, UV, normal, and reduction metrics
- `preflight.json` — Raw `neon_preflight.py` 12-gate pass report
- `README.md` — Asset summary and reproduction notes
