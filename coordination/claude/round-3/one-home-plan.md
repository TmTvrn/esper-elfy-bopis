# Round three: one home for each of the 40 true duplicates

Claude reviewer 1 (casting), base `69fef82`, read-only. Paths are relative to `art-source/shelf-atlas/display-lab`. **V** means verified from code, `tools/toy-homes.mjs --json` or GLB node names in the four live packs (`floor/cast-packs.js:1`). Every row below is otherwise a **P**roposal. The 40 rows are the "dup" rows of `coordination/claude/round-2/casting.md` (b). The 15 legitimate rows stay as they are.

**Labels.** **stock** is a boxed or shelf copy sold at the stop. **demo** is a window or working sample that shows a product. **lore** is a story cameo inside a set piece.

**Why each duplicate exists**:
- *copy-paste window*: a front window was cast from a neighbouring department.
- *lineup filler*: a boxed row needed one more ID.
- *centerpiece*: the set piece was built around a figure from another line.
- *pun*: chosen for a word in the stop's name.
- *rider*: the figure stands on a mechanism.

## 1. The plan, grouped by roster line and then by home stop

Every replacement ID is a node in a live pack (V). "Drop" means delete the `figure()` call or array entry and re-space the remaining items.

| Roster line / ID | Home | Stop | file:line | Exact edit | Kind | Why it exists |
|---|---|---|---|---|---|---|
| **Adventure Club** meridian_ask | front37 | rally | `floor/rail-shelf.js:61`, `:65` | Drop the `:61` stand (Lurklimb stays). In the `:65` stock array, change `'meridian_ask'` to `'ouroboros_engine_3d'` | stock | lineup filler |
| **Afterlight** moon_harlequin | afterlight | front18 night | `floor/theater-fronts.js:101` | Replace the `figure()` with a **crescent trapeze prop** | demo | copy-paste window |
| papier | afterlight | front14 | `floor/maker-fronts.js:139` | Change the ID to `'scrivenfang'` (station pack). Fold City's own home sample, at 0.40 | demo | pun (paper) |
| pipkin_wisp | theater | front43 L | `floor/attic-windows.js:116` (`s<0`) | Replace the left figure with a **pocket pouch embroidered with a pixel ghost** (prop). Snickerling stays | demo | copy-paste window |
| sporelight_drifter | island-bookhouse | front10 | `floor/electro-fronts.js:110` (`mage`) | **Keep guest.** A storybook figure suits the "Living bookends" window, see §2 | demo | lore cameo |
| **Cloud Choir** thunderbell_3d | orchestraKits | front21 | `floor/original-fronts.js:44` | Change the ID to `'stock_still'` (Discovery Lab roster, station pack) | demo | pun (thunder) |
| **Cuddle Corner** dozer | front42 | afterlight | `floor/afterlight-wall.js:151`, `:11` | Replace the `:151` sample with a **quilted pillow prop**. Keep the bubble trail to Comethorn. In the `:11` box row, change `'dozer'` to `'lanterngrin'` | lore + stock | centerpiece ("Dozer dreams up a magician") |
| **Deep Glow** dame_clast | front2 | charms | `floor/charms-wall.js:80` | In the vanity array, change `'dame_clast'` to `'blush'`, whose rose-quartz points fit the rose-geode niche | lore | lineup filler |
| deepvein_kol | minerals | relay | `floor/relay-wall.js:11` | Drop the KOL carton. Six boxes remain | stock | lineup filler |
| **Dress Circle** tundra_belle | front46 | charms | `floor/charms-wall.js:116` | Change the ID to `'nacre'` and re-theme the arch jewels to pearls | lore | centerpiece |
| **Gloop Lab** bubblepox | goo | front39 | `floor/loop-windows.js:268` | Drop. Rimebellow stays | demo | copy-paste window |
| **Hero Hall** storm_imp | front26 | choir | `floor/choir-wall.js:87` | Drop the band entry. Re-space three columns across `x=-2.364+i*1.085` | lore | lineup filler |
| **Little Homes** loungelev | front7 | dreams | `floor/gloss-ends.js:167` | Replace with an **upholstered moon armchair prop** on the existing `arm` plinth. Coma stays | lore | furniture cameo |
| **Little Inventors** gauge_boiler | invent | front13 | `floor/maker-fronts.js:85` | Change the ID to `'ash_cartographer_3d'` (Sky Forge, department 13, station pack) | demo | copy-paste window |
| **Marble Falls** plumb_deepwell | front28 | relay | `floor/relay-wall.js:19` | Drop the DEEPWELL card. Three cards remain | stock | lineup filler |
| **Moon Buddies** orbitot | moonport | front40 | `floor/station-windows.js:217` | Change the ID to `'dozer'` and size it about 0.70 on the crescent | demo | copy-paste window |
| selene | afterlight | charms | `floor/charms-wall.js:160` | Change the ID to `'nova_twinkle'` (the "three moons" doll, attic pack) | lore | centerpiece (moon perch) |
| **Moss & Moon** lampstalker | afterlight | fold | `floor/construction-shelves.js:151` | Drop. Scrivenfang stays | stock | lineup filler |
| **Noise Parade** scoreblaze | synth | front9 L | `floor/electro-fronts.js:47` | Change `left?'scoreblaze'` to `left?'tracewalker'` | demo | copy-paste (Pixel Play winner) |
| **Orchard Dragons** cinderling | front1 | forge | `floor/forge-wall.js:144` | Drop. The forge keeps 10 | lore | lineup filler |
| **Otherself Manor** chandelurk | dollhouse | front7 | `floor/jewel-fronts.js:285` | Replace with a **brass chandelier prop**. Loungelev stays | lore | furniture cameo |
| **Palace Charms** nacrelle | front8 | runway | `floor/studio-shelves.js:174` | Remove the `models` row so six diva pairs remain. Then, in the `floor/charms-wall.js:12` doll row, change `'lumi_velvet','LUMI'` to `'nacrelle','NACRELLE'`. Same department 08 as front8 | stock | lineup filler |
| **Pocket Circus** clown_stack | circus | front18 day | `floor/theater-fronts.js:102` | **Keep guest.** Acrobats *are* the flying act, see §2 | demo | lore cameo |
| copycat_marcel_3d | tricks | front34 | `floor/loop-windows.js:88` | Change the ID to `'keening_slab'` (Pocket Pixels roster, loop pack) | demo | copy-paste window |
| snickerling | circus | front43 R | `floor/attic-windows.js:116` (`s>0`) | **Keep guest.** It is the last pickable figure once Pipkin becomes a prop | demo | copy-paste window |
| **Prism Play** vitreel | optics | fold | `floor/construction-shelves.js:153` | Replace with a **folded-paper pinwheel prop** | stock | lineup filler |
| **Robot Commander** dome_mech | robotShop | front22 | `floor/original-fronts.js:76` | Change the ID to `'quakewright_3d'` (Build & Rescue roster, station pack) | demo | copy-paste window |
| rivet_warden | robotShop | front22 | `floor/original-fronts.js:77` | Change the ID to `'slate_porter'` (Build & Rescue roster, station pack) | demo | copy-paste window |
| **Sky Forge** arc_welder | forge | lift | `floor/construction-shelves.js:100` | **Keep guest.** Last pickable figure at the lift, see §2 | demo | rider |
| **Skypost** chromadrift | island-skycity | front3 | `floor/play-fronts.js:38` | Drop. Rollergeist stays | demo | copy-paste window |
| **Soft Studio** lumi_velvet | front41 | charms | `floor/charms-wall.js:12` | Covered by the Nacrelle swap above | stock | lineup filler |
| **Soft Vinyl** zippermaw | front38 | ring | `floor/ring-shelf.js:84`, `:163` | Change `:84` to `'gorm_the_guzzler'`. In the `:163` CHAMPION PAIR bag, change it to `'tonguesling'` | stock | lineup filler |
| **Splashworks** drip_harpist | splash | front31 | `floor/station-windows.js:170` | Drop. Tidebauble and the harp hardware stay | demo | pun (harp) |
| **Starline** nebulurk | front24 | afterlight | `floor/afterlight-wall.js:11` | In the box row, change `'nebulurk'` to `'pipkin_wisp'` (theater shares department 47) | stock | lineup filler |
| **Studio Arcade** midas_jinn_3d | front44 | tricks | `floor/prestige-shelves.js:139`, `:154` | Set `midas='stumbleshanks'` and change the plate to `'STUMBLESHANKS'` | lore | performer cameo |
| **Tiny Titans** voltkin | titans | front9 R | `floor/electro-fronts.js:47` | Change `:'voltkin'` to `:'ion_gremlin_3d'` | demo | copy-paste (Pixel Play winner) |
| **Vinyl Vault** smoulderjaw | front38 | forge | `floor/forge-wall.js:84` | Drop it from `products`. Three Furnace Beasts boxes remain. Ashpyre is the fourth once meshed | stock | lineup filler |
| **Brickworks** silt_mender | front27 | island-fort | `floor/island-casts.js:126` | Drop the figure. Keep the gold stone on the hoist block | demo | rider |
| **Windwonder** windup_envoy | island-windup | front13 | `floor/maker-fronts.js:59` | Drop. Ash Cartographer fills front13 | demo | copy-paste window |
| **Puzzle Palace** keybrat | puzzle | front10 | `floor/electro-fronts.js:110` (`!mage`) | Replace with a **winged brass-key bookend prop** | lore | copy-paste window |

Keybrat is listed last because it shares a ternary with Sporelight.

**Totals (P).** 36 resolved and 4 kept as declared guests (Arc Welter, Vault and Tumble, Snickerling, Sporelight Drifter).
- 12 are drops.
- 17 are swaps to live in-line figures.
- 7 are props: trapeze, pouch, pillow, armchair, chandelier, pinwheel and key bookend.

**By kind:** 11 stock, 20 demo, 10 lore. Dozer counts as both lore and stock.

## 2. Safeguards: stops the plan touches, and what remains pickable

| Stop | After the plan | Pickable figures left |
|---|---|---|
| front3 | Chromadrift dropped | Rollergeist (own-line preview) |
| front7 | Chandelier prop | Loungelev (home) |
| front9 | Two swaps | Tracewalker, Ion Gremlin (Signal Club stock, `floor/signal-shelf.js:90,112`) |
| front10 | Key prop | **Keep guest** Sporelight. Spellbound has no roster line |
| front13 | Swap + drop | Ash Cartographer |
| front14 | Swap | Scrivenfang |
| front18 | Trapeze prop on the night half | **Keep guest** Vault and Tumble. Plush Theater has no roster line, and both halves share one window |
| front21 | Swap | Stock Still + sailboat prop |
| front22 | Two swaps | Quakewright, Batten Squall |
| front31 | Drop | Tidebauble (preview) |
| front34 | Swap | Mercurial (home), Keening Slab |
| front39 | Drop | Rimebellow (home) |
| front40 | Swap | Dozer |
| front43 | Pouch prop | **Keep guest** Snickerling. Pocket Pals has no roster line |
| lift | none | **Keep guest** Arc Welter. Snorkmaw is a moving load and cannot be picked up (`tools/toy-homes.mjs:13`) |
| fold | Two removals | Scrivenfang |
| dreams | Armchair prop | Coma |
| island-fort | Drop | Kintsuga, Shield Hulk, Wardenmoss |
| afterlight, charms, choir, forge, relay, ring, rally, runway, tricks | Swaps and drops | 5 or more each |

No stop loses its last pickable figure.

### Tool entries the plan needs

Without these, the new placements would be flagged again or would throw an error at `toy-homes.mjs:155`.

- **`related`** (`:94-100`):
  - `signal:['front9']`, `fold:['front14']`, `forge:['front13']` and `quarry:['front22']`.
  - `front42:['front40']`, `theater:['afterlight']` and `optics:['front21']`.
  - `glitch:['front34']`, and extend `front8` with `'charms'`.
- **`choices`** (`:10-90`): homes for the newly multi-stop `stock_still` (optics), `keening_slab` (glitch), `ash_cartographer_3d` (forge), `quakewright_3d` and `slate_porter` (quarry, already present), `lanterngrin` (theater) and `tracewalker` / `ion_gremlin_3d` (signal).
- **`props`** (`:122-125`): delete both controller entries.

### Checkable invariants

Describe only; do not edit the tool.

1. **No stop loses all pickable figures.** Today `retained` (`toy-homes.mjs:173`) counts every non-prop secondary, including the non-pickable roles `moving load`, `cockpit part` and `instrument part` (`:104-105`). As a result, the lift would count as safe with only Snorkmaw left.
   - **Where:** after `:173`, build `pickable` per stop from homes plus secondaries whose `role` is not in that set and that have no `prop`. Export `stopsWithoutPickable`.
   - **Test:** in `tools/toy-homes.test.mjs:53-55`, `assert.deepEqual(stopsWithoutPickable,[])`. This replaces the current `assert.deepEqual(stopsLosingAllModels,['front9'])`.
2. **Every front window has a figure.** Check every `show-windows.js` row at `floor/show-windows.js:20-70` against the casting rows, independent of proposals. A window with zero roster placements fails unless it is in an explicit `propWindows` list.
3. **No undeclared borrowing.** Every `borrowed window` or `retail overlap` must be in a new `guests` map (`'id/stop': reason`) beside `special` (`:101-109`). Then `crossLine` counts only undeclared cases, and the target becomes `crossLine===0` with the four guests above declared.

## 3. Strongest candidates for a whole new display

1. **Frostbound winter carousel.** Tundra Belle, plus Rime and Veil (both Frostbound, now Jewel Stair stock) and Frostine and Frostlung (both Frostbound, now Cloud Choir). All five are in the attic pack (V). Concept: a turning snow carousel with icicle canopies. It frees the Jewel Stair centerpiece and gives an unshelved roster line a home.
2. **Moonlit nursery.** Dozer, Orbitot, Selene, Coma, Lullabane and Nova Twinkle, which are spread across front40, front42, dreams, afterlight and charms today. Concept: a bedtime room where Cuddle Corner plush and Moon Buddies sleep under one crescent. It absorbs five of the 40 cases.
3. **Pixel Play champions' hall.** Scoreblaze, Voltkin and Pipkin Wisp (kiosk winners, `floor/arcade.js:123`), plus Globbo Prime and Mercurial. Concept: podium stock with a giant split controller. It gives the arcade cameos at front9, front11 and the kiosk a real retail home.
