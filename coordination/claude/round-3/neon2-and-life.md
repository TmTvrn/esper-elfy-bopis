# Wonder Wheel · round 3 · Neon pair revisions and native life (Claude reviewer 4)

Read-only review across three builds: `eba82d8` (port 5203, `shift4`), `45480f9` (5206, `shift6`) and `d9d0ba8` (5207, `shift7`). Paths are relative to `art-source/shelf-atlas/display-lab/floor/`. **Verified** means read in code or seen in a capture made for this review. **Proposal** means an untested suggestion. All captures are 1280×720 at cart height (`&eye=cart`, 0.95 m), serialized through the shared browser lock. They are kept by build under `/tmp/claude-0/s/188646723268/scratchpad/`: `r4/` for eba82d8, `r5/` for 45480f9 and `r7/` for d9d0ba8.

## 1. Cabinet 13 / Split Grins: original vs `neon` vs `neon2` vs the 45480f9 default

Views: `?shot=cabinet&eye=cart` and `?shot=signalAisle&eye=cart`, each in color and with `&look=gray`. Gray values (0–255) are measured in the same boxes as in round 2: middle-row slot, slot back and stage. These are verified.

| Build / cast | Hushlurk slot (mean/SD) | Slot back | Hushlurk vs back | Mab slot (mean/SD) | Mab stage (mean/SD) |
|---|---|---|---|---|---|
| eba82d8, original | 75 / 33 | 75 (teal `#137575`) | 0 | 90 / 65 | 90 / 68 |
| eba82d8, `neon` | 67 / 25 | 75 | **−8** | 81 / 52 | 84 / 60 |
| eba82d8, `neon2` | **67 / 25** | 75 | **−8** | 81 / 52 | 83 / 59 |
| 45480f9, default (corrected pair) | **38 / 29** | **26** (`recess #0f1d3a`) | **+12** | 60 / 59 | 83 / 59 |
| 45480f9, `&cast=original` | 46 / 41 | 26 | +20 | 71 / 73 | 90 / 68 |

**Findings:**
- **eba82d8 did not change the slot (verified).** `cabinet-wall.js` matches `69fef82`, and `neon2` gives the same values as `neon`. About 4.5k pixels differ around the two figures.
- **What `neon2` changes is in hand-scale detail.** Mab's seam is a slightly wider dark wedge and her eyes have darker rims. The stage value does not move.
- **45480f9 fixes the value problem (verified).** It adds `recess='#0f1d3a'` to the Split Grins slot interiors (`cabinet-wall.js:7, 49`) and a matte `plinth` band under Hushlurk only (`:64, :165`).
  - Hushlurk now sits **12 levels above** its back, where it was 8 below. Its legs and shroud read in gray at the cart stop.
  - This matches my round-two proposal (`fir #123140`) and Neon's recess audit (fe43c69).
  - The audit's **rear-only teal rim is not present**. The lime trim rim stays (`:63`).
- **Remaining gap (verified).** The corrected Hushlurk still separates less than the original does (+12 vs +20). Mab's slot contrast also trails the original's (SD 59 vs 73).
- **Proposal:**
  1. Add the rear-only rim, a 1–2 cm `#137575` strip behind the figure (not under the claws), for another 6–8 levels.
  2. Lift Mab's dress albedo toward the original's cream.
- **The stage is unchanged** (`fir`).
- **Aisle at 12 m** (`signalAisle`, verified): only the pale heads read, in every cast.

**Verdict (verified): adopt the 45480f9 default pair.** Hushlurk goes from a fail to a pass at the cart stop. Keep `&cast=original` as the value reference until the rim lands. I did not re-measure on d9d0ba8: `cabinet-wall.js` is unchanged from 45480f9 to d9d0ba8.

## 2. Native life under the no-Earth-animal rule

The test (from `casting/local-life.md`): the creature must still read as an original species once its accessories are removed, through its own silhouette, sense organs and movement or grip. I captured each creature at cart height in color. The verdicts are judgments from those captures; the code citations are verified.

| Creature (commit, code) | Build, capture | Silhouette at cart height | Verdict |
|---|---|---|---|
| **Twill**, overhead (3ddcf70, `twill.js:1, 84, 124`) | 5203, `?shot=glider` | Six open harp ribs fan from twin collars around a spool, with a multi-eyed mask and a knuckled pennant tail. The old manta outline is gone. | **Pass** |
| **Twill young**, porthole relief (3ddcf70, `abyss-window.js:1`) | 5203, `?shot=porthole`, `glider` | Seen top-down: a four-eyed head, an orange thorax and six jointed, radiating limbs with knuckle dots. It reads as a **spider or water strider**. | **Fail** |
| **Liloon** (3ddcf70, `liloon.js:1-3`) | 5203 and 5207, `?shot=plush` | A crescent cradle with a dark star-lit face and four-point pupils. It reads as a moon pod. The 0d15d18 reading nook is not in frame; `plush-head` from `local-life.md` opens the menu. | **Pass** (nook not checked) |
| **Sapwell** (3ddcf70, `attic-walls.js:370`) | 5203, `?shot=village` | The young read as original: an arched stalk, one eye, a lantern belly. The adults on the house tiers have a hooked crest over the eye, which reads in profile like a **parrot head**. | **Pass. The adults are at risk.** |
| **Pellune** (6824851, then a04667b, `star-shoppers.js:146-211`) | 5203 → **5207**, `?shot=post`, `?shot=rush` | At 5203: a tall, pointed, upright loop read as a rabbit ear. At **5207**: the second resonator is now a side ring, and from the rush/doorway view the head no longer reads as eared. But in the 3/4 view at `post`, the brow resonator is **still a tall pointed almond** that reads as **one rabbit ear**. | **Improved. Fails in 3/4 view.** |
| **Vellu** (6824851, then a04667b, `star-shoppers.js:229-260`) | 5207, `post`, `rush` | The crest is now a single rolled teal wave over three lenses, so there is no wool read. The rimmed lenses still read slightly as goggles. | **Pass** |
| **Lumae** (6824851, `star-shoppers.js:301-353`) | 5203 and 5207, `?shot=departures` | A round dark face with big amber eyes in a faceted crystal chime. Generic, but no ears or muzzle. | **Pass** |
| **Folds** (6824851, `post-folds.js:1-71`) | 5203, `?shot=folds` | Pleated paper trunks from ink wells, vellum faces, nib hands. | **Pass** |
| **Veyro** (c37cda1, `luna-line.js:1-23, 73`) | 5203, `?shot=shuttle` | An evenly ribbed, curled pressure tube with an intake bell and a one-eyed face plate. The ribs plus the curl read slightly as a **curled shrimp or grub**. | **Pass, borderline** |
| **Tirri** family (5760602, `picnic-family.js:1-12`) | 5207, `?shot=picnic` | The adult is a broad dark face under a large hollow harp, with three-string tuning pegs. The young is a round face under a closed coral hoop with one string. The closed hoop reads as a handle or harp frame, not ears. | **Pass** |
| **Scoria Dipp** (aab7a06, `scoria-cast.js:1-3`; Gallery 51 itself) | 5207, `?shot=forge` | A furnace-mouth head with teeth on the rim, a fire pool inside, a heavy two-handed ladle grip and a linked collar. It is a Gallery source character, and the furnace silhouette reads from the aisle. | **Pass** |

### One anatomy change for each fail or risk (proposal)

1. **Twill young** (`abyss-window.js`). Close each of the six harps into a **continuous hoop anchored at both ends**, like the overhead bubble arc of **Lather Brill** (`refs/bubble_wisp.jpg`). Drop the knuckle dots, so that no free, jointed segment can read as a leg.
2. **Pellune**, brow resonator (`star-shoppers.js`, the a04667b "crowns the brow" ring). Make the aperture **round and tip it forward along the line of sight**, or **droop it to the side in a spiral coil** like **Twitchbit**'s lobes (`refs/twitchbit.jpg`). An upright pointed almond above a round head will always read as an ear in 3/4 view.
3. **Sapwell adults** (`attic-walls.js:370`). Put the eye **inside a lantern-shade hood** and give the adults **two long, brass-banded jointed legs**, as on **Lampstalker** (`refs/lampstalker.jpg`). The beak-like hook becomes a lamp shade.
4. **Veyro** (borderline, optional; `luna-line.js:22`). Break the even ribs into **staggered stained-glass panels of unequal width**, like **Vitreel**'s lancets (`refs/vitreel.jpg`).

## Capture list

| Check | Query |
|---|---|
| Neon pair | `?shot=cabinet&eye=cart[&cast=original\|neon\|neon2][&look=gray]` on 5203 and 5206 |
| Life | `?shot=glider`, `porthole`, `plush`, `village`, `post`, `rush`, `folds`, `departures`, `shuttle`, `picnic`, `forge`, each with `&eye=cart` |
