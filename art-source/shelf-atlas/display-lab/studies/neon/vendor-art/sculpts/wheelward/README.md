# Wheelward (`wheelward`, Gallery `#298` — Optics)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`wheelward`** (**Wheelward**, Gallery Source `#298`, home: `optics`, `scenery/station.glb`, `max_m: 1.022`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`station.glb`) | New Replacement (`wheelward.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `5,381` | **`2,256`** | **`-58.07%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Wheelward`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,981,508` bytes (`2.84 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `8,567` | `3,602` / `1,274` (`77` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.828, 0.622, 1.000]` *(yawed)* | `[1.000, 0.131, 0.989]` *(canonical `-Y`)* | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Canonical `-Y`-facing (`+Z` glTF) 9-armed celestial astrolabe sun-wheel resting cleanly on `Z = 0.000`, centered around a serene cracked-porcelain Renaissance sun-face framed by a 9-lug notched antique-brass bezel, a twisted crimson-maroon fleshy tendon collar, two concentric tarnished-gold astrolabe rings braced by 9 radial spokes, and 9 radiating veined sculptural arms with open splayed palms cradling luminous iridescent rainbow spectral prism orbs.
- **Key Anatomy (`77` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Serene Porcelain Sun-Face & Brass Backing (`face_hub`):** Sculpted bi-convex medallion (`96` tris) with planar front sun-face UV mapping (`U ∈ [0.06, 0.50]`) featuring calm almond eyes with irises, dark pupils, upper/lower lids, arched eyebrows, sculpted nose-bridge shading, Mona-Lisa smiling lips, and perimeter-weighted reddish-brown porcelain crackle veins; rear hemisphere (`U ∈ [0.58, 0.94]`) finished as a tarnished antique-brass backing medallion.
  - **Notched Antique-Brass Bezel & 9 Gear-Lugs (`bezel_ring`, `lug_0..8`):** Concentric beveled metallic brass collar ringed by 9 radial gear teeth hugging the sun-face perimeter.
  - **Crimson-Maroon Viscera & Tendon Collar (`tendon_ring`):** Glossy organic crimson sinew ring nestled directly behind the bezel and anchoring the fleshy roots of all 9 radiating arms.
  - **Concentric Astrolabe Rings & 9 Radial Spokes (`outer_ring`, `mid_ring`, `spoke_0..8`):** Twin patinated antique-gold wheel rims joined by 9 stout radial brass spokes creating the open astrolabe window structure visible from both front and rear views.
  - **9 Radiating Veined Arms, 36 Splayed Fingers & 9 Rainbow Palm Orbs (`arm_0..8`, `finger_0..35`, `orb_0..8`):** Nine pale cracked-stone sculptural arms emerging from the crimson tendon collar and extending past the outer brass rim into open hands (`4` tapered splayed fingers per palm), each cradling an emissive full-spectrum iridescent rainbow prism orb with a pearlescent core.
- **Single OPAQUE PBR Material (`M_Wheelward`, `4 × 1024×1024` PNGs):**
  - Cracked antique ivory porcelain (`roughness 0.36–0.60`), patinated tarnished antique-gold brass (`metallic 0.66–0.94`, `roughness 0.18–0.62`), glossy crimson sinew (`roughness 0.18–0.52`), weathered crackle-veined pale arm stone/flesh, and emissive rainbow spectral prism palm orbs (`roughness 0.14`).
  - Deterministic disjoint UV atlas across all 77 shells with **`>=14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"wheelward"`, `extras: {"model": "wheelward", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS wheelward 2256 triangles 77 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 77 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.811027`, `min_dot_corner = 0.428331`, `0` degenerate faces).
   - `watertight_manifold`: `77` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`wheelward.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `5,381`-tri `station.glb` asset.

## Deliverables

- `wheelward.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_wheelward.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/wheelward_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
