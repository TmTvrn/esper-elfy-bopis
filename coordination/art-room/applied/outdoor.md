# Applied · outdoor seat (Art Room review, issue #45)

Scope: Products & Brands 88-106 (camping and outdoor goods, garden and print), plus the later additions #126-128 (Packier), #134-136 (Ravine Club), #149-150 (Wildflower Frequency) and #153-154 (Zipzap Camp Goods). Scene file: `docs/plans/park/spring-arcade/art-outdoor.mjs` (group `outdoor2`, level 2). Coordinates are plan metres: x east, height above the floor, z north; the Attic floor is y 12.08 (heights below are above the floor). Screenshots are small JPEGs in [`outdoor/`](outdoor/): `before-*` is `94737912` (Art Room base), `after-*` is this branch, same camera. Steven's commentary files, the other seats' modules, `art-garden.mjs`, `art-products.mjs`, `ledger.tsv` and `ledger.md` were not touched; only `applied/outdoor*` and `art-outdoor.mjs` were written. The ledger rows are in the TSV block at the end, for the director to fold in.

No image generation was available. Every spot where Steven says "use GPT Image" is a blockout placeholder (flat colours, primitives, canvas plates) and is logged as pending below.

## Where things are

| Place | Bounds / position | Notes |
|---|---|---|
| Twinmoon Ridge wall panel | x 26.35-29.05, y +1.5..+3.7, on the A1/A4 screen wall (z 35.0), facing north | South-west corner of High Orchard (A4), by the west threshold, the Mudberry yard and the Stem & Soil stone |
| Twinmoon steed statue | plinth (28.3, 36.45), 0.95 x 0.7 x 0.4, gold steed 1.1 m, head west | Clear of the A4/E run (starts x 29.25) |
| Fuzzwick camp pantry | table x 29.3-31.9, z 38.0-38.8; mascot (28.5, 38.4) | North of the Adventure Club tent (x 32.2-34.1, z 36.1-37.7), Canyon Daypack plinth and SipZip tower |
| Tallymark Press rack | (32.9, 38.3), 0.86 x 0.5, 1.6 m tall | Beside the pantry table, north of the tent; placement is open (flagged) |
| Rootlight bloom bench | x 27.35-28.25, z 45.2-47.0 | A4 west half, plant section |
| Frond spiral planter | round, r 0.8, at (27.8, 43.9) | 0.9 m north of the Stillgrove brass inlay (z 42.2) |
| Leaf badge placeholder | pole at (27.8, 47.15), badge centre y +2.15 | North end of the bloom bench |
| Daypack nook (Ravine Club, Packier) | plinth x 21.45-22.85, z 36.5-37.5, back panel 2.6 m | Attic plaza, south of the Mudberry yard, between the Ridge screen (x 20.6-21.25) and the Stem & Soil stone |
| ZipZap fold-out campsite | east face of the Ridge screen, x 21.3, z 37.0-38.4, y +1.1..+2.0, facing east | Next to the nook |

Clearances checked against `layout.json` level 2 and the garden seat's geometry: A4/W run (x 34.55-35.15), A4/I island (x 30.3-31.2, z 42.88-48.88), A4/E run (x 29.25-32.25, z 35.7-36.3), the screen wall, the ridge screen, the Mudberry yard (x 14.4-23.8) with its 2 m walk (x 23.8-25.9), the Stem & Soil stones (the small stone at (23.55, 37.9) reaches x 22.75, so the nook plinth edge at x 22.85 touches it only at the stone's rim), the boulders at (26.6, 49.8) and (26.4, 47.8), and the brass inlay. The vehicles seat's Rock Drop and Sky Seeds table (x 29.3-32.3, z 40.2-41.6) is 1.4 m north of my pantry table (z 38.8) and is not touched: no conflict. Aisles left: 1.7 m in front of the A4/E run, 1.8 m east of the spiral, 2.0 m east of the bench, 1.2 m between the statue and the pantry table. Nothing is in the walk x 23.8-25.9 or the east aisle (x 31.2-34.5).

## Names chosen

| Source | New name | Replaces |
|---|---|---|
| #88-89 | **Twinmoon Ridge** (symbol: a chipped lens shard; subtitle "Trail shelters / Field gear") | Arrowhead Ranch and the arrowhead symbol |
| #90-94 | **Fuzzwick Provisions** (mascot **Fuzzwick**; provisions **Emberbean** and **Swirlcrumb**) | Buck Wild Provisions; the dog; coffee and bread |
| #104-106 | **Tallymark Press** (stacked masthead "Tally / mark", italic "Press") | Field Office Press |
| #99 | placeholder text "Name pending" | Earth Love Gardens |
| #103 | "Spiral fern", working name only | Glowcurl (retired for #102; #113 is a different object) |

All five new names were searched for in the repository: no clashes. Packier and Ravine Club were kept as given by Astra's notes.

## Decisions

### 88-89 Arrowhead Ranch (now Twinmoon Ridge)
- **Verdict:** keep palette, inset scene, gold silhouette and contrasting trim; #89's creature fits the cutout; drop the outer vector outline; alien name and symbol; explore a place by backpacks, plants and Mudberry.
- **Already there:** nothing.
- **Placed:** a plum wall panel (2.7 x 2.2 m) with a canvas face. Left half: a cream-gold lens emblem with the steed's head and horns in plum, the name in cream serif capitals, "RIDGE" in gold with a barb either side, "Trail shelters / Field gear". Right half: a lens-shaped window onto a dusk scene (twin crescent moons, mesas and arches, rail fence, the steed in a gold rim light), edged by a gold 3D trim ring. A thin brass lip on the top edge; no outer outline. The tent of #88 is not the subject. The steed is original: a swan neck, two swept horns ending in rings, a ridge of dorsal fins, stilt legs with backward knees, a ribbon mane and a forked ribbon tail, and a third eye. A gold statue of it stands on a plum plinth in front of the emblem half, with a rail-fence stub behind it.
- **Why there:** the south-west corner is where the threshold, the Mudberry yard, the plant section and (down the wall) the trail gear meet; the wall was bare.
- **Views:** [before](outdoor/before-sw-corner.jpg) / [after](outdoor/after-sw-corner.jpg); [panel close](outdoor/after-panel.jpg); [statue close](outdoor/after-statue.jpg); [threshold before](outdoor/before-threshold.jpg) / [after](outdoor/after-threshold.jpg).

### 90-94 Buck Wild Provisions (now Fuzzwick Provisions)
- **Verdict:** #90 rejected; fluffy alien mascot; keep #91's crossed eyes on the nose and #94's spoon and bag pose; fix #93's skillet; reinvent coffee and bread as alien provisions; rename.
- **Placed:** a camp pantry table by the Adventure Club camp goods (tent, Canyon Daypack, SipZip).
  - **Mascot placeholder:** a fluffy cream lump body with a teal saddle, two antenna tufts with teal glow tips instead of ears, crossed eyes turned in and down onto a glowing amber nose pod, a wooden spoon across the grin, a cloth sack tied on its head, and a "mascot placeholder" label. About 2.1 m with the antennae.
  - **Skillet nap (#93, fixed):** one clear pose on a small iron pan: body fills the pan, head rests on the front rim, one paw over the rim, tail curled, a sack for a pillow.
  - **Provisions:** three **Emberbean** jars (glowing ember-orange beans, black lid with a red band) and a basket of three **Swirlcrumb** lilac loaves scored with a spiral.
  - **Board:** black board with red keyline, cream "FUZZWICK / PROVISIONS" (the Buck Wild board treatment, new name).
- **Views:** [camp before](outdoor/before-camp.jpg) / [after](outdoor/after-camp.jpg) / [grayscale](outdoor/after-camp-gray.jpg); [pantry](outdoor/after-pantry.jpg); [skillet](outdoor/after-skillet.jpg).

### 95-97 Campoodle
Ledger only. #95 passed, #96-97 held. The Map Flask and Mug stock row (A4/I, C03) is untouched.

### 98-99 Rootlight and Earth Love
- **#98:** a Rootlight bloom bench in the plant section: a stone bench with a brass rim and a soil bed carrying seven stemmed three-petal pink blooms with amber centres at different heights, facing the threshold, a trowel stand-in, a "Rootlight" shelf tag. Complementary to the garden seat's single tall Rootlight leaf case in the north bay (34.0, 50.5), which is one retail unit; this is a bed of blooms.
- **#99:** the silhouette (a curled leaf) as a badge on a pole: generic pink flower, grey stand-in tool, a blank "Name pending" banner, amber roots. Name, flower and trowel are pending a GPT Image rethink.
- **Views:** [before](outdoor/before-plants.jpg) / [after](outdoor/after-plants.jpg); [bench](outdoor/after-bench.jpg); [badge](outdoor/after-badge.jpg).

### 100-101
Ledger only. #100 has no verdict; #101 is a reference.

### 102-103 Glowcurl
- **#102 retired.** I searched `art-garden.mjs` and every other module for a Glowcurl wall puzzle: there is none. Nothing was removed. The garden seat's "Glowcurl (113)" carved wall ornament (north wall, centre (28.15, 15.4, 51.68)) is the separate Studio #113 concept and stays; `art-garden.mjs` is untouched.
- **#103:** a frond spiral planter: a bark drum with a lid tilted 32 degrees toward the threshold; three turns of fronds swept along a spiral (dark green outside to yellow inside), an amber lit core on dark soil. Tilting lets the spiral read from cart height. Name: "Spiral fern", working only.
- **Views:** [before](outdoor/before-spiral.jpg) / [after](outdoor/after-spiral.jpg).

### 104-106 Field Office Press (now Tallymark Press)
- **#104 rejected** (the creature and the unchanged branding). **#105/#106** kept as references: the stacked masthead, the red band with an italic word, the grey swatch strip with a crosshair, the black card with red and blue offset shadows, the central pamphlet.
- **Placed:** a three-tier wire rack with nine canvas covers in three colourways ("No. 72-74") and a header plate, beside the pantry table, north of the tent. Placement is open in Steven's note; I picked it for being near the Adventure Club trail gear. Flagged.
- **View:** [rack](outdoor/after-rack.jpg) (also visible in the camp pair above).

### 126-128 Packier and 134-136 Ravine Club (added by the coordinator)
- **Verdict:** gather Packier with the backpacks near Ravine Club; develop the Ravine Club daypack line near Mudberry; the zipper follows the river; logo and scene stay as references.
- **Placed:** a daypack nook south of the Mudberry yard. A navy back panel carries bands of canyon strata (orange to burgundy), a cobalt river and the Ravine Club logo (orange wavy "Ravine", blue swash, olive "CLUB"). On a two-step sandstone plinth: a hero daypack (orange body, rust lower pocket, olive base, handle and straps, side pockets, strata ridge stitching, a cobalt river that is also the zipper running from a dark arch to a silver pull with a cream cord, a small river patch), a smaller rust daypack, and the Packier P pack (cobalt P with a black outline, lime patch, orange strap and buckled pouch) with an orange name plate. The Packier references (#127-128) and the Ravine Club scene (#136) are not placed as art.
- **Flag:** the garden seat's Canyon Daypack at (34.75, 37.0) is a navy and orange block that does not follow #134. I did not change it (not my file).
- **Views:** [before](outdoor/before-nook.jpg) / [after](outdoor/after-nook.jpg); [wide before](outdoor/before-nook-wide.jpg) / [after](outdoor/after-nook-wide.jpg); [hero pack](outdoor/after-hero-pack.jpg); [Packier](outdoor/after-packier.jpg).

### 149-150 Wildflower Frequency
Ledger only. Both are references.

### 153-154 Zipzap Camp Goods (added by the coordinator)
- **Placed:** the packable campsite is grouped with the backpacks, on the east face of the Ridge screen beside the nook: a navy pouch opened flat like a book with a black zip border and olive carry loops, a tent, an orange sleeping bag with a blue hood, an olive bottle, a brass compass, three stitched trails (yellow, blue, orange), four ring trees with amber beads, a stone arch, three orange pods with cream beads, and a "ZipZap / Camp goods" title plate. The scene (#154) is reference only; its children are not carried over.
- **View:** [close](outdoor/after-foldout.jpg).

## Pending GPT Image tasks (not done here)
1. Twinmoon Ridge: the real emblem, steed and dusk scene (the blockout is canvas drawing plus primitives).
2. Fuzzwick: the fluffy alien mascot establishing art, then the series poses (crossed eyes on the nose, spoon and sack, corrected skillet nap); the Emberbean and Swirlcrumb packaging.
3. #99: new line name, flower and trowel for the leaf badge.
4. Tallymark Press: covers and masthead art (canvas placeholders).
5. Optional: Ravine Club and Packier real pack art for the nook.

## Open questions for Steven
- Is **Twinmoon Ridge** with a chipped lens shard an acceptable alien equivalent of Arrowhead Ranch and its arrowhead? Are **Fuzzwick**, **Emberbean**, **Swirlcrumb** and **Tallymark Press** acceptable names?
- Magazine rack placement (open in your note): I used the camp corner next to the pantry. Would you rather have it elsewhere?
- The mascot (28.5, 38.4) stands in the sightline from the aisle to the Twinmoon panel. Should it move?
- The schedule still has stock rows built on retired or rejected art: Flipstone Kitchen (#90, A4/W C04), Vitreel Guide (#104, A4/I A02) and Map Flask and Mug (#95, A4/I C03). I did not touch the schedule.
- Should the garden seat's navy Canyon Daypack be replaced with the #134 model from the nook?
- Packier: the logo in #127 is spelled inconsistently in Astra's art. I kept "Packier".

## Ledger rows (TSV, same columns as `ledger.tsv`)

```tsv
batch	number	artwork_title	file_path	button_rating	spoken_verdict	status	applies_to	action	open_question	rating_vs_verdict_note
Products	88	Fold-out shelter	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/05-adventure-tools-music/arrowhead-ranch-trail-shelter/arrowhead-ranch-trail-shelter_master.jpg		Preserve the palette, inset scene, gold silhouette and contrasting trim. The horse fits the cutout in #89 better than the tent in #88. Drop the outer vector outline. Replace the name and arrowhead symbol with an alien equivalent. Explore a location by backpacks, plants and Mudberry.	keep	Camping and outdoor goods (Arrowhead Ranch line, now Twinmoon Ridge)	Palette, trim and the lens-shaped inset window carried to the Twinmoon Ridge wall panel (A4 south-west corner). The tent is not the inset subject: the window shows the alien steed. Outer vector outline dropped.		
Products	89	Arrowhead Ranch Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/arrowhead-ranch/arrowhead-ranch-scene.png		Same note as #88: the horse fits the cutout better; alien name and symbol replace the arrowhead.	keep-preferred	Camping and outdoor goods (Twinmoon Ridge)	Preferred of the pair. Gold emblem with an original alien steed (swan neck, swept ringed horns, dorsal fins, stilt legs, ribbon mane and tail) replaces the horse. New line name Twinmoon Ridge, new symbol a chipped lens shard. Wall panel x 26.35-29.05, y +1.5..+3.7, z 35.0 plus a gold steed statue at (28.3, 36.45).	Is Twinmoon Ridge acceptable as the alien line name, and the chipped lens shard as the symbol? GPT Image pass pending for the real emblem, steed and scene art.	
Products	90	Flipstone camp kitchen	art-source/shelf-atlas/display-lab/studies/astra/production/series/retail/buck-wild-camp-kitchen.png		Reject #90.	reject	Buck Wild Provisions (now Fuzzwick Provisions)	Rejected. Not placed; the Flipstone Kitchen stock row in the schedule still points at this art.	The schedule row buck-wild-camp-kitchen (A4/W, C04) uses the rejected art; director to decide.	
Products	91	Buck Wild Logo Coffee Jar	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/buck-wild/buck-wild-logo-coffee-jar.png		Use GPT Image to establish a fluffy alien mascot, then carry the dog's expressive smiles and poses across the series. Keep #91's crossed eyes focused on the nose.	keep	Buck Wild Provisions (now Fuzzwick Provisions)	Crossed eyes turned in on a glowing nose pod, built into the Fuzzwick mascot placeholder at (28.5, 38.4). The dog itself is not carried over (no Earth animals).	GPT Image pending: establish the real fluffy alien mascot (placeholder is blockout primitives).	
Products	92	Buck Wild Logo Loaf	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/buck-wild/buck-wild-logo-loaf.png		Carry the expressive smiles and poses across the series; reinvent the coffee and bread as alien provisions and rename the line.	rework	Buck Wild Provisions (now Fuzzwick Provisions)	Bread reinvented as Swirlcrumb, a lilac spiral-scored loaf in a basket on the camp pantry table.	GPT Image pending for the loaf art and label.	
Products	93	Buck Wild Logo Skillet	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/buck-wild/buck-wild-logo-skillet.png		Fix the distorted skillet pose in #93.	rework	Buck Wild Provisions (now Fuzzwick Provisions)	Skillet nap rebuilt as one clear pose: body fills the pan, head rests on the front rim, one paw over it, tail curled, sack for a pillow. Small pan on the pantry table at (29.85, 38.4).	GPT Image pending for the corrected illustration.	
Products	94	Buck Wild Logo Spoon	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/buck-wild/buck-wild-logo-spoon.png		Keep #94's spoon and bag pose.	keep-preferred	Buck Wild Provisions (now Fuzzwick Provisions)	Wooden spoon across the grin and a cloth sack tied on the head, both on the mascot placeholder.	GPT Image pending.	
Products	95	Map flask and mug	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/05-adventure-tools-music/campoodle-nesting-flask/campoodle-nesting-flask_master.jpg		Pass on #95.	reject	Campoodle (Map flask and mug)	Passed. Not placed; the Map Flask and Mug stock row in the schedule is unchanged.		
Products	96	Campoodle Outdoors Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/campoodle-outdoors/campoodle-outdoors-logo.png		Hold #96 as a possibility.	unclear	Campoodle Outdoors	Hold. Not placed.	Is there a use for the Campoodle logo?	
Products	97	Campoodle Outdoors Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/campoodle-outdoors/campoodle-outdoors-scene.png		Hold #97 as a possibility.	unclear	Campoodle Outdoors	Hold. Not placed.	Is there a use for the Campoodle scene?	
Products	98	Rootlight	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/04-gardening-plants-ecosystems/earth-love-rootlight/earth-love-rootlight_master.jpg		Explore #98 as a flower display in the plant section.	keep	Garden and print (Rootlight bloom bench)	Rootlight bloom bench in A4's open west half: soil bed with seven three-petal pink blooms and a trowel stand-in, x 27.35-28.25, z 45.2-47.0, facing the threshold. Complements the garden seat's single tall Rootlight glass case in the north bay.		
Products	99	Earth Love Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/earth-love/earth-love-logo.png		Keep #99's silhouette. Use GPT Image to rethink the name, flower and Earth-style trowel.	rework	Garden and print (Earth Love badge, name pending)	Placeholder badge: curled leaf silhouette on a pole at (27.8, 47.15), generic pink flower, grey stand-in tool, blank 'Name pending' banner, amber roots.	GPT Image pending: new name, flower and trowel.	
Products	100	Stillgrove · Lantern Terrace	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/elk-and-bear-garden-kit.png		No clear verdict for #100.	unclear	Garden and print (Stillgrove Lantern Terrace)	No verdict. Not placed.	What should happen with #100?	
Products	101	Elk And Bear Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/elk-and-bear/elk-and-bear-logo.png		Keep the Elk and Bear logo #101 as a reference.	reference-only	Garden and print (Elk and Bear logo)	Reference only. Not placed.		
Products	102	Glowcurl · wall puzzle	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/08-luxury-decor-gifts/fern-spiral-grove/fern-spiral-grove_master.jpg		Retire this Glowcurl wall puzzle. Studio Masters #113 was a separate wall ornament concept.	reject	Garden and print (Glowcurl wall puzzle)	Retired. No #102 puzzle was ever built in the blockout, so nothing was removed. The garden seat's Glowcurl (113) wall ornament at (28.15, 15.4, 51.68) is Studio #113 and stays.		
Products	103	Fern Spiral Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/fern-spiral/fern-spiral-logo.png		Explore #103's spiral geometry in the plant section.	keep	Garden and print (Fern spiral)	Frond spiral planter: three turns of fronds on dark soil, amber core, lid tilted towards the threshold, on a bark drum at (27.8, 43.9). Working name only.	Name for the piece (Glowcurl is retired, #113 is a different object).	
Products	104	Vitreel pocket guide	art-source/shelf-atlas/display-lab/studies/astra/production/series/studies/field-office-press-pocket-guide.png		Reject #104's use of the Save Sparky creature and unchanged branding.	reject	Field Office Press (pocket guide)	Rejected. Not placed; the Vitreel Guide stock row (A4/I, A02) still points at this art.	The schedule row field-office-press-pocket-guide uses the rejected art; director to decide.	
Products	105	Field Office Press Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/field-office-press/field-office-press-logo.png		Keep #105's graphic treatment as a reference. Explore a renamed magazine line on a rack.	reference-only	Field Office Press logo (renamed Tallymark Press)	Stacked masthead, red band with italic word, grey swatch strip and crosshair, black card with red and blue offset shadow, used on the Tallymark Press covers.		
Products	106	Field Office Press Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/field-office-press/field-office-press-scene.png		Keep #106's central pamphlet as a reference.	reference-only	Field Office Press scene (renamed Tallymark Press)	Pamphlet cover composition used for the rack covers. The person, truck, tin and web layout are not carried over.	Is the rack location (32.9, 38.3, beside the camp pantry table) acceptable? Placement remains open.	
Products	126	Expedition P	art-source/shelf-atlas/display-lab/studies/astra/production/series/toys/packier-expedition-pack.png		Gather these references with the backpacks near Ravine Club in the outdoor and plant area.	keep	Packier (Expedition pack)	Packier P pack placed with the Ravine Club backpacks on the lower step of the daypack nook at about (21.73, 36.7): cobalt P with black outline, lime patch, orange strap and buckled pouch.	Packier name kept as given; confirm it is not a real mark. Packier Expedition Pack stock stays on A4/W.	
Products	127	Packier Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/packier/packier-logo.png		Gather these references with the backpacks near Ravine Club.	reference-only	Packier logo	Reference. A small orange name plate in bubble letters sits on the plinth.		
Products	128	Packier Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/packier/packier-scene.png		Gather these references with the backpacks near Ravine Club.	reference-only	Packier scene	Reference only. Not placed.		
Products	134	Canyon daypack	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/ravine-club-trail-pack.png		Develop the daypack line near Mudberry. Preserve the way the zipper follows the river.	keep	Ravine Club (Canyon daypack)	Daypack line on a canyon-strata stand south of the Mudberry yard: hero pack plus a smaller rust pack at (22.15, 36.8) and (21.69, 37.2), each with a cobalt river that is also the zipper, from a dark arch to the pull.	The garden seat's navy Canyon Daypack on its plinth at (34.75, 37.0) does not match #134's orange and rust pack; director may replace it with this model.	
Products	135	Ravine Club Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/ravine-club/ravine-club-logo.png		Keep the logo for reference.	reference-only	Ravine Club logo	Logo drawn on the nook's back panel as a canvas plate (orange wavy 'Ravine', blue river swash, olive 'CLUB').		
Products	136	Ravine Club Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/ravine-club/ravine-club-scene.png		Keep the scene for reference.	reference-only	Ravine Club scene	Reference only. Not placed; the people are not carried over.		
Products	149	Wildflower Frequency Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/wildflower-frequency/wildflower-frequency-logo.png		Keep both the logo and scene as references.	reference-only	Wildflower Frequency logo	Reference only. Not placed.		
Products	150	Wildflower Frequency Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/wildflower-frequency/wildflower-frequency-scene.png		Keep both the logo and scene as references.	reference-only	Wildflower Frequency scene	Reference only. Not placed.		
Products	153	Packable campsite	art-source/shelf-atlas/display-lab/studies/astra/production/series/retail/zipzap-camp-goods-foldout.png		Group the packable campsite and scene with the Ravine Club backpacks and outdoor gear.	keep	Zipzap Camp Goods (packable campsite)	Fold-out campsite hung on the east face of the Ridge screen beside the daypack nook, x 21.3, z 37.0-38.4, y +1.1..+2.0, facing east: navy pouch opened flat with zip border, tent, sleeping bag, bottle, compass, three stitched trails, ring trees, stone arch, pods.	The schedule row zipzap-camp-goods-foldout is on A4/I (A4-CAMP-PAD); stock stays there.	
Products	154	Zipzap Camp Goods Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/zipzap-camp-goods/zipzap-camp-goods-scene.png		Group the packable campsite and scene with the Ravine Club backpacks and outdoor gear.	reference-only	Zipzap Camp Goods scene	Reference only; logo wording and colours used on the fold-out's title plate. The children are not carried over.		
```
