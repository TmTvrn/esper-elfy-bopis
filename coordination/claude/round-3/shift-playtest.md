# wonder-shift playtest (casting reviewer)

Read-only. **V** = verified (command, file:line or screenshot); **P** = proposal. Renders are at `/tmp/claude-0/s/188646723268/scratchpad/r3/` (`shift-front*.png`, `new-*.png`, `crop-*.png`), 1280×720, swiftshader.

| Build | Worktree / port | Used for |
|---|---|---|
| a7aa358, then 6572cbc | `shift` / 5200 | Seven prop windows; snacks, terrace and islands; bell cast |
| a67d4a2 | `shift2` / 5201 | Controller window front9 (code and tool only) |
| dcfee6f | `shift3` / 5202 | Remaining IDs; casting section |

**Setup issues, not Codex bugs.** Some early captures hung on "Loading…" or failed with "source image cannot be decoded". The worktrees were missing three.js and had LFS pointer files, both since fixed. Every capture with missing art or a startup failure was retaken after the fixes.

## First verified bug (sent early)

**Nod Corker is on display at front40 but is no longer stocked anywhere** (V, dcfee6f; introduced in 39f45b8):
- At 69fef82, `floor/afterlight-wall.js:11` sold a `nod_corker` box in the Night Lights row.
- That slot now holds `star_lantern`, and the only placement left is the window figure at `floor/station-windows.js:271`.
- `toy-homes.mjs --json` lists front40 as Nod Corker's home with no other site.
- **Expected:** a window shows a toy the buyer can find packaged on a shelf.
- **Fix (P):** either restore the box and add `related.afterlight:['front40']`, or cast front40 from department 40 (see Casting).
- Low severity: no stop loses a pickable figure.

No other visual defect was found. I looked for floating props, props through glass or shelves, missing figures and mismatched labels in the views below.

## 1. Diff a7aa358 (V)

Twelve files changed (+268/−38):
- Seven window props: `play-fronts.js`, `jewel-fronts.js`, `theater-fronts.js`, `original-fronts.js`, `station-windows.js`, `loop-windows.js` (two windows).
- The pilot list grows from 5 to 12 (`tools/toy-homes.mjs:113-126`).
- A stricter home lookup: a chosen shelf that is missing now throws, at `toy-homes.mjs:161`.
- `inFreightCar` now uses the car's full footprint (`floor/freight.js:8-9`).
- New `tools/prop-windows.test.mjs`, which checks overhang, side stock and shelf strikes for each prop.
- The README count moves to 753 placements.

## 2. The seven substitutions compared with our one-home plan

| Window | Borrowed figure removed | Codex prop | Pickable figure left (V) | Our plan | Verdict |
|---|---|---|---|---|---|
| front3 Skyline circuit | Chromadrift | Rocket on an exhaust plume | Rollergeist | Drop | **Agree.** The Space Base playset is boxed in the same bay (screenshot) |
| front7 Pocket parlors | Chandelurk | Rocking pony | Loungelev | Chandelier prop | **Agree** with the removal. A pony suits the pony and doll stock better than our chandelier. The comment "faces the wing chair" is loose: the two sit in separate wing houses |
| front17 Sound check | Encore | Flower gramophone | Scoreblaze (preview) | Keep: Encore's roster line is Noise Parade | **Partly.** Harmless, but it removed an own-line demo, not a duplicate |
| front24 Orbital game | Orbitot | Crescent pinball target | Nebulurk, Pilot Quib | Keep as a game piece | **Partly.** Fine, and it cuts Orbitot's copies to 8 |
| front31 Bubble harp | Drizzle Bead | Golden bubble lyre | Tidebauble | Drop | **Agree** |
| front34 Coin chase | Copycat Mirro | Pixel springboard | Mercurial | Keening Slab | **Agree** with the removal. A prop is fine because Mercurial remains |
| front39 Bubble trouble | Bubblepox | Soap-film wand | Rimebellow | Drop | **Agree** |

There are no conflicts. Each window keeps an inspectable figure, and each removed toy keeps its home (`prop-windows.test.mjs:22-29` plus `--json`).

## 3. Tool and tests

| Build | `toy-homes.mjs` summary | Tests (`node --test tools/*.test.mjs`) |
|---|---|---|
| a7aa358 | 753 placements, 158 repeated, 71 at several stops, **47** cross-line (30 R + 17 W) | 186/188 |
| 6572cbc | Same summary | 200/202 |
| a67d4a2 | 45 cross-line (30 R + 15 W). `stopsLosingAllModels` is `[]` | not run |
| dcfee6f | 742 placements, 155 repeated, 63 at several stops, **27** cross-line (19 R + 8 W). `stopsWithoutPickable` is `[]` | not run |

The two failures at a7aa358 and 6572cbc are environmental, not code bugs (`originals.test.mjs:31`, `:134`):
- one read an LFS pointer PNG before the pull;
- one needs the local store photo `media/scenes/023.jpg`, a known requirement.

**Pickable invariant (V).** At a7aa358 I ignored proposal props and the non-pickable roles. The only stop that would lose every pickable figure was front9, and only under the then-pending controller props. On the floor as built, no stop was empty. Codex adopted the check as `stopsWithoutPickable` in 39f45b8, and it is empty at dcfee6f.

**Count discrepancy.** Codex reports "29 IDs remain to review". `--json` at dcfee6f reports **27**. The list at the end uses the tool's 27.

## 4. Renders (V)

All at `&eye=cart`; `&look=gray` was also captured for front3, front7, front17, front24, front31, front34 and front39.

**Windows:**
- **front3:** the rocket sits clear of the cap. Its plume overlaps the shelf top by about 2 cm, which is intended. It is small at cart height.
- **front7:** pony and Loungelev both read.
- **front17:** the gramophone horn and notes clear the record and tonearm.
- **front24:** the crescent target reads at the right; Nebulurk and Pilot Quib are present.
- **front31:** the lyre and Tidebauble read.
- **front34:** the springboard and arrow clear the coin row; Mercurial is present.
- **front39:** the wand sits inside the chamber and reads in gray. Rimebellow is present.

**Other views:**
- `?shot=snacks`: every card is below its goods: chocolate, cookies, popcorn, drinks and ice pops at $2–$3. "FROG BUNS / PICNIC ↑ 02" is correct, because the terrace is at `y=STEP`, which is floor 02 (`terrace.js:4`).
- `?shot=terrace`: the cart, ORDER HERE, TRAY RETURN, WASTE and FROG BUN $4 all read, and both lanes sit inside the promenade. **Note:** there are four cushions (two per bench, `terrace.js:69-79`) but one tray per table (`:93-94`), so only two places are laid. "Set out for four" overstates it slightly.
- `?shot=island-gamepad&eye=cart`: the gamepad and its two stations read, and the opponents stand on the screen cap. Only the front face was checked; the back was not rendered.
- `?shot=island-skycity`: from this angle the blimp appears to clear the striped wing. The cross-tests cover 75 mm of motion.
- `?shot=island-bookhouse`: the Afterlight paper castle and crest read.
- `?visit=witching&toy=bell_crawler`, compared with `&cast=original` after clicking **Explore store**:
  - The new Tollbeast is a larger brass bell on four pale hands, with a chain crown.
  - It looks as if it touches the gold lid trim. That is only the front trim (z≈.50) in perspective.
  - Measured clearance (V): the cast tops out at y 0.880 (bounds max.y 0.867 × size .379 + base .551, from `bellCast()` and `haunt-ends.js:88`), and the lid underside is at 0.9245. That is **4.5 cm** of clearance, consistent with `bell-cast.test.mjs:54`.

**Not in these builds:** moving traffic and the moving queue are not in 6572cbc. Codex also asked to skip them. I invented nothing for them.

## 5. Controller window at a67d4a2: **agree** (V)

`floor/electro-fronts.js:49-50` (a67d4a2) is exactly our recommendation:
- left: `figure('tracewalker',0,1.793,.002,.465)`
- right: `figure('ion_gremlin_3d',0,1.793,.002,.49,-.52)`

Codex also:
- added `related.signal:['front9']` and `choices` entries for both figures;
- emptied the `props` list;
- recessed the socket for Tracewalker's coil;
- added lightning bolts and 1UP/2UP seven-segment lamps. I decoded the segments: left reads "1UP" and right "2UP".

The result: front9 is own-line, scoreblaze and voltkin leave the cross-line list (47 → 45), and `stopsLosingAllModels` is `[]`. Only the code and tool were checked at this build; front9 was not rendered.

## 6. Casting: the four guests and front40

Every substitute below has exactly one stop, its home, at dcfee6f, and that home is in the window's own department (V, from `toy-homes.mjs --json`). All are nodes in the live packs.

To keep them out of the cross-line list, each also needs `related` and `choices` entries (P):
- `marionettes:['front18']` and `glitch:['front10']`
- `quarry:['lift']` and `oddle:['front40']`
- `choir:['front43']` and `garden:['front43']`

| Stop (dept) | Now | Substitute | Its only home | Why it fits | Pickable after | Package present? |
|---|---|---|---|---|---|---|
| lift (22) | Arc Welter (from forge, 13) | **Shalegrin** (station pack) | quarry ×1 (22) | Bolt Crew quarry figure on the Bolt Crew lift | Shalegrin (Snorkmaw is a moving load) | Yes, quarry stock. Caveat: the pilot moved two quarry figures *off* the lift |
| front18 day (18) | Vault and Tumble | **Stringfellow** (attic) | marionettes ×1 (18) | Strings frame a puppet stage: a flying act in Shadow Show's own department | Stringfellow | Yes, Shadow Show |
| front18 night (18) | Lullabane | **Bell Jester** (attic) | marionettes ×1 (18) | Jester for jester, same department | Bell Jester | Yes |
| front43 L (43) | Pipkin Wisp | **Fleece Cumula** (attic) | choir ×1 (43) | A fleecy cloud peeking from a pocket | Fleece Cumula | Yes, Cloud Choir |
| front43 R (43) | Snickerling | **Potbloom** (collectibles) | garden ×3 (43) | A smiling seedpod in a pot | Potbloom | Yes, Little Wild ×3 |
| front10 (10) | Keybrat + Sporelight | **Redline Lurker** + **Keening Slab** (loop) | glitch ×1 each (10) | Video-game department figures in the game window | Both | Yes, Pocket Arcade |
| front40 (40) | Nod Corker, sole copy | **Lustre Wane** (collectibles), and restore the Nod Corker box at Afterlight | oddle ×2 (40), plus the island-drums gatekeeper | Moon buffer on the night-light crescent, Cuddle Corner's own department | Lustre Wane | Yes, Oddle. This also fixes the bug |

If the owner prefers to keep a guest instead:
- **Arc Welter is the weakest case to change.** Shalegrin undoes part of the pilot's intent, so keeping Arc Welter as a declared guest is defensible.

## 7. The 27 remaining cross-line IDs at dcfee6f

| ID → stop | Call |
|---|---|
| arc_welder → lift | REPLACE with Shalegrin (§6), or keep as a declared guest |
| chrome_splat → glitch | KEEP: boss-battle opponent (game piece) |
| cinderling → forge | MOVE out: drop `forge-wall.js` figure; the forge keeps 10 |
| clown_stack → front18 | REPLACE with Stringfellow |
| collarvent → crane | KEEP: crane rider (operating demo); declare a guest role |
| deepvein_kol → relay | MOVE out: drop the KOL carton |
| dewdrop_minnow → bubbles | KEEP: wand demonstration |
| dispensary_kiosk → front19 | KEEP: Pocket Toys own line; add `related.caps:['front19']` |
| keybrat → front10 | REPLACE with Redline Lurker |
| knuckle_vesper → island-gamepad | KEEP: Two Player opponent |
| lady_gloss_3d → vanity | KEEP: same assembly as `lady_gloss_glass_3d` |
| loungelev → dreams | REPLACE with an armchair prop; Coma stays |
| meridian_ask → rally ×2 | REPLACE: drop the stand and swap the stock entry to `ouroboros_engine_3d` |
| moon_harlequin → front18 | REPLACE with Bell Jester |
| nightgrin → front38 | KEEP: Vinyl Vault own line; add `related` |
| pipkin_wisp → front11 | KEEP: pixel pet (game piece) |
| pipkin_wisp → front43 | REPLACE with Fleece Cumula |
| plumb_deepwell → relay | MOVE out: drop the DEEPWELL card |
| scrivenfang → island-crayons | KEEP: Ink Parade roster line; consider making it the home |
| sillage → charms | KEEP: Palace Charms roster line |
| silt_mender → island-fort | MOVE out: drop the figure, keep the stone; the fort keeps 3 |
| smoulderjaw → forge | MOVE out: drop it from `products` |
| snickerling → front43 | REPLACE with Potbloom |
| sporelight_drifter → front10 | REPLACE with Keening Slab |
| spume → bubble-tricks | KEEP: Bubbleworks roster line |
| static_prefect → crane | KEEP: crane rider |
| storm_imp → choir | MOVE out: drop the band slot |
| vertex_bruiser → replay | KEEP: arcade opponent in the same department 33 |

pipkin_wisp has two stops, so the table has 28 rows for 27 IDs.
