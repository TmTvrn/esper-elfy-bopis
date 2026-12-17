# Close-out visual review: lift crest from the landings, and the remaining shape and name items

Reviewer B. Read-only. **Before** is port 5223 (`shift15`, 31d1d92, unpatched). **After** is port 5224 (`finalwt`: crest-lantern-tilt, crest-masquerade, window-homes and window-roles patches). Captures are 1280×720, serialized under `browser.lock`, and saved in `/tmp/claude-0/s/188646723268/scratchpad/r13/` (`B-*` is before, `A-*` after, `cmp-*` and `zoom-*` are crops). For views without a named shot, `r13/cap.js` adds `views.custom` to play.js at request time, and optionally forces the car height `lantern(y,0,0)`. The job lists are `jobs1.json` and `jobs2.json`. Paths are relative to `art-source/shelf-atlas/display-lab/`.

## 1. Lantern Lift crest

**Standing spots.** On 02 and 03, shoppers leave the car forward onto the front balcony (`lift.js:1-2`). On those floors the rear side is walled (`lift-shaft.js` `liftWalls`), and the front lintel sits at z 6.136 (`lift.js:26-50`). I used two spots on each floor:
- **door**: (6.35, 5.17), the `moth`/`atticExit` stop just outside the gates, looking at the car;
- **balcony**: (6.35, 2.31), the `balconyLift` stop.

Each was captured at 1.62 m and with `&eye=cart`, in colour and with `&look=gray`, before and after. That is 32 frames (`{B,A}-L{2,3}-{door,balc}[-cart][-gray].png`).

**Visible from a landing? No, at all 32 frames.** The crest is between 2.61 and 3.35 m above the car floor and 1.28 m behind the lintel. The LANTERN LIFT lintel (2.39–3.0 m), the split arch and the gold gem (up to 3.61 m) hide it from both spots, at both heights, before and after. I compared before against after above the lintel:
- **Door, both floors:** no pixel differences (diff > 24) in any variant, apart from a 4 px strip on `L2-door-cart`, which is a wheel gondola seen through a gap.
- **Balcony on 03:** no pixel differences.
- **Balcony on 02:** the only differences are the turning wheel behind the shaft (`cmp-L2-balc-top.png`).
- A teal tip below the arch gem is identical in both versions (`zoom-L2-balc.png`), so it is not the crest.

So the crest change makes **no difference from either landing**. Codex's "two landings" check passes trivially: nothing is visible to judge.

**Where it is visible: across the atrium.** These are custom views with `liftCrestLoop` and `liftCrestAttic` coordinates, 19 m away, about 30 px wide (`cmp-xLoop.png`, `cmp-xAttic.png`).
- **Before:** an unmistakable teal and lilac moth with eyespots.
- **After:** two gold hoops with bead strings and a mint lens. No moth or butterfly read.
- **At 03** the two rings plus the centre lens still give a faint **spectacles or goggles** read. The tilt does not separate them much at 30 px. This is not an animal; I'd accept it.
- **At 02** the Lantern Colony's two pink stalk lenses on the far wall line up just above the hoops (in both builds). They are not part of the crest, and I see no combined face.
- **At cart height** from that rail spot, a rail post hides the shaft (`B/A-xLoop-cart.png`).

**Mid-travel and clipping (verified).** I forced the car height to y = 2.7 and 8.1, viewed from across the atrium (`cmp-M1`, `cmp-M2`), plus:
- y = 7.9, seen from the 03 door looking down the open shaft (`cmp-M3.png`);
- y = 6.0, seen from the 02 door looking up (`cmp-M4.png`).

The hoops pass the 02 and 03 slab edges without touching the uprights, the slabs or the gates. In M4 the lintel hides them. Geometry agrees:
- the crest spans x ±0.736 and z ±0.105 about the shaft axis;
- the nearest shaft parts are the inner faces of the plum rails and gems, at |x| ≥ 0.881;
- the landing slabs and lintels sit at z ≤ 6.40 or z = 8.54, and the crest's z band is 7.315–7.525.

**One minor, unreachable finding.** Seen top-down in M3, the unchanged dark spool capsule with its gold ball cap still suggests an insect body between the hoops. In play, `liftRide.pose` always parks the car on the observer's floor, so a shopper can never look down an empty shaft. No action.

## 2. Otherself Manor masquerade crest (5224) — verified

I checked `?shot=dollhouse`, plus `&eye=cart`, `&eye=cart&look=gray` and `&look=gray`.
- **Before** (`B-dollhouse.png`): an owl face on both towers.
- **After:** a fan of five glass lancets with gold leading bars (`zoom-A-dollhouse-L.png`). There are no paired eyes, beak or feather quills, and the panes separate in gray.
- The OTHERSELF and AFTERLIGHT logos, STAR CAPES and MOON MASKS, the light rows and the window figures are all unobstructed at both heights.

## 3. Remaining items at 31d1d92

`floor/wonder.js`, `abyss-window.js`, `attic-walls.js`, `plush-playbills.js`, `visitor-prints.js`, `lab/items.js` and `catalog/` are all unchanged between 427fa8e and 31d1d92. The text counts come from a re-run of `r9/texts.mjs` and `r9/cards.mjs` against shift15, saved as `r13/t15.json` (3,115 labels) and `r13/c15.json` (9,275 cards).

| Item | file:line | Status at 31d1d92 | Evidence (query) | Next step |
|---|---|---|---|---|
| Wheel form-2 passengers | `floor/wonder.js:244-247` | **Open**. Codex owns this. | `B-xLoop.png`: the blue car shows two tall ear pips. Also `?shot=loop&eye=cart` | Codex |
| Masquerade crest | `floor/attic-walls.js:284-296` | Open at 31d1d92; **fixed by our patch** | `?shot=dollhouse` before and after (§2) | Apply `crest-masquerade.patch` |
| Lantern Lift crest | `floor/lantern-car.js:26-75` | Open at 31d1d92; **fixed by our patch** | §1, from across the atrium | Apply `crest-lantern-tilt.patch` |
| Young Twill porthole relief | `floor/abyss-window.js:1-28` | **Open** | `?shot=porthole&eye=cart` (`zoom-porthole.png`): four-eyed head, orange abdomen, six jointed legs. **Spider**. | Close the harps into hoops and drop the knuckle dots (static-shapes #4) |
| Sapwells | `floor/attic-walls.js:370-485` | **Open** | `?shot=thimble&eye=cart` (`zoom-thimble.png`): a row with hooded ringed eyes and orange bellies. **Puffin or toucan**. | Lantern-shade hood and Lampstalker legs (#5) |
| Paper Works logo | `floor/paper-shelf.js:48,76,150` (the `paper` logo art) | **Open**. The 31d1d92 change only renamed PINECONE to LODECONE KIT (`:66-78`). | `?shot=paper&eye=cart` (`zoom-paper.png`): two upright **rabbit ears** on the lantern | Redraw the logo art (#6) |
| "CORAL" tags | `floor/plush-playbills.js:16` | **Open** | `?shot=bay18&eye=cart`: a front carton, lower left; `t15.json` | EMBER |
| "Coral hatchling $29.99" | `floor/plush-playbills.js:21` | **Open** | Bay 18 TONIGHT'S CAST board; `t15.json` | "Ember hatchling" |
| "PC mouse" | `catalog/catalog.js:1097` | **Open**: bay 34 plus extras 10 and 34, 4 cards | `t15.json`, `c15.json` | Visitor override, e.g. "Click puck" |
| "Machine Man Dolphin" | `lab/items.js:41-44` | **Open**: E card on 14 packages in bay 11 | `c15.json` | Visitor title override that drops "Dolphin" |
| WGSH (Robin), (Spider-Man); "Spider-Man figures" | `catalog.js` research rows 014–018; `:894` | Unchanged: 82 cards in bay 01, plus 3 tickets | `c15.json`, `t15.json` | Keep: these are people's names (static-names #5–6) |
| Husky Models; John Bull Printing Outfit | `catalog.js:86`; `displays/15.js:10` | Unchanged; **false positives** | `t15.json` | Keep |
| 02 "moth atlas" wall | `floor/lift.js:196` (`lanternColony`) | **Superseded** by Codex (b3d6069) | `?shot=moth`, `r11/T-moth*` | None |
| Bay 10 spines | `floor/game-shelf.js:13-25` (spine depth in mm), `:60-73` | New in 31d1d92. A **legibility** item, not an Earth read. | `?shot=bay10&eye=cart` (`zoom-bay10.png`). Spines are 18–68 mm, or about 2–7.5 px (~111 px/m): Gem Gobble 2 px, Twitchbit 3.5 px, median 5 px. Spine titles are unreadable, but face-out covers and tickets name all 11 titles, and none contains an animal word. | Accept them as colour bars. If needed, face out one Gem Gobble or Twitchbit per row. |
| The Lucky Bull; Dewdrop Minnow | `casting/roster.tsv:432`; `:315` | Unchanged. Gallery names are canonical, so I only flag them. | — | Gallery owner's decision |

## New findings at 31d1d92

- **Diff grep** over `floor/` and `lab/` since 427fa8e: 11 hits, all false positives. They are `bear`/`owl`/`cat` inside "weight-bearing", "bowls", "Syndicate", "catalog" and "catch", plus the colour constant `coral` in `game-shelf.js`. No new player-visible Earth word.
- **New Neon GLBs** `ranger_gecko`, `spout_tortoise` and `cone_tusker` have Earth words in their **internal IDs only**. They display as Gallery figures Moplurk, Galltank and Lodecone (`roster.tsv:23,38,39`). Those names are canonical and out of scope.
- **The 11 new Video Games titles** (`game-shelf.js:13-25`) are clean. The rendered label strings with animal words are the same six as at 427fa8e: CORAL, Coral hatchling, Husky, John Bull, PC mouse and Spider-Man.
- I found no new Earth-animal silhouettes in the 10 cart-height views checked. The only new observations are the minor lift-crest ones in §1: a faint spectacles read at 03, and an insect-like body seen top-down, which no shopper can reach.
