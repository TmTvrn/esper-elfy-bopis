# Tonguesling (`tonguesling`, Gallery `#266` — Ring)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`tonguesling`** (**Tonguesling**, Gallery Source `#266`, home: `ring`, `scenery/loop.glb`, `max_m: 0.735`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`tonguesling.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `3,496` | **`1,584`** | **`-54.69%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Tonguesling`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,676,148` bytes (`2.55 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `4,293` | `3,758` / `876` (`42` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.764, 0.690, 1.000]` | `[0.796, 0.713, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Squat flat-faceted quadruped toad creature facing straight `-Y` (`+Z` glTF), planted low on four stubby legs with raspberry-pink webbed feet and twelve flat-soled bone-ivory claws resting strictly on `Z = 0.000`, wearing a wide manic grin with bulging cartoon pie-cut eyes, bright pink cheek spirals, spotted pink-and-yellow head warts, and a massive yellow-spotted berry-crimson tongue coiling 1.5 turns around its belly before soaring overhead to `Z = 1.000` into a jagged acid-yellow barbed spearhead — closely matching the `[0.764, 0.690, 1.000]` shelf footprint of `scenery/loop.glb`.
- **Key Anatomy (`42` Watertight Outward Faceted Shells, `1` Connected Contact Assembly):**
  - **Squat Toad Body (`body_core`):** Plump dusty mauve-taupe low-poly body (`U = 0.50` dead-center `-Y`) featuring twin bright magenta-pink cheek spirals flanking the mouth and dripping acid-yellow belly goo streaks.
  - **Cartoon Pie-Cut Eyes & Raspberry Eyelids (`eye_r/l`, `eyelid_r/l`):** Twin bulging warm cream-ivory eyeballs with glossy black pie-cut pupils framed beneath thick raspberry-pink arched eyelid rims.
  - **Wide-Open Grinning Maw (`mouth_cavity`, `lip_upper`, `lip_lower`, `teeth_upper`, `tooth_r/l`):** Thick raspberry-pink lips with subtle nose-bridge nostrils framing a deep dark mouth cavity, five blocky weathered ivory upper teeth, and twin lower corner fangs.
  - **Massive Coiling Spotted Tongue & Jagged Barbed Spearhead (`tongue_wrap`, `tongue_arch`, `tongue_tip`, `barb_0..3`):** Two cleanly welded watertight shells wrapping snugly around chest and belly before arching high overhead to `Z = 1.000`, studded with discrete round chartreuse-yellow polka spots and capped by a wide mottled acid-yellow barbed spearhead with four chunky swept-back sawtooth barbs.
  - **4 Spotted Head/Dorsal Warts (`wart_0..3`):** Chunky raspberry-pink faceted head and upper-back domes crowned with acid-yellow blister tips.
  - **4 Squat Toad Legs, Pink Webbed Feet & 12 Flat Claws (`leg_fr/fl/br/bl`, `foot_fr/fl/br/bl`, `claw_*`):** Short taupe legs with pink-and-yellow knee warts anchored into flat raspberry-pink foot pads and twelve chunky flat-soled bone-ivory claws sitting strictly on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_Tonguesling`, `4 × 1024×1024` PNGs):**
  - Earthy matte mottled mauve-taupe skin (`roughness 0.62–0.94`), deep berry-crimson fleshy tongue/lips/warts (`roughness 0.30–0.78`), discrete round chartreuse-yellow tongue spots, glossy cartoon pie-cut pupils, weathered bone-ivory teeth & claws, and an acid-yellow mottled barbed spearhead (subtle `0.08` toxic sheen in emissive map while skin stays matte).
  - Deterministic disjoint UV atlas across all 42 shells with **`15.6px` minimum inter-island gutter spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"tonguesling"`, `extras: {"model": "tonguesling", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS tonguesling 1584 triangles 42 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 42 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 1.0`, `min_dot_corner = 1.0`, `0` degenerate faces).
   - `watertight_manifold`: `42` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`tonguesling.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `3,496`-tri `loop.glb` asset.

## Deliverables

- `tonguesling.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_tonguesling.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/tonguesling_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
