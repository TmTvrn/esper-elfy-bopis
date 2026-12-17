# Gemini Rakk (`tail_twins`) — Low-Poly OPAQUE Sculpt

Clean, faithful, low-poly **Save Sparky** sculpt replacement for **Gemini Rakk (`tail_twins`)**, Gallery Source `#42`, Two Player / Island-Gamepad (`scenery/loop.glb`, up to `0.818 m`).

Reduces **`13,431` packed inventory tris (`13,303` in `loop.glb`) → `3,608` tris (`-73.1%` reduction)** in a single watertight, zero-defect, 1-material OPAQUE GLB with 4×1K bespoke PBR textures — *"One tail connects two opposing figures in red and jade player colors."*

---

## 1. Metrics & Optimization Summary

| Metric | Original Packed (`loop.glb`) | New Neon Sculpt (`tail_twins.glb`) | Delta |
| --- | --- | --- | --- |
| **Total Triangles** | `13,431` packed (`13,303` mesh) | **`3,608`** | **`-73.1%`** (`3.72×` fewer) |
| **Materials / Alpha** | 1 (`Material_0`) | **1 (`M_TailTwins`, `OPAQUE`)** | Single draw call |
| **Textures** | Packed | **4 × 1024×1024 PNG** (Albedo, ORM, Normal, Emissive) | Packed in GLB + `textures/` |
| **Scene Graph** | 1 node | **1 scene / 1 node / 1 mesh** (`tail_twins`) | Exact engine contract |
| **Normalized Dims (`X × Y × Z`)** | `1.0000 × 0.6711 × 0.9964` | **`1.0000 × 0.5094 × 0.9182`** | Faithful wide two-player stance, `Z_min = 0.0` |
| **Contact Assemblies** | 1 | **`1` connected assembly** | Shared scaled tail bridges both pelvises |
| **GLB Size** | — | **`2.72 MB` (`2,720,024 B`)** | Uncompressed glTF 2.0 binary |

---

## 2. Iconic Visual & Structural Fidelity (`tail_twins.jpg`)

- **Opposing Two-Player Palette & Stance:** Left Player-1 twin (`-X`) in rich **Crimson Red** with glowing **golden-amber** eyes/energy runes; Right Player-2 twin (`+X`) in vibrant **Jade Green** with glowing **electric-chartreuse** eyes/energy runes — posed at `±56°` outward-forward combat lunges so both alien masks, harnesses, and crests read clearly from front and BOPIS cart viewpoints.
- **Continuous Shared Gradient Scaled Tail:** One muscular, gently dipping segmented tail bridges both twins' pelvises with a smooth **Crimson Red → Warm Bronze-Olive → Vibrant Jade Green** scale transition, naturally guaranteeing `contact_components == 1`.
- **Swept 4-Blade Crest Plumes & Narrow Mask-Jaws:** Each twin features 4 broad backward-sweeping curved crest blades, a narrow pointed alien mask-head with glowing forehead teardrop sigil, serrated vertical jaw slit, and two bright emissive alien eyes.
- **Burnished-Bronze Metallic Harnesses:** Crossed chest straps, circular chest medallions, waist belts, thigh straps, wrist bracers, and ankle rings authored with high metallic PBR contrast (`metallic = 0.86`, `roughness = 0.22–0.42`).
- **Dynamic Clawed Limbs:** Reaching clawed hands and digitigrade legs with angular knee armor plates and 24 dark tempered steel-bronze talons, grounded cleanly at `Z_min = 0.0`.

---

## 3. Preflight Verification (12/12 Zero-Defect Gates PASS)

1. `node tools/check-sculpt.mjs tail_twins.glb` — **EXIT 0** (`3,608` triangles, `2,962` positions/normals/UV0, `4` embedded 1024×1024 PNGs).
2. `neon_preflight.py tail_twins.glb --model tail_twins --expected-assemblies 1` — **`all_passed: true` (12/12 PASS)**:
   - Exact root node name: `"tail_twins"`
   - Exact extras: `{"model": "tail_twins", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - Scene hygiene: `1 scene / 1 node / 1 mesh / 1 material`, identity transform, `OPAQUE` only
   - Normalization: `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
   - Normals: `0` opposing mean normals, `0` opposing corner normals, `0` degenerate faces
   - Welded (`1e-5`) topology: `0` non-manifold edges, `0` boundary edges, `0` inverted shells (`85` watertight shells)
   - Self-intersections: `0` same-shell non-adjacent, `0` same-shell shared-1-vertex
   - Assemblies: `1 / 1` connected contact component
   - UVs: `0` exact 2D overlaps, `0` OOB, `0` zero-area triangles

---

## 4. Deliverable Index

| File | Description |
| --- | --- |
| [`tail_twins.glb`](tail_twins.glb) | Engine-ready low-poly OPAQUE glTF 2.0 binary (`3,608` tris, 1 material, 4 packed 1K PNGs) |
| [`build_tail_twins.py`](build_tail_twins.py) | Reproducible Blender 5.3 (`bpy`) sculpt, 1K PBR painter, exporter, preflight runner & proof renderer |
| [`proof_sheet.png`](proof_sheet.png) | 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref \| Portrait 3/4 \| Front \| Back/Side \| BOPIS Cart 2.0m) |
| [`metrics.json`](metrics.json) | Re-imported GLB metrics, shell summary, and comparison vs `loop.glb` original |
| [`preflight.json`](preflight.json) | Full 12-gate `neon_preflight.py` zero-defect audit output |
| [`textures/`](textures/) | 4×1024×1024 PNGs (`tail_twins_albedo.png`, `tail_twins_orm.png`, `tail_twins_normal.png`, `tail_twins_emissive.png`) |
