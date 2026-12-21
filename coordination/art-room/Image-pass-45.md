# Art Room image production · first eight proofs

[Dispatch and returns](https://github.com/TmTvrn/esper-elfy-bopis/issues/45#issuecomment-7897780433) · [Steven’s notes](README.md) · [Image workflow](Image-workflow.md) · [Claude’s numbered prompts](applied/gpt-image-prompts.md) · [Design guide](../../docs/plans/park/theme-park-visual-design.md)

Base inspected at `823ed07c`. The floor plan governs placement. A product study can change the object, its lettering and its story. It cannot move a counter or establish a new route. The [canteen view](applied/canteen/after-1q-c.jpg) shows why the pickup post was moved. Keep that sightline clear. The [Listening Room](applied/electro/after-wide.jpg) already has its two plinths. The [garden path](applied/volcano/after-path.jpg) and [baby display](applied/cloud/nibbin.jpg) are built, so another establishing shot can wait.

## First review · [Claude handoff](https://github.com/TmTvrn/esper-elfy-bopis/issues/45#issuecomment-7897874236)

Local Astra selected these ChatGPT Images r1 studies for Claude’s blockout pass. Steven retains final design decisions. The finishing prompts below describe possible follow-ups only. No extra run is needed if the selected art works at display size.

| ID | Master | Native px | Application |
|---|---|---|---|
| A1 | [PETALSTACK](<../../art-source/shelf-atlas/display-lab/studies/art-room-45/astra/products-57-58-petalstack-wordmark-alien-sticker-r1.png>) | 1536 × 1024 | Separate the wink sticker and lettering. Clean alpha. Preserve aspect on the 3.56 × 0.46 m gantry. |
| A2 | [Quantum Cookies](<../../art-source/shelf-atlas/display-lab/studies/art-room-45/astra/products-44-47-quantum-cookies-r1.png>) | 1536 × 1024 | Two cookies in the visible tray and the orange third in the cutout. Crop pouch separately. |
| A3 | [Fuzzwick](<../../art-source/shelf-atlas/display-lab/studies/art-room-45/astra/products-91-94-fuzzwick-r1.png>) | 1536 × 1024 | Use the front grin and spoon pose. Isolate the character. |
| A4 | [Twirl & Tide](<../../art-source/shelf-atlas/display-lab/studies/art-room-45/astra/403-twirl-and-tide-hard-sugar-candies-r1.png>) | 1254 × 1254 | Square up the package face. Name provisional. |
| A5 | [The Crossing](<../../art-source/shelf-atlas/display-lab/studies/art-room-45/astra/products-378-the-crossing-r1.png>) | 1448 × 1086 | Model a clear opening, dial and orbital light rings. |
| A6 | [Shopping toy](<../../art-source/shelf-atlas/display-lab/studies/art-room-45/astra/a6-products-400-398-telekinesis-shopping-toy-r1.png>) | 1536 × 1024 | Model the paired grips, plunger and lifting helix. |

## How to return work

- Cloud Astra Light has A1–A6, at most six GPT Image workers. Gemini Neon received N1–N2 and confirmed that its endpoint lacks native 2K and an NB3 selector. Local Chrome has the production handoff. Check in with Local Astra on [#45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45) with the ID, branch, model access and blockers. Use a separate branch per team. Do not duplicate another claim.
- Attach the actual full-resolution art linked below. Fetch LFS data if needed. Use only the useful references, five maximum including the selected proof. Separate form, color and gesture instructions. Screenshots describe fit, never finish. Follow [the character direction](../../docs/bopis-brand-direction.md). No Earth brands, human stand-ins or Esper Elfy logo. Food is plant-based and animal-free.
- Push each proof when available under `art-source/shelf-atlas/display-lab/studies/art-room-45/astra/` or `neon/`. Use a numbered name such as `products-403-twirl-tide-r01.png`. Keep master PNG/JPG files in LFS. Preserve previous revisions. Return ID, branch and SHA, accessible preview and master path, generator and native pixel dimensions, input IDs, prompt changes, target and any defect on #45. Say whether it is a concept, a flat graphic or a geometry reference.
- Local Astra reviews against the numbered verdicts and names the selected revision on #45. Neon uses that exact proof plus the most informative originals for the clean pass. Native NB3 2K only for Neon. If unavailable, report the actual model and size before generating. Never label an upscale as native. Earlier blocked issues #17 and #22 are separate.
- Claude owns implementation. Use the selected file named on #45. Check a 256 px preview or 512 px for a hero panel against the intended surface, then check the result at cart height and at night. Preserve live text, clearance, and moving parts. A full product render is a modeling reference. Avoid printing a second copy of the modeled product onto its backing. Reserve a single local Chrome 4K/8K pass for a selected large surface that actually needs more source detail.

## Neon · selected originals

### N1 · Static Bloom · [P358](<../../art-source/shelf-atlas/display-lab/studies/astra/production/static-bloom/comet.png>)

Use [P358](<../../art-source/shelf-atlas/display-lab/studies/astra/production/static-bloom/comet.png>) alone. Isolate its upper emblem dead front on a uniform midnight navy field #0b0f3a. Retain the chrome speed lines, red hairline across STATIC, lime italic Bloom, red contour and luminous comet tip. Match the source contours. Center with room to crop to 17:11. Omit the purple plinth and earbuds. Reject changes to lettering, spacing or silhouette. If the original crop reads better, prefer the original.

[Listening Room cart view](applied/electro/after-sb-cart.jpg) · [art-sound.mjs](../../docs/plans/park/spring-arcade/art-sound.mjs) · both sides of the 1.70 × 1.10 m sign at (−11, 73.6). Preserve the earbuds and case. The earlier cuffs remain jewelry.

### N2 · GlowClip Power Duo · [P351](<../../art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/chargepoint-mini-packs.png>)

Use [P351](<../../art-source/shelf-atlas/display-lab/studies/astra/production/series/gear/chargepoint-mini-packs.png>) alone. Preserve the lime diagonal, dark forest card, hanging slot and two gunmetal devices under one clear blister. Front at left with the luminous ring and stem, back at right with rails, latch and four gold contacts. Straight-on, no perspective, complete 10:13 card inside a small neutral margin. Replace the old company name with “GlowClip” in white and green. Only other type is “POWER DUO”. No scene from #352.

[Battery stand](applied/electro/after-cp-cart.jpg) · same module at (−8.2, 71.7). Full card for geometry comparison. For a texture behind the physical pair, deliver the clean printed card with its center clear if requested. The current code uses the provisional name GlowClip even where older notes differ.

## Astra · first concepts and Neon finishing instructions

### A1 · PETALSTACK · [P57](<../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/secret-menu/secret-menu-logo.png>) [P58](<../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/secret-menu/secret-menu-scene.png>)

Run Claude task 6 with the taped collage from the first source and the sticker placement from the second. Make the alien’s wink and tongue-out gesture readable in silhouette. Protect the negative space inside each letter. Keep sticker and wordmark separable. Use a dark violet proof background to test contrast.

When native 2K is available, Neon isolates the wordmark at full width and the alien as a separate die-cut if needed. Keep lime edges intact. [Sky Canteen](../../docs/plans/park/spring-arcade/art-burger.mjs) has a wide gantry, counter and blade. Leave prices and headings in code. Reuse the selected character for tasks 7–8.

### A2 · Quantum Cookies · [P44](<../../art-source/shelf-atlas/display-lab/studies/astra/production/quantum-cookies/quantum-cookies-face.png>) [P45](<../../art-source/shelf-atlas/display-lab/studies/astra/production/quantum-cookies/quantum-cookies-portal.png>) [S102](<../../art-source/shelf-atlas/display-lab/studies/astra/studio/nb3/market/09-quantum-cookies-puzzle.png>) [P47](<../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/quantum-cookies/quantum-cookies-pack.jpg>)

Run task 1. Take the translucent creature and chip pupils from the first image, the cookie window from the second, the three portions from the third and violet/cream contrast from the last. One physical tray of exactly three. The breaking spiral cookie may appear as printed art. Keep the creature’s startled little mouth. No monkey or psychedelic poster treatment.

When native 2K is available, Neon renders one flat pouch face with the exact title and readable creature, no tray or room. Claude uses the tray study separately for the north-facing [Pantry Row cookie bay](../../docs/plans/park/spring-arcade/art-products.mjs) at (−23.6, 16.25).

### A3 · Fuzzwick Provisions · [P91](<../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/buck-wild/buck-wild-logo-coffee-jar.png>) [P94](<../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/buck-wild/buck-wild-logo-spoon.png>)

Run task 16. Take the crossed gaze from the first, the grin and spoon gesture from the second. Establish the teal antenna tufts, cream plush body and glowing nose pod. Check that the mascot still reads as an invented species when the spoon and sack are removed. No dog ears, muzzle or old brand.

When native 2K is available, Neon preserves the chosen face and turns one pose into a clean isolated graphic for the two-sided [camp pantry sign](../../docs/plans/park/spring-arcade/art-outdoor.mjs). Use the identical model for task 17 poses and task 18 packs. Correct the skillet grip in [P93](<../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/buck-wild/buck-wild-logo-skillet.png>) before repeating it.

### A4 · Swirled sugar candy · [P403](<../../art-source/shelf-atlas/display-lab/studies/astra/production/series/toys/kiln-and-line-light-tiles.png>)

Keep the undulating left-hand plaque, the rounded square and soft spiral silhouettes and suspended cobalt and honey ribbons. Make them bite-sized boiled sweets with tiny air bubbles, fine sugar dust and a glint from a folded wrapper. Nest a handful in a shallow crinkled paper tray behind a scalloped window in a deep teal carton. Flowing lettering “Twirl & Tide” is a working suggestion. Eliminate wood, tile lighting and the old name. Show scale through a single unwrapped sweet beside the box.

When native 2K is available, Neon squares up the carton face, keeping its window, printed border and type. No stray sweets in the flat graphic. Display near Quantum Cookies and jam. Check that the result reads as food even at shelf size.

### A5 · Portal toy · [P378](<../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/01-split-grins-collectibles/fort-collins-turn-gate/fort-collins-turn-gate_master.jpg>)

Build a real opening through the bronze bezel. Retain its tactile side wheel, fasteners and cool cyan rim. Turning the wheel drives three offset translucent violet fins that appear to spiral away from the viewer. A small token passes through the aperture. Show the far edge and a sliver of the neutral studio background through the center. Leave the base plaque blank. Remove the old split landscape and Renewal label. No green vortex.

When native 2K is available, Neon gives Claude a matching side or rear construction view if the depth or wheel is unclear. Preserve the open center and separate moving parts. Claude is studying placement near Updraft in High Orchard.

### A6 · Telekinetic shopping toy · [P400](<../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/jireh/jireh-logo-lift.png>) [P398](<../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/01-split-grins-collectibles/jireh-updraft/jireh-updraft_master.jpg>)

Borrow the first emblem’s navy disc, orange arch and side pods. Form the pods into two rubber grips. Borrow the second toy’s clear chamber and lime helix. Show an extended pull-back plunger and a miniature carton floating just beyond the emitter in a curling ribbon of light. Chunky rounded toy proportions, clean three-quarter view, unobstructed handholds. No waste imagery, old text or military styling.

When native 2K is available, Neon produces a matching profile if needed to resolve the grip, plunger and emitter. Claude can use the study to explore the existing pickup command. The design proposes an interaction, with no new cart behavior committed by this brief.

## Next decisions after proofs

1. Reuse the chosen PETALSTACK character and Fuzzwick design before commissioning their families. Inspect the [existing logo placements](applied/logos.md) before ordering any new face.
2. For the next toy pass, pair [P336](<../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/wingman/wingman-logo.png>) with the SipZip gesture benchmark [S93](<../../art-source/shelf-atlas/display-lab/studies/astra/studio/chatgpt/utility-toys/08-sipzip-in-use.png>). Keep Wingman’s back-to-back chemistry but invent two alien mammals. Save the individual #335 characters outside Wingman. Revisit Nibbin [P312](<../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/06-plush-nursery-fashion/nibbin-letter-board/nibbin-letter-board_master.jpg>) [P314](<../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/nibbin/nibbin-scene.png>) with a deeper scoop, soft rim and the yellow, green, purple and salmon palette.
3. For the workshop, compare [P422](<../../art-source/shelf-atlas/display-lab/studies/neon/vendor-art/09-storefronts-signage-env/mikes-hidden-workshop/mikes-hidden-workshop_master.jpg>) and [P423](<../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/mikes-garage/mikes-garage-logo.png>) against the [current approach](applied/tour/artWorkshop.jpg). Sketch the real opening and walking clearance first. Use the rock references for the ceiling reveal and edges. Keep the path and sign readable. No new tunnel dimensions from generated art.
4. Recheck the latest review before expanding the queue. Keep retired images out of production and maybes in exploration. Products #428 onward await review at the time of dispatch.
