# wonder-shift casting and merchandising, c0caff1 → 45480f9

Claude casting reviewer, read-only.

**Builds and captures.** Tool and tests ran at **45480f9** (`shift6`, port 5206). Captures are in `/tmp/claude-0/s/188646723268/scratchpad/r3/c0/`, at 1280×720 with `&eye=cart`:
- c0caff1 (port 5204): `bay07`, `bay11`, `bay21` (+gray), `rear-fold`.
- 45480f9 (port 5206): `s6-rally`, `s6-relay`, `s6-forge`, `s6-choir`.

**V** means verified; **P** means proposal.

## Summary

| Check at 45480f9 | Result (V) |
|---|---|
| `toy-homes.mjs` | 432 models, 735 placements, 150 repeated, 58 at several stops, **21 cross-line** (13 R + 8 W) |
| `stopsWithoutPickable` | `[]` |
| New cross-line pairs since dcfee6f or c0caff1 | none |
| `node --test tools/*.test.mjs` | **317/318**. The only failure is the known local-photo test (`island stock and tour photos…`, `media/scenes/023.jpg`) |
| Earlier bug: Nod Corker sold nowhere | **Still open.** `floor/afterlight-wall.js:11` has no `nod_corker` box. The only copy is `floor/station-windows.js:271` (front40) |
| New verified bug | **None found.** No floating or clipping props in the captures below |

## 1. The 26 reverse faces (c37cda1)

**V.** c37cda1 adds no shelf content. It adds `rearShot()` framing (`floor/shot-framing.js:26-31`, wired at `floor/play.js:527-528`) so that the 26 existing `rearDisplays` (`floor/rear-shelves.js:26-53`, last changed in 1326335) show their back plate at cart height. `tools/rear-framing.test.mjs` asserts all 26.

Casting on those faces at 45480f9: IDs / copies, plus anything not at home.

| Rear stop (dept) | IDs / copies | Not a plain home copy |
|---|---|---|
| vaultgame (44) | 7 / 7 | all at home |
| replay (33) | 6 / 6 | vertex_bruiser (retail overlap; KEEP as arcade opponent) |
| orchestraKits (17) | 10 / 13 | tolling_hollow_small_3d (instrument part, not pickable) |
| robotShop (5) | 9 / 12 | pilot_quib_3d (cockpit part, not pickable) |
| heroes (35) | 11 / 13 | all at home |
| signal (9) | 6 / 6 | all at home |
| icebox (30) | 7 / 8 | all at home |
| marionettes (18) | 10 / 10 | all at home |
| bake (47) | 6 / 12 | all at home |
| runway (6) | 6 / 12 | all at home (Nacrelle's pair is gone) |
| curios (20) | 12 / 13 | all at home |
| rally (27) | 3 / 6 | all at home (Meridian Ask resolved, §3) |
| bath (3) | 6 / 6 | all at home |
| divers (2) | 6 / 6 | all at home |
| rampart (1) | 5 / 9 | all at home |
| guild (29) | 4 / 4 | all at home |
| optics (16) | 5 / 5 | all at home |
| goo (31) | 5 / 5 | all at home |
| ring (4) | 4 / 6 | all at home |
| paper (15) | 5 / 5 | all at home |
| market (8) | 6 / 6 | all at home |
| trial (10) | 3 / 9 | all at home |
| tricks (19) | 3 / 6 | same line: snickerling, stumbleshanks |
| lift (22) | 2 / 2 | arc_welder (retail overlap); hazard_ogre (moving load). **Arc Welter is the only pickable figure** |
| fold (14) | 1 / 1 | all at home: Scrivenfang plus the pinwheel and tram props |
| starclock (45) | 6 / 13 | all at home |

**Pickability (V).** All 26 faces have at least one pickable figure. The lift has exactly one, so keep Arc Welter or substitute Shalegrin, as before.

**Packages.** I only checked packages where a face was rendered:
- `rear-fold` shows the FOLD CITY boxes under the figures.
- `s6-rally` (front face) shows MOUNTAIN MAIL and LOOP THE LOOP boxed engines, plus the new van box.

The other 24 faces were not rendered; this is a sampling gap, not a finding.

## 2. Lamplit street, pocket controls and turning lock (eba82d8)

**V.** These are sign crests, not toys:
- `crown()` in `floor/crest-studies.js:8-25` builds `houses` (07 Mini Worlds), `pocket` (11 Handhelds) and `lock` (21 Discovery Lab).
- `department-signs.js` adds the 21 paddle as a rotor accent.
- No `figure()` calls. Nothing new in the casting ledger, and no new duplicates.

**Renders at c0caff1:**
- `bay07`: three gables sit on the mast with no float.
- `bay11`: the pocket case and pendants frame HANDHELDS. Window figures are Pipkin Wisp (L, KEEP as a game piece) and a screen pet (R).
- `bay21` and gray: the eight-spoke wheel sits beside the title and reads in gray. The paddle below matches.
- No clipping is visible at cart height.

**Merchandising note (P).** `department-signs.js:38` changes bay 07's card from "Collect every pony" to "Build a tiny street". The front tier is still pony stock: Gymkhana $12.99 and Dream Castle $24.99 (`bay07`). Keep a pony line, e.g. "Build a tiny street · ponies & lockets", so the card matches the shelf.

**Related casting change, front7 (39f45b8, V).**
- The right wing is now a nursery rocker *prop* "inheriting Loungelev's rings" (`floor/jewel-fronts.js:283-300`).
- Loungelev's only window copy stays on the left (`:281`).
- No new figure, so no new repeat.

## 3. The 27-ID list, re-run (dcfee6f → 45480f9)

**Six resolved (V, `toy-homes --json` diff).** All six match our one-home plan's drop or replace calls. a5c9094 and 8b5af29 used props where we proposed drops or swaps.

| ID → stop | Resolved by | Render |
|---|---|---|
| cinderling → forge | 8b5af29 casting press. `forge-wall.js` products `[null,'kilnmouth','smogtusk','kindlejaw']` | `s6-forge`: the press fills the first slot, and FOUNDRY CREW / FURNACE BEASTS read |
| smoulderjaw → forge | Same | Same |
| storm_imp → choir | 8b5af29 rain wheel (`choir-wall.js:120,127-128`) | `s6-choir`: the wheel sits in the band; RAIN BAND / SKY DUET intact |
| deepvein_kol → relay | a5c9094 (relay-wall rework) | `s6-relay`: boxes 01–06 and cards 07–09 are numbered correctly. "POLAR CUP" magnetic baton prize |
| plumb_deepwell → relay | Same | Same |
| meridian_ask → rally | a5c9094 postal van. Stock entry `'van'` (`rail-shelf.js` stock list) | `s6-rally`: the van car on the deck and its box on the shelf |

**The 21 that remain, with calls unchanged from shift-playtest.md §7:**

| ID → stop | Call |
|---|---|
| arc_welder → lift | REPLACE with Shalegrin, or keep as a declared guest |
| chrome_splat → glitch | KEEP: boss opponent |
| clown_stack → front18 | REPLACE with Stringfellow |
| collarvent → crane | KEEP: crane rider |
| dewdrop_minnow → bubbles | KEEP: wand demo |
| dispensary_kiosk → front19 | KEEP: Pocket Toys own line |
| keybrat → front10 | REPLACE with Redline Lurker |
| knuckle_vesper → island-gamepad | KEEP: opponent |
| lady_gloss_3d → vanity | KEEP: same assembly |
| loungelev → dreams | REPLACE with an armchair prop |
| moon_harlequin → front18 | REPLACE with Bell Jester |
| nightgrin → front38 | KEEP: Vinyl Vault own line |
| pipkin_wisp → front11 | KEEP: pixel pet (game piece) |
| pipkin_wisp → front43 | REPLACE with Fleece Cumula |
| scrivenfang → island-crayons | KEEP: Ink Parade roster line |
| sillage → charms | KEEP: Palace Charms roster line |
| silt_mender → island-fort | MOVE out |
| snickerling → front43 | REPLACE with Potbloom |
| sporelight_drifter → front10 | REPLACE with Keening Slab |
| spume → bubble-tricks | KEEP: Bubbleworks roster line |
| static_prefect → crane | KEEP: crane rider |
| vertex_bruiser → replay | KEEP: same-department opponent |

pipkin_wisp has two stops, so the table has 22 rows for 21 IDs.

**Where that leaves us.** 12 KEEPs need only a declared guest or `related` entry. 8 REPLACEs and 1 MOVE are still open, and front40 needs the Nod Corker box restored.

## 4. Not covered

- The other 24 rear faces were not rendered.
- I didn't walk Luna Line (8a269e3) or the Star Post and Studio Arcade toppers (45480f9). They hold no roster figures, so the ledger is unchanged.
