# Lantern Lift crest: from luna moth to Twill's harp hoops

Reviewer 2. **Patch:** [crest-lantern.patch](crest-lantern.patch), 118 lines, against **468ee0f**.

- **Built and tested in:** my scratch worktree `scratchpad/liftwt`, served on port 5222. That server is now stopped.
- **Applies cleanly:** `git -C shift14 apply --check` passes.
- **No stock, logo, transport or clearance changes.**

## The change

**`floor/lantern-car.js`**

- The function `luna(g)` (lines 26–75) is replaced by `harp(g)`. The call site changes from `luna(frame)` to `harp(frame)`.
- **Two open hoops after Twill's harp kites** (`floor/twill.js:150`, "two rails, bridged by three strings carrying pulse beads"):
  - each hoop has a gold outer rail with a violet inlay, running up from the spool, over the top and down to an open end with a gold knob;
  - a shorter brass inner rail ends in a lilac knob;
  - three silk strings, each carrying one pulse bead in mint, pink or silk on a gold collar;
  - the rails never close, so there is no wing plate or eyespot.
- **One lens on the spool** replaces the two antenna scrolls and their tips: a gold ring, deep backing, mint glass and an off-centre glint, which reads as glass rather than a pupil.
- The moth's two mint "eye" jewels on the body are removed.
- The spool, gem and cap are unchanged, and both faces are finished.

**`floor/play.js`** adds three shot names. The car parks on the camera's floor, so each shot shows the crest at one height:

| Shot | Floor | Camera |
|---|---|---|
| `?shot=liftCrest` | 01 | Past the crane arm, at about 2.4 m |
| `?shot=liftCrestLoop` | 02 | Across the atrium from the rear rail |
| `?shot=liftCrestAttic` | 03 | Across the atrium from the rear rail |

Add `&eye=cart` or `&look=gray` to any of them.

## Checks

**Bounding box** (crest group in car coordinates, every vertex; `r10/bbox.mjs`):

| | min x, y, z | max x, y, z | parts |
|---|---|---|---|
| Before (luna) | −0.808, 2.612, −0.113 | 0.808, 3.467, 0.113 | 86 |
| After (harp) | **−0.789, 2.615, −0.105** | **0.789, 3.411, 0.105** | 42 |

The new crest is inside the original box on every axis: 19 mm narrower on each side, 56 mm lower and 8 mm thinner. It adds no collision solid and does not touch the cabin, gates, shaft frame, lintels or the ride.

**Tests and route checks:**
- `node --test tools/*.test.mjs` in liftwt: **473 / 474**. The usual failure is "island stock and tour photos…", which needs private atlas photos.
- `recheck.mjs --root liftwt --only route,timed,liftpass` against the same run on 468ee0f: **no changes** (53 rows, 0 failing, 2 info).

**Before/after captures.** The files are in `/tmp/claude-0/s/188646723268/scratchpad/r10/`; `B` is before, `A` after, same views.

| View | Files | Reads as |
|---|---|---|
| 01 eye height, colour and gray | `cmp2-liftCrest.png`, `cmp2-liftCrest_look_gray.png` (crops of `B2-`/`A2-liftCrest*.png`) | **Before:** a teal and lilac moth with eyespots, veins and two antennae. **After:** a gold harp hoop strung with three bead strings; the gray version keeps the rail and string contrast. |
| 01 cart height, colour and gray | `B2-`/`A2-liftCrest_eye_cart*.png`, `cmp2-liftCrest_eye_cart.png` | At 0.95 m the crest sits above the frame bar and is hidden in both versions. Nothing about the car changes. |
| 01 oblique (existing `?shot=lantern`), eye and cart, colour and gray | `b-lantern*.png`, `a-lantern*.png`, `cmp-lantern.png` | Wing → open hoop with beads |
| 01 front (existing `?shot=lanternLift`), eye and cart, colour and gray | `b-lanternLift*.png`, `a-lanternLift*.png` | The crest is behind the LANTERN LIFT lintel from here, both before and after. That is why the new shots exist. |
| 02 and 03 (new) | `cmp-liftCrestLoop.png`, `cmp-liftCrestAttic.png` (3× crops) | **Before:** a green moth silhouette above the car. **After:** two gold hoops with beads. |
| Inside the car (`?shot=lanternView`) | `cmp-lanternView.png` | Identical. The crest sits above the cabin roof and cannot be seen from inside. |

**Earth-animal read.**
- Compared with Twill's harps in `twill.js` (open rails, three strings, pulse beads), the new crest reads as an **instrument**: a pair of open lyre or harp hoops on a spool.
- At 02 and 03 distance, the two hoops side by side could read as **spectacles**. That is not an animal, but if Codex wants more instrument character, tilting each hoop outward by about 12° (`hoop.rotation.z=-side*.2`) would break the symmetry.
- With no wing plates, eyespots, veins or antennae left, it no longer reads as a moth, butterfly or any other Earth animal. [J]

**Out of scope, flagged.** The 02 landing still carries the "moth atlas" wall art (`floor/lift.js` `liftLandings`, `?shot=moth`). Its paired wing ovals with eyes read as a moth in the same way. It is a separate fixture, so I left it alone.

## Follow-up at 31d1d92 (shift15): tilt variant and the 02 wall

**Tilted variant.** [crest-lantern-tilt.patch](crest-lantern-tilt.patch) is a complete alternative to crest-lantern.patch; it includes everything in that patch. Both apply cleanly to 31d1d92.

- **What changes:** each hoop leans 12° outward (`TILT=.21` rad), pivoting on the spool end of its rails. The hoops are scaled to 0.9 and raised 0.065 m, so the crest stays inside the moth's original box. Setting `TILT=0` restores the upright version.
- **Bounding box:** x ±0.736, y 2.615–3.347, z ±0.105. The original box was x ±0.808, y 2.612–3.467, z ±0.113.
- **Tests:** 479/480, with the usual atlas failure. `recheck --only route,timed` against 31d1d92 reports no changes.
- **Captures:** `/tmp/claude-0/s/188646723268/scratchpad/r11/`. `cmp-liftCrestLoop.png` and `cmp-liftCrestAttic.png` show 3× crops, upright on the left and tilted on the right. The full frames are `U-*` and `T-*`, plus `T-liftCrest.png` for 01.
- **Decision: keep the tilted version.** Upright, the two hoops are equal circles side by side at the same height, which is exactly the spectacles read from 02/03. Tilted, the tops splay apart and the open ends tuck in, so the pair forms a lyre-like V.
- **Costs:** the hoops are 10% smaller. From 02/03 the difference is only a few pixels, so the effect is modest. Apply crest-lantern-tilt.patch *instead of* crest-lantern.patch.

**02 landing wall (`?shot=moth`): no patch needed.** The moth atlas no longer exists. In b3d6069, Codex replaced it with `lanternColony()` (`floor/lift.js:109–160`). It is a modelled local-life form: a rolled hood rim after Sporelight Drifter (Gallery 79), three lenses on stalks after Sowerby Drift (49), resonating chambers after Gourdmaestro (308) and a trail of light beads (`r11/T-moth*.png`, colour, cart height and gray). It reads as an original three-eyed creature, not as a moth or butterfly. Its curled feelers could hint at a squid, but no Earth species reads at once. I am not adding moth-wall.patch: the frame, position and size were already kept by Codex's own replacement.
