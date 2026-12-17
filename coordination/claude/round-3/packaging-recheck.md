# Packaging recheck · dd5a7ae (shift8, port 5211)

Claude reviewer, read-only. Compared with [packaging-animals.md](packaging-animals.md) (45480f9). **[V]** script or render, **[J]** judgement.

## Method [V]
- Ran `r3/enum8.mjs` on `presentStock(buildFloor())`, the plan `play.js` now renders (`?archive=1` keeps the old stock). It found 9,753 package faces and 1,479 distinct pictures.
- Each face was keyed the same way as in the audit: the atlas `source` ID, or image + crop. **Every picture on the floor at dd5a7ae was already in my 1,714-picture review.** dd5a7ae introduces no unreviewed art.
- `r3/diff8.mjs` compared archive and presented plans. Only bays 07, 28, 32, 35 and 40–43 changed, plus the extras **41 Fluff Parade** (29 of 88 prims) and **42 Soft Friends** (31 of 94). Every other fixture is identical, so nothing that shared the replaced cells changed.

## 1 · What remains [V]
| | Flagged pictures | Faces |
|---|---:|---:|
| 45480f9 audit | 391 | 1,303 |
| dd5a7ae | **184** (−207) | **748** (−555, −43%) |
- **Bay 07 Mini Worlds: 0 of 369 faces flagged.** Bays 40/41/42/43: **0** of 70/81/68/62. Bay 28: 5 of 97 (origami animals `021-06/07/09/18/19`). Bay 32: 15 of 72 (`009-08` fox, `015-03` elephant, `015-07` Animal Parade, `071-03` giraffe, `071-04`, `076-07` Forest Friends, `110-01` unicorn, `114-06`, `119-16`). Bay 35: 9 of 51 (e.g. `002-05`, `002-06` spider, `001-07` shark).
- Faces left by floor: L0 124, L1 370, L2 254. The 184 pictures by category: a 111, b 32, c 41. 43 of the 184 are archival.
- Plush-adjacent faces still on L2: extra 40 **Oddle** hedgehog `008-01` (4); extra 42 **Moss & Moon/Thimblewood** `026-03/04` (5); extra 43 **Little Wild** insects `005-01..09` (8, plus 3 on Little Wild • Moplurk); extra 43 **Starline** teddy `011-01` (2). Bay 18 Plush Theater keeps 51 archival bear and lion faces (Teddy Ruxpin, Huggy Bear, Cowardly Lion).
- Most visible remaining: TMNT on bay01 (`02-figures/036`, `039`, `043`: 48/47/40 faces, archival); Teddy Ruxpin bay18 (30); `036-04` Otherself mask (22); `002-05` Deep Glow beast (18); Sugar Bear `06-digital/12-01` (18); N.E.O. `121-01` bay22 (16); Sonic `050-07` (12); Hatchwood study `026-03` (12).

## 2 · Do the new local designs pass? [V faces, J reading]
- **Bays 40–43** now use: Cloud Dragons, Blinking Pebbles, moon and mushroom lamps, smiling star, Button-eye prize plush, Hushpocket, Tumbler, Skipfold, the Soft Studio pack study, Cosmic Sprout vegetables, aliens and antenna companions, Astro/Moon Buddies, the astronaut, Pixel Pals and the blue-screen pet. All pass. Two are borderline [J]:
  - `008-05` **Cloud Dragons plush** (bay40): two of the fluffy faces read as kitten or lamb heads with small wings. At cart height it is small, but it is the closest thing left to an Earth animal on the plush aisle.
  - `105-01` **Golden visor plush** (bay43): round ears and dark spots make it read as a yellow bear or leopard cub up close.
- **Bay 07** (render `r3/recheck-bay07.png`, verified): no pony face remains. The deck is Town Square `024-02`, Heritage Manor `093-01` ×4 and Corner Café `024-03`. The poster and left standee show the manor, the right standee the townhouse `093-05`. Step 1 is the dining room `093-04`; step 4 is the mushroom house `026-10` and wooden houses `064-19`. These now match "Build a tiny street". The four night-lit manor faces read dark and brown from the aisle [J]; Town Square or Corner Café would make a brighter centre.
- The `pack-study/cutouts/025-05.png` Mini Fashion Studio repaint (bay41) shows an original stacked creature, not the teddy in atlas cell `025-05`. It passes.

## 3 · Regressions [V unless marked]
- **No new flags.** No picture that was unflagged in my audit gained an animal, and no unreviewed art appeared.
- **Tickets match the art** on bay 07 (`streetTicket()` keys on x for the paired Gymkhana and card groups; checked against each face) and on the cabinet bays, which take titles from the catalog. The Earth-animal ticket strings fell from 258 to **113**.
- **Prices [J]:** the mushroom house and wooden houses kept the old card price, "50¢", on boxed sets. Something like $5.99 would fit. Everything else is unchanged sample pricing.
- **Fluff Parade (bay41) "Craft supplies" `025-13`**: a thin sliver crop of a shop rack, ticketed on a plush bay. It is off-category and nearly unreadable [J].
- **Variety [J]:** each plush bay now repeats 6–8 designs in pairs across 62 cells (bay42 cycles carrot, radish, bulb, mushroom, alien and two companions). Colour blocking works as designed (render `r3/recheck-bay42.png`), but the shelf reads as a restock of a few SKUs.
- **Distant preview:** `play.js` now builds miniatures from `archive.bays`, so `prints/00.webp` indices stay valid. Every new bay image was already a tile. No regression.
- Remaining Earth-animal ticket text is concentrated in bays 39 (21), 38 (15), 37 (9) and 46 (9). See [animal-words.md](animal-words.md).

## Note
I stopped the bay 07 patch as asked. The partial edit, a sheet-size rule in `lab/api.js` only, stays uncommitted in the scratch worktree `bay07wt`. Codex's `presentation.js` approach supersedes it.

## 31d1d92 Video Games (`prints/48.webp`)
- **Rule check, all 21 crops pass [V].** The sheet holds 11 covers and 10 spines (Glowout is a square case with no spine). Each cover uses the **exact Gallery cutout** of its character; I compared each with `casting/refs/<id>.jpg`:

  | Game | Character (roster name) |
  |---|---|
  | Hexfolio | keening_slab |
  | Glimmerdown | sporelight_drifter |
  | Redline | redline_lurker |
  | Arc Gauntlet | arc_welder (Arc Welter) |
  | Light Loom | prism_heddle |
  | Pipkin Pop | pipkin_wisp |
  | Mirror Debt | mirrorwight |
  | Glasswake | vitreel |
  | Twitchbit | twitchbit |
  | Gem Gobble | gem_grinner (Puffpet) |
  | Glowout | neon_box (Buzzglow) |

  The backgrounds are suns, books, stripes and stars, with no Earth animals. Twitchbit's swirled ears and Puffpet's gem-tipped legs follow the plates, so neither counts as an Earth animal.
- **Review data.** I added the 21 keys to `tools/flagged-cells.json` as reviewed, with no flags (1,735 reviewed, 391 flagged). `recheck.mjs --root shift15 --only stock` now shows `stock.unreviewedPictures 0` and `stock.animalFaces 0`, with 0 failing.
- **Titles [V].** The eleven titles are new Z-PIX 64 game names from three publishers (Spellbound, Hot Socket, Sugarvolt). They are not the roster names, but each cover shows its Gallery character unaltered. The shelf tickets match the covers: "PLAY REDLINE $59.99", "GLASSWAKE $79.99", "GEM GOBBLE · TWITCHBIT · GLOWOUT".
- **Cart height (`r3/bay10-31d1d92.png`, port 5223) [V/J].** The Redline demo poster, the Glasswake plinth, the Staff Picks covers and the price strips are readable. The **spines read only as colour bands**: titles on the 18–68 mm spines come out at 2–3 px from the bay stop, so they cannot be read from the cart. The colour blocking does group the three publishers. Reading a title needs a close inspection, which is normal for a spine wall.
