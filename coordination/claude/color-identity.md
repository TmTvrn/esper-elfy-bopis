# Wonder Wheel · colour and identity review (Claude)

Reviewed at base 7cace75, under `art-source/shelf-atlas/display-lab`. This review only read the code and the running lab. **Verified** means read in code or seen in a capture. **Proposal** means a design suggestion that has not been tested. Paths are relative to `art-source/shelf-atlas/display-lab/floor/` unless they say otherwise.

**Method.** I loaded `buildFloor()` from `plan.js` in the running lab and dumped all 47 bays, the 14 islands and every `logo` accent along with its `display` anchor. A logo counts toward a bay when its display anchor is on the same level and within 3.6 m of the bay. I captured cart-height views by rewriting `play.js` in flight in Playwright: fixed views moved from y+1.62 (or 1.53 for `bayNN`) to y+0.95, which matches the **C** key at `play.js:352`. The repository was not touched. A `?cart` query does not exist today (see Q1).

## 1. Identity inventory

**Verified, structural.** Every one of the 47 bays has an overhead mast. It shows the number, `b.title.toUpperCase()` and a cut-out emblem in one of 12 tone triples (`department-signs.js:4-27, 174-211`). Every bay also has a hero front window: `show-windows.js:21-67` (line = 20 + bay id), and `buildWindow` throws when one is missing (`show-windows.js:79`). All 91 gallery logos are placed somewhere (counted from `accents`). All 14 islands have a hero build and a crest logo (`islands.js:17-30`). So the gaps are mostly not missing assets. They are **identity collisions**: one name appearing in several places, generic mast titles and duplicated mast designs.

### 1a. Bays missing a distinct brand logo or a distinct sign (verified)

| Bay | Level | Mast title (`plan.js:32-38`) | Window concept (`show-windows.js`) | Brand logo at bay | Mast design (`department-signs.js`) | Problem |
|---|---|---|---|---|---|---|
| 07 | ◆ Attic | Mini Worlds (wall) | Little Homes • Pocket parlors (:27) | **none** | lagoon/towers | No logo. Its brand name belongs to bay 47, and the Tiny Batch logo next door dominates the view |
| 11 | ● Loop | Handhelds (wall) | Pocket Pixels • Charm pets (:31) | **none** | pool/pocket | No logo. Its brand name belongs to bay 34 |
| 12 | ● Loop | Electronics (wall) | Twin Tabletop Games (:32) | **none** | night/signal = **same as 34** | No brand, no logo and a duplicated mast |
| 21 | ▲ Station | Discovery Lab (wall) | Discovery Lab • Tide and thunder (:41) | **none** (canal relief only, `department-signs.js:215`) | lagoon/lab = **same as 16** | The Bubbleform "Bubble Boat" endcap sits in front of it |
| 24 | ● Loop | Studio Arcade (wall) | Studio Arcade • Orbital game (:44) | **none** | night/stick | The Pocket Arcade wall logo next door reads as its sign |
| 10 | ● Loop | Video Games | Spellbound • Living bookends (:30) | Time Trial and Pocket Arcade nearby, no Spellbound | lime/cartridge | The window brand has no logo |
| 16 | ▲ Station | Science | Sky & Water • Science bench (:36) | Color Lab and Frostfire endcaps only | lagoon/lab = **same as 21** | Generic title, and the endcap brands stand in for it |
| 19 | ◆ Attic | Pocket Toys | Prize Claw (:39) | Pocket Circus, Snap Caps, Starline and Game Night nearby | rose/burst | No brand of its own. Four other logos crowd it |
| 03 | ▲ Station | Playsets | **Motor Pool** • Skyline circuit (:23) | Bath Brigade endcap | pool/towers | Three identities: Playsets, Motor Pool (bay 25) and Bath Brigade |
| 01 | ● Loop | Action Figures | **Hero Hall** • Fire and foam (:21) | heroes, rampart, witching | rocket/burst = **same as 35 Hero Hall** | Same brand and same mast as bay 35, 10 m away |
| 05 / 36 | ● Loop | Robots / Tiny Titans | — | own logos | cobalt/robot (×2) | Duplicated mast design |
| 06 / 46 | ◆ Attic | Fashion Dolls / Dress Circle | **Dress Circle** (:26) / Dress Circle (:66) | dress-circle on both, plus the `dress` island crest (`islands.js:727`) | rose/crown (×2) | **Three Dress Circles** within about 10 m, two different Dress Circle logos and an identical mast |
| 14 / 27 | ▲ Station | Building Sets / Brickworks | Fold City / Brickworks | own logos | rocket/bricks (×2) | Identical masts **7.2 m apart** on the back row |
| 04 / 38 | ● Loop | Soft Vinyl / Vinyl Vault | **Vinyl Vault** ×2 (:24, :58) | vinyl on both | berry/sprout vs berry/gem | Same brand on two bays, both using the same berry tone |
| 08 | ◆ Attic | Accessories | **Palace Charms** • Pearl lockets (:28) | Midnight Market endcap | coral/gem | Palace Charms also appears on the attic `harp` island and the attic charms wall |
| 31 | ▲ Station | Bubbleworks | Bubbleworks • Bubble harp (:51) | **Bubbleform** logo plus Goo Crew | pool/bounce | The mast name does not match the logo |
| 32 | ▲ Station | Wind-up Wonders (wall) | Wind-up Wonders • Clock tower (:52) | **Windwonder** (`clockshop`) | brass/wing | The name does not match, and the `clockshop` logo also appears on the Loop island and the Loop wall |

Duplicated mast designs, computed from `department-signs.js:14-27`: 1=35, 5=36, 6=46, 12=34, 14=27, 16=21. All six pairs share a level.

**Verified, islands.** All 14 have a distinct hero and a crest. They overlap with bays in these places:
- `compact`, Dress Circle: see bay 06/46 above.
- `harp`, Palace Charms: see bay 08 above.
- `crayons`, Ink Parade: also on the bay 15 window (:35) and on the Station back wall.
- `windup`, Windwonder: the same logo is on bay 32 (Station) and on the Loop back wall at -16, 45.98.
- `hatch`, titled Orchard Dragons: it uses the **Hatchwood** logo (`islands.js:848`), which also signs bay 23. The island title and its crest disagree.
- `drums`, Cozy Construct: it is on the Station but has `department` 40 (Cuddle Corner, Attic) (`islands.js:21`). See Q3.

Other logos that appear on two levels (verified): `geode` (Deep Glow, the Station wall, plus the bay 02 window on the Loop), `sports` (Station wall and bay 36 endcap), `clockshop` and `caps`.

## 2. Purple as the common thread (verified, then proposals)

**Where purple is now:**
- The whole store has an indigo ceiling, background and pin-light field (`hall.js:218, 301`) and violet fog (`hall.js:219`).
- Every balcony soffit is plum `#3a295a` (`hall.js:262`).
- The wheel tire and struts are `#332c51` and `#51447a` (`wonder.js:12, 149`).
- The mast number plates use ink `#171530` (`department-signs.js:3`).
- **The Attic level identity is purple.** Its walls are `#4b326e` and its main colour is `#7d51af` (`levels.js:9`; walls at `hall.js:256-258`). The Station is teal and the Loop is red.
- Ten wall enamel thresholds are dark purple, including cabinet, afterlight, sports, prism, odd, bit, geode, slime, arcadewall and theater (`hall.js:123-133`).
- Purple-family mast tones (lime, night and berry all have violet bases): **Station 1 of 16** (bay 30), **Loop 9 of 17**, **Attic 2 of 14**.

**Problems:**
1. Purple currently means three things: the store's ceiling, the Attic level and individual departments. On the Attic, purple runners and walls plus pink and rose masts (4 rose: 6, 19, 40, 46) and the pink Otherself, Dress Circle and Palace Charms displays merge into one magenta-violet mass (capture: island-compact).
2. The Loop has too much purple: 9 violet masts on a red level, so 04, 09, 10, 12, 24, 33, 34, 38 and 39 lose their identity to one another. Bay 11 is caught between violet neighbours on both sides (capture: bay11).
3. At cart height purple is mostly *overhead* (ceiling and soffits). It is not at hand height, where the shared cue would help the pickup.

**Proposal:**
- Make purple a fixed, small, repeated *structural* mark rather than a department hue. Use one violet "falling-star chip" (Codex's motif, `coordination/floor.md`) of one value (around `#7a4fd6`) in the same place on every mast number plate, endcap price rail and wheel car.
- Remove violet as the base of department tones: re-key `lime`, `night` and `berry` so their bases are non-violet, or limit purple masts to at most 2 per level.
- Shift the Attic's level identity away from violet so the chip still stands out there. One option is the midnight teal-green of the orchard (`#1f4f4a` walls with brass trim), which fits Codex's night-orchard idea. Keep the indigo ceiling as the shared sky.

## 3. Cart-height views, colour and grayscale (verified captures and proposals)

All captures are 1280×720 at eye height 0.95 m. The colour image is on top and the `&look=gray` image is underneath.

| View | Level | Accent | Value (gray) | Silhouette | Verdict and proposal |
|---|---|---|---|---|---|
| `bay21` Discovery Lab | ▲ | A teal fixture on the teal Station border with a lagoon mast. The orange canal is the only local accent | The mast reads (paper on dark). The canal relief and fixture body are both mid-gray | The flask emblem is clear, but the canal relief is thin. The Bubbleform endcap and wall to the left are louder | **Fails on identity.** Proposal: give 21 its own brand and logo (it hosts the Canal Lock Set pickup), switch the mast to `fern` or a new ochre tone so it stops matching 16, and replace the foreground Bubble Boat endcap with a 21 product. Enlarge the waterwheel on the cornice into a 1 m disc that turns |
| `toys` Build & Rescue / Bolt Crew / Ladder Track | ▲ | Red, yellow and black, with a distinct local palette | Strong. The tire and gear read as black on light floor and the masts are clear | Strong (tire, gear, crane) | **Passes** and is the reference example |
| `island-crayons` Ink Parade | ▲ | Red, yellow and blue crayons in front of the red and gold wheel hub | The crayon fan merges into the wheel's mid-gray spokes | From the approach, the crayon fan sits directly over the wheel hub, so the two silhouettes stack | **Partial.** Proposal: rotate the crayon fan about 30° or move the crest so it reads against the floor and back-row racks rather than the wheel. Give the fan black ink outlines (an ink pot motif) for separation in gray |
| `bay11` Handhelds | ● | Blue fixture between magenta and violet neighbours | The light back panel is close to the floor value and the hero has two small charm-pet cutouts | Weak. A generic rectangle | **Fails.** Proposal: name it (resolve the Pocket Pixels clash with 34) and add a logo. Turn one charm pet into a 1.2 m handheld-console silhouette on the cornice in mint/yellow, and keep violet only on the chip |
| `loop` overview | ● | Red runners, orange rails, teal columns | In gray the upper wheel rim (`#332c51`) **disappears into the indigo ceiling**. Only the light pips read | The wheel reads from the lower half only | **Partial.** Proposal: lift the tire to a mid-value (about L* 45, e.g. `#6e5aa8`) or add a continuous ivory rim line, so the store's landmark keeps its outline in gray from all three decks |
| `bay24` Studio Arcade | ● | Indigo fixture and purple joystick emblem next to the magenta and violet Pocket Arcade wall | The fixture is dark. The hero is three small figures on top | Weak. The Pocket Arcade logo reads as this bay's sign | **Fails.** Proposal: give it an orange or green local accent, a logo, and a hero silhouette above head height (the "orbital game" disc as a 1.5 m ring) |
| `attic` overview | ◆ | Purple walls, red runners, pink signs | The background is uniformly mid-dark. Distant signs blur together | The Attic islands only read through their logos | **Partial.** See section 2 (re-key the Attic level colour) |
| `island-compact` Dress Circle | ◆ | Pink island over a violet runner, in front of the pink 06 Fashion Dolls and pink Otherself | The arch bulbs read well in gray | The heart arch is good | **Fails on identity.** One name appears three times and everything is pink. Proposal: rename one of 06 or 46 (for example "Costume Closet" for 06) and re-key it to `orchard` or `lagoon`. Keep the island pink with a gold arch, and give 46 a gold/ivory carousel (its window is a snowflake carousel) |
| `bay07` Mini Worlds | ◆ | Teal fixture, otherwise mid-value | Everything is mid-gray. The Tiny Batch logo next door is the brightest object | Small pocket-house cutouts | **Fails.** Proposal: give it its own brand (resolve Little Homes with 47) and a logo. Use a 1.5 m roofline silhouette with lit windows (warm amber) on the cornice for a value peak |

**Screenshots worth keeping (colour/gray pairs, not committed: private Display Lab art):**
Each pair is the same `?shot=` view, first in colour and then with `&look=gray`, captured at cart height with [cart-shot.cjs](../../art-source/shelf-atlas/display-lab/tools/cart-shot.cjs).
1. `island-compact`: Attic pink and violet blur, three Dress Circles.
2. `loop`: the wheel rim disappears into the ceiling in gray.
3. `island-crayons`: the crayon fan stacks on the wheel hub.
4. `toys`: the passing reference, Bolt Crew and Build & Rescue.


## 4. Outstanding questions

1. **A cart-height query.** Should fixed views accept `&eye=cart`, so that reviews can reproduce these captures without rewriting `play.js` in flight? The change would sit at the views block, `play.js:365-392`.
2. **Bays 1–24 titles.** Are the generic mast titles (Action Figures, Handhelds and so on) intended as category aisles beneath brand windows, or should the mast carry the brand? The rubric's "matching department signs" (`LEVEL-RUBRIC.md`) suggests the mast and the window brand should agree.
3. Is the Station island `drums` (Cozy Construct) meant to stock department 40 (Cuddle Corner, Attic)? See `islands.js:21` and `feature-kit.js:8`.
4. Which name is canonical: Bubbleworks or Bubbleform, and Wind-up Wonders or Windwonder?
5. Where does "purple is the common thread" come from? `docs/art.html` specifies a shared ink and warm paper, not purple. Decide whether violet is the chip and wayfinding mark or the Attic's identity. It cannot clearly be both.
6. Should the three Hero Hall–derived windows (1, 35 and 36 all use concept 79) and the other shared concept refs (44: 6 and 7; 60: 11 and 33; 13: 16 and 21) be differentiated before the brand clean-up?
