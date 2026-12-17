# Earth names on static props at 427fa8e

Reviewer 2. This is the NAMES half; another reviewer covers SHAPES. It is read-only. Build 427fa8e, port 5218, shift12; I compare it with d9d0ba8, re-checked out at `scratchpad/r9/d9wt`. It follows [animal-words.md](animal-words.md). Gallery names are canonical, so I flag them but do not rename them. Internal IDs, comments and archive-only sources are excluded.

## Method [V]

1. **Rendered labels.** `r9/texts.mjs` walks `presentStock(buildFloor())` in visitor mode, which is what the store draws: every `text` prim on the 47 bays, the extras and the other plan groups. That covers shelf tickets, price strips, bay cards, headers, playbills, standees, the cast list and the crew, dock and washroom signs. At 427fa8e that is **3,104 strings**; at d9d0ba8 it was 2,973.
2. **Scanner and E-inspect cards.** `r9/cards.mjs` resolves each stocked package to the title its E card shows, using the same lookup as `inspect.js`. The order is catalog, then originals, then `lab/items.js`. That gives **9,741 packages**.
3. **Static literals.** `r9/lits.py` extracts every quoted string in `floor/`, `lab/`, `displays/`, `casting/` and `catalog/`. This covers marquees, canvas sign text, HUD and key guide, directory, tour and visit names, staff signage, pickup and order slips, and shopper names. Strings that never render are removed: model or colour keys, and archive-mode branches (`?archive=1`).
4. **Word list.** The same Earth-animal regex as before (`r3/animalre.py`), plus a manual pass for minnow, eel and bull in names.
5. **Renders.** Five spot-check renders, under the lock, at cart height (0.95 m): `r9/s-bay18_eye_cart.png`, `s-bay01…`, `s-bay11…`, `s-bay15…` and `s-staffEntry.png`. These confirm the labels in context. The renders show no Earth-animal word in the baked art either.
6. **Size.** At a 75° vertical FOV, 1080 px tall, a label of height h at distance d is about h × 704 / d px. A 0.046 m tag is about 22 px at 1.5 m and 11 px at 3 m.

**Result.**

| | d9d0ba8 | 427fa8e |
|---|---:|---:|
| Rendered label strings with an Earth-animal word (distinct) | 232 (290 placements) | **6** (15 placements) |
| E-card titles with an Earth-animal word (distinct) | 240 (1,035 packages) | **9** (135 packages) |
| HUD, key guide, directory, tour, visit, staff or dock text | 0 | **0** |

The 427fa8e figures include false positives. HUD help is clean apart from "Mouse / IJKL", the input device.

## Ranked: player-visible strings at 427fa8e

| # | Rank | Text | file:line | Fixture | Earth word | Proposed local replacement | Since d9d0ba8 |
|---|---|---|---|---|---|---|---|
| 1 | Noticeable: 8 tags, 0.041–0.046 m, about 11 px at 3 m and 22 px at 1.5 m | **"CORAL"** colour tags on the theater cartons | `floor/plush-playbills.js:16` (`'014-06':['CORAL',…]`) | Plush Theater, bay 18, 03, in the front cartons (`s-bay18_eye_cart.png`) | coral (reef animal; here a colour) | **"EMBER"**, matching LIME, TEAL, VIOLET and DUSK | **New.** Introduced by the playbill swap. |
| 2 | Noticeable: cast board, 0.045 m | **"Coral hatchling $29.99"** (Tonight's Cast list, side card) | `floor/plush-playbills.js:21` (`'Tickle Me Elmo':'Coral hatchling'`) | Plush Theater, bay 18 | coral | **"Ember hatchling $29.99"**. If a creature name is preferred: "Lumen hatchling" (Afterlight roster) | **New** (replaced "Tickle Me Elmo") |
| 3 | Close-only ticket (0.052 m, about 12 px at 3 m) **and** E card | **"PC mouse"** | `catalog/catalog.js:1097` (title of `058-08`) | Pocket Pixels, bay 34, 03; Pocket Arcade extras 10 and 34 | mouse (a device, but it reads as the animal) | **"Click puck"** or "PC pointer". Override in `presentation.js` so the catalog source stays unchanged. | Unchanged |
| 4 | Close-only: E card only, ×14 packages | **"Machine Man Dolphin (Real Cockpit LCD tabletop)"** | `lab/items.js:41–43` (archival Bandai title) | Handhelds, bay 11, 03 (`s-bay11_eye_cart.png`) | dolphin | **"Machine Man (Real Cockpit LCD tabletop)"**, dropping the word. As a local name: "Machine Man Driftbell" (Abyss Club roster). Override the card title in visitor mode only; keep `items.js` as the archive record. | Unchanged |
| 5 | Close-only: E card, ×82 packages | "WGSH … card (Robin)" ×3 variants; "WGSH Pin Pin Toys card (Spider-Man)" | `catalog/catalog.js` research rows `02-figures/014,015,017,018` | Action Figures, bay 01, 03 | robin, spider: superhero names | Leave as people's names. If the IP is to be cleared, use "(Sidekick)" and "(Wall-crawler)". | Unchanged |
| 6 | Close-only ticket and E card | "Spider-Man figures" | `catalog/catalog.js:894` (`043-09`) | Tiny Titans, bay 36, 03; Robot Commander extra 05 | spider (superhero) | Leave the name, or "Wall-crawler figures". The real problem is the IP; the bay 01 standee does the same. | Unchanged |
| 7 | False positive | "Husky Models on red and white blister card" (E card and ticket) | `catalog/catalog.js:86` | Motor Pool, bay 25 and extra 25 | husky (a brand) | Keep. If wanted: "Hushwheel Models". | Unchanged |
| 8 | False positive | "John Bull Printing Outfit $12.99" (×3 tickets, ×30 E cards) | `displays/15.js:10`, `lab/items.js:138` | Crafts, bay 15, 02 | bull (a person, "John Bull") | Keep, as an archival V&A item. | Unchanged |

**Roster (canonical, flag only).** `The Lucky Bull` (`casting/roster.tsv:432`, Studio Arcade) and `Dewdrop Minnow` (`:315`, Splashworks) show by name in the E card and HUD prompt (`figure-study.js` `describe()`). Gallery names are canonical, so I left them unchanged. If the Gallery owner agrees, "The Lucky Bull" is the one obvious Earth animal at hero scale.

## What changed since d9d0ba8 [V]

Codex's visitor-mode overrides removed every major sign and ticket from the earlier audit:

| Earlier string | Now | Where |
|---|---|---|
| TURTLES | ORBIT LEAGUE | `visitor-prints.js:100` |
| Dinosaur Museum Set | Stadium Set | `visitor-prints.js:99`. The pickup item keeps the old name under `archiveMode` only. |
| SWAN LAKE, Swan Lake $24.99, NEW: Swan Lake Barbie | AFTERLIGHT, Princess puppet $24.99, NEW • Princess puppet | `visitor-prints.js:105–106` |
| Teddy Ruxpin, Huggy Bear | Dusk Dragon, Teal wings | `plush-playbills.js:20–22` |
| BAGGED MINI BEARS 5.00 | BAGGED GLOOPS 5.00 | `plush-playbills.js:86` |
| Oshare na Pony "Milky" | Miniature dining room $9.99 | `presentation.js:69` |
| CORAL HABITAT | REEF RESEARCH | `presentation.js:164` |
| Pecking chicken, Plush moose | Chattering teeth, Orbit balls | `visitor-prints.js:108,113` |

The 136 generic descriptive tickets and 68 invented names (sections B and C of animal-words.md) are gone from both labels and E cards. The package swaps now point those prims at clean sources.

Two items are new, both caused by the swap itself: the "CORAL" tag and "Coral hatchling" (rows 1 and 2).

## Limits and open questions

- **Baked text inside images was not OCR'd.** The five cart-height renders and their colour tags show no Earth-animal word. The SHAPES reviewer's image pass should confirm the flyers, window art and console screens.
- **`?archive=1` still shows the original names everywhere,** as intended. All rows above are visitor mode.
- **Open question:** should the visitor overrides also cover E-card titles from `lab/items.js` (rows 4 and 5)? Today only the catalog-sourced prims are swapped. A one-line title map in `presentation.js`, like the `visitor-prints.js` map, would cover rows 3–6.
