# Window-only figures: saleable homes or declared window roles · fc123b5

Claude reviewer, read-only. **[V]** checked by command, **[J]** proposal. Paths are relative to `art-source/shelf-atlas/display-lab/`. The package cells are clean in `tools/flagged-cells.json`.

## Building the list [V]
- `recheck.mjs --root <fc123b5> --only stock` reports **21** `stock.windowOnly.*` IDs. At 4a598bc it reports 31; c831430 is not an ancestor of 4a598bc, and its ten new retail homes account for the drop to 21.
- `casting-remaining.patch` restocks **3** of them (chrome_splat, silt_mender, spume), which leaves **18**. That matches the casting reviewer's count.
- `casting-patch.md` §3 already covers **4** of those 18: loungelev, midas_jinn_3d, plumb_deepwell and tundra_belle (each tried and left, with reasons). Removing them leaves **14**, the same 14 that patch calls "the 14 pre-existing window designs", which is Codex's set.
- So "the 15 in your patch" is my recollection error, not a count. The patch line restocks 3 IDs at this commit and documents 4 more. It touched 17 of the 31 IDs at 4a598bc, and 10 of those are now superseded by c831430.

## Why our check didn't drop when c831430 landed [V]
The check works: it counts a figure as window-only when all of its sites are `frontNN` windows, whatever `related` link or role it has. The count stayed at 31 because the build tested did not contain c831430. At fc123b5 the ten moved figures have retail homes and leave the list.
What the check cannot see is a **declared window role**: a figure that is window-only on purpose (b below). **Proposed minimal change [J]:**
- toy-homes: export a `windowGuests` set, for example `export const windowGuests={drain_wyrm_3d:'set part',…}`, and add it to the returned report.
- recheck.mjs line 165: emit `stock.windowGuest.<id>` with pass=true for those IDs, and keep `stock.windowOnly.<id>` for the rest. `windowOnlyCount` then counts only the undeclared ones.

I re-read recheck.mjs lines 163–165 just now and did not edit it.

## Proposals
(a) = saleable home: add the figure at a stop in its own roster department, with a package cell. The window then becomes a same-line preview; add the `related` link shown. (b) = declared window role: a toy-homes `choices` entry plus a `windowGuests` tag.

| ID | Window (file:line) | Roster line (casting/roster.tsv) | Proposal | Location or entry | Package cell |
|---|---|---|---|---|---|
| drain_wyrm_3d | front30 Tumble Yard, giant drain pipe (`floor/station-windows.js:140`) | :420 "The Drain Wyrm · Head", companion **part**, Splashworks drain playset: "need the matching drain" | **(b) set part** | `drain_wyrm_3d:['front30','The giant pipe shows the Drain Wyrm hiding in its drain. The head is one part of the Splashworks drain playset and is not sold alone.']`, tag `set part` | none (later sale: `027-09` wheel and chute kit, prints/30 c6) |
| drowned_bather_3d | front16 Science, Sky & Water basin (`floor/science-front.js:85`) | :421 companion, **hold**, Splashworks: "face disappears behind a solid blue globe" | **(a) splash** | Splashworks stage beside Drip Harpist (`floor/splash-wall.js:117`), boxed so the label carries the face the globe hides | `027-08` Tidal Track Set, prints/30 c5 |
| el_dorado_hat_3d | front8 Accessories, pearl-locket case (`floor/jewel-fronts.js:102`) | :377 "Ring-Moon Hat", **part**, El Dorado accessory pack: "matches the extra hat for the boxy musician" | **(a) orchestraKits** | the El Dorado box at `floor/showtime-shelves.js:32` (`el_dorado_3d`): sell the hat as the pack's second slot. related: `orchestraKits:['front8']` | the musician's own box; no print needed |
| four_phases_3d | front12 Electronics, crescent and paper starfield (`floor/front-demos.js:82`) | :422 companion, hold, **Moon Buddies**: "pale figure turns away" | **(a) moonport** | Moon Buddies rack beside Orbitot (`floor/plush.js:108`). related: `moonport:['front12']` | `134-03` Moon Buddies, prints/43 c54 |
| grinning_pyrocumulus_3d | front16 Science storm column (`floor/science-front.js:50`) | :380 companion, hold, Cloud Choir: "face and grin disappear" | **(b) weather demo** | `grinning_pyrocumulus_3d:['front16','The ash cloud is the weather inside the Sky & Water storm column. The Sky Science kits on the bench are the product.']`, tag `demonstration` | bench kit `013-01` Tornado kit (prints/28 c6) |
| longsight | front12 Electronics radar (`floor/front-demos.js:96`) | :219 457, hold, **Adventure Club**: "reads poorly from a shelf below eye level" | **(a) expedition** | Adventure Club end beside Moplurk (`floor/expedition-end.js:78`), on the **upper** shelf (about 1.3 m) as the roster asks. related: `expedition:['front12']` | `131-01` Galaxy Explorer window box, prints/37 c42 |
| lurkgrin | front20 Cabinet 13, sun stage of the fools pair (`floor/collector-fronts.js:303`) | :128 178, hold, Hero Hall: "oversized fixed grin overwhelms the tiny hooded shape" | **(b) stage act** | `lurkgrin:['front20','The sun fool of the Cabinet 13 stage pair. The carved stage is the display; the act is not sold.']`, tag `stage act` | none (alternative (a): a Hero Hall nameplate carton in `floor/hero-shelf.js:9–17`) |
| palmseer | front45 Puzzle Palace "jewel pairs" matching game (`floor/attic-windows.js:185`) | :149 248, hold, **Puzzle Palace** (same line) | **(a) puzzle** | Keybrat / Maw Chest run (`floor/puzzle-wall.js:88`): a boxed Palmseer jewel-pairs game. related: `puzzle:['front45']` | `076-05` Constellation Puzzle, prints/45 c41 |
| quillbreach | front4 Soft Vinyl capsule machine, left sample pod (`floor/collector-fronts.js:235`) | :138 224, hold, **Odd Squad** | **(a) odd** | Odd Squad pairs at `floor/vinyl-walls.js:52` (Springjeer, Boggleflop): add as the third sample. Front4 stays a borrowed window, so add `'quillbreach/front4':'capsule sample'` to `special` | `020-21` green monster capsule, prints/35 c42 |
| rimebellow | front39 Odd Squad bubble trumpet (`floor/loop-windows.js:298`) | :135 212, hold, Frostbound: "dangling arms look too lifelike" | **(b) bubble-trumpet demo** | `rimebellow:['front39','The frosted trumpet mouth is the bell of the Bubble trouble trumpet. The chamber hides the arms the roster flags.']`, tag `demonstration` | none (later sale: Frostbound `017-04` Research team) |
| sommelier_3d | front47 Little Homes "Tea for two" café (`floor/attic-windows.js:259`) | :396 "The Decanter", figure, **Tiny Batch** | **(a) bake** | Tiny Batch `chefs` cartons (`floor/studio-shelves.js:31–38`): add `['sommelier_3d',…]` beside Dinner Server. related: `bake:['front47']` | carton row already includes `010-07` Treat Factory, prints/46 c18 |
| stitchmirth | front20 Cabinet 13, moon stage (`floor/collector-fronts.js:295`) | :133 198, hold, Afterlight: "seam splits the clown mask" | **(b) stage act** | `stitchmirth:['front20','The moon fool of the Cabinet 13 stage pair, opposite Lurkgrin.']`, tag `stage act` | none (alternative (a): the Afterlight lamp rows, `floor/afterlight-wall.js:10`) |
| swarmhusk | front4 Soft Vinyl capsule machine, right sample pod (`floor/collector-fronts.js:235`) | :152 254, hold, **Gloop Lab** | **(a) goo** | Goo tanks (`floor/goo-shelf.js:77`, four tanks): add a fifth, or swap with Tar Glutton. Tag `'swarmhusk/front4':'capsule sample'` | `020-03` Gloop Lab · Squish Creatures, prints/28 c18 |
| yolk | front23 Hatchwood "First hatch" amber egg (`floor/original-fronts.js:144`) | :302 693, **mini**, Cabinet 13: "hatchling throws up both mitts from a freckled half shell" | **(a) nursery** | Hatchwood nursery (`floor/soft-ends.js:129`, Brood Pod): the boxed egg is the product and Yolk the reveal, as Cinderling hatches in Orchard Dragons. related: `nursery:['front23']` | `014-03` Hatchwood · Enchanted Egg, prints/38 c23 |

## Totals [J]
- **9 homes:** drowned_bather_3d, el_dorado_hat_3d, four_phases_3d, longsight, palmseer, quillbreach, sommelier_3d, swarmhusk, yolk.
- **5 declared window roles:** drain_wyrm_3d (set part), grinning_pyrocumulus_3d and rimebellow (demonstrations), lurkgrin and stitchmirth (Cabinet 13 stage act).
- Applying everything, plus the `windowGuests` check change, would take windowOnlyCount from 18 (after the casting patch) to 4. Those 4 are the §3 figures the casting patch tried and left. Each window keeps its figure, so no stop loses its last pickable.
- Fit and scale are unrendered. Check the new slots at cart height before applying, especially the upper-shelf Longsight and the fifth goo tank.
