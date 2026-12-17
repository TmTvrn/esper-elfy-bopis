# Casting review: repetition, one home per toy, Mab's sign

Claude casting reviewer, base `7cace75`, `art-source/shelf-atlas/display-lab`. **Verified** means measured from code, `tools/casting.mjs` or a screenshot. **Proposal** means a design recommendation that has not been built or tested. Paths below are relative to the display lab.

## 1. How much repeats

**Verified.** Codex's totals reproduce exactly: 768 placements of 432 models. 162 models repeat, 125 within one stop, 80 across stops and 43 both. The floor has 788 figure accents, and `casting.mjs` drops the 20 Blockhead Bullies (`tools/casting.mjs:9,23`).

Codex reads "stop" as "department", and the two differ:

* `casting.mjs` keys each placement by **tour stop**, not department (`tools/casting.mjs:30-43`).
* Of the 80 cross-stop models, 17 stay inside one department. Examples: Little Inventors wall plus its Steam lab window, and Bolt Crew lift plus quarry.
* Seven stops have no department ID (`kiosk`, `synth`, `games`, `starline`, `studio`, `plush`, `bubbles`), because attractions have no fixture (`tools/casting.mjs:11-13,39`). That makes Patchgrowl and Lather Brill look cross-department when they are not.
* That leaves **60 models in two or more real departments**. Four more repeat a concept inside one department, which gives 64 type-(d) duplicates.

| Class | Models | How it was decided | Examples |
|---|---|---|---|
| (a) Repeated stock | 32 | Two or more boxed copies of the same size, usually with one large sample | Trunkle ×3 boxes + sample (`puzzle`). Lanterngrin ×4 + 1.84 m sample. Starclock's boxed row under the clock (`floor/starclock.js:66-77`) |
| (b) Stage sample + boxed copy | 63 | One large figure plus one boxed copy at the same display | Mab 1.89 + 0.47, Hushlurk 1.10 + 0.47, Tallowgob 1.17 + 0.47 (`floor/cabinet-wall.js:65,136,174`). Rail Rally engine in its box and on the loop (README) |
| (c) Multi-part or composite | 3 | Part rows, or a figure placed inside another | Grand Idol Thrum hand ×2, Tolling Hollow small bell ×5, Pilot Quib at 0.055 m inside a robot (`floor/showtime-shelves.js:207`) |
| (d) Duplicated concept | 64 | Same character as a feature in two departments or on two floors | 60 cross-department, plus Mendmoss and Lustre Wane (Cozy Construct island on L0 vs Oddle wall on L2: `floor/islands.js:311-312`, `floor/oddle-wall.js:5`), plus Quakewright and Slate Porter (Lift Crew trio `floor/construction-shelves.js:77` repeated on the quarry endcap `floor/wet-ends.js:128,140`) |

There are two within-site flags (b+), both **proposals**:

* Odd Squad stages Springjeer twice as a large sample, at 1.21 and 1.06 m (`floor/vinyl-walls.js:52`).
* Hushkeeper appears in a Manor room and again on the stage (`floor/attic-walls.js:104,224`).

The biggest pattern is the front windows. **Verified:** 49 of the 64 duplicates involve one of the 47 front windows (`floor/show-windows.js:20-70`). In 32 of those 47 windows, every toy also appears somewhere else. The front windows were cast by borrowing, so consolidation is mainly a policy decision about them (see section 4).

Five duplicates are partly intentional, as the README documents. The Pixel Play winners Scoreblaze, Voltkin and Pipkin Wisp come from `floor/arcade.js:123`. The Game Night pawns Globbo Prime and Springjeer come from `floor/tabletop.js:64`. Their *other* extra copies are not documented: Split controller (`floor/electro-fronts.js:47`), Charm pets (`floor/electro-fronts.js:148`), Peekaboo pockets (`floor/attic-windows.js:116`) and Snap Caps (`floor/capsule-end.js:68`).

## 2. One home for each type-(d) toy (proposal)

Each reason rests on the toy's reference image (`casting/refs/<id>.jpg`) and on its neighbours. When two homes fit about equally, I chose the one that keeps a front window populated. Sizes are the largest copy in metres.

### The 30 most visible

| Toy | Now | **Home** | Drop from | Why |
|---|---|---|---|---|
| Tundra Belle | Jewel Stair 1.97, Snowflake carousel 0.87 | **Dress Circle • Snowflake carousel** | Jewel Stair centre (`floor/charms-wall.js:116`) | Winter deer-centaur flinging snowflakes. The carousel window is built on her motif, while the Jewel Stair neighbours are jewellery and perfume |
| Lullabane | Afterlight 2.26, Flying act 0.48 | **Afterlight • Night Lights** | `floor/theater-fronts.js:101` | Crescent-moon jester with bells. He is the 2.26 m night-light centrepiece |
| Orbitot | Moon Buddies ×7 (1.66), Orbital game 0.55, Night light 0.70 | **Moon Buddies** | front24, front40 | Egg-capsule space pet and the Moon Buddies mascot |
| Voltkin | Tiny Titans ×9 (1.81), kiosk, Split controller | **Tiny Titans** + kiosk callout | front9 | Stocky wrestler body. The kiosk repeat is documented |
| Dozer | Afterlight 1.58, Blanket fort 0.85 | **Soft Friends • Dozer's blanket fort** | `floor/afterlight-wall.js:151` | Sleepy plush bear with a dream bubble. The window is named after him |
| Busling | Pit Lane 1.56, Ladder Track 0.89, Photo finish | **Motor Pool** | Ladder Track | Bus body on legs, a vehicle among vehicles |
| Rollergeist | Pit Lane 1.44, Ladder Track, Photo finish, Skyline circuit | **Motor Pool • Pit Lane** | Ladder Track, front3 | Wheeled speaker-car racer |
| Globbo Prime | Tiny Titans ×10, Game Night pawn, Snap Caps | **Tiny Titans** + pawn | Snap Caps | Titans bleachers mascot. The pawn repeat is documented |
| Drizzle Bead | Splashworks ×4 (1.56), Bubble harp 0.63 | **Splashworks** | front31 | A water-drop harp crab. Splashworks sells it, and the harp window keeps Tidebauble |
| Gaugewright | Little Inventors 1.57, Steam lab, Airlift kits | **Little Inventors** (wall + Steam lab, same dept) | front13 | Boiler body with a pressure gauge |
| Sporelight Drifter | Afterlight last page + bookhouse (1.60), Spellbound | **Afterlight storybook (dept 07)** | front10 | Glowing mushroom-witch hat, a bedtime-story figure |
| Copycat Mirro | Mirror act 1.41, Coin chase | **Pocket Circus • Mirror act** | front34 | The act is named after it (no reference JPEG; name only) |
| Keybrat | Puzzle Palace 1.45, Spellbound | **Puzzle Palace** | front10 | Living key next to the vault puzzles |
| Scoreblaze | Mini synths 1.30, kiosk, Sound check, Split controller | **Noise Parade • Mini synths** + kiosk | front17, front9 | LED-panel body that matches the synth keys (`floor/parade.js:99`) |
| Pipkin Wisp | Afterlight theater ×5 (1.33), kiosk, Charm pets, Peekaboo | **Afterlight theater** + kiosk | front11, front43 | Pixel ghost. The theater stocks it and the kiosk repeat is documented |
| Crinkleton | Catch Me ×7 (1.24), Fold City clock towers | **Catch Me** | front14 | Crinkled-foil prize, a natural claw-machine toy |
| Vault and Tumble | Pocket Circus 1.24, Flying act | **Pocket Circus** | front18 | Two-clown balancing stack |
| The Gilt Wraith | Mirror act 1.22, Roll for a wish 0.88 | **Game Night • Roll for a wish** | Mirror act | A Midas jinn grants wishes (`floor/attic-windows.js:134`; no JPEG) |
| Dewdrop Minnow | Splashworks ×5 (1.22), Bubbleform | **Splashworks** | Bubbleform | Water-drop fish with a bubble wand |
| Meridian Ask | Rail Rally ×2, Explorer's compass 1.10 | **Adventure Club • Explorer's compass** | `floor/rail-shelf.js:61,65` | Skeletal surveyor holding dividers |
| Snickerling | Pocket Circus ×7 (1.10), Snap Caps, Peekaboo | **Pocket Circus** | Snap Caps, front43 | Grinning jester-imp |
| Tidebauble | Tidebauble ×6 (1.02), Bubble harp, Tide and thunder, Charm pets | **Bubbleform • Tidebauble** (+ harp, same dept) | front21, front11 | Sea-glass bottle turtle. The display carries its name |
| Windup Envoy | Windwonder 1.14, Airlift kits, Clock tower | **Windwonder** | front13, front32 | Wind-up key on its back |
| Chromadrift | Skypost ×4 (1.09), Skyline circuit | **Skypost** | front3 | Neon sky dart |
| Vitreel | Color Lab 1.04, Fold City 0.94 | **Color Lab** | Fold City | Stained-glass rocket that shows coloured light |
| Zippermaw | Ring Kings 1.03, Monster city 0.79 | **Vinyl Vault • Monster city** | Ring Kings | Kaiju soft vinyl beside Smoulderjaw |
| Pilot Mite | Robot Commander 1.00, Robot lift 0.66 | **Robot Commander** | `floor/original-fronts.js:65` | Mech with a domed cockpit |
| Knuckle Vesper | Power punch 0.99, Two Player | **Tiny Titans • Power punch** | Two Player | Fighter with blazing fists |
| Mendmoss / Lustre Wane | Oddle L2 (1.48 / 1.63), Cozy Construct island L0 | **Oddle** | `floor/islands.js:311-312` | The Oddle wall is built around the moss-and-moon pair |

### The other 34, compact

| Toy → **home** (drop the rest) | Reason |
|---|---|
| Dame Clast → **Deep Glow • Crystal couriers** | Pink crystal shard. Keeps front2 populated |
| Deepvein Kol → **Deep Glow • Mineral Case** | Pickaxe miner beside the specimens |
| Lumi Velvet → **Fluff Parade • Lumi's drum float** | The float is named after her |
| Sillage → **Dress Circle • Perfume bows** | Perfume-bottle lady |
| Nacrelle → **Palace Charms • Pearl lockets** | Mother-of-pearl shell |
| Selene → **Afterlight • Night Lights** | Crescent-moon head |
| Papier → **Afterlight • Night Lights** | Paper lantern |
| Lampstalker → **Afterlight • Night Lights** | A walking lamp |
| Nightgrin → **Afterlight • Night Lights** | Glow-green figure. Alternative: Monster city |
| Nebulurk → **Studio Arcade • Orbital game** | Galaxy ghost |
| Smoulderjaw → **Vinyl Vault • Monster city** | Lava kaiju |
| Cinderling + Spume → **Hero Hall • Fire and foam** | The window is the fire/foam pair (`floor/collector-fronts.js:69,82`) |
| Arc Welter → **Sky Forge** | Welder's sparks |
| Snorkmaw → **Lift Crew crane** | Hazard stripes. The crane carries him (`floor/construction-shelves.js:64`). Rampart stage and box drop |
| Quakewright + Slate Porter → **Bolt Crew • Crystal quarry** | Rock and quake. Lift Crew keeps Arc Welter's slot |
| Rivet Warden → **Robot Commander** | Same reason as Pilot Mite. front22 empties |
| Collarvent + Static Prefect → **Metal & Moss** | Robot poses paired with plants |
| Galeherd Oss → **Cloud Racers • Flight school** | Storm herder |
| Encore → **Cloud Choir** | Ribbon dancer |
| The Thunderbell → **Noise Parade • Orchestra Kits** | A bell (no JPEG) |
| Chandelurk → **Otherself Manor** | Chandelier |
| Loungelev → **Little Homes • Pocket parlors** | Armchair |
| Scrivenfang → **Fold City** | Folded-paper body. Fold City would otherwise lose all three figures |
| Mercurial → **Pocket Pixels • Coin chase** | Chrome splash like a coin |
| Bubblepox → **Goo Crew** | Slime |
| Dispensary Kiosk → **Snap Caps** | Capsule vending machine |
| Plumb Deepwell → **Marble Falls • The lift** | Holds an orbiting ball |
| Silt Mender → **Brickworks • The brick press** | Mortar and bricks |
| Yolk → **Hatchwood • First hatch** | See section 3 |
| Springjeer → **Odd Squad** + Game Night pawn | Also replace one of the two stage decks |
| The Magnificent Cerebrax → **ask** | No JPEG. Time Trial stocks ×3, and Brainstorm is named for brains |

**Consequence (verified from the casting data).** The table above would leave 14 front windows with no figure: front3, 9, 10, 11, 13, 14, 17, 18, 19, 21, 22, 32, 40 and 43. Ladder Track and Jewel Stair would also lose their central figures. Only 16 design holds remain in reserve (`tools/casting.mjs --unused`), and five of those are Split Grins relatives held for readability. Full consolidation therefore needs new casting or art.

## 3. Mab Milktooth: which sign does she belong to?

### Geometry (verified)

The wall is rotated 180° at world (-25.6, 45.98) (`floor/cabinet-wall.js:194`).

* **Mab's stage** stands at local x -1.168 (`:22,136`), centred under the Cabinet 13 crest (`:190`, centre -1.226, about -3.01 to 0.56).
* **The Split Grins crest** runs from about 0.63 to 2.97 (`:191`). The two crests are only 0.07 m apart. A brass post at 0.466 separates the doll and Split Grins stock (`:38-42`).
* **The Split Grins stage figures**, Hushlurk and Tallowgob, stand at 1.00 and 2.33 (`:168-176`). Mab is 2.17 m from Hushlurk and about 1.7× their size.
* **Box branding:** each box carries its row's logo and colours (`:48,59`). Cabinet boxes are purple; Split Grins boxes are teal and lime.
* **Boxed Mab** is upper row, slot 3, at x -1.55 (`:11,44-46`).

In world terms, the Abyss Club wall runs perpendicular at x -29.83. Split Grins is therefore the corner end, and Mab is the end toward Windwonder.

### Shopper-eye views (verified)

These were taken in Explore at default eye height with a debug HUD. Placeholder art replaced the concept photo that is missing locally (`media/scenes/044.jpg`).

| Approach | Screenshot | What a shopper sees |
|---|---|---|
| Up the Signal Club / Abyss aisle, head-on, ~6.5 m | `casting-approach-signal-color.png`, `-gray.png` | Both crests side by side. Mab is framed by the Cabinet arch, its lamp "teeth" and the shutters, with her name plate below. She reads **Cabinet 13**. In gray, the purple/teal split mostly disappears. Mab's seam and the Split Grins zipper become the two brightest vertical "ladders" about 1.5 m apart. That keeps the intended rhyme (README collector walk), and the frame and post still separate the brands |
| Along the back aisle from Windwonder, ~10 m | `casting-approach-windwonder-color.png` | Mab is the only readable figure. Her open right shutter (`:92-93`, it swings 1.04 rad) and the crest hide almost all of Split Grins. She reads **Cabinet 13** with no ambiguity |
| Close in from Windwonder, ~1.5 m | `casting-close-windwonder-*.png` | Only the MAB MILKTOOTH plate and the Cabinet boxes are visible |
| Stop view `?shot=cabinet` | `cabinet.png` (coordinator) | Same reading as the head-on approach |

**Verdict.** Mab belongs to Cabinet 13 from every approach. The link to Split Grins comes only from adjacency, and only on the head-on approach. That is the right strength: a cousin, not a member.

### Codex's proposals

| Proposal | Verdict | Why |
|---|---|---|
| Swap boxed Mab with Dreadhinge (Mab between Hushlurk and Tallowgob) | **Reject** | Her box would carry the Split Grins logo while her stage says Cabinet 13 (`:59`), so the brands would contradict each other. Her box would move about 2.7 m from her stage, under another sign. The roster splits cleanly: Cabinet 13 is Gallery 693–719, and Split Grins is Gallery 1–80, "Midnight Cabinet". Dreadhinge, a wardrobe monster, would be the only non-doll in the doll line |
| Show Yolk only at Hatchwood | **Accept (proposal)** | A translucent amber hatchling in an eggshell is the one cute, non-gothic box, in the lower-left corner that shoppers see first. First hatch is built around it (`floor/original-fronts.js:91-107`). Both doll rows then have 6, and their slots line up (same span, `:69`). Caveat: Yolk's Gallery number 693 falls in the Cabinet 13 range |
| Move Madame Devoura and Gorehusk up and give Mirebelly the lower shelf | **Decline** | Stage plus box is valid type (b), and Mab gets the same treatment. Split Grins would become the only brand whose stage figures you cannot buy |
| **Mine:** swap boxed Mab with Countess Carbuncle (upper slots 3 and 4) | Proposal | Moves boxed Mab to -0.99, 0.18 m from directly under her stage instead of 0.38 m. A shopper finds the box by looking straight down |
| **Mine:** narrow the right shutter's swing to match the left (0.896) | Proposal, untested | Would let shoppers coming from Windwonder glimpse Split Grins, if the art director wants the rhyme visible from both directions |

## 4. Questions for the art director

1. **Front windows.** Should they count as department samples, where reusing a toy from that department's own wall is fine and a toy from another department is not? Or should every window get a unique character? 32 of 47 windows are cast entirely from toys shown elsewhere.
2. **Fill or shrink.** Full consolidation leaves 14 windows plus the Jewel Stair and Ladder Track centres empty. Should they be filled from the 16 holds, filled with new art, or allowed to keep one sanctioned cameo?
3. **Tundra Belle, Selene, Lumi Velvet.** Should the Jewel Stair keep its large Tundra Belle (1.97 m) and lose the Snowflake carousel window instead?
4. **Yolk.** Should Cabinet 13 follow the Gallery 693–719 block or a gothic-doll look?
5. Should the Mab ↔ Split Grins rhyme be visible from the Windwonder approach (shutter swing)?
6. **Within-site doubles.** Should Odd Squad keep two Springjeer stage decks? Should Hushkeeper appear in a Manor room as well as on the stage?
7. **Cerebrax, Thunderbell and Gilt Wraith** have no Gallery JPEG. Who confirms their homes?

## Screenshots to keep (max 4)

Captures are not committed (private Display Lab art). Reproduce in Explore at 1280×720, eye height 1.62 m. View 1 is at x −27.3, z 34.0, yaw −165°, pitch 0 (Loop, looking up the Signal Club / Abyss Club aisle). Fixed-view check: `?shot=cabinet` and `&look=gray`.

1. `casting-approach-signal-color.png`: **Shopper's view up the Signal Club aisle. Mab stands inside the Cabinet 13 arch under its crest, and Split Grins is a separate teal booth to her right.**
2. `casting-approach-signal-gray.png`: the same view in gray. The brand colours disappear, but the frame and the brass post keep Mab with Cabinet 13, and her seam still rhymes with the zipper.
3. `casting-approach-windwonder-color.png`: from Windwonder, Mab's open shutter hides Split Grins.
4. `casting-close-windwonder-gray.png`: close in, only Mab's plate and the Cabinet boxes are visible.

## 5. Response to Codex PR #3 and casting-review.md

I read PR #3 with `git show pr3:…/floor/cabinet-wall.js` and did not render it. Creating the PR3 worktree for a second server was blocked by the session's permission policy. Everything below is code reading (verified) plus judgement (proposal).

**What PR #3 does (verified):**

* Mab's stage and box both move under Split Grins: centre, raised, 1.13 m.
* Hushlurk and Tallowgob shrink from 1.10/1.17 to 0.81 m.
* Countess Carbuncle (1.58 m) takes the Cabinet stage. Her box sits directly below it in slot 4 (x -0.99).
* Dreadhinge takes Mab's old Cabinet 13 doll box.
* Yolk leaves the cabinet, so both doll rows have 6.

PR #3 does fix my objection to the swap: Mab's stage and box now carry the same brand.

**Verdict: keep Mab as Cabinet 13's cousin (proposal).**

* **Roster grouping (verified).** Mab is Gallery 698, inside the Cabinet 13 block (693–719), and the roster proposes "Cabinet 13". Split Grins is Gallery 1–80, "Midnight Cabinet". PR #3 crosses both brands: Mab goes into Split Grins and Dreadhinge (Gallery 1) into a Cabinet 13 doll box.
* **Reference images.** Mab's JPEG shows a porcelain doll with yellow bows, an apron and red shoes. The Split Grins are blood-streaked flesh monsters. Only her tooth seam links them, and the head-on approach already shows that rhyme (section 3).
* **Hierarchy.** A borrowed doll would headline Split Grins while its own Hushlurk and Tallowgob shrink by about 30%.
* **Sign text and docs (verified, 7cace75).** The Cabinet 13 alcove is written as "Mab's own toy stage", and its lamps are "Mab's little milk teeth" (`cabinet-wall.js:4,73-74`). The README calls the doorway "Mab at a second scale" and the seam a link "from entry 17 to Mab". PR #3 would also need README and collector-walk edits.
* **Countess Carbuncle is a credible stage lead if Mab ever moves.** Her ruby-prism crown, green face and teal velvet gown suit the arch, and the PR adds ruby jewels around it. Risk: in colour, her teal gown echoes the teal Split Grins booth next door.
* **Render checks for PR #3:**
  * The Split Grins backing (`middle=1.57`, width 2.431) now starts at x 0.355, which overlaps the 0.466 brass post and the doll stock that ends at 0.409.
  * The two crests now overlap by about 0.01 m.

**Adopt from PR #3:** Yolk out, and Countess's box directly under the stage. Applied to Mab at 7cace75, that is my section 3 Mab ↔ Countess box swap.

**Codex's five repeat decisions, against my section 2 table:**

1. **Rollergeist/Busling: agree.** Same home (Motor Pool). Keeping Busling on its custom Ladder Track carriage is a fair exception to my "drop both".
2. **Patchgrowl: agree, but optional.** It is not type (d) in my count. Both stops are Soft Studio, and `studio` simply lacks a department ID.
3. **Crinkleton: agree.** Same home (Catch Me). The pendulum keeps front14 populated, which beats leaving it empty. But Papier still repeats (Afterlight 1.08 m), so give Papier one home. I now lean Fold City, and that question goes to the art director.
4. **Tidebauble: partly agree.** Dropping Charm pets matches my table. I would also drop Tide and thunder (front21, Discovery Lab, another department) unless the front-window policy (question 1) allows themed cameos.
5. **Globbo Prime: disagree, mildly.** The README documents only Tiny Titans and the Game Night pawn. Snap Caps (`capsule-end.js:68`, alternating with the also-duplicated Snickerling) is a third use. Keep it only if capsule minis count as a distinct product under the question 1 policy.
