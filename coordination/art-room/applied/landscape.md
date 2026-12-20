# Art Room applied: landscape seat

[Art Room README](../README.md) · [Issue #45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45) · scene code: [`art-landscape.mjs`](../../../docs/plans/park/spring-arcade/art-landscape.mjs)

Scope: Products #113 (Stillgrove Field Cart), #121-122 (Drifting Terrace and tree), #129 (Plant Room plant), #139 (Seed Duty), #141 (held placeholder), and #152 (Yard Solutions tree silhouette, from Products 148-157). Source notes: [Products 107-147](../Products-107-147.md) and [Products 148-157](../Products-148-157.md). Plan metres: x east, z north, y up. Level 2 (Attic) floor y 12.08. Everything is flat-colour primitives. Nothing was deleted or overwritten, and no source art was touched. Screenshots are in [`landscape/`](landscape/); each before/after pair uses the same camera.

## What was already there

- Dock apron (level 0): three Stack Shift forklifts and the SweepVolt bays from `art-crew.mjs`, the apron from `dock.mjs`. No carts.
- Attic: the garden seat built a small Drifting Terrace display (A4 north bay, x 28.15, z 50.7), a Pod Guard (x 31.7, z 50.5), Mudberry (x 14.4-23.8, z 40.4-47.2) and the atrium inside A4. The outdoor and garden2 seats are working in A4's interior, so nothing here goes inside A4 (x 26-35.5).
- The nook I used (x 4.3-13.7, z 46-51.9) was bare plaza floor behind the ridge screen (x 6.8-12.8, z 45), between the north lifts (x 0-3.4) and the Mudberry bed, with the TREE holding strip beyond it at z 52.1.

## 113 · Stillgrove Field Cart (rework) · dock apron

Verdict: develop for the dock; keep the steering wheel, yellow seat and yellow-green frame; VEYR-style hover pads in place of wheels; refine Stillgrove into a vehicle emblem; omit the garden vignette; Stack Shift stays the forklift.

**Built:** two identical full-size utility carts (about 4.2 m long, 1.9 m wide, roll hoop 2.4 m).
- Dark-green body, yellow-green chassis rails, posts and cowl cap, yellow seat, black steering wheel on a column, dark-green roll hoop.
- Wood-slat cargo bed with a lower panel, rail cap and tail gate. A tool panel on each flank (moss roller, orange-handled clippers, three amber lamps). Headlamps, tail lamps, a hitch bar and a green glow strip under the rails.
- Four hover pads per cart, reimplemented from `hoverPad()` in `art-parking.mjs` (dark puck, gold rim, bowl hub, glowing underside, floor ring) with a diamond-plate flare over each. No wheels.
- Stillgrove emblem: a silver-ringed dark roundel with a leaf-and-trunk grove mark in yellow-green with an amber drop, on the cowl, tail gate and both flanks, plus a small "STILLGROVE" plate on each flank. The tool pliers and roller from the render were kept; the potted-moss garden vignette was left out.

| Cart | Position (x, z) | Heading | Footprint | Notes |
|---|---|---|---|---|
| A | (-88.0, 58.7) | east (0 rad) | about x -90.3 to -85.7, z 57.7 to 59.8 | South margin of the apron, east of the lift charge bay (bay x -96.2 to -91.4, charge post x -91.0) and clear of the shift board (x -86.6, z 60.05-60.95) and the green pedestrian route (z 56.2-57.7). |
| B | (-105.6, 71.2) | north (pi/2 + 0.06) | x -106.7 to -104.5, z 68.9 to 73.5 | West apron beside the freight gate booth (x -110.8 to -108.6, z 65.9-67.9), clear of the pods (z up to 63.5), the tote return (z 77+), the pedestrian route (x -101.5 to -100.1) and lamp (-108, 79.3). |

Not near the SweepVolt at (-63.4, 83) or the forklifts at (-74.1, 77), (-93.95, 58.45) and (-75, 80.6). Group `Site`. Nothing was placed inside the Dock walls (x -65 to -44), where the staff2 seat is fitting access panels and Gritvow Plate units.

Shots: [Cart A before](landscape/cartA-before.jpg) · [after](landscape/cartA-after.jpg) · [grayscale](landscape/cartAGray-after.jpg) · [Cart B before](landscape/cartB-before.jpg) · [after](landscape/cartB-after.jpg) · [apron before](landscape/apronWide-before.jpg) · [after](landscape/apronWide-after.jpg).

## 121-122 · Drifting Terrace and tree (rework / salvage-element) · Attic plaza north nook

Verdict: turn the stepped terraces into full-size garden landscaping; keep the tree and useful landscape forms from #122; leave the Noah's Ark identity.

**Built:** real landscaping at **x 7.6-13.6, z 47.9-51.95**, group `landscape2`.
- Three curving stone terraces, 0.5 m a tier (1.5 m at the top), each wall a run of stone courses with a rolled coping stone. Stepped end walls and a full-height back wall (z 51.75) that faces the TREE holding strip.
- Zig-zag steps through each wall (x 8.0-9.2, then x 12.0-13.2, then x 8.6-9.8) joined by flagstone paths, so the climb folds back on itself.
- Mounded mossy shrubs and grass tufts in every bed, three walnut niches in the lowest wall, and a cut-stone plate reading "Drifting Terrace" at (7.95, 47.4).
- **The #122 tree** on the top bed at (11.2, 51.0): twin twisted trunks on a flared root, four reaching boughs, a layered canopy about 3.4 m wide, amber drip beads under it, and two boulders at the foot. About 5 m above its bed (6.5 m above the plaza floor).
- Left behind: the ark hull and prow post, the wood-and-brass sign and the lettering, and the "Landscaping" strap line.
- Kept the walk clear: 1.2 m between the ridge screen and the Seed Duty table, and the terrace is entered from the south and both ends.

Shots: [front before](landscape/terraceFront-before.jpg) · [after](landscape/terraceFront-after.jpg) · [east before](landscape/terraceE-before.jpg) · [after](landscape/terraceE-after.jpg) · [high before](landscape/terraceHi-before.jpg) · [after](landscape/terraceHi-after.jpg) · [night](landscape/terraceFrontNight-after.jpg).

## 129 · Plant Room plant (salvage-element)

Verdict: use the plant in #129 in the garden; no separate decision for #130 or #131.

**Built:** a terracotta pot at **(12.35, 47.1)** with three strap leaves that arch up and curl back on themselves (real flat ribbons, olive greens), each carrying small green cups with amber orbs and one hanging drip, on a 2.4 x 1.8 m clay-tile alcove at the east foot of the terrace, under a thin brass arch (arch 1.9 m wide, 2.7 m tall, at z 47.65). The arch carries no sign.

Shots: [before](landscape/plantroom-before.jpg) · [after](landscape/plantroom-after.jpg).

## 139 · Pod Guard, Seed Duty (keep) · and 140 retired

Verdict: keep Seed Duty; retire the Spartan logo (#140).

**Already there:** the garden seat's Pod Guard (armoured eye, red crest, spring arm, three clay pots) at (31.7, 50.5) in A4's north bay. I did not touch it or copy it.

**Built, complementing it:** a **Seed Duty nursery table at (8.9, 47.05)** (1.7 x 0.7 m, brass rim) with a tray of five clay-potted seedlings, a **dark-green shield sign with brass rim and a sprout roundel on two posts, a red "Seed duty" ribbon and a small "Pod guard" plate above it**, and the **seed sprite** on the run at the table's east end: an original alien seed with leaf tops, wide eyes, arms thrown up and root legs in mid-stride. No Spartan crest or logo was used.

Shots: [before](landscape/seedduty-before.jpg) · [after](landscape/seedduty-after.jpg).

## 141 · Root to canopy (HELD)

Verdict: hold #141 for the tree with an orange spherical mouth that opens to reveal a hanging detail. #142 has no verdict.

**Built (placeholder only):** one sapling at **(13.0, 51.05)** on the top terrace bed: an orange sphere, a dark open mouth ringed by six petals, a small amber lantern hanging inside, on a stake plate reading "Held . Root to canopy". This is not a decision and can be removed in one block (section 5 of `art-landscape.mjs`).

## 152 · Yard Solutions (salvage-element)

Verdict: use the tall, slender tree as a focal point in a small seating area; borrow only the silhouette and leave the branding behind.

**Built:** at **(5.85, 49.25)**, west of the terrace on the same nook, a tall slender tree (about 4.8 m): a stone planter ring, five buttress roots, a long clean trunk with two side limbs and one broad flat layered canopy. Two curved timber-seat stone benches face it (arcs at 135-238 and 28-108 degrees, radius 1.65 m), with the east and south sides left open, and a small amber lantern post. The chainsaw, cut log, lettering and company name are not modelled.

Shots: [before](landscape/nook-before.jpg) · [after](landscape/nook-after.jpg).

## Night

A warm floor glow under the tree, the nursery table, the plant alcove and the seating ring, in group `nightL2` (shows with the Night button). The pods, lanterns and amber beads are lit by day and night.

## Flags for Steven

- **Site choice.** The Attic plaza north nook (behind the ridge screen, next to the TREE holding strip) was the only free ground of useful size outside A4 that the garden seat had not taken. It is 6 m deep, so the terrace is a compact hillside, not a field.
- **Duplicate Drifting Terrace.** The small brick one in A4's north bay is still there. Keep both, or retire the small one?
- **Carts.** I put them on the open apron. If you want one inside the receiving area, that needs the staff2 seat's panels settled first.
- **#152 reads "tall, slender"** but the render is a broad, flat-topped canopy over a flared trunk. I kept the flare and the flat canopy and made the trunk slender.
- **Seed sprite** is an invented original character. The render's seed has a face and legs, so I gave it the same, with no animal features.
- **Inferred statuses** in the ledger block for #123-128 (placed by their seats) and #130-131, #137-138, #142, #144 are my reading of the spoken notes.

## Ledger rows (Dock, garden and outdoor goods, #113-145, plus #152)

Same columns as [ledger.tsv](ledger.tsv). `ledger.tsv` itself is not edited here.

```tsv
batch	number	artwork_title	file_path	button_rating	spoken_verdict	status	applies_to	action	open_question	rating_vs_verdict_note
Products	113	Field cart	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/hanson-field-cart.png		Develop this version for the dock. Keep the steering wheel, yellow seat and yellow-green frame. Try VEYR-style hover pads in place of wheels. Refine Stillgrove into a vehicle emblem. Omit the garden vignette at right. Keep Stack Shift as the forklift.	rework	Dock and apron (Stillgrove Field Cart)	Two full-size hover-pad field carts on the apron: A at (-88.0, 58.7) nose east beside the lift charge bay, B at (-105.6, 71.2) nose north by the freight gate. Roundel emblem on the cowl, tail gate and flanks; no garden vignette. Stack Shift forklifts untouched (art-crew.mjs).	Which receiving-area spot do you want for a third cart? Inside the Dock walls was left alone (staff2 seat is fitting it).	Different render from the rejected Studio Masters #60.
Products	114	Hanson Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/hanson/hanson-logo.png		Retire Hanson Logo.	reject	Stillgrove / dock goods (Hanson)	Retire. Not modelled.		
Products	115	Stillgrove · Furrow	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/04-gardening-plants-ecosystems/juanitos-furrow/juanitos-furrow_master.jpg		Retire Furrow.	reject	Stillgrove (Furrow)	Retire. Not modelled.		
Products	116	Juanitos Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/juanitos/juanitos-logo.png		Retire Juanitos Logo.	reject	Stillgrove (Juanitos)	Retire. Not modelled.		
Products	117	Lunar Vine · trailing garden	art-source/shelf-atlas/display-lab/studies/astra/production/series/retail/lunar-vine-grove.png		Retire the Lunar Vine entries.	reject	Garden goods (Lunar Vine)	Retire. Not modelled.		One of two Lunar Vine entries (#117-118).
Products	118	Lunar Vine Stall	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/lunar-vine/lunar-vine-stall.png		Retire the Lunar Vine entries.	reject	Garden goods (Lunar Vine)	Retire. Not modelled.		One of two Lunar Vine entries (#117-118).
Products	119	Clay letter bed	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/mudberry-garden-club-clay-letters.png		Group the clay letter bed and Garden Club logo with the other Mudberry references. Specific use remains open.	reference-only	Mudberry references	Ledger only. Mudberry stays with the garden and outdoor seats.	What specific use should the clay letter bed have beyond the Garden Club play area?	
Products	120	Mudberry Garden Club Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/mudberry-garden-club/mudberry-garden-club-logo.png		Group the clay letter bed and Garden Club logo with the other Mudberry references. Specific use remains open.	reference-only	Mudberry references	Ledger only. Mudberry stays with the garden and outdoor seats.	Specific use is open.	
Products	121	Drifting Terrace	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/04-gardening-plants-ecosystems/noahs-ark-terrace/noahs-ark-terrace_master.jpg		Turn the stepped terraces into full-size garden landscaping. Keep the tree and useful landscape forms from #122. Leave behind the Noah's Ark identity.	rework	Garden landscaping (Drifting Terrace)	Full-size Drifting Terrace on the Attic plaza north nook, x 7.6-13.6, z 47.9-51.95: three curving stone terraces 0.5 m a tier, zig-zag steps, flagstone path, walnut niches, a cut-stone name plate. No ark hull, post or lettering. The small A4 north-bay version in art-garden.mjs is untouched.	Should the small A4 display stay now that the full-size terrace exists?	
Products	122	Noahs Ark Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/noahs-ark/noahs-ark-logo.png		Keep the tree and useful landscape forms from #122. Leave behind the Noah's Ark identity.	salvage-element	Garden landscaping (broad tree, curving stone wall, shrubs, mulch)	The broad twisted twin-trunk tree with a layered canopy (tree at 11.2, 51.0 on the top bed), the dipping curved stone walls with rolled coping, mounded shrubs and grass tufts. Name, ark hull and lettering dropped.		
Products	123	Two friends in knits	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/06-plush-nursery-fashion/odd-orchid-apparel/odd-orchid-apparel_master.jpg		Keep the two characters; placement near Velvet Chainsaw and fragrances.	keep	Jewelry and personal care (Odd Orchid)	Not mine: jewelry2 seat.	Product still open.	Section row carried here for completeness.
Products	124	Odd Orchid Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/odd-orchid/odd-orchid-logo.png		Choose a new name and revise the logo with GPT Image.	salvage-element	Jewelry and personal care (Odd Orchid)	Not mine: jewelry2 seat.	New name needed.	Section row carried here for completeness.
Products	125	Odd Orchid Scene Apparel	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/odd-orchid/odd-orchid-scene-apparel.png		Keep #125 as reference.	reference-only	Jewelry and personal care (Odd Orchid)	Not mine: jewelry2 seat.		
Products	126	Expedition P	art-source/shelf-atlas/display-lab/studies/astra/production/series/toys/packier-expedition-pack.png		Gather these references with the backpacks near Ravine Club in the outdoor and plant area.	keep	Outdoor and plant area (Packier)	Belongs to the outdoor seat. Not built here.		
Products	127	Packier Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/packier/packier-logo.png		Gather these references with the backpacks near Ravine Club.	reference-only	Outdoor and plant area (Packier)	Belongs to the outdoor seat. Not built here.		
Products	128	Packier Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/packier/packier-scene.png		Gather these references with the backpacks near Ravine Club.	reference-only	Outdoor and plant area (Packier)	Belongs to the outdoor seat. Not built here.		
Products	129	Specimen window	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/04-gardening-plants-ecosystems/plant-room-trail-display/plant-room-trail-display_master.jpg		Use the plant in #129 in the garden. No clear separate decisions for #130 or #131.	salvage-element	Garden (Plant Room plant)	The looped strap-leaf plant with amber cups and one drip, in a terracotta pot on a clay-tile alcove under a thin brass arch, at (12.35, 47.1) on the Attic plaza at the east foot of the Drifting Terrace. Arch has no sign.		
Products	130	Plant Room Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/plant-room/plant-room-logo.png		No clear separate decision.	unclear	Garden (Plant Room)	No separate decision. Not placed.		
Products	131	Plant Room Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/plant-room/plant-room-scene.png		No clear separate decision.	unclear	Garden (Plant Room)	No separate decision. Not placed.		
Products	132	Loopwood trail cycle	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/ponderosa-trail-ride.png		Retire Loopwood trail cycle.	reject	Vehicles (Loopwood)	Retire. Not modelled.		
Products	133	Ponderosa Bike Works Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/ponderosa-bike-works/ponderosa-bike-works-scene.png		Retire the Ponderosa Bike Works scene.	reject	Vehicles (Ponderosa)	Retire. Not modelled.		
Products	134	Canyon daypack	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/ravine-club-trail-pack.png		Develop the daypack line near Mudberry. Preserve the way the zipper follows the river.	keep	Outdoor and plant area (Ravine Club)	Belongs to the outdoor seat. Not built here.		
Products	135	Ravine Club Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/ravine-club/ravine-club-logo.png		Keep the logo and scene for reference.	reference-only	Outdoor and plant area (Ravine Club)	Belongs to the outdoor seat. Not built here.		
Products	136	Ravine Club Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/ravine-club/ravine-club-scene.png		Keep the logo and scene for reference.	reference-only	Outdoor and plant area (Ravine Club)	Belongs to the outdoor seat. Not built here.		
Products	137	Root & Rising · play rug	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/08-luxury-decor-gifts/root-rising-grove/root-rising-grove_master.jpg		Hold both until there is a clearer use.	unclear	Held (Root & Rising)	Held. Not placed.	What would Root & Rising be used for?	
Products	138	Root Rising Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/root-rising/root-rising-logo.png		Hold both until there is a clearer use.	unclear	Held (Root & Rising)	Held. Not placed.	What would Root & Rising be used for?	
Products	139	Pod Guard · Seed Duty	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/04-gardening-plants-ecosystems/spartan-pod-guard/spartan-pod-guard_master.jpg		Keep Seed Duty.	keep	Garden (Pod Guard . Seed Duty)	Seed Duty nursery table with a shield sign, red Seed duty ribbon, five seedling pots and an original alien seed sprite on the run, at (8.9, 47.05) in front of the Drifting Terrace. Complements the Pod Guard piece in A4's north bay (art-garden.mjs, 31.7, 50.5) without copying it.		
Products	140	Spartan Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/spartan/spartan-logo.png		Retire the Spartan logo.	reject	Garden (Pod Guard)	Retire. Not modelled.		
Products	141	Root to canopy	art-source/shelf-atlas/display-lab/studies/neon/vendor-art/09-storefronts-signage-env/stem-soil-canopy/stem-soil-canopy_master.jpg		Hold #141 for the tree with an orange spherical mouth that opens to reveal a hanging detail. No clear separate verdict for #142.	unclear	Held (Root to canopy)	HELD placeholder: one sapling with an orange spherical mouth ringed by petals and a small lantern hanging inside, on a stake labelled 'Held . Root to canopy', at (13.0, 51.05) on the top terrace bed. Not a decision.	Where should the finished orange-mouth tree live?	
Products	142	Stem Soil Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/stem-soil/stem-soil-logo.png		No clear separate verdict.	unclear	Held (Root to canopy)	No separate verdict. Not placed.		
Products	143	Traildeck	art-source/shelf-atlas/display-lab/prints/vendors/traildeck.webp		Retire Traildeck.	reject	Outdoor (Traildeck)	Retire. Not modelled.		The joined audio suggests retiring #143.
Products	144	Balance tree	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/vibrance-balance-tree.png		The word 'retire' falls at the transition to Balance tree #144. Leave #144 open.	unclear	Open (Balance tree)	Left open. Not placed.	Is Balance tree retired or still open?	Audio sits across the #143/#144 boundary.
Products	145	Vibrance Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/vibrance/vibrance-logo.png		Hold Vibrance Logo #145.	unclear	Held (Vibrance)	On hold. Not placed.		
Products	152	Yard Solutions Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/yard-solutions/yard-solutions-logo.png		Use the tall, slender tree as a focal point in a small seating area. Borrow the tree silhouette alone, leaving the branding behind.	salvage-element	Garden seating (Yard Solutions tree silhouette)	A tall slender tree with a flared root buttress, a clean trunk and one broad flat canopy, ringed by a stone planter and two curved benches, at (5.85, 49.25) on the Attic plaza west of the Drifting Terrace. Chainsaw, cut log, lettering and company name left out.		
```
