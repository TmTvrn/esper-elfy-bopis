# Art Room seat "fixups": fixes for the logos and food-polish reports

Scene files: `art-logos.mjs`, `art-products.mjs`, `art-burger.mjs` and `logos/` in `docs/plans/park/spring-arcade/`. `art-vehicles.mjs` was **not** touched (the polish2 seat owns it). Coordinates are plan metres (x east, height, z north); level 1 floor is y 6.08. Shots are small JPEGs in [`fixups/`](fixups/), `before-*` is `e0f35dc4`, `after-*` is this branch. Nothing in `coordination/art-room/` outside `applied/` was edited.

## 1. SipZip header A faced the Spindle Court core wall

- **Cause:** `sipzip()` authors the header and its plate on the local -x side. `frame(-17.05, 15.35, SOUTH)` turned that side south into the core wall.
- **Fix (`art-products.mjs`):** the tower is now `frame(-16.95, 15.55, -PI/4)`, the same rotation the A4 tower already uses, so the header faces north-west (toward the Pantry Row coolers, the shopping aisle and the lane). It moved 0.1 m east and 0.2 m north because the turned header's south-west tip would otherwise touch the Pantry Row mast at (-17.62, 15.25). The round base (r 0.52) still clears the Spindle screen.
- **Logo planes (`art-logos.mjs`):** one plane at (-17.187, 8.5, 15.787) facing north-west, same size as before (0.34 m tall). The extra north-face plane, and the south-face plane that nobody could see, are removed. Side effect: the "Water bottles" sign on the same side now reads too (it had been facing the wall as well).
- Shots: [lane before](fixups/before-sipzip-lane.jpg) / [after](fixups/after-sipzip-lane.jpg), [close before](fixups/before-sipzip-close.jpg) / [after](fixups/after-sipzip-close.jpg), [from the west before](fixups/before-sipzip-west.jpg) / [after](fixups/after-sipzip-west.jpg).

## 2. Melt House oval badge showing around the logo

- **Fix (`art-burger.mjs`):** deleted the old cream cloud badge, the "Melt House" name plate, the ICE CREAM strip and the ruby finial above the menu board. In their place sits a clean chocolate board 1.04 x 0.86 m with a 1.12 x 0.94 m cream trim, centred at the logo (height 9.72), front face 4 cm behind the logo plane. The #23 logo plane is unchanged (0.95 x 0.78 m at (-20.04, 9.72, 4.05)), so it now reads as the sign.
- Shots: [close before](fixups/before-melt-close.jpg) / [after](fixups/after-melt-close.jpg), [counter before](fixups/before-melt-wide.jpg) / [after](fixups/after-melt-wide.jpg).

## 3. Dirt Angel backdrop (R1 Cycles)

- **Crisper art:** new `logos/dirt-angel.png` is a 512 x 276 crop of the approved Vehicles #15 source (`dirt-angel-logo.png`, alpha-trimmed, quantised to 256 colours). Size on disk 63 KB (was 82 KB). Logo payload: 429 KB before, 411 KB now on disk, so the change is **-18 KB**, well under the +250 KB allowance. Inlined single-file build: 1,911,970 B before, 1,887,717 B after (-24 KB). A full-colour 512 px version was 301 KB (about +290 KB once inlined), which is why it is quantised.
- **Position (plane only, `art-logos.mjs`):** the rider and bike sit on the z 74 centre line, 1.65 m in front of the panel, and cover the middle of a centred logo from every angle. The dark panel is now 3.7 x 1.9 m (the old 3.3 x 1.7 plus a margin, inside the 4.0 m slab). The logo is shown twice, 1.5 x 0.81 m each, centred at (15.65, 2.2, 73.0 / 75.0), one on each side of the rider. Same texture, no extra payload.
- **Caveat for Steven:** the two copies are each half the old width, and at oblique angles the rider can still overlap the inner edge of one of them. The cleaner fix needs the bike to move, which I did not do: shift the bike (and its plinth, `rig(17.3, 0, 74.0)` and the "Dirt Angel" plinth sign at z 72.72) to about z 72.6, or to z 75.4, and put one large logo on the other half. That is an `art-vehicles.mjs` change for the polish2 seat or the director. Say so and I will switch the plane back to a single large logo.
- Shots: [centre before](fixups/before-dirt-mid.jpg) / [after](fixups/after-dirt-mid.jpg), [south angle before](fixups/before-dirt-south.jpg) / [after](fixups/after-dirt-south.jpg), [north angle before](fixups/before-dirt-north.jpg) / [after](fixups/after-dirt-north.jpg).

## 4. Burger marquee tag

- **Fix (`art-burger.mjs`):** the "ZERO SUFFERING" tag at the marquee's west end is now hot pink with ink lettering (was cyan with ink lettering). The cyan paper tab in the crown above the wordmark is now lime, so the crown reads pink, lime, pink, lime. The marquee now uses only ink, lime and pink. The cyan "PLANT POWERED" counter sticker and the cyan paper wrappers are untouched, because they are not on the marquee and sit well away from Pantry Row's teal.
- Shots: [before](fixups/before-tag.jpg) / [after](fixups/after-tag.jpg).

## 5. Late addition: Products #213 Chrome Fang logo

- **Verdict (Products 210-280, #212-214):** "Prioritize the edgy #213 logo for a youth vehicle or hoverboard line. Retire the #212 atomizer and #214 scene."
- **Image check:** original chrome-and-blue lettering with fanged letter counters. No real marks, no humans, no Earth animals.
- **Built (`art-logos.mjs`, free-standing, no change to `art-vehicles.mjs`):** `logos/chrome-fang.png`, 256 x 156, 20 KB (alpha-trimmed crop of `chrome-fang-logo.png`). It sits on a dark 1.12 x 0.78 m plate with a lit cyan top edge on two short legs, at (33.0, 0.79, 61.35), facing south. That is the front rim of the R3 hover gear demo stage (stage centre 33.0, 63.4; plinth top y 0.36), between the Arc Forge board and the Zoomkin scooter and below both. It reads as the youth hover line's brand. Plate and legs stand on the plinth top, so no aisle changes; nothing in `layout.json` is within 3 m.
- **Payload:** +20 KB on disk, so the logo total is 431 KB (+2 KB against the 429 KB baseline).
- Shots: [south before](fixups/before-fang-south.jpg) / [after](fixups/after-fang-south.jpg), [south-east before](fixups/before-fang-se.jpg) / [after](fixups/after-fang-se.jpg), [west before](fixups/before-fang-west.jpg) / [after](fixups/after-fang-west.jpg).
- **Flag:** if you would rather have the logo on the stage header (the triangular totem) instead of a plate, that needs a change in `art-vehicles.mjs`.

### Ledger rows for #212-214 (for the ledger seat; `ledger.tsv` itself untouched)

Tab-separated, in the column order of `ledger.tsv`:

```
Products	212	Twist atomizer	art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/chrome-fang-atomizer.png		Retire the #212 atomizer.	reject	Chrome Fang		
Products	213	Chrome Fang Logo	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/chrome-fang/chrome-fang-logo.png		Prioritize the edgy #213 logo for a youth vehicle or hoverboard line.	keep-preferred	Chrome Fang (youth hover line, R3 Skiff Works)	Applied: free-standing plate on the R3 hover gear stage front rim at (33.0, 0.79, 61.35), art-logos.mjs.	
Products	214	Chrome Fang Scene	art-source/shelf-atlas/display-lab/studies/astra/packaging/references/chrome-fang/chrome-fang-scene.png		Retire the #214 scene.	reject	Chrome Fang		
```

## Checks

`node build.mjs` passes. Each before and after load had 0 page errors (SwiftShader, one browser at a time under the lock). Not run: any test suite (not asked for).
