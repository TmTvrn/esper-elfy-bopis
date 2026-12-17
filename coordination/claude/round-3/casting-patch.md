# Casting patch at d9d0ba8: one home, a retail copy, a pickable window

Claude casting reviewer. Scratch worktree `castwt2` at **d9d0ba8**, with `git lfs pull` run and `game/node_modules` copied (no symlinks). The patch is `coordination/claude/round-3/casting.patch` (23 files, +63/−43). It applies cleanly to d9d0ba8 (`git apply --check`). No renders yet, so every size and fit below is unchecked by eye.

**V** = verified by running the command shown; **P** = proposal. I didn't touch any `shift*` worktree.

## Verification (V, in castwt2)

| Check | d9d0ba8 | With patch |
|---|---|---|
| `node tools/toy-homes.mjs --json` crossLine (retail + window) | 14 (8 + 6) | **0** (0 + 0), with nine declared guest roles |
| `stopsWithoutPickable` | `[]` | `[]` |
| `recheck.mjs --only stock` windowOnlyCount | 29 | **19**: 14 pre-existing window designs + 5 listed in §4 |
| `node --test tools/*.test.mjs` | 1 known failure | **349/350**: the same known failure (`originals.test.mjs`, local photo `media/scenes/023.jpg`) |

**Twelve tests encoded the old window-only casting, and I updated their expected values.**
- Files: `casting`, `forge-choir-lamps`, `maker-stories`, `pearl-palace`, `performance-cast`, `atlas-life`, `plush-life`, `rail-relay`, `sleepy-displays` and `trapeze-tower` (`casting.test.mjs` has three cases).
- No test logic was weakened. Each now asserts the window copy **and** the new shelf copy.
- I **reverted** one change because a test caught a real design rule. `pearl-palace` requires each runway sample to stand above its own named box, so I took Tundra Belle off that riser (§4).

## 1. The 14 cross-line IDs at d9d0ba8, with calls (all applied in the patch)

| ID → stop | Call | Edit |
|---|---|---|
| arc_welder → lift | **REPLACE** with Shalegrin (quarry, dept 22) | `construction-shelves.js:102` |
| clown_stack → front18 (day) | **REPLACE** with Stringfellow (Shadow Show, dept 18) | `theater-fronts.js:143` |
| keybrat → front10 | **REPLACE** with Redline Lurker (Pocket Arcade, dept 10) | `electro-fronts.js:132` |
| sporelight_drifter → front10 | **REPLACE** with Keening Slab (dept 10) | same line |
| pipkin_wisp → front43 | **REPLACE** with Fleece Cumula (Cloud Choir, dept 43) | `attic-windows.js:116` |
| snickerling → front43 | **REPLACE** with Potbloom (Little Wild, dept 43) | same line |
| pipkin_wisp → front11 | KEEP: `special` role "pixel pet" | `toy-homes.mjs` special |
| chrome_splat → glitch | KEEP: "boss opponent" | same |
| collarvent → crane | KEEP: "crane rider" | same |
| static_prefect → crane | KEEP: "crane rider" | same |
| dewdrop_minnow → bubbles | KEEP: "wand demonstration" | same |
| dispensary_kiosk → front19 | KEEP: "own-line window" (Pocket Toys) | same |
| lady_gloss_3d → vanity | KEEP: "mirror assembly" | same |
| sillage → charms | KEEP: "own roster line" (Palace Charms) | same |
| spume → bubble-tricks | KEEP: "own roster line" (Bubbleworks) | same |

pipkin_wisp has two stops, so the table has 15 rows for 14 IDs.

**Notes on the replacements:**
- Each replacement figure is a live mesh in the packs (it was already on display) and has exactly one prior stop, its shelf home.
- Each gets a `choices` entry, and its home gets a `related` entry for the window: `quarry:+lift`, `marionettes`, `glitch`, `choir` and `garden` (`toy-homes.mjs`).
- The six replaced figures all keep their own shelf homes (circus, puzzle, island-bookhouse, theater, forge).
- In the last edit round, loungelev → dreams, silt_mender → island-fort, knuckle_vesper → island-gamepad and vertex_bruiser → replay were no longer cross-line at d9d0ba8. Codex removed those shelf copies (88d77d8), which moved three of them to the window-only list (§4).

## 2. Windows touched: last pickable figure, now and under the simplest alternative

"Simplest alternative" means deleting the borrowed figure or swapping in a prop, as the pilot did.

| Window | Pickable now (d9d0ba8) | With patch | Simplest alternative | Best live same-line figure |
|---|---|---|---|---|
| lift (dept 22) | 1: Arc Welter (Snorkmaw is a moving load) | 1: Shalegrin | **0: loses its last pickable** | Shalegrin (quarry). Batten Squall and Quakewright are the pilot's props |
| front18 Plush Theater (18) | 1: Vault and Tumble (night half is Codex's `moonAct` prop) | 1: Stringfellow | **0** | Stringfellow; alternatively Bell Jester (both marionettes) |
| front10 Spellbound (10) | 2 | 2: Redline Lurker, Keening Slab | **0** | Those two (glitch). Time Trial's Harvester and Ronin are the other dept 10 figures |
| front43 Pocket Pals (43) | 2 | 2: Fleece Cumula, Potbloom | **0** | Those two. Also Puddle or Rain Belle (choir, dept 43) |
| front11, front19 | 1 each | unchanged (declared guests) | 0 if removed | Keening Slab for front11 (Pocket Pixels roster); Dispensary Kiosk is already own-line |
| 11 regression windows (§4) | 1+ each | unchanged: the window figure stays, and a shelf copy is added | n/a | n/a |

## 3. Same-line figures used for the regression shelf copies

Each pickable carton or mini was swapped from a figure repeated on that shelf. Every swapped-out figure keeps its other copies, so none becomes window-only.

| Toy (window) | New shelf home | Edit, replacing a repeat |
|---|---|---|
| cinderling (front1) | heroes, Hero Hall carton | `hero-shelf.js:12` replaces the rift_brute box (its stage sample stays) |
| storm_imp (front26) | heroes, carton (roster: Hero Hall) | `hero-shelf.js:11` replaces the jet_knuckle box (its stage and front35 copies stay) |
| smoulderjaw, zippermaw (front38) | vinyl, end column of the box grid | `vinyl-walls.js:104` (chalkfiend 4, twinsprout 4 remain) |
| knuckle_vesper (front36) | titans, last champion carton | `titans-wall.js:63` (voltkin 8 remain) |
| nebulurk (front24) | starline, Eddy Spiral mini (roster: Starline) | `plush.js:212`, plus `casting.mjs` attractions `nebulurk:'starline'` |
| dozer (front42), lumi_velvet (front41) | patchwork, the two Soft Studio minis (dept 40) | `sky-walls.js:156` (Patchgrowl keeps its sample and four at studio) |
| dame_clast (front2) | geode, beside the Shardling prototype (roster: Deep Glow) | `station-walls.js:59` (two Shardlings remain) |
| meridian_ask (front37) | rally, carton next to the Adventure Club lantern | `rail-shelf.js:128-129` replaces print `016-04` (Summit Line · Alpine Pass). Lurklimb keeps both copies |

Codex's casting press, rain wheel, baton prize, postal van, moon act and pocket prize are all kept.

## 4. Reconciling the two lists

**Why one list cannot see the other.** `crossLine` counts toys with a *second* stop in another line. When a shelf copy is deleted to clear a cross-line case, the toy has one stop left, so it falls out of `crossLine` and into `windowOnly`. Codex's 14 and the runner's 8 therefore never overlap. In this patch:
- the 14 are resolved by recasting windows or declaring roles;
- the window-only cases are resolved by adding shelf copies.

**Window-only regressions since 69fef82: 15 IDs.**
- The runner flags 8 relative to its 45480f9 baseline:
  - five of them since 45480f9: cinderling, smoulderjaw, storm_imp, meridian_ask, plumb_deepwell;
  - three new in 88d77d8: knuckle_vesper, loungelev, silt_mender.
- Seven more were already window-only at 45480f9, so the baseline hides them: dame_clast, dozer, lumi_velvet, midas_jinn_3d, nebulurk, tundra_belle and zippermaw (39f45b8).
- **Fixed: 10.** cinderling, storm_imp, smoulderjaw, zippermaw, knuckle_vesper, nebulurk, dozer, lumi_velvet, dame_clast, meridian_ask.
- **Nod Corker** is already fixed by dc3830b, which added two Oddle kits.

**Still window-only, and why (P, needs a render):**

| ID | Window | Why no clean slot | Proposed home |
|---|---|---|---|
| tundra_belle | front46 | The runway's "sample above its own box" rule leaves no free slot | Restore a 7th runway box and sample, the 7-wide layout at 69fef82 |
| midas_jinn_3d | front44 | Studio Arcade figures sit at replay, but Codex's pocket prize fills the free slot | A third prize at replay, or a Game Night box |
| plumb_deepwell | front28 | Marble Guild has two take-home boxes, and the peg board blocks a third | A Marble Guild box once a slot is laid out |
| loungelev | front7 | Little Homes has no shelf with figures | A doll-furniture carton on the bay 07 rack (needs a `stop`) |
| silt_mender | front27 | Brickworks has no shelf with figures. Codex put a clamp prop at island-fort | A Rail Rally or Brickworks carton in the dept 27 stock row |

The 14 window designs that were already window-only at 69fef82 are left as they are, for example longsight, palmseer and yolk. A later pass could add cartons for them.

## 5. Bay 07 "Build a tiny street" (note only)

Department 07's figures are all Afterlight (island-bookhouse, story-end) or Loungelev (window-only). There is no same-department figure or package that fits "a tiny street" without a new repeat. I made no change and swapped no package art.

**Renders needed before merging:** the scale of each swapped figure in its carton or mini slot. The swaps are knuckle_vesper at 0.492, storm_imp and cinderling at 0.53, dame_clast at 0.509, nebulurk at 0.381, dozer and lumi at 0.654, smoulderjaw and zippermaw at 0.556, and meridian at 0.349. Also check front10, 18 and 43 at `&eye=cart`.
