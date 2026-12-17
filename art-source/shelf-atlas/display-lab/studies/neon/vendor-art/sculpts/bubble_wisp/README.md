# Lather Brill (`bubble_wisp`) — Low-Poly OPAQUE PBR Sculpt

- **Gallery Source:** `#52` — **Lather Brill** (*Bubbles*)
- **Original Pack Source:** `art-source/shelf-atlas/display-lab/scenery/station.glb` (`2` pickable placements up to `0.727 m`; verified no `bubble_wisp_shell` node exists in `station.glb`)
- **Replacement Triangles:** **`3,516` tris** (**`-50.71%`** vs `7,134` raw tris in `station.glb`)
- **Material & Textures:** `1` OPAQUE PBR material (`M_BubbleWisp`), `4 × 1024×1024` PNGs (`albedo`, `orm`, `normal`, `emissive`) with `6px` UV gutter bleed dilation packed into `bubble_wisp.glb` and saved under `textures/`
- **GLB Contract:** Root node `"bubble_wisp"`, `extras: {"model": "bubble_wisp", "study": "neon-vendor-sculpts", "expected_assemblies": 1}`, `1` scene / `1` node / `1` mesh / `1` material, identity transform, `alphaMode == OPAQUE`, origin `(0, 0, 0)`, `Z_min == 0.0`, `max_extent == 1.0`, facing `-Y` Blender (`+Z` glTF)

## Metrics & Preflight Summary

| Metric | Original (`station.glb`) | New Sculpt (`bubble_wisp.glb`) |
| --- | ---: | ---: |
| Triangles | `7,134` | **`3,516`** (`-50.71%`) |
| Welded Vertices | — | **`1,830`** |
| Welded Non-Manifold / Boundary Edges | — | **`0` / `0`** |
| Inverted Shells / Opposing Normals | — | **`0` / `0`** (`min_dot_mean = 0.7262`, `min_dot_corner = 0.6032`) |
| Same-Shell Crossings | — | **`0`** |
| Contact Assemblies | — | **`1`** (connected, ZERO floating bubbles, grounded `Z = 0.0`) |
| UV Overlaps / OOB / Zero-Area | — | **`0` / `0` / `0`** (`38` disjoint islands, `6px` bleed dilation) |
| Dimensions (`X × Y × Z` Blender) | `0.799 × 0.489 × 1.000` | **`0.777 × 0.441 × 1.000`** |
| GLB Size | — | **`1.37 MiB`** (`1,440,436` bytes) |
| `tools/check-sculpt.mjs` | — | **EXIT 0 (PASS)** |
| `neon_preflight.py` (12 Gates) | — | **12 / 12 PASS (`all_passed: true`)** |

## Visual & Design Highlights

1. **Continuous OPAQUE PBR Iridescent Soap-Bubble Arc (Zero Floating Bubbles):** A stretched iridescent soap-film bud emerges directly from the woven rattan wand hoop (`-X`) and chains through `3` kissing opalescent bubbles arching overhead right into the giant hero soap bubble cradled in the `+X` webbed hand — achieving vivid thin-film cyan-magenta-gold iridescence and studio catchlight reflections in `100%` `OPAQUE` PBR with `contact_components == 1`.
2. **Expressive Turquoise Wisp Head & 5 Magenta Jewel Eyes:** Bulbous glossy aqua-turquoise head crowned by a raised blowhole spout nozzle and circled across the front by `5` proud, glossy hot-magenta jewel eyes with sharp dark pupils and white specular catchlights.
3. **Crisp Matte-Satin White Ruffles & Flowing Bow Sash:** Crossing-free double-rim pleated star-collar (`neck_ruff`), matching pleated wrist cuffs (`cuff_l`, `cuff_r`), and a white satin waist sash with side bow knot and `2` fluttering ribbon tails (`+X`).
4. **Woven Rattan Wand & 3-Fingered Webbed Frog Hand:** Warm honey-golden woven wicker oval bubble wand (`-X`) paired with a long sweeping `+X` arm terminating in a `3`-fingered bulbous-tip webbed cyan hand hugging the giant hero soap bubble.
5. **Scalloped Iridescent Jellyfish Pedestal Base:** S-curved wet-glossy turquoise body rising from a `10`-lobed scalloped pedestal skirt with pearl-aqua-lavender iridescent flutes grounded dead-flush on `Z = 0.0`.

## Deliverables

- `bubble_wisp.glb` — Production-ready OPAQUE PBR glTF 2.0 binary
- `build_bubble_wisp.py` — Deterministic Blender 5.3 `bpy` generator, `6px`-bleed PBR texture painter, validator, and Cycles proof-sheet renderer
- `proof_sheet.png` — 2×5 Color + Rec.709 Grayscale comparison (Gallery Ref | Matched 3/4 | Front `-Y` | Side/Back 3/4 | BOPIS Cart 2.0m Orig vs New)
- `metrics.json` — Re-imported GLB geometry, topology, UV, and comparison metrics
- `preflight.json` — Full `neon_preflight.py` 12/12 zero-defect verification report
- `textures/` — `bubble_wisp_albedo.png`, `bubble_wisp_orm.png`, `bubble_wisp_normal.png`, `bubble_wisp_emissive.png` (`1024×1024`)
