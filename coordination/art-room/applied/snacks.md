# Applied · Snacks seat (Art Room review, issue #45)

Scope: Products & Brands 80-87 (Thrum, Void Snacks, Zoomchews) and 107-108 (Curlcrop, from Astra's later batch in `Products-107-147.md`), using Studio Masters #94 (Thrum nectar garden) and #30 (Void Snacks puff pouches). Presentation only: the schedule, `stock.json` and `merch.py` are untouched. Scene file: `docs/plans/park/spring-arcade/art-snacks.mjs` (the seat module already wired into `boh.mjs`). Coordinates are plan metres: x east, height above the floor, z north. Level 1 floor is y 6.08. Screenshots are small JPEGs in [`snacks/`](snacks/) (`before-*` is `94737912`, `after-*` is this branch). Steven's commentary files were not touched; only `applied/` was written. The ledger files were not touched either: the rows for 80-87 are in the TSV block at the end for the director to fold in.

Source images were viewed at reduced size from the Git LFS files. Nothing in `art-source/` was edited.

## Steven's direction

> SipZip are water bottles, not toys or drinks.
> All packaged food sits together in one small food court, Pantry Row.

## Where it went

A new gondola, **"Pantry Row · Snacks"**, on the north side of Pantry Row's through lane, across from the cookie bay (x -25.4..-21.8) and the drinks bay (x -21.6..-18.0).

| | Value |
|---|---|
| Footprint | x -25.15..-20.1, z 18.5..19.0 (5.1 m long, 0.5 m deep), faces south into the lane; the Curlcrop jar plinth (r 0.3) stands at its east end, centre (-19.75, 18.7) |
| Back | against the grove planter (x -22.6..-19, z >= 19) and, west of it, open plaza |
| Look | Same as Pantry Row: plum body, teal hood, dark header board, ivory plates, a teal / ivory / orange pennant rail (y 8.83, z 18.46, x -25.25..-19.5 on short arms from four posts at z 18.93) and one "Pantry Row · Snacks" sign at x -20.95 |
| Lane | Stays 1.85 m wide (z 16.6..18.45) and 1.74 m at the Zoomchews jaw nose (z 18.35). That keeps the 1.6 m aisle. The bays on the south side and this gondola are served from the same lane |
| Clear of | grove (z >= 19), bench (x -19.2..-16.8, z 13..13.62), Spindle screen, Sky Canteen (z < 12), the lintel over x -28..-22 (starts 3.15 m above the floor; the rail is at 2.75 m) and the crew parking decal at x -27.8..-25.4 |

**Why not the east end beside the Spindle screen.** It was the obvious pocket (x -16.4..-12.6, z 14.7..15.3) and I built the plan for it first. The art-products header says every Pantry Row piece is more than 21 m from the spring centre, and the plaza's hub light is at (0, 28) (`lights.mjs`). Everything east of about x -17 is inside 21 m (for example (-14.5, 15) is 19 m away), so I moved the unit to the lane's north side. Its nearest point, the Curlcrop plinth edge at about (-19.5, 19.0), is 21.5 m from (0, 28). The west end beside the lift lobby has no free floor (lobby riser to x -26.6, Chromabyte platform at x -25.3).

## Decisions

| # | Verdict | Already in the blockout | What I changed or placed | Views |
|---|---|---|---|---|
| 80 Thrum logo | Keep, combine with #81 and Studio #94 | Nothing | Cream header plate with the honey-drop-and-loops emblem and spaced maroon "THRUM", at (-21.6..-20.1, y 8.28, z 18.9) | [before](snacks/before-lane-wide.jpg) / [after](snacks/after-lane-wide.jpg) / [close](snacks/after-thrum.jpg) |
| 81 Thrum bottle, vials, lid | Keep | Nothing | Thrum section, x -21.6..-20.1: hero teardrop bottle (honey belly, clear shoulder, brass collar and foot, bow-loop lid, cream label) at (-20.85, y 6.8, z 18.75) on the middle shelf with four honey vials either side; lower shelf has the cream case with three vials (pink, yellow, red-orange) and an open door, plus two lidded jars | [close](snacks/after-thrum.jpg) |
| Studio 94 creature | Keep, the source of Thrum honey | Nothing | Honey-maker on the hood at (-20.85, y 7.53, z 18.75): dark fuzzy body, peach head with three eyes and a crescent notch, four see-through ring wings, a glowing amber honey sac and honey tendrils reaching two trumpet flowers. An original alien creature, no bee | [after](snacks/after-lane.jpg) / [wide](snacks/after-lane-wide.jpg) |
| 82 | Retire | Nothing | Not placed | none |
| 83 logo | Keep | Nothing | Canvas plate with the multi-colour bubble lettering and slime drips, on every pouch and on the header (lit drips either side) | [close](snacks/after-void.jpg) |
| 84 packs, Studio 30 | Crop and refine; keep Cosmic Onion and Solar Cheese; replace Gravity Barbecue | Nothing | Void Snacks section, x -23.2..-21.6: top shelf three large foil pouches (west to east, so left to right from the lane): green Cosmic Onion with lime rings, purple **Nebula Beet** with wedges, orange Solar Cheeze with crescents; middle shelf two small pouches of each; bottom shelf three sample tubs heaped with the shapes (Studio #30's ring, wedge and crescent snacks). Header reads "Plant-based snacks · zero suffering" under the hood | [close](snacks/after-void.jpg) / [lane](snacks/after-lane.jpg) |
| 85-87 Zoomchews | #86 jaw as a display rail with about ten candies; #87 wrappers; combine with #85 | Nothing | Zoomchews section, x -25.15..-23.2, the hero: a lime lower-jaw rail curving in a smile along z 18.4..18.5, **ten** silver foil candies hanging from it (twisted spiral ends top and bottom, a coloured swirl label each: pink, blue, purple, lime), a lime upper lip with white teeth, a magenta mouth interior, a swirl eyeball and a pink tongue lolling on the ivory counter; purple pedestal sign "ZOOMCHEWS" | [close](snacks/after-zoomchews.jpg) / [west end](snacks/after-west.jpg) |
| 107 Curlcrop jar | Large clear jar, low-poly spiral crisps that read in game; keep the green and gold, lid and side spirals, the freshness seal fitting the wrap's cutout; redraw both lines of type, develop the label; contrasting crisp colours | Nothing | Hero jar on a round plum plinth (ivory top, teal band, "CURLCROP" plate) at the gondola's east end, centre (-19.75, 18.7): 0.5 m clear glass drum, gold lid, green paper wrap with a U cutout and a green freshness seal that crosses the lid and runs down the glass into the cutout, a gold spiral on the lid, the seal and the label. 150 chunky low-poly spiral crisps in coral, magenta, amber, cream and teal, so they pop against the green and gold. Type redrawn: a heavy gold "CURLCR◎P" wordmark whose O is the spiral, a spaced "SPIRAL CRISPS" line, a rule and a small "PLANT-GROWN · CRUNCH IN A CURL" line | [before](snacks/before-curlcrop.jpg) / [after](snacks/after-curlcrop-wide.jpg) / [close](snacks/after-curlcrop.jpg) |
| 108 Forest Gut logo | Retire | Nothing | Not placed | none |

### Flavour name

The purple bag is **Nebula Beet** (replaces Gravity Barbecue): a plant-based, zero-suffering flavour, shown with purple wedge snacks. The name is mine and original.

### Cart-height notes

Hero pieces read from the lane at about 1.3 m: the Zoomchews mouth (candies at 1.1-1.45 m), the Void pouches (1.2-1.7 m on the top shelf) and the Thrum bottle (0.7-1.3 m). The creature stands on the hood at 1.45 m and the header plates are at 2.0-2.45 m. Everything is flat colour; the translucent wings are the only transparent material, and the pouches' foil is a flat colour with the logo plate.

## Checks

- `node build.mjs` passes.
- `Sixth-Berth.html` loaded in headless Chromium for every shot with no page errors (`errors 0 []`). `Sixth-Berth.html` is not committed.
- Nothing else was run.

## Flagged for Steven

1. **Location.** The snacks sit across the lane from the cookie and drinks bays, not at the east end beside the Spindle screen. The east end is inside the 21 m spring-centre clearance (see above). I took the spring centre as (0, 28) from the hub light in `lights.mjs`; please confirm that is the same point the 21 m rule uses.
2. **Lane width.** The lane is now 1.85 m wide where the gondola faces the cookie and drinks bays (1.74 m at the jaw nose). It is above the 1.6 m aisle but tighter than the earlier 2.4 m. Shift the gondola's front back toward the grove, or drop the sample tubs row, if you want it wider.
3. **Name.** Is "Nebula Beet" right for the purple bag?
4. **Spelling.** Your note says Solar Cheese; the artwork says Solar Cheeze. I followed the artwork.
5. **Studio #30.** The ledger lists Studio #30 as `unclear` ("hold"). Your Products note now uses it alongside #84, so the director may want to update that row.
6. **Schedule.** The placement schedule has not been moved to the new gondola. Those rows need a plan seat.
7. **Curlcrop wordmark.** I redrew the type with the O as a spiral and invented the third line ("Plant-grown · crunch in a curl"). Keep, or leave the label to a graphics pass? The crisp colours are a deliberate departure from the gold of #107.
8. **Retired art.** #82 is retired as an Earth bee and #108 (Forest Gut) as directed. The #94 creature is the only Thrum mascot in the scene.

## Ledger rows for Products 80-87

Same columns as `ledger.tsv` (batch, number, artwork_title, file_path, button_rating, spoken_verdict, status, applies_to, action, open_question, rating_vs_verdict_note). Tab-separated; the director folds these into `ledger.tsv` and `ledger.md`.

```tsv
Products	80	Thrum · nectar	art-source/shelf-atlas/display-lab/studies/astra/production/thrum/thrum-face.png		Combine #80’s logo and #81’s vials, central bottle and lid with the honey-producing creature from Studio Masters #94.	keep	Snacks and drinks (Thrum)	Keep the logo: honey drop between two translucent loops, a thread of honey, spaced maroon serif name. Placed as the Thrum header plate and the label on the hero bottle.		
Products	81	Thrum · nectar	art-source/shelf-atlas/display-lab/studies/astra/production/thrum/thrum-pantry.png		Combine #80’s logo and #81’s vials, central bottle and lid with the honey-producing creature from Studio Masters #94.	keep	Snacks and drinks (Thrum)	Take the teardrop central bottle with its bow-loop brass lid, the three slim vials in the cream case and the lidded jar. Placed in the Thrum section of the Pantry Row snack gondola.		
Products	82	Thrum Nectar	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/thrum/thrum-nectar.png		Retire #82.	reject	Snacks and drinks (Thrum)	Retire this version (an Earth honey bee on the label). Not placed.		
Products	83	Void Snacks Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/void-snacks/void-snacks-logo.png		Keep #83’s logo.	keep	Snacks and drinks (Void Snacks)	Use the logo as drawn: glossy multi-colour bubble lettering (V purple, O orange, I lime, D blue; SNACKS in red, blue, lime, orange, purple, red) with slime drips. Placed on every pouch and the header.		
Products	84	Void Snacks Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/void-snacks/void-snacks-scene.png		Crop and refine the packs from #84 alongside Studio Masters #30. Keep Cosmic Onion and Solar Cheese. Replace Gravity Barbecue on the purple bag with a flavor that fits the vegetarian food direction.	rework	Snacks and drinks (Void Snacks)	Packs only: green Cosmic Onion (rings), orange Solar Cheeze (crescents; spelled Cheeze on the art) and a purple wedge bag renamed Nebula Beet (my original name, plant-based). The people, website and flavour chips are not carried over.	Is “Nebula Beet” the right name for the purple bag?	Spoken note says Solar Cheese; the artwork spells it Cheeze and the blockout follows the artwork.
Products	85	Zoomchews · spiral sours	art-source/shelf-atlas/display-lab/studies/astra/production/series/retail/zoomchews-nectar.png		Combine the #86 jaw rail and the #87 wrappers with #85 for the next design pass.	keep	Snacks and drinks (Zoomchews)	Design base: lime mouth, magenta interior, pink tongue, swirl eyeball, purple pedestal with a white italic name, spiral candy labels. Placed in the Zoomchews section.		
Products	86	Zoomchews Mouth	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/zoomchews/zoomchews-mouth.png		Use the elongated lower jaw as a display rail. Hang about ten candies in a row along it.	salvage-element	Snacks and drinks (Zoomchews)	The lower jaw becomes the rail: a heavy lime smile-curve with ten silver foil candies hanging in a row. Upper lip, white teeth and the swirl eye frame it.		
Products	87	Zoomchews Wrapper	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/zoomchews/zoomchews-wrapper.png		Keep #87 as the reference for silver foil wrappers with twisted spiral ends.	keep	Snacks and drinks (Zoomchews)	Reference for the hanging candies: silver foil body, twisted spiral ends top and bottom, a coloured swirl label. The lime flat pack and the sticker cards are not placed.		
Products	107	Curlcrop · spiral crisps	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/07-food-drink/forest-curlcrop/forest-curlcrop_master.jpg		Use a large clear jar with low-poly spiral crisps that read easily in game. Keep the green and gold, the spirals on the lid and side, and the branded freshness seal fitting into the paper wrap’s cutout. Redraw both lines of type and develop the rest of the label. Try contrasting colors for the crisps.	rework	Snacks and drinks (Curlcrop)	Hero jar on a plinth at the east end of the Pantry Row snack gondola. Green wrap with U cutout, gold lid, green seal with gold spirals, redrawn wordmark (the O is a spiral) and developed label, chunky low-poly crisps in coral, magenta, amber, cream and teal.	Keep the redrawn wordmark and the invented third line?	
Products	108	Forest Gut Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/forest-gut/forest-gut-logo.png		Retire Forest Gut #108.	reject	Snacks and drinks (Curlcrop)	Retire this version. Not placed.		
```
