# Window-only figures: saleable homes or declared window roles · fc123b5, tested at 427fa8e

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

## Tested patches at 427fa8e (winwt3)
I applied the two patches below to a fresh 427fa8e worktree. `casting-remaining.patch` was **not** applied and no longer applies to 427fa8e (attic-windows.js:113 conflicts). Note that at 427fa8e chrome_splat, silt_mender and spume are still window-only, so 427fa8e does not carry those three restocks.
- **`window-homes.patch`**: the nine shop homes only, 13 files, +42/−17. It edits 9 floor files and `toy-homes.mjs`: 9 `choices`, the `related` links nursery/puzzle/bake → front23/45/47, and 6 `special` preview roles for the borrowed windows. It also updates 3 tests that pinned the old cast: atlas-life (Expedition cast), casting (Yolk's stops) and plush-life (tray order). `git apply --check` is clean on a fresh 427fa8e.
- **`window-roles.patch`** (optional; check is clean on top of window-homes): it adds the 5 window-guest `choices` and `export const windowGuests`, and passes `windowGuests` through in the report. It is still needed: all five remain window-only at 427fa8e.
- **Placement changes since the fc123b5 plan [V]**:
  - Longsight moved from the rolled mat at 2.09 m to the end of the rope bridge, beside Moplurk (0.8 m). Up on the mat it was **16 % visible**, mostly hidden behind the LITTLE WILD logo. One leaf cluster moved from (.376,.855) to (.56,1.06) to make room.
  - Yolk now sits on the moss strip between the cradles. The first spot, over the carton, cut through the cradle and moss beads.
  - The El Dorado hat sits on the floor of the musician's kit box. At y 0.62 it cut through the shelf band.
  - Swarmhusk dropped from size 0.45 to 0.38. At 0.45 its head touched the upper tank's drip bead.
  - The Four Phases took the centre tray place (j=0). At j=1 it was 51 % visible; at j=0 it is 79 %, the same as its Orbitot neighbours (78 %).

### Packed fit and cart-eye rays [V; tool `scratchpad/r3/wh/tool/fit.mjs`]
Method:
- **Parts:** every `decorate` and `buildSite` part, plus the box, pack, card and label prims, in world space. Clearance is the minimum distance from the figure's mesh vertices to each part's bounding box, so round parts are treated conservatively.
- **Directions:** sorted in the fixture frame: support, above, behind, side, front, plus the nearest other figure.
- **Rays:** from the tour stop at 0.95 m to about 400 mesh vertices. "Facing visible" excludes vertices the figure hides itself.
- **Intersections:** none for all nine.

| Model | Stop | Size | Front-edge margin mm | Above mm | Behind mm | Side mm | Front mm | Nearest figure mm | Eye dist m | Facing visible | Main occluder |
|---|---|---|---|---|---|---|---|---|---|---|---|
| drowned_bather_3d | splash | .416 | 216 | 161 | 233 | 83 | 210 | 378 Dewdrop Minnow | 5.65 | 88 % | tray front strip 12 % |
| el_dorado_hat_3d | orchestraKits | .15 | 81 | 299 | 197 | 21 kit side wall | 84 | **18** El Dorado musician | 3.40 | 100 % | none |
| four_phases_3d | plush | .526 | on curved tray | 457 | open | **7** tray rim | 203 | 209 Orbitot | 4.50 | 79 % | tray rims 21 % (Orbitot ref. 22 %) |
| longsight | expedition | .30 | **1** board edge | 120 | 36 handrail cord | 52 | **6** board strip | 36 Moplurk | 2.01 | 100 % | none |
| palmseer | puzzle | .546 | on vault ledge | 106 | 120 | 50 | 210 | 87 Maw Chest | 6.32 | 80 % | case front strip 20 % |
| quillbreach | odd | .483 | 183 | 371 | 281 | **4** carton side wall | 427 | 185 Thumbsquish | 4.99 | 78 % | carton side wall 20 % |
| sommelier_3d | bake | .50 | 98 | 45 | 121 | 114 | 117 | 432 Dinner Server | 4.48 | 100 % | none |
| swarmhusk | goo | .38 | 80 | 31 drip bead | 114 | 16 tank lid | 272 | 358 Fangvial | 4.50 | 100 % | none |
| yolk | nursery | .22 | 86 | 44 | 64 | 36 moss | 25 | **18** Chrysalis | 2.07 | 100 % | none |

**Tightest three:** Quillbreach (4 mm to the carton wall), Longsight (1 mm edge and 6 mm front strip, both inside the bridge footprint) and The Four Phases (7 mm to the tray rim). Cart-height pictures, verified by eye:
- `scratchpad/r3/wh/tight-odd.png`: reads small in the centre carton row.
- `scratchpad/r3/wh/tight-expedition.png`: sits clear on the bridge.
- `scratchpad/r3/wh/tight-plush.png`: the pale figure on the top tray.
Also rendered: `tight-nursery.png`, where Yolk reads between the cradles, and `tight-orchestraKits.png`, where the hat is small but inside its box. None of them clips; I judge none needs another change. If 4 mm is too tight, drop Quillbreach to size 0.45.

### Checks [V]
- `node --test tools/*.test.mjs`: **450 pass / 1 fail**, the usual `originals.test.mjs` local photo (`media/scenes/023.jpg`). Codex's new `window-stock.test.mjs` passes.
- toy-homes: **cross-line 0**, retail overlap 0, borrowed windows 0, `stopsWithoutPickable` `[]`.
- Runner `--only stock` (with window-homes.patch): 0 failing; **windowOnlyCount 9**:
  - the 5 window-guest candidates (drain_wyrm_3d, grinning_pyrocumulus_3d, rimebellow, lurkgrin, stitchmirth);
  - loungelev;
  - chrome_splat, silt_mender and spume, which casting-remaining restocked and 427fa8e does not carry.
  With window-roles.patch and the runner change below, the count would be **4**.

### Proposed runner change (for the coordinator to apply; recheck.mjs untouched)
```diff
-    const windowOnly=report.ledger.filter(l=>[l.home,...l.secondary].every(s=>/^front\d+$/.test(s.key)))
+    const guests=report.windowGuests||{}
+    const windowOnly=report.ledger.filter(l=>!guests[l.id]&&[l.home,...l.secondary].every(s=>/^front\d+$/.test(s.key)))
     row('stock.windowOnlyCount',windowOnly.length,true,'figures shown only in windows (review list)')
     for(const l of windowOnly)row('stock.windowOnly.'+l.id,1,false,'only at '+l.home.key+'; no retail display')
+    for(const [id,role] of Object.entries(guests))row('stock.windowGuest.'+id,1,true,role)
```

## Rebase to dd9cdeb, confirmed on 468ee0f [V]
- **Codex already applied:** none of the 9 homes or the 5 roles. Codex did restock chrome_splat (Ink Parade foil print) and spume (Bubbleform pearl crest) in its own way. Of the casting-remaining set, only silt_mender and loungelev remain, and both are boxed in their own windows per Codex's `window-stock.test.mjs`.
- **Differs:** Codex moved Moplurk to z .303 / size .699 and the far handrail to z .093 (2e9cfec). Longsight stays at (.3,.8,.33,.3,−.3). Its behind clearance improves from 36 to 60 mm; nearest figure 32 mm, front strip 6 mm, edge 1 mm, 100 % visible. The other eight fits and rays are unchanged from the 427fa8e table.
- **Patches rebuilt** (homes: same 13 files, +42/−17; roles: toy-homes only). `apply --check` is clean on fresh dd9cdeb and on 468ee0f, applying homes and then roles.
- **dd9cdeb checks:** `node --test` 471 pass / 1 fail (the usual `originals.test.mjs`); toy-homes cross-line 0, `stopsWithoutPickable` `[]`.
- **Window-only count at dd9cdeb:**

  | State | windowOnlyCount |
  |---|---|
  | before | **16** |
  | with window-homes | **7** |
  | with window-roles too | **2** (loungelev, silt_mender), plus 5 passing `stock.windowGuest.*` rows |

  If Codex's own-window boxes for loungelev and silt_mender count as intentional, they could be declared too.
- **468ee0f exterior hiding:** `hiddenByBuilding` only changes for eyes outside the front (z<0). All nine shopper-stop eyes are inside, and none of the nine bounding boxes is hidden (`scratchpad/r3/wh/tool/vis468.mjs`), so the ray numbers stand.
