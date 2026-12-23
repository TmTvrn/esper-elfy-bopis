# Story and sightlines · Claude blockout refinement

Seat: **story** (Astra's priority 1). Base: `astra/park-spring-arcade` at `8ad5c9f0`. Files changed: [`theatre.mjs`](../../../../../park/src/lands/grin/theatre.mjs), `spring()` in [`model.mjs`](../../../../../park/src/core/scene-context.mjs) and `eyeTest` in [`viewer.mjs`](../../../../../park/src/main.mjs). The authority is the [visual design guide](../../theme-park-visual-design.md): §18 final checks, §2 controlled views, §3 overhang framing, §4 forced scale, §12 night and §17 mistakes. The benchmarks are the [Grin Theatre](../../revision/grin-theatre-devoura.webp) and the [Goo Sluice](../../revision/sluice.png).

All captures are 960 × 540 software-WebGL frames of the built `Sixth-Berth.html`. "Before" means the `8ad5c9f0` geometry.

## Measurements

| Test | Before | After |
|---|---|---|
| Tidekeeper, standing 1.62 m at z 13.65, eye highlights clear out of 14 ([before](eyes-before.tsv), [after](eyes-after.tsv)) | 8 | **13** |
| Tidekeeper standing, x −4 m | both blocked | **both clear** |
| Tidekeeper standing, x −6 m | both blocked | right clear. The left is still blocked by root column 8 (see the integrator notes) |
| Tidekeeper, cart 1.03 m, clear out of 14 | 13 | 13 (unchanged, root column 8) |
| Centreline reveal (x 0): hidden at z 1.6, both clear at z 13.65 | pass | **pass** |
| Grin open, Fossil Dig, Relay Works and side stair: rays reaching the 8 stage eyes ([tsv](grin-sightlines.tsv)) | 83 / 480 from 22 of 60 points | **0 / 480** |
| Grin open, bright bypass and stair | 71 / 200 | **0 / 200** |
| Grin shut, either zone | 0 | 0 |

`study.eyeTest()` is unchanged, so `proof.mjs` and `eyes.tsv` keep their format. The new `study.eyeTest('grin')` produces the Grin rows. It skips hidden groups and people.

## §18 scorecard

S = street or approach, R = room, H = hand distance. ✓ pass, ~ weak, ✗ fail.

### Grin / Devoura

| Check | Before S / R / H | After S / R / H | Note |
|---|---|---|---|
| Recognizable from a thumbnail | ~ / ✓ / ✓ | ✓ / ✓ / ✓ | From the bypass, the closed velvet lip is now the teaser silhouette |
| Distinct in grey | ✓ / ✓ / ~ | ✓ / ✓ / ~ | The mouth carries the grey image. The fringe is now unlit, so the mouth stays brightest |
| Long, medium and close interest | ~ / ✓ / ~ | ✓ / ✓ / ~ | The ceiling and wall bays add mid-range depth. Cabinet-card detail is still a later pass |
| Always clear where to go | ✓ / ~ / ✓ | ✓ / ✓ / ✓ | Split stitch around the reveal flat. Lit lintel at the exit-lock mouth |
| Nothing contradicts the story | ✗ / ✓ / ✓ | ✓ / ✓ / ✓ | The family route no longer sees the stage, so the show stays opt-in |
| Sheltered spot with a view | ✓ | ✓ | Rear-row aisle seat |

### Goo Sluice

| Check | Before S / R / H | After S / R / H | Note |
|---|---|---|---|
| Thumbnail | ✓ / ~ / ~ | ✓ / ✓ / ✓ | The hand now has its own silhouette instead of reading as one more rib |
| Grey | ✓ / ✓ / ~ | ✓ / ✓ / ✓ | Pale claws and acid drips separate the dark hand from the copper ribs |
| Long, medium and close interest | ~ / ✓ / ~ | ✓ / ✓ / ✓ | Receding falls, the pipe-mouth arch and valve wheel give the far end a destination |
| Where next | ~ / ~ / ✓ | ✓ / ✓ / ✓ | The chevrons turn right and the copper leak bends to the door |
| Story | ✗ (upper-floor "Clock G…" sign over the vault end) / ✓ / ✓ | ✓ / ✓ / ✓ | A bulkhead closes the vault |
| Shelter with a view | ~ | ~ | No place to stop yet. See later passes |

### Tidekeeper

| Check | Before | After | Note |
|---|---|---|---|
| Thumbnail, grey and three ranges | ✓ | ✓ | Unchanged |
| Expression readable west of centre | ✗ at x −4 and −6 standing | ✓ at x −4, ~ at x −6 | Opaque inner stringer removed over the glass |
| Story, where next and shelter | ✓ | ✓ | Centreline reveal preserved |

## Objections and changes

**1. The side exit exposed the stage eyes. Fixed.** [Before](before-SideFossil-open.jpg) · [after](after-SideFossil-open.jpg). With Grin open, 22 floor points east of the theatre saw dress eyes through the 2.6 m side door. I added a full-height lined exit lock inside the door (`theatre.mjs`, "East exit lock"). It has a baffle at local x 7.1 running z 8.0–13.9, a north return and a header over a south mouth (2.1 m clear after the flow ramp check). Guests leave the house southward, pass the baffle and exit east. Any straight ray through the door now meets fabric or leaves through the mouth facing the seats. The east floor stitch is trimmed so it stays clear of the baffle. A short brass stitch and a green-lit lintel mark the way out. This is guide §15 (hide the machinery) together with §2 hide-and-show.

**2. Opening the admission curtain showed the whole stage to the bright bypass. Fixed.** [Before](before-roomBypass-open.jpg) · [after](after-roomBypass-open.jpg). This was worse than the side exit: 71 of 200 rays reached the eyes, and the reveal was spent before entry. I added a 5.4 × 3.0 m reveal flat 2.2 m inside the aperture, dressed as a closed velvet lip with small teeth. The brass stitch now splits around it on 2.1 m lanes and then rejoins the 3 m aisle. The first full view of the mouth comes as the guest rounds the flat ([after-GrinEntry](after-GrinEntry.jpg)). This follows guide §2 squeeze and reveal and foreground framing.

**3. Grin lacked overhead layering and receding depth compared with the benchmark.** [Before](before-Devoura.jpg) · [after](after-Devoura.jpg) · [rear row](after-DevouraRear.jpg) · [night grey](after-Devoura-night-gray.jpg). The ceiling was a flat brown plane.
- Twelve radial cherry and garnet swags now hang from a gold boss over the house. They stay north of z 12.3 and outside the seat-to-mask sight cone.
- A fringed valance hangs either side of the forked mask, forming the top edge of the reveal frame (§3 overhang framing).
- Pilasters, sconces and swag bays recede along both walls (§4 receding repetition).
- Rigging pulleys and counterweights hang over the wings.
- The fangs are 1.5× longer (1.2× at the crown) so the hem reads as a mouth from the back row.
- Mab is lifted 0.3 m on a taller spindle, with a pale lit spot pool under her shoes for night and grey (Astra's open note).

**4. The Sluice hand read as part of the rib tangle and did not loom.** [Before](before-Sluice.jpg) · [after](after-Sluice.jpg) · [hand distance before](before-SluiceHand.jpg) / [after](after-SluiceHand.jpg).
- The arm now arcs up over the brim.
- The palm is 1.4× larger, and the four splayed fingers curl down and towards the guest with pale claws, slime runs and solid drips.
- A thumb hooks low on the wet side.
- The hand fills the top third of the reveal frame, 4–6 m out.
- Claw tips stop at **3.50 m**, above the 3.4 m dry-lane limit in the [benchmarks](../../../../../park/docs/round-3/west-wing-proposals.md). Drips sit at 3.51 m or higher.

**5. The last 6 m had no transition.** [Before](before-SluiceExit.jpg) · [after](after-SluiceExit.jpg) · [reverse before](before-roomGoo.jpg) / [after](after-roomGoo.jpg). The vault ended in an open slot showing an upper-floor sign, and the walk then met a blank screen with the exit off to one side.
- A teal bulkhead with a riveted blind outlet now closes the vault end.
- A 5.3 × 5.1 m riveted pipe-mouth arch squeezes the walk into a quieter outfall room.
- There the copper leak runs overhead and bends to a flanged end above the lagoon door, while four chevrons turn from the centreline towards the exit.
- A valve wheel, a gauge and one slow drip into a floor drain dress the blank screen.
- A steel pipe-collar frame around the exit is the foreground edge of the next reveal.
- Six acid falls over the wet bank, spaced ever tighter towards the exit, and seven rib-end drips add the benchmark's receding green repetition without crossing the dry lane.

**6. Tidekeeper eyes were lost west of centre.** [x −4 before](before-SpringW4.jpg) / [after](after-SpringW4.jpg) · [x −6 before](before-SpringW6.jpg) / [after](after-SpringW6.jpg). Ray hits were at r ≈ 11.1 m, y 4.1–4.6 m: the opaque inner stringer and uprights of the first spiral wrap, over the south glass. Where the deck is already glass (`sin t < −0.73`), the inner edge is now a clear laminated fin and glass guard. The gold top handrail stays, as does the full outer stringer and rail.

## Architecture's spring-court dome (`skyline()`, `56367111`)

**It fits, with one story adjustment.** A drum and dome with a single lit lantern over the eye is the weenie §2 asks for. It puts the spring on the skyline from the shoulder and the rail, and the amber lantern (`C[6]`) matches the Tidekeeper's clock pupil and boat lanterns. As drawn, though, it says "a lamp", not "the sixth berth". Twelve identical ribs and one seed match no other count in the scene. The scene's story counts are six boats, six keeper lobes and a sixth berth. I recommend these changes, all in `skyline()` for the integrator. I made none of them.
- Use **six ribs**, not twelve, aligned with the six boat bearings (`a = tau*i/6`, as in `spring()`).
- Ring the crown with **five unlit seed pods and one lit**, at the rib feet or around the drum top (for example `put('seed', …, C[7])` unlit ×5, plus the existing lit `C[6]` seed moved into the sixth slot). The skyline then tells the same story as the court below: five settled, the sixth arriving. The spire can stay on the crown.
- Keep the dome dark enough (`#8d76a5` is fine) for the lit seed to carry the night silhouette (§12). Do not add more lit trim to it.

None of this affects the eye rays, because the dome sits above the 20 m roof, outside every interior sightline tested here.

## Checked against flow (`claude/blk-flow` @ `44034395`)

I built this branch with flow's `layout.json` and re-ran every test.
- **Sluice mouth at plan z 18.8.** No conflict. All Sluice geometry starts at local z ≥ 2, which is plan z ≥ 20. From the new threshold, the claw tips are 3.5 m ahead and 3.50 m up. The hand still fills the top third of the reveal frame at both z 18.42 and z 19.0 ([check](after-flow-Sluice.jpg)). The outfall room, bulkhead and exit frame are unaffected because the lagoon gap at z 39.9, x −33…−28.15 is unchanged. Astra's `Sluice` camera at z 18.42 now stands 0.38 m outside the mouth screens. Ops-light may want to move it to z 19.0.
- **Grin 1:13 ramp** (plan x −23.7…−22.4, z 66.6…74.4). **This conflicted with my first exit lock, so I fixed it.**
  - The baffle moves east to plan x −22.32, against the ramp's east edge. The lock mouth is now **2.1 m** clear, down from 2.7 m.
  - The east stage stitch and the exit stitch move off the ramp.
  - The Grin rays are still 0 / 680 with the theatre open ([check](after-flow-GrinEntry.jpg)).
  - Revised exit-lock solids for flow's grid: plan x −22.40…−22.24, z 68.0…73.9 and x −22.32…−20.08, z 73.74…73.9. These replace the coordinates in the integrator notes below. Re-check discharge through the 2.1 m lock. If it is too narrow, flow can shift the ramp west by up to 1.5 m, since the seat blocks end at plan x −25.3.

## Integrator notes

- **Root column 8** (`plan.py` ring, plan x −5.85, z 14.47) still blocks the left highlight for both eye heights at x −6. Rotating the 12-root ring by about 4° or moving root 8 about 0.6 m west would clear it. That change belongs to flow or architecture.
- **Layout items for flow's grid.** Please add solids for the exit lock: plan x −22.98…−22.82, z 68.0…73.9 and x −22.9…−20.12, z 73.74…73.9. Also add the reveal flat at plan x −32.7…−27.3, z 62.15…62.29. Then re-run discharge and the accessible route. The flat leaves 2.1 m lanes and the lock a 2.1 m mouth.
- **Sluice exit frame.** Steel posts at plan x −33.18 and −28.05, z 39.75. They assume the lagoon gap stays at x −33…−28.15. If flow moves the gap, move the posts too.
- **Signs.** The green exit lintel is a blank lit bar. Wording belongs to ops-light.
- Do not commit `Sixth-Berth.html`, `views/` or `Review.pdf` from this branch. `eyes.tsv` needs a fresh `proof.mjs` run after merging.

## Later passes

- **The Grin floor is flat.** With unstaggered rows, the heads in front still crop Mab's shoes from rows three and four even after the 0.3 m lift. A 0.15 m-per-row stepped rake or staggered seats is the real fix, and it needs architecture and flow.
- Cabinet cards and the arm's-length repeat of the split face.
- A sheltered stopping place in the Sluice outfall room, looking back at the hand.
- Occupied-seat views with audience proxies, and motion-off versions of the drips and falls. All geometry here is a still pose.
- Glare from the acid falls next to the steady-lit product bank.
