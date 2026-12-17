READY: lather
READY: orbit_raver
READY: scoreblaze
READY: roe
READY: tundra_belle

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

---

## Lux Tripwire (`orbit_raver`, Gallery 72) — Slot 4

Files: `orbit-raver/orbit_raver_b5.glb` (4,212 tris, 1 material `M_OrbitRaver_B5`, OPAQUE, `KHR_materials_emissive_strength`) and `proof_sheet.png`. My renders: `/tmp/claude-0/s/188646723268/scratchpad/b5/orbit_raver/` (`orbit_raver-closeups.png`, `orbit_raver-shellcheck.png`, `metal-viz.png`). Shelf view: `/tmp/claude-0/s/188646723268/scratchpad/b5/orbit_raver-shelf.png`.

### 1. Gallery fidelity: **matches, with one shelf-scale note**
- **Matches:**
  - Purple skin, two antennae and a bob with magenta tips.
  - Cyan ringed eyes, a toothy grin with the blue tongue out, and freckle dots.
  - A cropped yellow puffer jacket with cuffed sleeves over a black mesh top.
  - Black leggings with cyan circuit lines, and chunky white sneakers with glowing yellow soles.
  - The crouched, leaping pose, with one hand up and the other on an orb.
- **Orbits:** preserved. There are three white tech orbs with yellow lenses and cyan slots, the magenta laser triangle and the floating inner triangle.
- **Drift:**
  - The jacket is opaque satin gold where the plate has translucent vinyl. That is acceptable given the opaque rule, and it reads well.
  - The raised hand makes an OK or peace sign rather than the plate's snap. This is negligible.
- **Shelf-scale note:** the laser beams are much thinner than in the pack original. At shelf distance the outer triangle is about one pixel wide, and in gray it almost disappears (see the shelf view). The orbits survive as three orbs but lose the triangle read. Optional fix: thicken the beam radius by about 2×, or raise the beam emissive.

### 2. Transparent shell: **includes the shell → don't draw the pack shell too**

| | node / mesh | alphaMode | tris | bbox min (x, y, z) | bbox max (x, y, z) |
|---|---|---|---|---|---|
| Original body | `orbit_raver` (`glass:false`) | OPAQUE | 4,295 | -0.481, 0.000, -0.211 | 0.481, 1.000, 0.211 |
| Original shell | `orbit_raver_shell` (`extras.model:"orbit_raver"`, `glass:true`) | BLEND | 232 | -0.277, 0.377, -0.114 | 0.352, 0.710, 0.192 |
| **New** | `orbit_raver` (`extras.replaces_shell_id:"orbit_raver_shell"`, `expected_assemblies:2`) | OPAQUE | 4,212 | -0.486, 0.000, -0.201 | 0.486, 1.000, 0.201 |

The collectibles pack uses float positions with no node transforms.

The shell is the translucent yellow jacket: torso and both puffy sleeves, 232 tris. The original body node has only small yellow collar and cuff shards where the jacket would be. The new GLB rebuilds the whole jacket as opaque, puffier geometry, and it is larger than the shell. In the overlay the shell's facets sit inside or just at the surface of the new sleeves. So the shell's bounds do **not** enclose the new jacket. Drawn together, they would z-fight and show faceted patches on the chest.

The same `pair` swap issue from the floor-code note applies here, because the shell carries `model:"orbit_raver"`.

### 3. Shop lighting: **OK. The chrome orbs stay light; only the intended dark bands go near-black.**
- Metalness tops out at 0.40 (ORM B max 102/255). The parts at metalness 0.2 or more are only each orb's equator band and lens rim. The orb shells themselves are near-dielectric light gray and stay bright. The jacket is not metallic.

| region | mean luma | p10 | pixels < 40 |
|---|---|---|---|
| Metal ≥ 0.2, portrait (orb bands and lens rims) | 65.2 | 29.2 | 58% |
| Metal ≥ 0.2, shelf | 96.7 | 32.4 | 21% |
| Whole figure, new portrait | 117.8 | 19.3 | 24% |
| Whole figure, original portrait (baked) | 116.3 | 33.0 | 12% |
| Shelf, new | 122.9 | 28.3 | 18% |
| Shelf, original | 114.0 | 33.0 | 12% |

- The near-black share doubles compared with the original. That comes from the black mesh top and the black glossy leggings, which match the plate and are intended to be black, and from the dark gunmetal orb band, which the plate also has. Nothing that should be chrome or foil goes black.
- In gray, the top, shorts and leggings merge into one black mass with the cyan lines as the only detail. That is the same as the plate.

### 4. Shelf-scale view
See `/tmp/claude-0/s/188646723268/scratchpad/b5/orbit_raver-shelf.png`. The left half is colour and the right half is gray; in each, the original is on the left and the new figure on the right. Both are at floor size 0.429 on a shelf at y 1.001 (as in `play-tables.js`), turned 25°.

The heights match (130 px against 134 px). The new figure reads cleaner and more on-model; the original's faceted head is bigger. Its one weakness is the thin triangle beams.

### 5. Earth-animal read: **slight bee risk, acceptable**
The yellow puffer above black legwear, together with the antennae, is bumblebee colouring. The purple humanoid face, the bob hair, the sneakers and the orb rig keep it from reading as an insect, and the plate has the same palette. No change is needed. If anything, keep the jacket's warm gold rather than shifting it toward lemon yellow.

---

## Scoreblaze (`scoreblaze`, Gallery 132) — Slot 3

Files: `scoreblaze/scoreblaze_b5.glb` (2,536 tris, 1 material `M_Scoreblaze_B5`, OPAQUE, emissive strength). My renders: `/tmp/claude-0/s/188646723268/scratchpad/b5/scoreblaze/`. Shelf view: `/tmp/claude-0/s/188646723268/scratchpad/b5/scoreblaze-shelf.png`.

### 1. Gallery fidelity: **minor drift**
- **Matches:**
  - The LED-cube robot with a TV-screen head and a big grinning LED face with angry brows, inside a red LED bezel.
  - A crown of LED spikes, flexed block arms with raised fists, and the diagonal rainbow chest stripes.
  - A hexagonal waist and blocky LED boots. The "99" scoreboard on the back is a nice extra.
- **Drift:**
  - The legs are slanted, thin struts in an A-frame stance. The plate has short, stout, stacked leg blocks under a wide body, so the new figure looks leggier and less planted.
  - There are three crown spikes where the plate has four.
  - The fists are hollow boxes with a dark recess, not clenched knuckle blocks.
- None of these change the read.

### 2. Transparent shell: **not applicable**
There is no `scoreblaze_shell` in `collectibles.glb`. The original is the single node `scoreblaze`: OPAQUE, 2,880 tris, bbox (-0.500, 0, -0.168) to (0.500, 0.914, 0.168). The new one is `scoreblaze`: OPAQUE, 2,536 tris, bbox (-0.500, 0, -0.166) to (0.500, 0.907, 0.166).

### 3. Shop lighting: **FAIL on the chassis. The dark housing goes near-black.**
There is no metal anywhere: ORM B is at most 20/255 and no pixel reaches metalness 0.2. The problem is the base colour. The chassis albedo has a median sRGB luma of 28, with the 75th percentile at 33. Under floor light, with no environment map to supply a glossy sheen, it renders almost black.

| chassis pixels (low saturation, luma < 110) | mean luma | median |
|---|---|---|
| New, front | **29.6** | 26.1 |
| Original, front (baked) | 62.7 | 65.4 |
| New, portrait | **25.4** | 23.1 |
| Original, portrait | 56.8 | 65.4 |

- Pixels under 40 make up 52% of the new figure's silhouette, against 1–14% for the original. The plate's housing is charcoal, roughly 60–70.
- The LEDs and the face are still bright (5–6% of pixels at 250 or more), so the figure reads as "LED dots floating on black". In gray at shelf scale the block edges between arm, shoulder and body vanish.
- **Fix:** lift the chassis or housing albedo to about sRGB #3e3f46–#484a52 (luma about 60–70). Lift the face-screen backing from black to about #26262c so the grin still pops. Roughness can stay.

### 4. Shelf-scale view
See `/tmp/claude-0/s/188646723268/scratchpad/b5/scoreblaze-shelf.png`, laid out the same way as the others (colour left, gray right, original then new). Both are at floor size 0.527 (from `theater-fronts.js`) on a 1.0 m shelf, turned -25°. The heights match (145 px against 144 px).

The new face reads better than the original's. The body silhouette is weaker because the housing goes black: in gray, the original's block structure holds and the new one's does not.

### 5. Earth-animal read: **no**
It reads as a robot or TV-headed scoreboard.

---

## Roe (`roe`, Gallery 769) — Slot 5

Files: `roe/roe_b5.glb` (4,210 tris, down from 42,009, 1 material `M_Roe_B5`, OPAQUE). It has 8 assemblies: the main figure plus 7 floating roe marbles. My renders: `/tmp/claude-0/s/188646723268/scratchpad/b5/roe/`. Shelf view: `/tmp/claude-0/s/188646723268/scratchpad/b5/roe-shelf.png`.

### 1. Gallery fidelity: **minor drift, close to significant on the head**
- **Matches:**
  - An orange roe-cluster body under a crinkled leaf hood and cloak, with a twine belt and a pebble clasp.
  - The roe-bead braid hanging on the left, a finger to the lip, and leaf slippers with fishbone motifs.
  - **The bubbles and orbits are preserved:** the arcing chain of 7 floating eggs with toothy mouths is all there and correctly graduated.
- **Drift:**
  - The plate's read is a huge round roe head filling the hood, with two giant glossy eyes and a wide open grin. It is chubby and almost as wide as it is tall.
  - The new head is smaller and set deeper in the hood. The figure is narrower, with a width-to-height ratio of 0.87 against 0.95 for the original front view, and the leaf cloak now covers half the silhouette (50% of pixels against 35%). At shelf distance it reads as "hooded green doll" rather than "egg creature".
- **Fix:** scale the head and eye cluster up by about 1.2× and pull it forward out of the hood. Shorten the cloak hem slightly so more roe body shows.

### 2. Transparent shell: **not applicable**
There is no `roe_shell` in `station.glb`. The original is the single node `roe`: OPAQUE, 42,009 tris, bbox (-0.465, 0, -0.237) to (0.465, 1.000, 0.237). The new one is `roe`: OPAQUE, 4,210 tris, bbox (-0.444, 0, -0.196) to (0.444, 1.000, 0.196).

### 3. Shop lighting: **OK, nothing near-black, but the leaf cloak runs dark**
There is no metal: no pixel reaches metalness 0.2. The emissive factor is 0.58.

| region | new | original (baked) |
|---|---|---|
| Leaf cloak, mean luma (front) | **60.6** (p10 42.6) | 97.4 (p10 60.5) |
| Roe beads, mean luma (front) | 145.9 | 165.9 |
| Whole figure, pixels < 40 | 4.9% | 4.9% |
| Shelf, mean luma | 103.2 | 124.8 |

Nothing goes black. The cloak, though, is about 40% darker than the original and the plate's olive leaf, and it now dominates the silhouette. Optional fix: lift the leaf albedo by about 1.5× toward plate olive (#6f7a3a range).

### 4. Shelf-scale view
See `/tmp/claude-0/s/188646723268/scratchpad/b5/roe-shelf.png`, laid out the same way as the others. Both are at floor size 0.659 on a shelf at y 0.87 (from `marble-shelf.js`), turned -20°. The heights match (222 px each).

The egg chain reads well on both. On the new figure the face is the weak point at this distance: the hood shadow and the dark cloak swallow it. That is clearest in gray, where the original's head is a bright mass and the new one's is mid-dark.

### 5. Earth-animal read: **no**
It reads as a roe-egg sprite in a leaf hood. The fishbone motif sits on the shoes only, so there is no fish silhouette.

---

## Tundra Belle (`tundra_belle`, Gallery 689) — Slot 2

Files: `tundra-belle/tundra_belle_b5.glb` (4,390 tris, down from 5,442, 1 material `M_TundraBelle_B5`, OPAQUE, 5 assemblies: the figure plus 4 floating snowflakes), from commit `ae6ac97`. My renders: `/tmp/claude-0/s/188646723268/scratchpad/b5/tundra_belle/`. Shelf view: `/tmp/claude-0/s/188646723268/scratchpad/b5/tundra_belle-shelf.png`.

### 1. Gallery fidelity: **matches, with minor drift**
- **Matches:**
  - Pale blue skin, small crystal antlers and long floppy ears with pink insides.
  - A white braid over the shoulder and a red jacket with a fur collar and gold buttons.
  - Red gloves, one hand on the hip and the other raised.
  - A white skirt with a red hem, four slim legs with red bows and crystal hooves, and the raised foreleg.
- **Orbits:** preserved. The snowflake trail is there as four graduated flakes.
- **Drift:**
  - The tail is a smooth, swept blue-gray blade. The plate has a big, fluffy white plume, so at shelf distance the tail reads darker and heavier than the plate's.
  - The flakes are sharp six-point stars rather than the plate's faceted crystal flowers. That is acceptable.
  - The face is a big improvement on the pack original's mask-like face.

### 2. Transparent shell: **not applicable**
There is no `tundra_belle_shell` in `attic.glb`. The original is the single node `tundra_belle`: OPAQUE, 5,442 tris, bbox (-0.492, 0, -0.159) to (0.492, 1.000, 0.159). The new one is `tundra_belle`: OPAQUE, 4,390 tris, bbox (-0.498, 0, -0.119) to (0.498, 1.000, 0.119).

### 3. Shop lighting: **OK for the crystals, but the red jacket goes dark**
- This is the one Batch 5 model with real metal: ORM B reaches 240/255, and 7% of texels are above 0.2. Those texels are the snowflakes, antlers and crystal hooves.
- Under floor light those regions average a luma of 145 (p10 99, <0.1% below 40), so they do **not** go black. They do lose the sparkle, though: the flakes render as mid blue-gray where the pack original's are bright white.
- The red jacket and bows average a luma of **41.6**, against 76.3 for the original. Pixels under 40 make up 8–10% of the figure, against 1% for the original. In gray, the jacket becomes a black block. In the plate the jacket is also the darkest mass, but not black.

Optional fix:
- Lift the jacket red toward #c0283a.
- Drop the flake metalness to about 0.3 and raise their albedo or emissive, so they stay white without an environment map.

### 4. Shelf-scale view
See `/tmp/claude-0/s/188646723268/scratchpad/b5/tundra_belle-shelf.png`, laid out the same way as the others. Both are at floor size 0.542 (from `studio-shelves.js`) on a 1.0 m shelf, turned -20°. The heights match (173 px against 174 px).

The new figure is on-model and graceful. Next to the original it reads darker overall (mean luma 160 against 195), mainly because of the tail, the jacket and the flakes.

### 5. Earth-animal read: **yes, reindeer**
- The antlers, the deer ears and a four-legged deer body on slim legs with hooves read as a reindeer centaur. This comes from the plate and is not something Neon introduced; the model is faithful to it.
- The non-Earth cues are the crystal hooves, the blue skin, the oversized fox-like plume tail and the snowflake orbit.
- If the rule must hold for this character, the cheapest change is to make the antlers fully crystalline (clear or ice-blue faceted shards rather than bone-white tines) and to restore the large plume tail. Otherwise, log it as a plate-inherited exception.
