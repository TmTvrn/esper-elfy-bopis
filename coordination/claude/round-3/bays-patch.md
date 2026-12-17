# Round 3 · weak-bay patch: aisle landmark trial and before/after scores (Claude reviewer 4)

**Patch:** [`bays.patch`](bays.patch), 99 lines, now rebuilt against **`fc123b5`** in a scratch worktree (`baywt2`; its server on port 5209 is stopped). It touches `floor/department-signs.js`, `floor/crest-studies.js` and `floor/studio-shelves.js`.

`git apply --check` is clean on `fc123b5` (shift11). The first version, built against `d9d0ba8`, was clean on `dd5a7ae` and `b7b2f31`. The only change since then is the 0.3 m post under Foamback (`department-signs.js:221-226, 289` at fc123b5).

**Tests.**
- `node --test tools/*.test.mjs` on fc123b5 with the patch: 414 pass, 1 fail. The failure is the usual atlas-photos test (#228 here, #192 on d9d0ba8).
- `department-signs.test.mjs` passes.
- `recheck.mjs --only route,stock --baseline baseline-d9d0ba8.json` on d9d0ba8: **no regressions**. Every changed row is "gone", meaning it belongs to a group that was not run. I did not re-run it on fc123b5: the post adds geometry only above the sign.

**Method.** Every touched bay and its nearest same-level neighbours were captured with `?shot=bayNN&eye=cart&look=gray` on 5207 (before) and 5209 (after), then scored with `tools/bay-score.py`. **Verified** means measured here; **proposal** means untested.

## Headline: the aisle landmark trial on bay 01 Action Figures (the bottom bay)

- **The change** (`department-signs.js:221-242, 289` at fc123b5). *Foamback*, an original three-eyed sprite on a pale foam curl, with three amber flame tips.
  - It is built twice from axis-aligned boxes: once as a front plate, and once as a plate crossing the aisle.
  - It is about 1.2 m tall and centred over the title, so both aisle directions see it. The `burst` emblem stays, so the paired-relief test still passes.
  - No violet is used.
- **Camera.** A custom cart-height camera down the aisle at x 16.1, aimed at bay 01's centre (20.2, 16.5). Distance is measured to the bay centre.

**Approach ladder.** Before is 5207 (d9d0ba8, no landmark). The lift 0 and lift 0.3 m columns are on fc123b5 with the patch.

| Distance (cart, gray) | Before (no landmark) | Lift 0 | **Lift 0.3 m (in patch)** |
|---|---|---|---|
| **9.0 m** (z 8.5) | Identified by text only: the `01 ACTION FIGURES` end plate. The overhead sign is edge-on. | Identified by text and shape: the three eyes resolve. | The same, with the figure higher above the sign. |
| **12.7 m** (z 4.5) | The end plate is small but legible. | The landmark reads as a figure above the sign. | The same. |
| **16.5 m** (z 0.5) | The "01" plate is about 20 px tall and just readable. The title is not. | The figure is **cut by its own sign**: in perspective it overlaps the title's top edge. | The figure **clears the sign completely** and reads as a pale three-eyed silhouette. |

**Correction (verified).** Earlier I wrote that Hero Hall (35) hides bay 01 at 16.5 m. That was wrong: I had cropped the wrong part of the frame. Recaptures on d9d0ba8 and fc123b5 are pixel-identical in that region. 35's sign sits to the left of the sight line, and bay 01's sign and landmark are visible at 16.5 m in every build.

**Verdict (verified).** First identification is by the "01" plate at about 16.5 m, both before and after; the landmark does not move that distance. What it adds is identification by shape from 9 to 16.5 m.

The full +0.4 m lift is not possible: the figure would reach 4.93 m, against the Attic balcony soffit bulbs at about 4.89 m above the Loop (`hall.js` soffit at `y-.49`). The 0.3 m post leaves the figure top at **4.83 m**, 6 cm clear of the soffit (measured from `buildFloor()` prims). It blocks no sign in the 9, 12.7 or 16.5 m frames, including Tiny Titans (36) and Hero Hall (35), and there is no 3.48 m rail on this sight line. No lateral offset is needed.

## Before/after scores (`bay-score.py`, cart height, gray; verified)

| Bay | Change in patch | Before 5207 | After 5209 | Δ | Same-level neighbours (before → after) |
|---|---|---|---|---|---|
| **01** Action Figures ● | `rocket`→`fern` (line 17) and the Foamback landmark | 40.4 | **45.0** | **+4.6** | 35: 62.8→62.1 · 36: 60.5→60.1 · 37: 71.5→71.5 |
| **13** Model Kits ▲ | `cobalt`→`coral` (line 20): `#132b63/#ff7a29/#8de8ff` → `#712344/#f45476/#ffbf81` | 41.3 | 38.8 | −2.5 | 22: 50.0→49.9 · 25: 60.1→60.1 |
| **12** Electronics ● | `night`→`rocket` (line 19): `#1a204b/#7052df/#75f3ff` → `#1a356a/#f24338/#ffc537` | 41.5 | 41.2 | −0.3 | 02: 48.8→48.8 · 36 (above) |
| **10** Video Games ● | `lime`→`orchard` (line 19): `#342161/#8646db/#c0f932` → `#164a4d/#4cb561/#ffda69` | 45.1 | 45.1 | 0 | 33: 75.8→75.4 · 34: 64.7→63.7 |
| **21** Discovery Lab ▲ | `lagoon`→`brass` (line 22) and **pale paddles** on the lock crest (`crest-studies.js:153`, copper→`light #fff2bd`) | 46.2 | **48.0** | +1.8 | 17: 51.3→51.3 · 30: 61.7→61.8 |
| **07** Mini Worlds ◆ | Gable windows enlarged and whiter (`crest-studies.js:58`, r .14→.17, `#fffdf0`). Tiny Batch logo 2.277→**1.6 m** (`studio-shelves.js:112`) | 67.3 | 67.5 | +0.2 | 06: 60.9→61.1 · 46: 64.0→64.0 |
| **11** Handhelds ● | *Back wall tested, then removed from the patch* | 72.4 | 72.4 | 0 | 10 (above) |

**Neighbours.** None moved by more than 1.0, so no fix pushed the problem next door (verified).

**Reading the scores.** Mast re-keys 10, 12 and 13 are hue changes, made to separate these bays in colour from neighbours that share their tone or a violet base. Gray barely registers them. Bay 13's −2.5 comes from a lower `sd` in the mast area: coral is closer in value to the surrounding fixture than cobalt was. It is kept for colour separation from 22 and 25 (both cobalt), but it is a candidate to drop if gray is the gate.

## Two requested changes, tested and left out (verified)

- **11 back wall** (`displays/11.js:140`, `#d9cdb8` → `#1f3f66`). The score fell from **72.4 to 63.3**. The dark wall pulled the centre mean down to the surround (dm 34→25), and the pale packages did not compensate. My round-3 proposal was wrong at the stop now that the console sign is live, so I reverted it.
- **Hushlurk's rear-only teal rim** (`cabinet-wall.js`, after the `plinth` line). With the specified `#137575` liner behind the haunches, the pale legs and body (50–115 gray) sat on a liner of 70–82, so contrast fell. Only the dark hem gained, from about Δ5 to Δ19. A deep-teal `#0a3f44` hem band was neutral. On the 45480f9 recess (about 20 gray) the figure already separates, so I left it out of the patch.

## Newer builds (verified; current code, patch not applied)

- **`dd5a7ae` (5211).** Bay 07 was restocked with local designs: **67.3 → 60.9** (own 0.72 → 0.66). The new packaging is darker, so the enlarged windows and the smaller Tiny Batch logo matter more there.
- **Near Cabinet 13 / Split Grins on 5211:** 09 Consoles scores 63.6 and 20 Collectors 51.3. Both are unchanged from d9d0ba8 within 0.7, so the moonlit skyline does not affect the bays.
- **`b7b2f31` (5214)**, touched bays without the patch: 01 40.9 · 07 60.9 · 10 45.0 · 12 41.4 · 13 41.3 · 21 46.3. These match d9d0ba8 apart from 07, so the deltas above should carry over.

- **`fc123b5` (5216), bay 07:** 63.2 without the patch and 63.4 with it (own 0.67 both). eea914c's print swap raised it from 60.9 on b7b2f31.
- **Heritage Manor (fc123b5, `?shot=bay07&eye=cart`, color; verified).** The centre back panel now shows the local Neighborhood Shops kit, a red armchair and a doll photo. There are **no Heritage Manor night photos** there. The code still maps atlas `044-14 → 093-01` (the Heritage Manor dollhouse hang tag, `presentation.js:40`), and `attic-walls.js:274, 278` still uses `093-01`. If any remain, they are on the attic wall and in small shelf facings, not in the centre.

Captures are in `/tmp/claude-0/s/188646723268/scratchpad/r9/` (the fc123b5 lift trials `l00-*` and `l30-*`, plus `bay07-*`) and in `/tmp/claude-0/s/188646723268/scratchpad/r8/` (`before/`, `after/`, `s8/`, `s9/`, and `app01*.png` for the approach ladder).
