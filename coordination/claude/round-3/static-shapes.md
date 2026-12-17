# Round 3 · Earth shapes on static props (Claude reviewer 4, SHAPES half)

Build `427fa8e` (port 5218, `shift12`), read-only. All captures are 1280×720 color stills at cart height (`&eye=cart`, 0.95 m), serialized through the shared browser lock. They are in `/tmp/claude-0/s/188646723268/scratchpad/r10/`. Paths are relative to `art-source/shelf-atlas/display-lab/floor/`.

**Scope.** Modelled props and scenery only, not packaged toys or Gallery figures: the Gallery's names and silhouettes are canonical. Shadow Show's swallows are already being replaced in 427fa8e, so they are excluded. **Verified** means seen in a capture and read in code. **Proposal** means an untested suggestion.

**Method.**
- I grepped `floor/*.js` for about 70 animal words in names and comments. The hits were mostly false positives (`ray` for ray casting, `seal`, `mouse`).
- Genuine leads: `lantern-car.js` (wings, eyespots), `expedition-end.js:2` (a "leaf beetle" kit, which is packaged and out of scope), and the "Orchard Dragons" island (dragons are not Earth animals).
- There is **no "lantern beetle"** anywhere in `floor/` or `casting/`.
- `sky-ray.js` now builds **Twill** (`weaveTwill`). Only the internal mesh name `'Abyss sky ray'` remains, which is not player-visible and should stay as an ID.
- Most findings came from looking: I rendered 20 cart-height views and judged each silhouette with its accessories ignored, using the test in `casting/local-life.md`.

**Rank key.** **Hero**: a landmark-scale shape seen from aisles or the start menu. **Noticeable**: reads from a normal cart path. **Close**: only reads at the fixture.

## Findings, ranked by how obvious they are from a cart

| # | Rank | What and where | View | Reads as | Local replacement (proposal) |
|---|---|---|---|---|---|
| 1 | **Hero** | **Wonder Wheel passengers, crest form 2.** Three pips fan upward from the cap: two tall painted ones and one short trim one. `wonder.js:244-247` (`form === 2`, every fourth car) | `?shot=loop&eye=cart`, and the start-menu backdrop | **Rabbit ears.** The blue car is the clearest. | Replace the three pips with **three thin, uneven stalks, each ending in a bead eye that leans a different way**, after **Thumbsquish**'s three uneven eye stalks (roster). It becomes a sense organ, not ears. Keep the existing paint and trim colours. |
| 2 | **Hero** (Attic) | **Otherself Manor masquerade crest.** Two tilted gems with pearl "pupils", a central gold gem, and twin spires on the towers above. `attic-walls.js:284-296` | `?shot=theater&eye=cart` (top right), `?shot=bay07&eye=cart` (top left) | **An owl face**: two big eyes, a beak and ear tufts | Drop the centre gem "beak" and the paired pearl pupils. Build **one tall stained-glass lancet eye** in the middle, and turn the two side gems **upright as folded jewel lancets**, after **Vitreel** (`refs/vitreel.jpg`, "a stained glass eye and folded jewel wings"). The spires can stay once there is no face for them to crown. |
| 3 | **Noticeable** (hero while riding) | **Lantern Lift crest**: luna fore- and hindwings in cloisonné with eyespots, plus two curled antenna scrolls. `lantern-car.js:26-75` (`luna()`) | `?shot=lantern&eye=cart`: it shows through the shaft frame above the cab | **Luna moth or butterfly** | Replace the wing pair with **two open harp hoops strung with pulse beads**, after **Twill** (`twill.js`, local-life "gathers light in six open harps"). Replace the antenna scrolls with **one lens on the body**, so it reads as a light-gatherer. |
| 4 | **Noticeable** | **Twill young, porthole relief.** Seen top-down: a four-eyed head, an orange thorax and six jointed radiating limbs with knuckle dots. `abyss-window.js:1-28` | `?shot=porthole&eye=cart` | **A spider or water strider** | Close each harp into a **continuous hoop anchored at both ends**, after **Lather Brill**'s bubble arc (`refs/bubble_wisp.jpg`). Drop the knuckle dots. *(Repeated from `neon2-and-life.md`; still unfixed at 427fa8e.)* |
| 5 | **Noticeable** | **Sapwells on the Moss & Moon house tiers.** A dark hood arching over one big eye, with a round orange lantern belly; the young sit in rows. `attic-walls.js:370-485` (`sapwell`) | `?shot=thimble&eye=cart` (left tiers), `?shot=village&eye=cart` | In profile, **a toucan or puffin**: a dark cap, a ringed eye and an orange "bill" | Put the eye **inside a lantern-shade hood**, and give the adults **two long, brass-banded jointed legs**, after **Lampstalker** (`refs/lampstalker.jpg`), which local-life already names as the source of the arch. |
| 6 | **Noticeable** | **Paper Works logo mascot**: a red paper-lantern body with two tall upright ears and little legs. Placed at `paper-shelf.js:48, 76, 150`; the art is the `paper` logo sheet. | `?shot=paper&eye=cart` (sign band) | **Rabbit ears** on a lantern | Redraw the logo creature with **one folded paper crest that curls forward over the lantern, like a nib**. This borrows the **Folds**' curled writing nib from `post-folds.js` and local-life ("a strip of paper unfolds…"). This is a logo-art change, not geometry. |

## Checked and passing (verified)

- **The Paper Works ink gliders** (`?shot=paper`): folded fin stacks, two eyes and a curled tassel tail. No Earth read.
- **The Loop wall marker over the Lantern Lift balcony** (`?shot=moth`): a multi-eyed, antenna-tipped original. Only the view's key is named "moth", and keys are internal.
- **Twill overhead**, which replaces the old sky ray (`?shot=glider` / `porthole`).
- **Washroom and staff icons**: sun, moon and lotus (`staff.js:9-12`, `guest.js`).
- **The Luna Line balloons**, Veyro (borderline; see `neon2-and-life.md`) and the Chimepuff signs.
- **Pocket Circus, Afterlight, Little Wild, Thimblewood and Ink Parade fronts.** Their creature figures are Gallery collectibles or local residents, outside this scope.
- **Department emblems**: the `wing` form on 13, 26 and 32 is an abstract wing, not an animal.
- **Island "Orchard Dragons"**: a dragon is not an Earth animal.
- Not checked: the theater puppets inside Jawbox (`?visit=jawbox`), which need Explore, and the shopper animations, which are not static.

## Notes

- **Do not rename IDs.** `'Abyss sky ray'` (`sky-ray.js:8`), the `moth` view key (`play.js:504`) and the `luna` function name are internal. If the moth crest changes, rename `luna()` to match the new form in the same commit for readability only.
- **Order of work (proposal).**
  - Items 1 and 2 are the cheapest high-impact fixes: about 4 and 12 primitives each, with no new assets.
  - Item 3 is one function.
  - Items 4 and 5 are relief or geometry edits.
  - Item 6 needs logo art.
