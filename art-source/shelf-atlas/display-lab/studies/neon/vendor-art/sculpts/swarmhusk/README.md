# Swarmhusk (`swarmhusk`, Gallery `#254` — Goo)

Low-poly **OPAQUE PBR** vendor-art replacement sculpt for **`swarmhusk`** (**Swarmhusk**, Gallery Source `#254`, home: `goo`, `scenery/loop.glb`, `max_m: 0.466`, `glass_nodes: 0`).

## Summary Metrics

| Metric | Original (`loop.glb`) | New Replacement (`swarmhusk.glb`) | Delta |
| --- | ---: | ---: | ---: |
| **Triangles (Raw & Packed)** | `5,312` | **`1,848`** | **`-65.21%`** |
| **Materials / Draw Calls** | Packed multi-region | **`1` (`M_Swarmhusk`, `OPAQUE`)** | Single draw call |
| **Glass / Transparent Nodes** | `0` | **`0` (`OPAQUE` only)** | Verified |
| **File Size** | — | **`2,598,656` bytes (`2.48 MiB`)** | Packed 4×1K PNGs |
| **Vertices (Raw / Welded `1e-5`)** | `8,480` | `4,190` / `1,018` (`47` outward shells) | 100% manifold |
| **Bounding Box (Blender XYZ)** | `[0.699, 1.000, 0.896]` | `[0.784, 0.862, 1.000]` | `Z_min = 0.0`, `max_extent = 1.0` |

## Identity & Craftsmanship

- **Silhouette & Shelf Footprint:** Hunched, angular bone-chitin & fibrous bruised-violet hive-stalker in a predatory digitigrade stride grounded cleanly on `Z = 0.000`, facing `-Y` (`+Z` glTF), matching `scenery/loop.glb`'s shelf footprint (`max_m: 0.466`) with a **65.21% triangle reduction** (`5,312` → `1,848` tris).
- **Key Anatomy (`47` Watertight Outward Shells, `1` Connected Contact Assembly):**
  - **Towering Hexagonal Honeycomb Brood-Hive Carapace (`hive_carapace`, `pod_0..12`, `thorax_core`, `rump_spire`):** Massive pitched (`+24°`) faceted brood dome featuring an exact mathematical hexagonal bone-chitin honeycomb lattice with dark recessed sockets and `13` evenly distributed 3D bumpy mossy chartreuse-olive brood-egg pods emerging across the crown, back, and lateral flanks, supported by a fibrous bruised-violet sinew chest/neck/pelvis core and a pointed bone-chitin rump spur.
  - **Multi-Eyed Fanged Predator Head (`head`, `crest_r`, `crest_l`):** Chiseled angular wedge-shaped skull thrust forward from the sinew neck, armed with twin sleek swept-back bleached bone-chitin head crests, `6` glowing toxic yellow-green slit-pupil eyes (`2` large fierce slanted main eyes + `4` clustered upper eyes), and a wide razor-fanged toothy grin.
  - **Bone-Spurred Stalking Arms & 3-Taloned Claws (`uarm_r/l`, `farm_r/l`, `elbow_spur_r/l`, `hand_r/l`, `rclaw_0..2`, `lclaw_0..2`):** Pinch-free articulated bruised-violet sinew arms plated with pale chitin weathering and sharp bone elbow spurs; menacing forward-reaching right arm and counter-balanced trailing left arm, each ending in `3` long curved bleached-bone talons.
  - **Digitigrade Stalking Legs & Cloven Bone-Clawed Feet (`thigh_r/l`, `shin_r/l`, `ankle_r/l`, `knee_spur_r/l`, `foot_r/l`, `rtoe_0..1`, `ltoe_0..1`):** Articulated 3-segment digitigrade legs with protruding bone knee spurs and cloven 2-clawed feet resting flat on `Z = 0.000`.
- **Single OPAQUE PBR Material (`M_Swarmhusk`, `4 × 1024×1024` PNGs):**
  - High-contrast organic materials: bleached weathered bone-chitin (`roughness 0.42–0.82`), fibrous dark plum-violet muscle sinew, dark cavernous honeycomb sockets, bumpy mossy olive-chartreuse brood pods with restrained bioluminescence (`emissive <= 0.24` preserving Rec.709 socket depth), and vividly glowing toxic yellow-green predator slit eyes (`emissive <= 0.85`).
  - Deterministic disjoint 47-tile UV atlas (`>= 15.5px` clear inter-island gutters) with verified **`6px` UV gutter dilation** (`0` exact 2D overlaps, `0` OOB, `0` cross-material seam bleed).

## QA & Triple-Validator Verification (100% PASS)

1. **`tools/check-sculpt.mjs`:** **Exit `0`** (`1,848` triangles, `4,190` positions/normals/UV0, `4` embedded `1024×1024` PNGs).
2. **`check-vendor-mesh.mjs`:** **Exit `0` — `PASS swarmhusk 1848 triangles 47 outward shells`** (`0` inconsistent edges, `0` open/non-manifold edges, all `47` shells strictly outward-wound).
3. **`neon_preflight.py` (`12/12` PASS, `all_passed: true`):**
   - `exact_root_node_name`: `"swarmhusk"`
   - `exact_extras_model`: `{"model": "swarmhusk", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`
   - `opaque_only` & `clean_scene_graph`: `1` scene / `1` node / `1` mesh / `1` `OPAQUE` material
   - `z_min_zero` & `max_extent_one`: `Z_min = 0.0`, `max_extent = 1.0`
   - `normals_zero_opposing`: `0` opposing mean/corner normals (`min_dot_mean = 0.96691`, `min_dot_corner = 0.725223`, `0` degenerate faces)
   - `watertight_manifold`: `47` watertight shells, `0` non-manifold edges, `0` boundary edges, `0` inverted shells
   - `zero_same_shell_crossings`: `0` non-adjacent, `0` shared-1v self-intersections
   - `expected_assembly_count`: `contact_components = 1 / 1`
   - `uv_clean`: `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles
4. **Visual QA (`proof_sheet.png`):** Verified in Color and Rec.709 Grayscale across Gallery Reference (`swarmhusk.jpg`), Matched 3/4, Front (`-Y`), Turned Rear/Side 3/4, and BOPIS Cart (`Z=0.95m, 75° vFOV, 2.0m`) side-by-side with original `5,312`-tri `loop.glb` asset.

## Deliverables

- `swarmhusk.glb` — Production single-draw-call OPAQUE PBR GLB
- `build_swarmhusk.py` — Deterministic Blender 5.3 (`bpy`) build, 47-tile PBR texture painter, triple validator, and proof-sheet renderer
- `proof_sheet.png` — 2×5 Cycles CPU Khronos PBR Neutral studio proof sheet (Color + Rec.709 Grayscale)
- `preflight.json` — Full 12-gate `neon_preflight.py` audit report
- `metrics.json` — Complete geometry, UV, topology, and triangle-reduction telemetry
- `textures/swarmhusk_{albedo,orm,normal,emissive}.png` — Unpacked `1024×1024` source PBR maps
