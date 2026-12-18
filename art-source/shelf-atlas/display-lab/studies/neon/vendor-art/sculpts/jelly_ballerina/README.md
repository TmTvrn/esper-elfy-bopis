# Countess Driftbell (`jelly_ballerina`) — Neon Vendor Replacement Sculpt

- **Model ID:** `jelly_ballerina`
- **Display Name:** Countess Driftbell
- **Gallery Source:** `#79` (`hero`, **Abyss Club**, up to `1.494 m`)
- **Concept:** *"A translucent bell skirt trails luminous filaments over the jellyfish tank"*
- **Study:** `neon-vendor-sculpts`
- **Replaces:** `jelly_ballerina` (`5,107` tris) + paired transparent overlay `jelly_ballerina_shell` (`568` tris) = `5,675` combined packed tris in `loop.glb`
- **Builder Script:** [`build_jelly_ballerina.py`](./build_jelly_ballerina.py)

## Deliverables

| File | Description |
|---|---|
| `jelly_ballerina.glb` | Clean, low-poly, watertight, OPAQUE glTF 2.0 sculpt (`3,378` tris, 1 material `M_JellyBallerina`, 4×1024×1024 embedded PNGs) |
| `textures/` | Standalone 1024×1024 PBR PNGs (`jelly_ballerina_albedo.png`, `jelly_ballerina_orm.png`, `jelly_ballerina_normal.png`, `jelly_ballerina_emissive.png`) |
| `build_jelly_ballerina.py` | Reproducible Blender 5.3 `bpy` geometry builder, bioluminescent jellyfish/velvet/silver PBR painter, preflight runner, and proof-sheet renderer |
| `proof_sheet.png` | 2×5 Color + Rec.709 Grayscale QA sheet (`Gallery Ref \| Matched 3/4 \| Front \| Side/Back 3/4 \| BOPIS Cart 2.0m`) |
| `metrics.json` | Re-imported GLB metrics, shell summary, and comparison against the original `loop.glb` `jelly_ballerina` (+ paired shell) |
| `preflight.json` | Full 12-gate `neon_preflight.py` zero-defect audit output (`all_passed: true`) |

## Sculpt & Material Summary

- **Silhouette & Footprint Match:** Normalized to `origin (0, 0, 0)`, `Z_min = 0.0`, `max_extent = 1.0`, facing `-Y` Blender (`+Z` glTF). Dimensions `[1.0000 × 0.6802 × 0.9711]` match the original `loop.glb` silhouette footprint `[0.9144 × 0.6881 × 1.0000]` with all 5 trailing tentacles grounded cleanly to `Z = 0.0` as `1` watertight contact assembly.
- **Key Features:**
  - Thick-walled 9-lobe ruffled jellyfish bell tutu + inner petticoat bell with seafoam-turquoise crown, pearlescent radial bioluminescent ribs, translucent-style violet folds, and glowing lilac scalloped hem.
  - Slender iridescent lavender-aqua ballerina torso, arched neck, upturned oval head with 4 glowing hot-magenta eyes, and an upright ruffled jellyfish bonnet dome.
  - Tailored deep midnight-indigo crushed velvet cropped bolero jacket + long opera-gloved arms in asymmetric ballerina poise with slender splayed fingers.
  - 11-link metallic sterling-silver chain waist belt.
  - Five wavy grounded trailing tentacles plus two sweeping right-side S-curve whip filaments crowned with glowing neon-magenta feathered barbs.
- **PBR Material Contrast (`M_JellyBallerina`, `OPAQUE`):** Glossy translucent-feeling jellyfish bell, bonnet & skin (`roughness 0.09–0.22`, bioluminescent radial-vein & rim emissive) contrasted against lush matte midnight-indigo velvet (`roughness 0.76–0.92`, `metallic 0.0`), true metallic sterling-silver chain links (`metallic 0.92`, `roughness 0.14–0.28`), and self-illuminated hot-magenta eyes & whip barbs.

## Validation & Metrics

| Metric | Value | Status |
|---|---|---|
| Triangles | `3,378` (budget `2,400–3,800`; **`-40.48%`** raw reduction vs `5,675` combined packed tris in `loop.glb`) | PASS |
| Root Node & Extras | `name == "jelly_ballerina"`, `extras == {"model": "jelly_ballerina", "study": "neon-vendor-sculpts", "expected_assemblies": 1}` | PASS |
| Scene Graph & Alpha | `1 scene`, `1 node`, `1 mesh`, `1 material`, `alphaMode == OPAQUE`, identity transform | PASS |
| Normals | `0` opposing mean, `0` opposing corner (`min_dot_corner = 0.2442`), `0` degenerate faces | PASS |
| Welded Topology (`1e-5`) | `0` non-manifold edges, `0` boundary edges, `0` inverted shells (`51` watertight shells) | PASS |
| Self-Intersections | `0` non-adjacent, `0` shared-vertex same-shell crossings | PASS |
| Contact Assemblies | `1` (`expected_assemblies: 1`; replaces `47` fragmented components & `5` floating fragments) | PASS |
| UVs | `0` exact 2D overlaps, `0` OOB, `0` zero-area UV triangles | PASS |
| `tools/check-sculpt.mjs` | Exit `0` | PASS |
| `neon_preflight.py` | **12 / 12 PASS** (`all_passed: true`) | PASS |

## Rebuild

```bash
/home/antigravity/.neon-tools/.venv/bin/python \
  art-source/shelf-atlas/display-lab/studies/neon/vendor-art/sculpts/jelly_ballerina/build_jelly_ballerina.py
```
