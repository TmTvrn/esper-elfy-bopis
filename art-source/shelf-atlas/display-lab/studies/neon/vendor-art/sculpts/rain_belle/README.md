# Pluvia Grey (`rain_belle`) — Low-Poly OPAQUE Sculpt

Clean, faithful, low-poly **Save Sparky** sculpt replacement for **Pluvia Grey (`rain_belle`)**, Gallery Source `#81`, Choir (`scenery/attic.glb`, up to `1.432 m`).

Replaces both `rain_belle` (`18,535` tris) and `rain_belle_shell` (`1,148` tris) — **`19,683` combined packed tris → `3,488` tris (`-82.3%` reduction)** — in a single watertight, zero-defect, 1-material OPAQUE GLB with 4×1K bespoke PBR textures.

---

## 1. Metrics & Optimization Summary

| Metric | Original Packed (`attic.glb`) | New Neon Sculpt (`rain_belle.glb`) | Delta |
| --- | --- | --- | --- |
| **Total Triangles** | `19,683` (`18,535` + `1,148` shell) | **`3,488`** | **`-82.3%`** (`5.64×` fewer) |
| **Materials / Alpha** | 2 (`OPAQUE` + translucent shell) | **1 (`M_RainBelle`, `OPAQUE`)** | Single draw call |
| **Textures** | Packed multi-mesh | **4 × 1024×1024 PNG** (Albedo, ORM, Normal, Emissive) | Packed in GLB + `textures/` |
| **Scene Graph** | 2 meshes (`rain_belle` + `rain_belle_shell`) | **1 scene / 1 node / 1 mesh** (`rain_belle`) | Exact engine contract |
| **Normalized Dims (`X × Y × Z`)** | `0.6790 × 0.3890 × 1.0000` | **`0.6375 × 0.4416 × 1.0000`** | Faithful footprint, `Z_min = 0.0` |
| **Contact Assemblies** | Multi-part floating shell | **`1` connected assembly** | Zero floating pieces |
| **GLB Size** | — | **`2.06 MB` (`2,062,120 B`)** | Uncompressed glTF 2.0 binary |

---

## 2. Iconic Visual & Structural Fidelity (`rain_belle.jpg`)

- **Expressive Face & Hair Framing:** Dusky lavender-slate skin (`#807894` base), sweeping dark storm-slate forelock covering her right eye, bold luminous icy-cyan left eye with winged black eyeliner, smoky plum eyeshadow, arched brow, and playful smirk — clearly legible in Color and Rec.709 Grayscale even at `2.0 m` BOPIS cart distance.
- **Billowing Cloud Hair & Storm-Cloud Crown Halo:** Flowing dark storm-slate swirling hair waves sweeping dramatically to viewer's left (`-X`) and anchored seamlessly into a fluffy dark cumulus storm-cloud crown halo (`Z ≈ 0.91–1.00`).
- **Webbed Storm-Sprite Fin-Ears:** Closed thick sculpted lavender-slate fin-ears with pale ribbed venation matching `rain_belle.jpg` and `attic.glb`.
- **Glossy Bright-Yellow Vinyl Raincoat:** Thick closed flared coat panels (`Left`, `Right`, `Back Cape`), draped hood/collar, left patch pocket, sleeves/cuffs, glossy wet-vinyl PBR roughness (`0.10–0.26`), and metallic silver snap buttons along the front placket.
- **Cable-Knit Sweater Dress, Tights & Boots:** Fitted hourglass charcoal cable-knit mini sweater dress with ribbed neckline & hem, black choker with silver raindrop pendant, gracefully crossed legs in matte charcoal tights, and chunky black lug-sole combat boots with bright yellow crisscrossed laces.
- **Connected 7-Raindrop Halo Ring (`expected_assemblies == 1`):** Raised left pointing hand (`+X`, black-manicured index fingertip) anchors an ultra-delicate silver-mist halo ring threading all **7 gleaming liquid-glass crystal teardrop raindrops** (`alphaMode == OPAQUE`, high-contrast dark refractive core + white Fresnel catchlights).

---

## 3. Preflight Verification (12/12 Zero-Defect Gates PASS)

1. `node tools/check-sculpt.mjs rain_belle.glb` — **EXIT 0** (`3,488` triangles, `2,953` vertices/normals/UV0, `4` embedded 1024×1024 PNGs).
2. `neon_preflight.py rain_belle.glb --model rain_belle --expected-assemblies 1` — **`all_passed: true` (12/12 PASS)**:
   - Exact root node name: `"rain_belle"`
   - Exact extras: `{"model": "rain_belle", "study": "neon-vendor-sculpts", "expected_assemblies": 1, "replaces_transparent_shell": true, "replaces_shell_id": "rain_belle_shell"}`
   - Scene hygiene: `1 scene / 1 node / 1 mesh / 1 material`, identity transform, `OPAQUE` only
   - Normalization: `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
   - Normals: `0` opposing mean normals, `0` opposing corner normals, `0` degenerate faces
   - Welded (`1e-5`) topology: `0` non-manifold edges, `0` boundary edges, `0` inverted shells (`55` watertight shells)
   - Self-intersections: `0` same-shell non-adjacent, `0` same-shell shared-1-vertex
   - Assemblies: `1 / 1` connected contact component
   - UVs: `0` exact 2D overlaps, `0` OOB, `0` zero-area triangles

---

## 4. Deliverable Index

| File | Description |
| --- | --- |
| [`rain_belle.glb`](rain_belle.glb) | Engine-ready low-poly OPAQUE glTF 2.0 binary (`3,488` tris, 1 material, 4 packed 1K PNGs) |
| [`build_rain_belle.py`](build_rain_belle.py) | Reproducible Blender 5.3 (`bpy`) sculpt, 1K PBR painter, exporter, preflight runner & proof renderer |
| [`proof_sheet.png`](proof_sheet.png) | 2×5 Color + Rec.709 Grayscale proof sheet (Gallery Ref \| Portrait 3/4 \| Front \| Back/Side \| BOPIS Cart 2.0m) |
| [`metrics.json`](metrics.json) | Re-imported GLB metrics, shell summary, and comparison vs `attic.glb` original |
| [`preflight.json`](preflight.json) | Full 12-gate `neon_preflight.py` zero-defect audit output |
| [`textures/`](textures/) | 4×1024×1024 PNGs (`rain_belle_albedo.png`, `rain_belle_orm.png`, `rain_belle_normal.png`, `rain_belle_emissive.png`) |
