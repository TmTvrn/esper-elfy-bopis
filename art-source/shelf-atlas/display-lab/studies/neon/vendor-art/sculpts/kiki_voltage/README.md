# Kiki Voltage (`kiki_voltage`, Gallery #673) — Neon Vendor-Art Sculpt

Low-poly **single-draw-call OPAQUE PBR** replacement sculpt for **Kiki Voltage** (Gallery #673, home: `charms` / *Palace Charms • Jewel Stair*, collection: *Fashion Dolls*, shelf `max_m = 0.711`) replacing the `5,154`-triangle packed node in `scenery/attic.glb`.

## Visual & Silhouette Summary
- **Head, Face & Hair:** Electric lemon-yellow heart-shaped anime-imp head (`front_minus_y`) with a curved winking right eye (`-X`), huge sparkling electric-cyan left eye (`+X`) containing a glowing yellow lightning-bolt pupil, cheeky open pink smile with two tiny white fangs, spiky yellow-to-white anime bangs, and twin swept-back 2-toothed jagged yellow lightning fin-ears.
- **Signature Giant Lightning-Bolt Pigtails & Spark Arcs:** Twin oversized glowing yellow-to-white faceted zigzag lightning pigtails arching to `Z = 1.000` and spanning `X ∈ [-0.443, +0.443]`, connected via crackling yellow spark arcs leaping directly from her raised right V-peace fingertips.
- **Pop-Idol Outfit:** Deep glossy royal-purple patent-vinyl cropped puff-sleeve biker jacket with razor-thin electric-cyan piping worn open over a white bandeau crop-top and sunny yellow hourglass midriff, paired with a high-waisted 8-pleat ruffled glossy royal-purple miniskirt trimmed with an electric-cyan wavy hem.
- **Pose, Spring Tail & Boots:** White-gloved right hand flashing a 2-finger V-peace sign and left hand resting sassily on her hip (both with wide flared white wrist cuffs and glossy cyan button studs); iconic coiled yellow electric-cable spring tail ending in a glowing white 2-pronged forked spark tip; sheer dark-charcoal nylon tights in a playful one-legged heel-kick pose with glossy royal-purple patent ankle boots and crisp sculpted white wedge heels grounded at `Z_min = 0.000`.

## Technical Specs & Validation Results
- **Triangles:** **`1,994` tris** (**`-61.31%`** vs `5,154` raw `scenery/attic.glb` tris; `64` watertight outward-manifold shells forming `1` connected assembly)
- **Draw Calls / Materials:** `1` OPAQUE PBR material (`M_KikiVoltage`)
- **Packed Textures:** `4 × 1024×1024` PNGs (`albedo`, shared `orm` occlusion/roughness/metallic, `normal`, `emissive`) with `6px` UV gutter dilation and `>=14px` inter-island padding
- **Normalization & Contract:** Exact root node `kiki_voltage`, `extras: {"model": "kiki_voltage", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)
- **Validators:**
  1. `tools/check-sculpt.mjs` — **PASS (exit 0)**
  2. `check-vendor-mesh.mjs` — **`PASS kiki_voltage 1994 triangles 64 outward shells`** (0 inconsistent/open/non-manifold edges, 0 UV overlaps, 0 opposing normals)
  3. `neon_preflight.py --model kiki_voltage --expected-assemblies 1` — **12/12 PASS (`all_passed: true`)**

## Files
- `build_kiki_voltage.py` — Deterministic Blender 5.3 procedural geometry, PBR texture baker, GLB exporter, validator runner, and proof-sheet renderer
- `kiki_voltage.glb` — Final single-draw-call OPAQUE PBR glTF 2.0 binary
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale studio turnaround and BOPIS Cart 2.0m shelf pickup comparison
- `preflight.json` — Raw 12/12 PASS output from `neon_preflight.py`
- `metrics.json` — Reimported GLB metrics, shell breakdown, and triangle reduction summary
- `textures/kiki_voltage_{albedo,orm,normal,emissive}.png` — 1024×1024 packed PBR source maps
