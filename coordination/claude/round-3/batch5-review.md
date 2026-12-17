READY: lather

# Batch 5 review (Claude, round 3)

Source is `origin/neon/wonder-pilot` @ `709e15b`, `studies/neon/batch-5/`. The originals come from the live packs in `display-lab/scenery/*.glb`.

**Method.** I rendered with three.js (the game's copy) in headless Chromium (SwiftShader). The lights are the floor's own, from `game/src/render/lights.js` with `game/data/layout/settings.json`: Ambient 0.78π, Sun 0.22π at (-50°, 30°) and Fill 0.10π at (-25°, 200°). There is no environment map and no tone mapping, and output is sRGB. That is how `floor/play.js` sets up `WebGLRenderer`. I drew each figure the way `floor/collectibles.js` on `codex/wonder-shift` draws it:
- **Pack originals:** `MeshBasicMaterial` with baked vertex colours. Glass nodes are drawn transparent with `depthWrite:false`.
- **Studies:** the study's own `MeshStandardMaterial`, under the lights above.

Luma is Rec.709 on 0–255 sRGB, measured inside a silhouette mask. The shelf view puts both figures at their floor `figure()` size on a shelf at the floor height, with the camera 2.0 m back at 0.95 m eye height and a 75° vertical FOV. The image is cropped but not rescaled.

**Floor-code note for every replaced shell (Codex).** In `collectibles.js` the `pair[model]` swap is keyed on `toy.userData.model`. The pack's glass node carries the same `model` as the body: `lather_shell.extras.model == "lather"`, and the same holds for `orbit_raver_shell`. So the shell node is also swapped to the study geometry and material, and the static path draws the whole study mesh a second time as the `lather_shell` batch, coincident with the first. On the motion path it becomes a transparent unlit copy. When a pair entry exists for a model, skip `toy.userData.glass` nodes, for example `if(pair&&Object.hasOwn(pair,model)&&glass)continue`, and do not keep drawing the old shell.

---

## Lather (`lather`, Gallery 727) — Slot 1

Files: `lather/lather_b5.glb` (3,984 tris, 1 material `M_Lather_B5`, OPAQUE) and `proof_sheet.png`. My renders: `/tmp/claude-0/s/188646723268/scratchpad/b5/lather/` (`lather-closeups.png`, `lather-shellcheck.png`). Shelf view: `/tmp/claude-0/s/188646723268/scratchpad/b5/lather-shelf.png`.

### 1. Gallery fidelity: **minor drift**
- **Matches:** the stacked-bubble body (head, chest bubble and a hip trio), the white foam pompadour with its curl, violet bead eyes, a beaded smile, blue rope harness with a wooden ring at the chest, a clothes-pin waistband, bubble-chain arms ending in bubble clusters with sponge cuffs, and the wooden bubble wand at the lower left. Proportions and stance are close to the plate.
- **Drift:**
  - Legs are two short, chunky bubbles each. The plate and the pack original have longer three-bubble chains ending in a big foot bubble, so the new figure stands lower and squatter.
  - The skirt panels are beige cross-hatched triangles. In the plate they are white lacy sponge cloths, and the new ones read as burlap at cart distance.
  - The foam curl tip is a smooth crescent. The plate has a frothy, broken tip with spray droplets.
- **Bubbles and orbits:** the body bubbles are kept, made opaque and iridescent. Two things are lost:
  - The small foam or droplet flecks around the head, which were in the pack original's body node.
  - The four soap-film lens discs to the right of the plate, which are its "orbit" streaks. These are not in the pack original either, so this is not a regression, but the plate has them.
- Optional fix, not needed for acceptance: add 4–6 tiny droplet spheres off the curl tip, and lighten the skirt albedo toward white lace.
- The "matched portrait 3/4" panel on Neon's sheet is close to frontal. The plate is turned about 20° with the head toward viewer-left.

### 2. Transparent shell: **includes the shell → don't draw the pack shell too**

| | node / mesh | alphaMode | tris | bbox min (x, y, z) | bbox max (x, y, z) |
|---|---|---|---|---|---|
| Original body | `lather` / mesh 62 (`extras.glass:false`) | OPAQUE | 16,020 | -0.357, 0.053, -0.210 | 0.374, 1.000, 0.210 |
| Original shell | `lather_shell` / mesh 63 (`extras.model:"lather"`, `glass:true`) | BLEND | 4,404 | -0.374, 0.000, -0.169 | 0.372, 0.843, 0.170 |
| **New** | `lather` / mesh `lather` (`extras.replaces_shell_id:"lather_shell"`) | OPAQUE | 3,984 | -0.353, 0.000, -0.188 | 0.353, 1.000, 0.188 |

Pack positions are KHR_mesh_quantization normalized int16, which I divided by 32767. Neither node has a transform, so both are in the same unit-height frame as the study.

Rendering each part on its own settles which part is which:
- `lather_shell` is all of the bubbles: head, chest, hip trio, bubble-chain arms and both bubble legs.
- The original `lather` body node holds only foam, eyes, smile beads, rope, ring, pins, skirt, wand and flecks.

The new GLB rebuilds every one of those bubbles as opaque geometry in its single mesh. The shell's bounds do **not** enclose the new body: the foam rises above the shell's top at y 0.843, and the hip bubbles poke out past z ±0.170. Drawing the pack shell as well would show a faceted, transparent ghost cutting through the new bubbles, with longer ghost legs below.

### 3. Shop lighting: **OK, no near-black**
- There is no chrome or foil. Metalness is at most 0.08 (ORM B channel max 20/255, factor 1) and roughness is moderate.
- The emissive factor is 0.72 with an emissive map that covers 44% of the texels. That lifts the iridescence without clipping: 0.3–0.5% of pixels are at 255 or above.

| view | mean luma | p10 | pixels < 40 | saturation |
|---|---|---|---|---|
| New, portrait | 165.5 | 125.7 | 1.3% (eyes only) | 55 |
| Orig, portrait (baked, unlit) | 167.0 | 111.3 | 0.5% | 42 |
| New, front | 166.0 | 127.6 | 1.3% | 54 |
| Orig, front | 174.0 | 120.6 | 0.4% | 39 |
| New, shelf | 165.6 | 129.8 | 0.9% | |
| Orig, shelf | 157.9 | 94.6 | 0.6% | |

The new figure is slightly brighter and more saturated than the baked original under floor light. In gray it holds its separation: the foam is lightest, the bubbles are mid-light and the rope and eyes are dark.

### 4. Shelf-scale view
See `/tmp/claude-0/s/188646723268/scratchpad/b5/lather-shelf.png`. The left half is colour and the right half is gray. In each half the original pack is on the left and the new figure on the right. Both are at floor size 0.574 on a shelf at y 1.015 (as in `wet-ends.js`), turned 20° to match the portrait.

The silhouettes are about the same height on screen (178 px original, 174 px new, out of 960). The new one reads cleaner, because the original's faceted shell is noisy at this distance. The shorter legs are the most visible difference.

### 5. Earth-animal read: **no**
It reads as a bubble snowman or soap doll. The only animal-adjacent hint is the foam curl, which could read as a cockatoo crest, and only with the plate's side view. It is fine as is.
