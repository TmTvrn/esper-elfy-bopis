# Thunder Yob (`thunder_yob`, Gallery `#474` — Choir)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`thunder_yob`** (**Thunder Yob**, Gallery Source `#474`, home: `choir`, `scenery/attic.glb`, `max_m: 0.557`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`attic.glb`) | New Replacement (`thunder_yob.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `6,823` | **`2,308`** | **`-66.17%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_ThunderYob`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,333,776` bytes (`2.23 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `7,552` | `3,182` / `1,228` (`49` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.806, 0.494, 1.000]` | `[0.790, 0.552, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Deep-squatting electric-purple lightning-punk gremlin facing straight `-Y` (`+Z` glTF), towering from wide clawed monster feet planted strictly flat on `Z = 0.000` up to a blazing 6-spike electric-yellow punk mohawk (`Z = 1.000`), draping heavy chrome-steel chain-wrapped forearms lazily over his splayed knees — faithfully matching the `[0.806, 0.494, 1.000]` shelf footprint of `scenery/attic.glb`.
- **Key Anatomy (`49` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Hunched Muscular Torso, Open Punk Vest & Distressed Shorts (`torso`, `lapel_r`, `lapel_l`):** Lean purple torso framed by an open distressed black-leather biker vest with 3D folded notched lapels, yellow edge trim, and silver lapel snaps, cinched at the waist by a rectangular silver belt buckle above distressed black shorts with bold yellow racing stripes.
  - **Ferocious Angular Gremlin Skull-Head (`head_skull`, `ear_r`, `ear_l`, `chew_bone`):** Thrust-forward pointed-chin head (`U = 0.50` centered `-Y`) with swept-back jagged purple ear-fins, angry slanted glowing electric-yellow eyes, sharp brow lightning scars, a wide jagged toothy fang grin, and a jaunty broken ivory bone stub poking diagonally out of the mouth corner.
  - **Towering Electric-Yellow Punk Mohawk (`mohawk_0..5`) & Dorsal Spines (`spine_0..3`):** Six bold faceted yellow lightning-fin spikes fanning dramatically back across the crown (`Z = 1.000`), followed by four curved jagged purple dorsal spines running down his hunched back.
  - **Deep-Squatting Legs, Studded Ankle Cuffs & Clawed Monster Feet (`leg_r`, `leg_l`, `cuff_r`, `cuff_l`, `foot_r`, `foot_l`, `toe_r_0..2`, `toe_l_0..2`):** Splayed crouched thighs in striped black punk shorts tapering into purple shins wrapped with studded black/yellow buckled ankle cuffs, planted on wide flat purple feet (`Z = 0.000`) armed with 6 sharp curved ivory toe claws.
  - **Lightning-Tattooed Arms, Hanging Claws & Heavy Steel Chains (`arm_r`, `arm_l`, `finger_r/l_0..2`, `chain_r/l_0..2`, `drop_r/l_0..2`):** Wiry purple arms with zigzag electric-yellow lightning tattoos and 6 hanging ivory-tipped clawed fingers, wrapped in 6 forged metallic-silver wrist chain coils with 6 interlocking taut dangling steel chain links hanging on both outer sides.
- **Single OPAQUE PBR Material (`M_ThunderYob`, `4 × 1024×1024` PNGs):**
  - Vibrant electric-purple gremlin skin (`roughness 0.36–0.74`) with glowing yellow lightning bolts and slant eyes (`Emission Strength 1.45`), blazing golden-yellow mohawk spikes, distressed scuffed black biker leather (`roughness 0.68–0.86`), polished chrome-silver metallic chains/buckle/studs (`metallic 0.80–0.96`, `roughness 0.14–0.48`), and satin ivory fangs, claws, and chewing bone.
  - Deterministic disjoint UV atlas with **`>=14px` inter-island spacing** and **`6px` UV gutter dilation** (`0` overlaps, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (root node `"thunder_yob"`, `extras: {"model": "thunder_yob", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material, identity transform, `4` packed `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS thunder_yob 2308 triangles 49 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, consistent outward shell and cap winding across all 49 shells).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.464047`, `min_dot_corner = 0.059545`, `0` degenerate faces).
   - `watertight_manifold`: `49` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells.
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections.
   - `expected_assembly_count`: `contact_components = 1 / 1` (zero floating parts).
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles.
4. **Visual QA (`proof_sheet.png`):** Verified in both Color and Rec.709 Grayscale across Gallery Ref (`thunder_yob.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side vs original `6,823`-tri `attic.glb` asset.

## Deliverables

- `thunder_yob.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_thunder_yob.py` — Deterministic Blender 5.3 (`bpy`) sculpt builder, procedural PBR baker, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/thunder_yob_{albedo,orm,normal,emissive}.png` — Unpacked 1024×1024 source PBR maps
