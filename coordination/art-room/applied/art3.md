# Art Room applied: art3 seat

Scope: [Products 317-330](../Products-317-330.md) (rows 317-328 of [Products.md](../Products.md)) plus the scope addition from [Products 331-370](../Products-331-370.md): #337 Amber Forge and #339 Bench (grouped with Riftwick #322), #338 Basalt Lock and #340 Boatyard Currents (maybe, ledger only). Scene file: `docs/plans/park/spring-arcade/art-art3.mjs`. Groups: `art30` (level 0) and `art3G` (Grin Theatre, level G). Plan metres: x east, z north, y up. Level 0 floor finish y 0.08; level G floor finish y 1.58. Nothing was deleted or overwritten; every source image stays in `art-source`. Steven's commentary files were not touched, and `ledger.tsv`, `layout.json` and the placement schedule are not edited here (the ledger rows below are for the ledger seat to merge). Base: origin/claude/artroom at 5feafa94. `node build.mjs` passes and one load shows no page errors (`errors 0`).

Note on #337-340: `Products-331-370.md` and rows 337-340 of Products.md live on main (f4f8a30e), not yet on claude/artroom, so the links above resolve after the merge.

## Where things are (read this first)

| Piece | Room and level | Footprint (x, z) | Height | Faces |
|---|---|---|---|---|
| Ink counter: Paintpuddle Studio wall, Puddle Pods tray and roller (#317, #319) | Print Shop S2, level 0 | counter x -14.0..-10.7, z 52.3..53.15; Paintpuddle on x -14.0..-11.95 | wall to y 2.3, counter top y 0.88 | north |
| Scribblepop stencil kit and gooey star (#326, #328) | Print Shop S2, level 0 | same counter, x -11.9..-10.7 | lid to about y 2.0 | north |
| Amber Forge bench (#337) | Understone S5, level 0 | x -1.55..-0.55, z 57.6..58.8 | plaques to y 1.4 | north |
| The Bench workbench display (#339) | Understone S5, level 0 | x -0.4..0.6, z 57.9..58.8 | key rack to y 1.65 | north |
| Riftwick on a crystal plinth (#322, key removed) | Understone S5, level 0 | plinth x 0.75..1.95, z 57.6..58.8 | about 1.7 incl. crystals, figure 1.3 | north |
| Rotten Glitch figure (#323) | Grin Theatre L1, level G | plinth x -37.5..-36.3, z 70.3..71.5 | figure 0.9 on a 0.34 plinth | east |

Understone shares one rock base slab (x -1.6..2.0, z 57.6..58.8, 0.1 high, lit amber edge) and a lit amber-brown backdrop at z 57.54, which butts the Deep Glow cradle at x 2.1. The cradle itself is untouched.

### Occupied-spot check
- **S2**: the only things on the south half before this were the S2/E bay (x -9.5..-8.5, z 52.5..53.1) and the lintel fascia. The counter's east end (x -10.7) leaves a 1.2 m gap to S2/E. North of the counter the aisle to the S2/W run face (z 54.9) is 1.75 m, and to the island S2/I (z 54.45, x -9.75..-8.25) it is more than 1.2 m. Nothing from other seats was in that footprint (checked by dumping every placed box in the region).
- **S5**: only the cradle (x 2.1..5.4) and the workshop tables on the west screen (x -3.9..-2.88, z 60.4..68.4) are near. The display ends at x -1.6, leaving a 2.4 m opening to the west screen and 4+ m of floor to the Gear Bench island (z 63.05). The Calyx Orbit table that sound.md described at (3, 61) is gone, as polish2 noted.
- **L1**: the plinth is 1.45 m east of the L1/I run face (x -39.05 to the plinth's west edge at -37.5), 1.2 m north of Madam Lining's plinth (z 69.1), and 1.6 m west of the seat block (x -34.7). The palm (x -34.8, z 72) is clear.

## Per image number

| # | Verdict | Was there | Built |
|---|---|---|---|
| 317 | keep logo treatment and colours, redesign the pods | stock face only (S2/I, `paintpuddle-studio-roller-pods`), no display | See below. |
| 318 | retired | nothing | nothing; the logo appears only via #317 |
| 319 | pair with #317 | nothing | swatch layout only; the hand is not reproduced |
| 320 | retired | stock face (A3) | nothing |
| 321 | undecided | nothing | ledger only |
| 322 | keep rock character, remove the key | Understone stock face only (S5/I) | See below. |
| 323 | extract the centre creature, drop the packaging | stock row in L1 (L1/I) only | See below. |
| 324, 325 | retired | nothing | nothing |
| 326 | stencil kit blockout | stock face (S2/E "Wax Star Stamps") | See below. |
| 327 | retired | nothing | nothing |
| 328 | gooey star detail | nothing | See below. |
| 337 | group with Riftwick | nothing | Amber Forge bench |
| 338, 340 | maybe | nothing | ledger only |
| 339 | group with Riftwick, objects stay available | nothing | the Bench display |

### Paintpuddle Studio (#317-319)
- Logo wall: a 2.1 x 1.5 m cream lit canvas plane with the #317 bubble letters in the original colour order (pink, orange, teal, blue, yellow, orange, teal, purple, yellow, pink, blue) outlined in indigo so they hold in grayscale, the purple asterisk, STUDIO in indigo, a teal rule, and the #319 swatches (yellow top right, pink bottom left, teal splat).
- Redesigned pods (original, nothing copied from the crescent jelly pods or the palette dish): five teardrop gel pods with snap caps in a puddle-shaped five-well tray, and a roller with a striped sleeve, a wire bracket and a bulb handle with a thumb loop, laid on the counter with ridged teal paint trails.
- Placement: the schedule has no markers; the nearest colouring supplies are the Wax Star Stamps (S2/E) and the Ink Parade rows, so the counter is in S2 on the open south edge, west of S2/E. A name tile on the counter front reads "Puddle Pods".

### Riftwick, Amber Forge and the Bench (#322, #337, #339)
- Riftwick: slate wedge head with a swept violet crest, copper brow, four amber eyes with dark pupils, glowing green crack grin, amethyst cluster, red coil neck, copper arms with claws, hex-stone cup on a four-leg tripod with teal crystal feet. The key is removed: the right claw is raised open and empty, the left holds an amethyst. Plinth with a lit teal edge and violet crystals; sign "Riftwick" and strapline "Rocks - Crystals - Minerals".
- Amber Forge (#337): stone bench with a glowing amber slab and a copper fork, a rack of three framed amber plaques, amber crystals, and a lit lava trickle along the base front.
- The Bench (#339): wooden workbench carrying the objects from the artwork, each loose and usable later: star-headed gold key (kept here as a bench object), stone-and-amber hammer with a red coil neck, claw ring with an amethyst, compass medallion on a pad, two crystals; a key rack on the back board.

### Rotten Glitch (#323)
- Only the centre creature, nothing from the bag or the black card. The figure is built on a 0.05 m pixel grid: stepped purple chip (lit, so it glows), dark screen with a purple frame, one yellow pixel eye, a red pixel grin, two black chips with silver pins, gold caps, orange traces, four silver legs. No Esper Elfy logo anywhere. Plinth sign "Rotten Glitch" (the pack name minus "Arcade"; Steven did not name the character).

### Scribblepop stencil kit (#326, #328)
- Open purple star case with a hinge, a dark floor, nested puffy stars in pink, red, yellow and gold topped by a black sharp star, a standing lid with the placeholder plate "Stencil Kit" and a pastel holographic disc with sparkle dots, and a loose orange stencil frame on a paper sheet with its scribbled outline.
- Gooey star (#328): purple outer, salmon, orange and yellow layers with a black star and glossy beads, standing beside the case.
- The name and logo are open, so the counter header "Wavy Stars" and the lid plate "Stencil Kit" are placeholders only.

## Shots (cart eye, grayscale, night; before where an old view exists)
- Print Shop wide: [before](art3/before-s2-c.jpg), [after](art3/after-s2-c.jpg), [gray](art3/after-s2-g.jpg), [night](art3/after-s2-n.jpg)
- Paintpuddle: [before](art3/before-pp-c.jpg), [color](art3/after-pp-c.jpg), [gray](art3/after-pp-g.jpg), [night](art3/after-pp-n.jpg)
- Scribblepop: [before](art3/before-sp-c.jpg), [color](art3/after-sp-c.jpg), [gray](art3/after-sp-g.jpg), [night](art3/after-sp-n.jpg)
- Riftwick pocket: [before](art3/before-rw-c.jpg), [color](art3/after-rw-c.jpg), [gray](art3/after-rw-g.jpg), [night](art3/after-rw-n.jpg)
- Forge and Bench: [before](art3/before-rwf-c.jpg), [color](art3/after-rwf-c.jpg), [gray](art3/after-rwf-g.jpg), [night](art3/after-rwf-n.jpg)
- Rotten Glitch: [before](art3/before-rg-c.jpg), [color](art3/after-rg-c.jpg), [gray](art3/after-rg-g.jpg), [night](art3/after-rg-n.jpg)

## Flagged for Steven
1. **Scribblepop is stocked as Wax Star Stamps** (S2/E) in the schedule, while #326 is now a stencil kit. The schedule and facing label were not changed; the plan seat should retitle the S2/E face.
2. **Figure Nook stencil pack (S4/W, `tide-stencil`)**: the Opus review proposed folding it into the Print Shop S2. Not moved (plan seat). The stencil kit here sits next to where it would land.
3. **No markers in the schedule.** Paintpuddle sits beside the stamps and Ink Parade rows instead.
4. **Rotten Glitch sign wording**, and whether the opt-in gallery in the Grin Theatre should also carry the retired packaging (not built, per the verdict).
5. **Understone pocket**: the new display extends the cradle's south pocket west across x -1.6..2.0, which was open to the concourse. The opening is still 2.4 m, but if the south side is a walked route the director may prefer the bench and forge moved.
6. **Basalt Lock (#338)** shows many small human workers; any later use needs alien crews. Not built.
7. **Night**: the nested kit stars and the lid are lit, but Riftwick's rock and the bench stay dark at night; only the eyes, grin, amber pieces and crystals glow. No night-only group was added.
8. The Riftwick strapline and signs use the generic `sign()` helper (single colour); the Paintpuddle wall is a canvas texture.

## Ledger rows

For the ledger seat to merge into `ledger.tsv` (same columns, button_rating empty because the Products table has none).

```tsv
batch	number	artwork_title	file_path	button_rating	spoken_verdict	status	applies_to	action	open_question	rating_vs_verdict_note
Products	317	Roller paint pods	art-source/shelf-atlas/display-lab/studies/astra/production/series/toys/paintpuddle-studio-roller-pods.png		Keep the #317 logo treatment and colours and pair it with scene #319. Redesign the roller paint pods themselves.	keep	Art supplies (Paintpuddle Studio)	Built the #317 logo treatment (bubble letters in pink, orange, teal, blue, yellow, purple, with the purple asterisk and STUDIO line) as a 2.1 x 1.5 m lit wall composed with the #319 swatch layout (yellow top right, pink bottom left, teal splat). Redesigned the pods as an original: five teardrop gel pods (pink, yellow, blue, orange, teal) with snap caps in a puddle-shaped five-well tray, plus a chunky striped roller with a teal bulb handle and thumb loop, and teal ridged paint trails. Print Shop S2, level 0, counter x -14.0..-10.7, z 52.3..53.15 (west part, x -14.0..-11.95), facing north. Group art30. See applied/art3.md.	The schedule has no markers; nearest colouring supplies are the S2 wax stamps (S2/E) and the Ink Parade rows, so the counter sits beside those.	
Products	318	Paintpuddle Studio Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/paintpuddle-studio/paintpuddle-studio-logo.png		Retire standalone logo #318.	reject	Art supplies (Paintpuddle Studio)	Retired. Source stays in art-source. The logo appears only through #317.		
Products	319	Paintpuddle Studio Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/paintpuddle-studio/paintpuddle-studio-scene.png		Pair #319 with the #317 logo.	keep	Art supplies (Paintpuddle Studio)	Used only the swatch composition and palette for the logo wall. The child hand in the scene is not reproduced (no humans). Nothing else taken.		
Products	320	Pillow wrap	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/06-plush-nursery-fashion/plushtosh-pillow-wrap/plushtosh-pillow-wrap_master.jpg		Retire pillow wrap #320.	reject	Plush (Plushtosh)	Retired. Source stays in art-source. Not built.		
Products	321	Plushtosh Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/plushtosh/plushtosh-scene.png		Scene #321 undecided for the plush section.	unclear	Plush (Plushtosh)	Ledger only. Nothing built.	Steven has not decided whether #321 belongs in the plush section.	
Products	322	Riftwick	art-source/shelf-atlas/display-lab/studies/astra/production/workshop/riftwick.png		Keep the rock character, remove the key and develop the toy for the rocks, crystals and minerals area.	keep	Characters and packaging (Riftwick)	Built Riftwick (wedge-hatted slate rock head, copper brow, four amber eyes, glowing green crack grin, amethyst cluster, red coil neck, copper arms, hex-stone cup on a four-leg tripod with teal crystal feet) with the key REMOVED: the right claw is raised open and empty, the left holds an amethyst. On a crystal plinth in the Understone rocks, crystals and minerals area, level 0, x 0.75..1.95, z 57.6..58.8 beside the Deep Glow cradle (x 2.1..5.4), about 1.3 m tall, facing north, under a Riftwick sign and a "Rocks / Crystals / Minerals" strapline. Group art30. See applied/art3.md.		
Products	323	Rotten Glitch Arcade	art-source/shelf-atlas/display-lab/studies/astra/production/series/toys/rotten-cherry-arcade-mystery-pack.png		Extract the character in the middle of #323 (a Save Sparky creature from Esper Elfy, kept as is). Drop the packaging.	salvage-element	Characters and packaging (Rotten Glitch Arcade)	Built the centre creature only: stepped purple glass chip body with orange circuit traces, two black chips, gold caps, a dark screen with one yellow pixel eye and a red pixel grin, four silver legs. No bag, no black card, no logo, no Esper Elfy mark. Figure on a black plinth with a violet lit edge and dark panel, Grin Theatre (L1, level G) x -37.5..-36.3, z 70.3..71.5, about 0.9 m tall, facing east, beside the L1/I opt-in curio run. Group art3G. See applied/art3.md.	Confirm Steven wants a named sign "Rotten Glitch" (the pack name minus Arcade) on the plinth.	
Products	324	Rotten Cherry Arcade Scene Blind Bag	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/rotten-cherry-arcade/rotten-cherry-arcade-scene-blind-bag.png		Retire blind bag scene #324.	reject	Characters and packaging (Rotten Glitch Arcade)	Retired. Source stays in art-source.		
Products	325	Rotten Cherry Arcade Scene Perfume	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/rotten-cherry-arcade/rotten-cherry-arcade-scene-perfume.png		Retire perfume scene #325.	reject	Characters and packaging (Rotten Glitch Arcade)	Retired. Source stays in art-source.		
Products	326	Nested wax stars	art-source/shelf-atlas/display-lab/studies/astra/production/series/toys/scribblepop-star-stamps.png		Develop #326 as a stencil kit (GPT Image pass pending for Astra). Preserve the purple plastic case, nested stars, stencil shapes and holographic finish. Revisit the name and redesign the logo.	rework	Characters and packaging (Scribblepop)	Blockout stencil kit: open purple star case with hinge, nested puffy stars in pink, red, yellow and gold with a black sharp star knob, standing lid carrying a placeholder plate "Stencil Kit" and a pastel holographic disc with sparkle dots, a loose orange stencil frame on a paper sheet with its scribbled outline. Name and logo are placeholders only (counter header reads "Wavy Stars"). Print Shop S2, counter x -14.0..-10.7, z 52.3..53.15, east part (x -11.9..-10.7), facing north, beside Paintpuddle. Group art30. See applied/art3.md.	GPT Image pass pending (Astra); name and logo open. "Wavy Stars" and "Stencil Kit" are placeholders. Existing S2/E Wax Star Stamps stock (scribblepop-star-stamps) is next door and still reads as a wax stamp; Steven may want to retitle it as the stencil kit. The Figure Nook stencil pack (S4/W) was proposed to fold into S2; not moved.	
Products	327	Scribblepop Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/scribblepop/scribblepop-logo.png		Retire #327.	reject	Characters and packaging (Scribblepop)	Retired. Source stays in art-source.		
Products	328	Scribblepop Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/scribblepop/scribblepop-scene.png		Crop the gooey star at bottom right for its texture and its purple, salmon and yellow palette.	salvage-element	Characters and packaging (Scribblepop)	Built a standalone gooey star detail (purple outer, salmon, orange, yellow layers with a black star and glossy bead dots) on the counter beside the kit, x -10.91, z 52.96. Palette taken as purple #6a2fbf, salmon #ff8a7a, orange #ff9a1f, yellow #e6f03a. The girl and the scene collage are not reproduced (human).		
Products	337	Amber Forge	art-source/shelf-atlas/display-lab/prints/vendors/riftwick/amber-forge.webp		Group with Riftwick #322. Keep the objects on the bench available for future use.	keep	Riftwick (Amber Forge)	Built a stone forge bench with a glowing amber slab and fork, three framed amber plaques on a rack, amber crystals and a lava trickle on the base front. Understone S5, level 0, x -1.55..-0.55, z 57.6..58.8, facing north, west of the Bench. Group art30. See applied/art3.md.		
Products	338	Basalt Lock	art-source/shelf-atlas/display-lab/prints/vendors/finders/basalt-lock.webp		Maybe.	unclear	Riftwick finders (Basalt Lock)	Ledger only. Nothing built.	The artwork shows many small human workers; any reuse needs alien crews.	
Products	339	Bench	art-source/shelf-atlas/display-lab/prints/vendors/riftwick/bench.webp		Group with Riftwick #322. Keep the objects on the bench available for future use.	keep	Riftwick (Bench)	Built a small workbench display: star-headed key (kept as a bench object, the key Riftwick no longer holds), stone-and-amber hammer with red coil, claw ring with amethyst, compass medallion on a pad, crystals, and a key rack on the back board. Understone S5, level 0, x -0.4..0.6, z 57.9..58.8 (table 1.0 wide), facing north, between Amber Forge and Riftwick. Group art30.		
Products	340	Boatyard Currents	art-source/shelf-atlas/display-lab/prints/vendors/boatyard-currents.webp		Maybe.	unclear	Boatyard	Ledger only. Nothing built.		
```
