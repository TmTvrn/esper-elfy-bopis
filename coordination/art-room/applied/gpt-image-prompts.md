# GPT Image prompt pack (Art Room review, issue #45)

For Astra and Steven. The blockout seats had no image generation, so they left placeholders wherever Steven's notes say "use GPT Image", "redesign", "rework" or "new name". This pack turns each placeholder into one ready-to-paste prompt plus the reference images to attach, what to keep and drop, a negative list, the output spec and the spot in the blockout the result goes to.

Documentation only. Nothing in `coordination/art-room/` outside `applied/` was touched, and no art was created or changed.

## How to run a task

1. Follow [Image-workflow.md](../Image-workflow.md): explore and pick the design with the current ChatGPT Images (GPT Image) model first. Nano Banana makes the clean final assets from the chosen design.
2. Attach only the images listed under **Attach**. The workflow allows four or five at most, and several tasks need only one. Where a reference contains a human, an Earth animal or a real-looking mark, the task says so and the prompt tells the model to drop it.
3. Paste the **Prompt** block, then paste its **Avoid** line at the end of the same message. GPT Image has no separate negative field, so the avoid line is simply more text.
4. Check the result against the **Keep** and **Drop** lines and the brand rules below before it goes anywhere.
5. Reference paths start from the repository root. `ST/` stands for `art-source/shelf-atlas/display-lab/studies/`, so `ST/astra/production/...` is `art-source/shelf-atlas/display-lab/studies/astra/production/...`. Fetch a file with `git lfs pull --include=<path>`.

## Brand rules every prompt carries

- Original alien designs only. No humans and no Earth animals (alien creatures only). No real brands, marks or likenesses. The Esper Elfy logo stays out of park branding.
- Food is plant-based and made with zero animal suffering. Say so in the prompt and never show meat, dairy from animals, eggs or fishing.
- Toy-store packaging or product-render look, consistent with the references: soft studio light, and a clean seamless background wherever packaging calls for it.
- Some references contain people (Products #19, #20, #74, #106, #125), a monkey (#47) or a dog (#90-#94). Attach them for layout, colour or pose only, as each task notes.
- Names marked "working name" are proposals. They are clear of the repository but were not checked as real trademarks. Astra or Steven can swap them before a final run.

**Output notes.** GPT Image sizes: 1:1 (1024 x 1024), 3:2 landscape (1536 x 1024), 2:3 portrait (1024 x 1536). Logos are asked for with a transparent background. If ChatGPT Images returns a flat background instead, rerun asking for pure flat white and cut it out in the Nano Banana pass.

## Checklist

Status key: **READY** run now. **EXPLORE** Steven's note leaves the product open, so run for options. **WAITING** needs Steven's direction first. **HOLD** Steven said hold; run only if he asks.

Food
- [ ] 1 Quantum Cookies, creature, cookies and three-cookie pack (Products #44-47, Studio #102) READY
- [ ] 2 Solarchew, sun and pouch (Products #65) READY
- [ ] 3 Rootkind, alien-root dip (Products #53-54) READY
- [ ] 4 Blueberry Current, gel snack and mascot (Products #164) READY
- [ ] 5 Valve mist, potion beverage bottle (Products #179) READY
- [ ] 6 PETALSTACK burger counter, logo and alien-girl sticker (Products #57-58) READY
- [ ] 7 PETALSTACK overhead menu board (Products #58) READY
- [ ] 8 Jelly Milk cafe ad with an alien girl (Products #18-20, Studio #85) READY
- [ ] 9 Fireroot, logo and alien packaging (Products #12-13) READY
- [ ] 10 Thrum, jar graphics (Studio #94, #97, Products #80-81) READY
- [ ] 11 Curlcrop, label type (Products #107) READY
- [ ] 12 Sapstone, typography (Products #55) READY

Outdoor
- [ ] 13 Twinmoon Ridge emblem (Products #88-89) READY
- [ ] 14 Twinmoon Ridge steed (Products #88-89) READY
- [ ] 15 Twinmoon Ridge inset dusk scene (Products #88-89) READY
- [ ] 16 Fuzzwick, the fluffy alien mascot (Products #90-94) READY
- [ ] 17 Fuzzwick, series poses (#91, #92, #93, #94) READY after 16
- [ ] 18 Emberbean and Swirlcrumb packaging (Products #91-92) READY after 16
- [ ] 19 Tallymark Press covers (Products #104-106) READY

Garden
- [ ] 20 #99 Earth Love, new name, flower and trowel (Products #99) READY
- [ ] 21 Garden Eden, new name (Products #109-110) HOLD
- [ ] 22 Sound vase (Products #148) EXPLORE

Goo
- [ ] 23 Gunkworks, packaging (Products #171-174) READY
- [ ] 24 Black Lagoon, visible-goo case (Products #158-159) EXPLORE
- [ ] 25 Foamline, foam blaster (Products #169-170) EXPLORE

Curio
- [ ] 26 Odd Orchid, new name and logo (Products #123-125) READY
- [ ] 27 Alien-girl product with a new name, not perfume (Products #74) EXPLORE, product open

Sound
- [ ] 28 RIFT Echo Drums redraw (Studio #67) WAITING on Steven
- [ ] 29 Echo Mix redraw (Studio #65) WAITING on Steven

Vehicles and workshop
- [ ] 30 Dirt Angel, alien girl on a hover dirt bike (Studio #133, Vehicles #13-15) READY
- [ ] 31 Mobile Mechanic, a more alien pod van (Vehicles #43-45) READY

Total: 31 tasks. 24 READY (two of them after task 16), 5 EXPLORE or HOLD, 2 WAITING.

---

# Food

Where the food goes: Pantry Row, level 1 (floor y 6.08), the plaza north of the Sky Canteen, x -26.2 to -17.7, z 12.4 to 16.6. Module `docs/plans/park/spring-arcade/art-products.mjs` and `art-snacks.mjs`. Coordinates are plan metres: x east, z north, height above the floor.

## 1. Quantum Cookies, creature, cookies and three-cookie pack

Status READY. Steven (Products #44-58): "Rewrite the GPT Image prompt. Keep #44's creature, chocolate-chip pupils, breaking cookie and spirals. Drop the forced 1960s psychedelic styling. Give the cookies unusual colors and distinctive ingredients. Combine the three-cookie pack from Studio Masters #102 with #45's cookie cutout and right-hand display. Keep #47 as reference." Studio #101-102: keep the creature, "a special pack with exactly three cookies, each a single portion."

**Attach** (4)
- #44 `ST/astra/production/quantum-cookies/quantum-cookies-face.png` (the creature)
- #45 `ST/astra/production/quantum-cookies/quantum-cookies-portal.png` (cookie cutout, right-hand display, pouch)
- Studio #102 `ST/astra/studio/nb3/market/09-quantum-cookies-puzzle.png` (three-cookie tin)
- #47 `ST/astra/packaging/references/quantum-cookies/quantum-cookies-pack.jpg` (violet pouch and cream type only; it shows a monkey, which the prompt removes)

**Keep:** the translucent blue creature with huge eyes and chocolate-chip pupils, the breaking cookie, the spirals, the violet pouch, the die-cut cookie display, exactly three single-portion cookies.
**Drop:** the 1960s psychedelic poster styling (retro swirl lettering, tie-dye bands), the monkey in #47, any website or slogan copy.

**Prompt**
```prompt
Toy-store snack packaging render, soft studio light on a clean seamless background. A deep violet resealable pouch stands beside an open die-cut display card. Keep the original alien creature from the references: a translucent blue jelly body, two huge ivory eyes with chocolate-chip-shaped pupils, coral fin sensors tipped with pearls and a tiny startled O mouth, snapping a cookie that has a spiral pressed into it. Redesign the cookies with unusual colours and distinctive invented ingredients: teal with sugared starfruit flecks, magenta with gold seed crunch, sunrise orange with deep violet chips. Show a shallow tray holding exactly three single-portion cookies, and one large cookie fitted into the card's circular cutout with the creature peeking over its edge. Clean modern cream lettering reading "QUANTUM COOKIES", soft teal and orange spiral waves, no retro styling. Plant-based, zero animal suffering. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** 1960s or 1970s psychedelic poster style, tie-dye, peace motifs, monkey or any mammal, humans or hands, website interface, slogans or microtext, more or fewer than three cookies in the tray, watermarks, real brand marks, Esper Elfy logo.
**Output:** 3:2 landscape (1536 x 1024) render. For the flat pouch front, rerun asking for the front graphic alone at 1:1. No transparency.
**Goes to:** Pantry Row cookie bay `Cookies, chews, mints and pantry`, centre (-23.6, 16.25), faces north, x -25.4 to -21.8, z 15.95 to 16.55. Replaces the stand-in purple pouch with the blue blob creature, the cutout card, and the teal, magenta and orange three-cookie tray (Products seat, `applied/products.md` flag 6).

## 2. Solarchew, sun and pouch

Status READY. Steven (Products #59-79): "Keep the starry eyes and sugar-coated cubes with green gel centers. Show a bitten cube on the package so shoppers see the filling. Redesign the sun and packaging. Place with Quantum Cookies and chips. Retire #66."

**Attach** (1)
- #65 `ST/astra/production/series/retail/solarchew-kiosk.png` (open pouch with three star eyes, sugar cubes with lime gel)

**Keep:** the three pink star eyes, the sugar-dusted pink cubes with a lime-green gel centre, a bitten cube so the filling shows.
**Drop:** the round sun with wavy flame rays, the pink and cream pouch (#65 and the retired #66), the generated claims.

**Prompt**
```prompt
Product render of one sour-chew pouch in an alien toy store, original design. Redesign the sun: a tilted rounded-square sun in amber and gold, ringed by eight crystalline sugar-grain rays, with three glowing pink star-shaped eyes and a wide happy grin, replacing the old round sun with wavy rays. Redesign the pouch: a sunrise-gold body with a deep indigo band, a cream resealable strip and the wordmark "Solarchew" in chunky friendly lettering. A round window in the band shows a bitten pink sugar-coated cube with a bright lime-green gel centre, so shoppers see the filling. Beside the pouch, loose sugar-dusted cubes, one bitten, on a cream tray. Fruit-based, plant-based gel, zero animal suffering. Soft studio light, clean warm seamless background. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** the round flame-ray sun, pink and cream pouch, health claims, microtext, humans, Earth animals, gelatin or animal imagery, real brand marks, watermarks.
**Output:** 1:1 (1024 x 1024). No transparency.
**Goes to:** Pantry Row cookie bay, beside Quantum Cookies. Big pouch near (-23.7, y 7.5, z 16.1); loose-cube tray at x about -23.1; seven shelf pouches at x -25.2 to -23.8, shelf 0.45 m (`solarchew()` in `art-products.mjs`, `applied/pantry2.md`).

## 3. Rootkind, alien-root dip

Status READY. Steven (Products #44-58): "Redesign as a dip made from an alien beet-like root. Use #54 for the root concept. Replace #53's plants, lettering and packaging graphics in a fresh GPT Image pass. Avoid carrying over the Chromabyte chips."

**Attach** (2)
- #54 `ST/astra/packaging/references/rootkind/rootkind-pack.png` (root concept, glass jar with gold lid)
- #53 `ST/astra/production/series/retail/rootkind-kiosk.png` (amber dip and jar silhouette only)

**Keep:** the glass jar with a gold lid and cream label, the beet-like root as the hero ingredient.
**Drop:** #53's plants, lettering and packaging graphics, the Chromabyte-style crisps, the carrots and Earth vegetables in #54.

**Prompt**
```prompt
Product render of a glass jar of dip for an alien toy store, soft studio light, clean warm seamless background. The dip is made from an invented alien root: a knobbly magenta-and-saffron spiral root with a long curling tail and tiny glowing rootlets, shown whole beside the jar and as a bright amber-orange paste inside. Fresh packaging graphics: a cream wrap-around label with new hand-cut serif lettering reading "Rootkind", a spiral root emblem and a band of small seed shapes in teal and plum, under a gold lid. Serve it with plain ivory seed-bread twists, not crisps. Plant-based, zero animal suffering. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** tricolour chips or any Chromabyte pieces, the old #53 lettering and plant drawings, carrots and real beets, humans, Earth animals, nutrition microtext, real brand marks, watermarks.
**Output:** 3:2 landscape (1536 x 1024). No transparency.
**Goes to:** Pantry Row cookie, mint and pantry bay, centre (-23.6, 16.25), faces north. Replaces the amber jar with a cream label and a magenta beet-like root (`applied/products.md`, #54).

## 4. Blueberry Current, gel snack with a complementary mascot

Status READY. Steven (Products #158-180): "Retire the sail racer and #165 scene. Use #164 as the visual starting point for an alien gel snack in the snack section. Replace the swim school theme with distinctive packaging and a mascot in a color complementary to the blue."

**Attach** (1)
- #164 `ST/astra/packaging/references/blueberry-current/blueberry-current-logo.png` (glossy blue wordmark)

**Keep:** the glossy liquid blue-and-teal lettering with droplets and yellow, purple and cyan accents.
**Drop:** "Swim School", goggles and kickboard, the sail racer, the pool scene (#163, #165).

**Prompt**
```prompt
Packaging render of an alien gel snack for a toy-store snack shelf, soft studio light on a clean seamless background. A squeezable foil pouch with a clear window showing glossy blue gel. Keep the glossy liquid wordmark "Blueberry Current" in blue and teal swirling letters with droplets, from the reference. Replace the swim-school theme with a new mascot in a complementary colour: a plump tangerine-orange tide sprite with one big glossy eye, small fin ears, a droplet-shaped tuft and a wide grin, riding a blue ripple on the front. Pouch body in deep blueberry with an amber band and a small "Gel snack" tag. Beside it, one open pouch with a glowing gel pearl on a spoon. Plant-based gel, zero animal suffering. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** swim school text, goggles, kickboard, boats, humans, Earth animals or fish, gelatin imagery, microtext, real brand marks, watermarks.
**Output:** 1:1 (1024 x 1024). For the mascot alone, rerun on a flat white background and cut it out.
**Goes to:** snack section, Pantry Row. Nothing placed yet. Suggest the "Pantry Row · Snacks" gondola, x -25.15 to -20.1, z 18.5 to 19.0, faces south. It has no free section, so share a shelf with Void Snacks (x -23.2 to -21.6) or let the director add a section.

## 5. Valve mist, potion beverage bottle

Status READY. Steven (Products #158-180): "Preserve the glass body shape and colors. Explore a potion-like beverage bottle with a new drinking spout. Drop the existing spout and Drainlight treatment."

**Attach** (1)
- #179 `ST/astra/production/series/retail/sewer-mermaid-valve-mist.png` (round aqua-to-lilac glass body, folded glass vanes)

**Keep:** the squat round glass body, the aqua-to-lilac colour fade, the folded vanes of glass.
**Drop:** the silver spray pump, the orange valve wheel, the pipe-letter "Drainlight" lettering, the plinth.

**Prompt**
```prompt
Product render of a potion-like drinking bottle for an alien toy store, soft studio light on a clean seamless background. Keep the squat round glass body that fades from aqua to lilac and the two folded glass vanes from the reference. Replace the spray pump with a new drinking spout: a short spiralled glass neck with a soft silicone sipping tip and a cork-style cap on a tiny chain. The liquid inside glows faintly like a fruit nectar, with a few slow bubbles. A small cream label with the working name "Dewvalve" in simple rounded lettering. Plant-based fruit drink, zero animal suffering. Show the bottle on a clean pale surface with a soft reflection. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** spray pump or atomiser, perfume bottle look, Drainlight or Sewer Mermaid lettering, the orange valve wheel, pipe letters, humans, Earth animals, real brand marks, watermarks.
**Output:** 1:1 (1024 x 1024). No transparency.
**Goes to:** Pantry Row drinks bay, centre (-19.8, 16.25), faces north, x -21.6 to -18.0, z 15.95 to 16.55, beside Sunpogo (west half) and Sporesip (east half). Nothing placed yet. The old Drainlight stock row in the A1 scent bar is retired.

## 6. PETALSTACK burger counter, logo and alien-girl sticker

Status READY. Steven (Products #44-58): "Find a new name and replace the Secret Menu logo. Try an alien girl smiley sticker in place of the smiley at left. ... Leave the website interface behind. Retire #57."
Name: **PETALSTACK** is the burger seat's proposal (alternates Gladeburger, Sproutwich). The venue is still "Sprout Riot" in the schedule, so Steven decides.

**Attach** (2)
- #57 `ST/astra/packaging/references/secret-menu/secret-menu-logo.png` (taped-paper collage energy only)
- #58 `ST/astra/packaging/references/secret-menu/secret-menu-scene.png` (the smiley sticker at left)

**Keep:** the sticker-collage composition, the glossy hand-lettering energy, the checker strip and star stickers, the burger and plant-style sauce look.
**Drop:** the "Secret Menu" name and lettering, the smiley face, the website interface, the real-looking brand chip.

**Prompt**
```prompt
Logo and sticker sheet for a quick-service vegetarian burger counter in an alien toy store. The wordmark "PETALSTACK" in thick glossy hand-lettered capitals, hot pink with a lime offset shadow, on a torn notebook-paper tab with tape, a lime-and-violet checker strip and small star stickers, in the same collage spirit as the reference but with entirely new lettering. Beside it, a round sticker of an original alien girl in place of the smiley: periwinkle skin, two antenna bobbles, a jelly topknot, one big glossy eye winking and her tongue out. Add two small stickers reading "PLANTS ONLY" and "ZERO SUFFERING". Flat, clean graphic style with a thin white die-cut border, transparent background. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** "Secret Menu" text, the smiley face, a human or realistic face, website buttons or navigation, real fast-food marks, meat or animal imagery, extra slogans, watermarks.
**Output:** 3:2 landscape (1536 x 1024), transparent background. The sticker alone can be cut out for the counter-face decal.
**Goes to:** Sky Canteen L4, level 1. Counter face decal (-17.55, h 0.93, z 10.05); gantry wordmark x -17.93, h 3.05 to 4.3, z 5.9 to 10.25; street marquee x -34.3 to -22.9, h 2.7 to 4.0, z 11.12; sandwich board (-16.9, z 11.2). Module `art-burger.mjs`. The same alien girl ("Pip") appears in task 8.

## 7. PETALSTACK overhead menu board

Status READY. Steven (Products #44-58): "Use the composition and graphics of Steven's earlier website splash page as a reference for a physical quick-service restaurant. ... Make the vegetarian burger look irresistible and reflect the premise of food without animal suffering. Keep the burger photograph and plant-like sauce presentation. ... Adapt the design to overhead menu boards, signs and sandwich boards."

**Attach** (2)
- #58 `ST/astra/packaging/references/secret-menu/secret-menu-scene.png` (burger photo, composition and plant-style bowl)
- the logo and sticker sheet from task 6, once chosen

**Keep:** the tall burger with its sauce crown, the dark purple field with lime and violet shapes, the checker strip, the plant-style side bowl.
**Drop:** the website nav, login, ratings and "explore near you", the "Secret Menu" logo and smiley, the cup with a real-looking logo.

**Prompt**
```prompt
Overhead menu board artwork for a vegetarian burger counter in an alien toy store, no website elements. A tall plant-based burger photographed like an ad: sesame bun, black-bean patties, melted plant-based cheese, portobello caps, onion strings, a leaf frill and a lit pink-magenta plant sauce crown dripping down the sides. Use the dark purple field with lime and violet torn shapes and a checker strip from the reference. Three panels with simple price placeholders: Sides, Plant Burgers, Drinks. The "PETALSTACK" wordmark and the alien-girl sticker from the logo sheet at the top left. Zero animal suffering, plants only. Soft studio light on the burger, graphic flat colour elsewhere. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** website buttons, search bars, login, ratings, meat or animal imagery, the "Secret Menu" name, the smiley, real fast-food marks, humans, tiny unreadable text, watermarks.
**Output:** 3:2 landscape (1536 x 1024). No transparency. Crop three panels for the gantry.
**Goes to:** overhead gantry x -17.93, h 3.05 to 4.3, z 5.9 to 10.25, facing east, SIDES, PLANT BURGERS and DRINKS panels (`art-burger.mjs`). Reusable for the sandwich board.

## 8. Jelly Milk cafe ad with an alien girl

Status READY. Steven (Products #17-21): "Rework as a café ad with an alien girl. Remove website elements. Reuse the graphic design to feature Jelly Milk products, including the flan with red jam from the earlier dessert review." #20: "Salvage useful graphics for the same ad and menu." Studio #85: keep the Ruby Gummy, distinct from the blue drink.

**Attach** (4)
- #19 `ST/astra/packaging/references/jelly-milk/jelly-milk-scene-cup.png` (layout, lettering; shows a person)
- #20 `ST/astra/packaging/references/jelly-milk/jelly-milk-scene-menu.png` (graphics; shows two people)
- #18 `ST/astra/packaging/references/jelly-milk/jelly-milk-logo.png`
- Studio #85 `ST/astra/studio/chatgpt/under-the-lens/11-jelly-milk-ruby-gummy.png`

**Keep:** the glossy pink "Jelly Milk" lettering, the pink, yellow and purple blob shapes, the gummy and pudding cups, the arch portrait layout.
**Drop:** the human girl and the couple, the website nav and "Find us" button, cherries and strawberries.

**Prompt**
```prompt
Portrait cafe advertisement for Jelly Milk in an alien toy store, no website elements. The hero is an original alien girl in a cream arch: periwinkle skin, two antenna bobbles, a jelly topknot and one big glossy eye, smiling and holding a cup of pink jelly milk with a lilac lid and straw. Glossy pink "JELLY MILK" lettering and the line "SOFT SIDE OF JOY". Around her, products: a ruby gummy with a glowing core and a flan with red jam on a golden caramel base, plus pudding cups. Pink, yellow and purple blob shapes, bubbles and splashes. Keep it clearly distinct from a blue drink. Plant-based, zero animal suffering. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** any human face or body, the couple, website nav, "Find us" button, cherries and strawberries, a blue drink, humans, Earth animals, dairy-from-animals imagery, microtext, real brand marks, watermarks.
**Output:** 2:3 portrait (1024 x 1536). No transparency.
**Goes to:** Sky Canteen L4 ad panel on the L4/W wall, x -20.145, z 0.95 to 2.45, h 1.4 to 3.7, faces east, above the Jelly Milk counter (x -18.45 to -17.55, z 0.9 to 2.5). Module `art-burger.mjs`.

## 9. Fireroot, logo and alien packaging

Status READY. Steven (Products #9-16): "Show red kimchi-like contents through the container. Keep the plastic lid and outer cardboard sleeve. Refine the logo and give the packaging a more alien look." The Products seat built the shared tub, lid and sleeve and left the logo open.

**Attach** (2)
- #12 `ST/neon/vendor-art/07-food-drink/fireroot-kiosk/fireroot-kiosk_master.jpg` (clear tub, kraft sleeve, flame-tree mark)
- #13 `ST/astra/packaging/references/fireroot/fireroot-pack.png` (jar form and sleeve layout)

**Keep:** the clear plastic tub with its lid, the outer cardboard sleeve, the flame-and-root idea, red fermented contents visible through the wall.
**Drop:** Earth-style microtext and ingredient lists, the "kimchis" wording and the chopsticks and chilli scene.

**Prompt**
```prompt
Packaging render of a refrigerated tub for an alien toy store, soft studio light on a clean seamless background. A clear plastic tub with a flat snap lid, wrapped in a kraft cardboard sleeve with a window. Through the window and tub wall, glowing red-orange fermented shredded alien root with ember-bright threads. Refine the logo: "FIREROOT" in sturdy rounded capitals under a flame that grows as branching glowing roots, in charcoal, red and gold. Make the packaging more alien: a pattern of tiny spiral runes along the sleeve edge, a teal band and one pearly seed seal on the lid. Plant-based ferment, zero animal suffering. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** ingredient or nutrition microtext, chopsticks, a kitchen scene, a plain Earth kimchi look, fish sauce or animal imagery, humans, real brand marks, watermarks.
**Output:** 1:1 (1024 x 1024). Rerun the logo alone for a transparent PNG.
**Goes to:** Pantry Row back row, drink cooler A, centre (-24.6, 12.8), z 12.4 to 13.0, faces north, with the Bloom Tonic bottles.

## 10. Thrum, jar graphics

Status READY. Steven (Studio #91-100): "Redesign the jar graphics. The current design feels boring." Use the living creature as the source of Thrum honey. Products #80-82: combine #80's logo and #81's vials, central bottle and lid with the creature from Studio #94.

**Attach** (4)
- Studio #97 `ST/astra/studio/nb3/market/04-thrum-loopwing-nectar.png` (the plain jar to redesign)
- Studio #94 `ST/astra/studio/nb3/market/01-thrum-nectar-garden.jpg` (the honey-making creature)
- #80 `ST/astra/production/thrum/thrum-face.png` (logo: honey drop between two translucent loops)
- #81 `ST/astra/production/thrum/thrum-pantry.png` (bottle, vials and lid shapes)

**Keep:** the drop-and-loops logo, the spaced maroon serif "THRUM", the teardrop bottle and brass collar, the creature as the source.
**Drop:** the plain peach label of #97, #82's Earth bee (retired), any insect-bee anatomy.

**Prompt**
```prompt
Product render of a jar of honey nectar for an alien toy store, soft studio light on a clean seamless background. Redesign the jar graphics. A cream label with a torn-paper edge and a rich illustration of the honey-making creature: a soft dark fuzzy body, a peach head with three eyes and a crescent notch, four see-through ring wings, and a glowing amber honey sac, reaching two golden trumpet flowers. Not a bee. Add the logo of a honey drop between two translucent loops with a thread of honey, and spaced maroon serif lettering "THRUM". Brass lid with a small bow loop. A few honey-gold vials beside the jar. Plant-nectar honey, zero animal suffering. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** a realistic bee or any insect from Earth, the plain label, the mechanical toy and gears (#95), humans, microtext, real brand marks, watermarks.
**Output:** 1:1 (1024 x 1024). Rerun the label alone at 3:2 for the flat artwork.
**Goes to:** "Pantry Row · Snacks" gondola, Thrum section x -21.6 to -20.1: hero bottle at (-20.85, y 6.8, z 18.75), header plate at y 8.28, z 18.9, creature on the hood at y 7.53 (`art-snacks.mjs`).

## 11. Curlcrop, label type and development

Status READY. Steven (Products #107-147): "Use a large clear jar with low-poly spiral crisps that read easily in game. Keep the green and gold, the spirals on the lid and side, and the branded freshness seal fitting into the paper wrap's cutout. Redraw both lines of type and develop the rest of the label. Try contrasting colors for the crisps. Retire Forest Gut #108." The Snacks seat redrew the type in canvas and invented a third line, so Steven can accept or replace it.

**Attach** (1)
- #107 `ST/neon/vendor-art/07-food-drink/forest-curlcrop/forest-curlcrop_master.jpg`

**Keep:** the clear jar, green paper wrap with its U cutout, the gold lid and seal with the spiral, the green and gold palette.
**Drop:** the old type, the Forest Gut mark (#108), the brown beige crisp colour.

**Prompt**
```prompt
Product render of a large clear glass jar of spiral crisps for an alien toy store, soft studio light on a clean seamless background. Keep the green paper wrap with its U-shaped cutout, the gold lid with a spiral, and the green freshness seal running over the lid and down the glass into the cutout. Redraw both lines of type: a heavy gold wordmark "CURLCROP" where the O is a spiral, and a spaced smaller line "SPIRAL CRISPS". Develop the rest of the label with a thin rule, a spiral band and one tiny leaf stamp. The crisps are chunky low-poly spirals in contrasting colours: coral, magenta, amber and teal. Plant-grown snack, zero animal suffering. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** brown or beige crisps, Forest Gut lettering, forest or tree emblems, microtext, nutrition panels, humans, real brand marks, watermarks.
**Output:** 2:3 portrait (1024 x 1536). Rerun the wrap alone as a flat 3:2 label if it will be a texture.
**Goes to:** hero jar on a round plum plinth, centre (-19.75, 18.7), east end of "Pantry Row · Snacks" (`art-snacks.mjs`).

## 12. Sapstone, typography

Status READY. Steven (Products #44-58): "Keep #55 and the logo artwork. Rework the typography. Retire #56." The employee tea station (Studio #74) must not carry Sapstone branding; this task is the retail broth jar only.

**Attach** (1)
- #55 `ST/astra/production/series/retail/sap-soil-kiosk.png`

**Keep:** the amber glass jar, the wooden lid, the cream wave-pattern label with the concentric emblem, the rock plinth and moss, the glass cup.
**Drop:** the current thin serif lettering.

**Prompt**
```prompt
Product render of a jar of amber broth for an alien toy store, soft studio light and gentle steam, clean seamless background. Keep the amber glass jar, wooden lid and rock platform from the reference, and the cream label with its wavy contour lines and concentric emblem. Rework the typography: the name "Sapstone" in a warm, sturdy hand-cut serif with slight chiselled notches, a small spaced line "Root broth" beneath, and a hairline rule, all in deep brown on cream. The type should feel carved, balanced with the emblem and clear at shelf distance. A clear glass cup of the broth beside it. Plant-based broth, zero animal suffering. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** thin generic serif, microtext, health claims, bones or meat imagery, humans, Earth animals, real brand marks, watermarks.
**Output:** 3:2 landscape (1536 x 1024). No transparency.
**Goes to:** Pantry Row cookie, mint and pantry bay, centre (-23.6, 16.25), Sapstone broth jars on the shelf (`applied/products.md`, typography is placeholder text). Not the crew tea station at the CAFE annex.

---

# Outdoor

Where the outdoor goods go: Attic, level 2 (floor y 12.08), High Orchard (A4) south-west corner. Module `docs/plans/park/spring-arcade/art-outdoor.mjs`, group `outdoor2`. Coordinates are plan metres.

## 13. Twinmoon Ridge, emblem

Status READY. Steven (Products #80-106): "Preserve the palette, inset scene, gold silhouette and contrasting trim. The horse fits the cutout in #89 better than the tent in #88. Drop the outer vector outline. Replace the name and arrowhead symbol with an alien equivalent." Name chosen by the outdoor seat: **Twinmoon Ridge**, symbol a chipped lens shard.

**Attach** (2)
- #89 `ST/astra/packaging/references/arrowhead-ranch/arrowhead-ranch-scene.png` (emblem layout, plum field, gold line)
- #88 `ST/neon/vendor-art/05-adventure-tools-music/arrowhead-ranch-trail-shelter/arrowhead-ranch-trail-shelter_master.jpg` (palette and trim)

**Keep:** the dark plum palette, the cream-gold silhouette emblem, the serif name and the contrasting gold trim.
**Drop:** the arrowhead shape, the name "Arrowhead Ranch", the outer vector outline, the real horse, the web page buttons.

**Prompt**
```prompt
Emblem lockup for an alien trail-gear brand, flat vector-style illustration. A chipped lens-shaped shard in cream and gold. Inside it, the head and two swept horns of an original alien steed in deep plum: a swan neck, horns ending in small rings, a ridge of dorsal fins and a third eye. Below, the name "TWINMOON" in cream serif capitals and "RIDGE" in gold with a small barb on each side, then a small line "Trail shelters / Field gear". Twin crescent moons above the shard. Colours: plum, cream, antique gold. No outer outline or frame, no scenery, clean edges. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** arrowhead shapes, Arrowhead Ranch lettering, a horse or any Earth animal, tent, outer vector outline, web page buttons, humans, real brand marks, watermarks.
**Output:** 1:1 (1024 x 1024), transparent background.
**Goes to:** Twinmoon Ridge wall panel, left half (emblem), x 26.35 to 29.05, y +1.5 to +3.7 above the floor, on the A1/A4 screen wall at z 35.0, faces north.

## 14. Twinmoon Ridge, steed

Status READY. Same source note as task 13. The steed is the animal that fits the cutout, replaced by an alien.

**Attach** (2)
- #89 `ST/astra/packaging/references/arrowhead-ranch/arrowhead-ranch-scene.png` (pose and framing only; it shows a real horse)
- the emblem from task 13, once chosen

**Keep:** the standing side-on pose against fence and mesa, the gold rim light, a calm profile.
**Drop:** the real horse, its tail and mane shapes, the pine tree.

**Prompt**
```prompt
Hero illustration of an original alien steed in side profile for a trail-gear brand, on a plain deep plum background. Elegant swan neck, two swept horns ending in small rings, a ridge of translucent dorsal fins, a third eye, long stilt legs with backward knees, a ribbon mane and a forked ribbon tail in cream and gold. Body in warm bronze with soft plum shading, lit by a thin gold rim light from the left. It stands calmly beside a short wooden rail-fence stub. Matches a toy-store statue: clean, simplified forms, soft studio light, tactile finish. Full body in frame with space around it. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** a horse, mane or hooves that read as Earth animals, pine trees, tents, text, humans, real brand marks, watermarks.
**Output:** 3:2 landscape (1536 x 1024). Rerun with a flat white background for a cutout.
**Goes to:** gold steed statue on the plum plinth at (28.3, 36.45), 0.95 x 0.7 x 0.4, steed 1.1 m, head west, in front of the emblem half.

## 15. Twinmoon Ridge, inset dusk scene

Status READY. Same source note as task 13: keep the inset scene and palette; the steed fits the cutout.

**Attach** (2)
- #88 `ST/neon/vendor-art/05-adventure-tools-music/arrowhead-ranch-trail-shelter/arrowhead-ranch-trail-shelter_master.jpg` (dusk arches and the crescent sky)
- the steed from task 14, once chosen

**Keep:** the dusk mesa and rock-arch landscape, the crescent sky, gold edge glow.
**Drop:** the tent, the pine, the real horse and any real location text.

**Prompt**
```prompt
Tall lens-shaped window painting for an alien trail-gear brand: a dusk landscape of red-brown mesas and natural rock arches under a violet-to-peach sky with two crescent moons, a few early stars and a rail fence in the middle distance. In the foreground, the original alien steed with swept ringed horns and a ribbon tail, standing in profile and edged by a warm gold rim light. Rich plum shadows, cream sky glow, a thin gold glowing edge around the picture. Painterly but simplified, high contrast so it reads at a distance. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** tents, a horse or other Earth animals, pines, humans, text, outer border or vector outline, real place names, watermarks.
**Output:** 2:3 portrait (1024 x 1536). Cut to a lens shape afterwards.
**Goes to:** Twinmoon Ridge panel, right half: lens window with a gold 3D trim ring, x about 27.7 to 29.05, y +1.5 to +3.7, z 35.0.

## 16. Fuzzwick, the fluffy alien mascot

Status READY. Steven (Products #80-106): "Reject #90. Use GPT Image to establish a fluffy alien mascot, then carry the dog's expressive smiles and poses from #91-94 across the series. Keep #91's crossed eyes focused on the nose and #94's spoon and bag pose." Names (outdoor seat): line **Fuzzwick Provisions**, mascot **Fuzzwick**.

**Attach** (2)
- #91 `ST/astra/packaging/references/buck-wild/buck-wild-logo-coffee-jar.png` (crossed-eyes expression only)
- #94 `ST/astra/packaging/references/buck-wild/buck-wild-logo-spoon.png` (spoon and bag pose only)
Both show a dog; the prompt replaces it entirely.

**Keep:** the big smile, eyes crossed onto the nose, the spoon across the grin, the cloth sack on the head.
**Drop:** the dog's ears, muzzle, markings and every dog proportion.

**Prompt**
```prompt
Character sheet of Fuzzwick, an original alien camp-cook mascot, on a plain light-grey background with soft studio light. A round, fluffy, cream-coloured lump of fur with a teal saddle marking, two antenna tufts with glowing teal tips instead of ears, stubby four-fingered paws and a glowing amber nose pod. A big expressive smile, and eyes crossed inward and down onto the glowing nose pod. Show a front view, a three-quarter view and three expressions: delighted, sleepy, startled. Tactile plush fur, friendly toy-store mascot, simple shapes that work at small size. Not a dog, no snout, no pointed ears. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** dog, wolf, fox, cat or any Earth animal features, pointed ears, a muzzle, text, humans, real brand marks, watermarks, heavy outlines.
**Output:** 3:2 landscape (1536 x 1024). Rerun one pose on flat white for a cutout.
**Goes to:** the camp pantry mascot placeholder at (28.5, 38.4), about 2.1 m with antennae, on the Fuzzwick camp table x 29.3 to 31.9, z 38.0 to 38.8.

## 17. Fuzzwick, series poses

Status READY after task 16. Steven: carry the expressive smiles and poses across #91-94. Keep #91's crossed eyes on the nose and #94's spoon and bag pose, and "Fix the distorted skillet pose in #93."

**Attach** (the chosen Fuzzwick from task 16, plus the matching pose reference)
- #91 `ST/astra/packaging/references/buck-wild/buck-wild-logo-coffee-jar.png`
- #92 `ST/astra/packaging/references/buck-wild/buck-wild-logo-loaf.png`
- #93 `ST/astra/packaging/references/buck-wild/buck-wild-logo-skillet.png`
- #94 `ST/astra/packaging/references/buck-wild/buck-wild-logo-spoon.png`

Run once per pose, swapping the **[POSE]** line.

**Keep:** the sign-style lockup, one clear pose per logo, the expressive smile.
**Drop:** the dog, the distorted skillet pose, the coffee jar and the loaf as Earth products.

**Prompt**
```prompt
Logo lockup for an alien camp-kitchen line. Use the attached Fuzzwick mascot exactly: a fluffy cream alien with a teal saddle, two glowing teal antenna tufts and a glowing amber nose pod. [POSE]. Below, a black badge with a thin red keyline reading "FUZZWICK" in chunky cream capitals and "PROVISIONS" in a smaller banner. Tactile, warm toy-store logo, clean sticker-style edge, soft shadows, transparent background. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
Pose lines:
- Jar (#91): "Hugging a glass jar of glowing amber Emberbean beans with a black lid, eyes crossed on the nose pod, with a grin"
- Loaf (#92): "Resting its chin on a lilac Swirlcrumb loaf scored with a spiral, content smile, one paw over the loaf"
- Skillet (#93, fixed): "Curled asleep in one small iron skillet: body fills the pan, head resting on the front rim, one paw over the edge, a cloth sack as a pillow. One clear pose, no limbs tangled"
- Spoon and bag (#94, hero): "A wooden spoon across the grin and a small cloth sack tied on its head, eyes wide"

**Avoid:** dog features, tangled or extra limbs, a distorted skillet pose, Buck Wild lettering, humans, Earth animals, real brand marks, watermarks.
**Output:** 1:1 (1024 x 1024), transparent background.
**Goes to:** Fuzzwick board (black board, red keyline, cream lettering) behind the pantry table; mascot pose at (28.5, 38.4); skillet nap on the small iron pan on the table, x 29.3 to 31.9, z 38.0 to 38.8.

## 18. Emberbean and Swirlcrumb packaging

Status READY after task 16. Steven: "Reinvent the coffee and bread as alien provisions and rename the line." Names: **Emberbean** (replaces coffee), **Swirlcrumb** (replaces bread).

**Attach** (3)
- the chosen Fuzzwick from task 16
- #91 `ST/astra/packaging/references/buck-wild/buck-wild-logo-coffee-jar.png` (jar silhouette only)
- #92 `ST/astra/packaging/references/buck-wild/buck-wild-logo-loaf.png` (loaf silhouette only)

**Keep:** a jar with a dark lid and red band, a round loaf in a wrap, the black-and-red keyline badge.
**Drop:** coffee beans, wheat and bread, the dog.

**Prompt**
```prompt
Product still life for an alien camp-kitchen line, soft studio light on a clean seamless background. Left, a clear glass jar of Emberbean: glowing ember-orange alien beans with a black lid and a red band, a label with the fluffy alien mascot Fuzzwick (cream fur, teal saddle, antenna tufts, glowing nose pod) smiling and the name "EMBERBEAN". Right, a round lilac Swirlcrumb loaf scored with a spiral, in a paper wrap with the same mascot and "SWIRLCRUMB". Both carry a small black badge reading "FUZZWICK PROVISIONS" with a red keyline and cream lettering. Plant-based, zero animal suffering. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** coffee beans, wheat or Earth bread, a dog, humans, Earth animals, health claims, microtext, real brand marks, watermarks.
**Output:** 3:2 landscape (1536 x 1024). No transparency.
**Goes to:** Fuzzwick camp pantry table, x 29.3 to 31.9, z 38.0 to 38.8: three Emberbean jars and a basket of three Swirlcrumb loaves. These are the packaging for them.

## 19. Tallymark Press, covers

Status READY. Steven (Products #80-106): "Reject #104's use of the Save Sparky creature and unchanged branding. Keep #105's graphic treatment and #106's central pamphlet as references. Explore a renamed magazine line on a rack or adapt the composition for video game box art. Placement remains open." Name: **Tallymark Press** (stacked "Tally / mark", italic "Press").

**Attach** (3)
- #105 `ST/astra/packaging/references/field-office-press/field-office-press-logo.png` (masthead treatment)
- #106 `ST/astra/packaging/references/field-office-press/field-office-press-scene.png` (the pamphlet; it shows hands, drop them)
- #104 `ST/astra/production/series/studies/field-office-press-pocket-guide.png` (pocket-guide format only; it carries the rejected creature)

**Keep:** the stacked masthead and italic "Press" on a red band, the grey swatch strip with a crosshair mark, black card with red and blue offset glow, the central pamphlet layout.
**Drop:** the name "Field Office Press", the Save Sparky creature, the human hands and photo.

**Prompt**
```prompt
Three magazine covers side by side for a pocket-guide line named "Tallymark Press", for a toy-store rack, soft studio light on a clean seamless background. Masthead: stacked "Tally / mark" in heavy black serif with an italic "Press" on a red band, a small grey swatch strip with a crosshair mark, and an issue number "No. 72", "No. 73", "No. 74". Each cover is a different colourway: red, blue and green. Each shows an original illustrated alien creature, a different one per cover, in a simple field-guide style, plus a short title line. Black card edges with a red and blue offset glow. Clean print look, bold shapes. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** Field Office Press name, the Save Sparky creature, humans or hands, Earth animals, tiny body text, barcodes, real publisher marks, watermarks.
**Output:** 3:2 landscape (1536 x 1024). Rerun one cover at 2:3 for each rack tier. Masthead alone: transparent background.
**Goes to:** three-tier wire rack with nine covers in three colourways and a header plate, at (32.9, 38.3), 0.86 x 0.5, 1.6 m tall, beside the Fuzzwick pantry table. Rack placement is still open in Steven's note.

---

# Garden

Where the garden goods go: High Orchard (A4), the plant section on level 2. Module `art-outdoor.mjs`, with the A4 stock rows from the placement schedule.

## 20. #99 Earth Love, new name, flower and trowel

Status READY. Steven (Products #80-106): "Keep #99's silhouette and use GPT Image to rethink the name, flower and Earth-style trowel." Working name: **Loamlight Gardens**.

**Attach** (1)
- #99 `ST/astra/packaging/references/earth-love/earth-love-logo.png` (silhouette)

**Keep:** the pointed curled-leaf frame, the dew, the underground cutaway with stones and golden roots, the trowel set into the badge.
**Drop:** the name "Earth Love Gardens", the echinacea-style flower, the Earth-style trowel, the heart in the O.

**Prompt**
```prompt
Badge logo for a garden-goods brand in an alien toy store. Keep the outline of the reference: a tall pointed leaf curled around a small garden bed, with an underground cutaway at the bottom showing stones and branching golden roots, and dew on every leaf. Replace the flower with an invented alien bloom: spiral-petalled, luminous magenta with an amber glowing core. Replace the trowel with an alien tool: a curved crystalline blade with a carved horn-like handle set into the soil. Rethink the name as "LOAMLIGHT" in stacked carved letters, with "GARDENS" on a small curved plaque, in warm cream and deep green. Soft studio light, tactile 3D badge, transparent background. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** "Earth Love" lettering, the heart, an Earth flower (echinacea, daisy, rose), a standard garden trowel, humans, Earth animals, insects, real brand marks, watermarks.
**Output:** 2:3 portrait (1024 x 1536), transparent background.
**Goes to:** leaf badge on a pole at (27.8, 47.15), badge centre y +2.15, north end of the Rootlight bloom bench (x 27.35 to 28.25, z 45.2 to 47.0). Replaces the pink flower, the grey stand-in tool and the blank "Name pending" banner.

## 21. Garden Eden, new name

Status HOLD. Steven (Products #107-147): "Hold both logo compositions for further development under a new name without Eden." (Studio #121 Garden Eden: reject.) Working name: **Mossgate Landscaping**. Run only if Steven asks. The stock row `garden-eden` (A4/I, Stillgrove) stays in the schedule under the new name.

**Attach** (2)
- #109 `ST/astra/packaging/references/garden-eden/garden-eden-logo-bed.png` (stone-edged raised bed)
- #110 `ST/astra/packaging/references/garden-eden/garden-eden-logo-path.png` (monogram, path and spade)

**Keep:** the stone-edged terrace bed, the winding stepping-stone path, the spade, the dark green and cream colour scheme, the dimensional badge style.
**Drop:** "Garden Eden", the "GE" monogram, Earth plants such as hostas and lavender.

**Prompt**
```prompt
Landscaping badge logo for an alien toy store, dimensional emblem. A stepped stone-edged raised bed holding invented alien plants with broad ruffled blue-green leaves and glowing seed pods, and a winding stepping-stone path rising behind it past a curved spade with a crystal blade. The name "MOSSGATE" in cream carved capitals with "LANDSCAPING" in a smaller spaced line on a deep green ribbon plaque. Replace the old monogram with a single "M" in the arch of the path. Colours: forest green, cream, warm stone grey and one lilac glow. Soft studio light, tactile finish, transparent background. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** "Eden" or "Garden Eden", the G and E monogram, hostas, lavender, humans, Earth animals, real brand marks, watermarks.
**Output:** 1:1 (1024 x 1024), transparent background.
**Goes to:** nothing placed. Stock row sits on A4/I in the Stillgrove stock. Suggested home: a header plate beside the Stillgrove specimen window, wherever the garden seat sets it.

## 22. Sound vase

Status EXPLORE. Steven (Products #148-157): "Develop a new product around the blue pot and the red platform graphics. Remove the protruding elements and refine the logo." #149-150 Wildflower Frequency logo and scene stay as references. The product stays open.

**Attach** (1)
- #148 `ST/astra/production/series/retail/wildflower-frequency-sound-vase.png`

**Keep:** the cobalt glazed pot with wavy fluting and two handles, the red-orange platform and its printed loop graphics, the wavy script wordmark.
**Drop:** the protruding looped ribbons (the "protruding elements"), the green backdrop shadow.

**Prompt**
```prompt
Product render of a ceramic garden sound vase for an alien toy store, soft studio light, clean seamless background. A cobalt-blue glazed vase with wavy fluting and two rounded handles stands on a red-orange platform printed with a row of small loop shapes. Remove everything that sticks out of the top: the vase now has a smooth, flush domed lid with six petal-shaped sound windows that glow softly in pink and amber. Refine the logo as a clean wavy script "Wildflower Frequency" with a thin zigzag wave line under it, in cream and gold, printed on the platform's front edge. A simple, friendly, giftable object. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** looped ribbons or any spikes above the rim, Earth flowers and insects, humans, real brand marks, microtext, watermarks.
**Output:** 1:1 (1024 x 1024). Rerun the logo alone, transparent.
**Goes to:** not placed. The old stock face `ribbon-vase` is on L2/I (Listening Room) and is a reserve face. If kept, the garden seat can place a hero in A4 High Orchard.

---

# Goo

Where the goo goes: Goo Sluice S3, level 0, built at plan (-34, 0, 18) in `theatre.mjs`. Module `docs/plans/park/spring-arcade/art-goo.mjs` (groups `goo0`, `night0`). Coordinates are plan metres.

## 23. Gunkworks, packaging redesign

Status READY. Steven (Products #158-180): "Keep the little gunk creature from #171 and redesign its packaging. Retire #172, refine the #173 logo and retain #174 as a scene reference." Brand notes: let the integrated letter machinery carry the front, move the loose part inventory to the back.

**Attach** (3)
- #171 `ST/neon/vendor-art/02-slime-habitats-sensory/gunkworks-mixing-kit/gunkworks-mixing-kit_master.jpg` (creature in a window box)
- #173 `ST/astra/packaging/references/gunkworks/gunkworks-logo.png` (fluid-filled letters and hoses)
- #174 `ST/astra/packaging/references/gunkworks/gunkworks-scene.png` (scene reference only)

**Keep:** the little warty gunk creature with its green bucket, the "Experimental Kit 01" numbered plate, the fluid-filled pipe letters and hoses, the dark purple box with a window.
**Drop:** #172's flat kit art (retired), cluttered part inventory on the front.

**Prompt**
```prompt
Packaging render of a goo-making kit box for an alien toy store, soft studio light on a clean dark-grey seamless background. Redesign the box: a deep violet carton with a large rounded window showing the original little gunk creature, a squat warty pink-and-orange blob with a toothy grin, beside a lime-green bucket. The front is carried by the "GUNKWORKS" wordmark made of fluid-filled glass-pipe letters with hoses, valves, gauges and slime drips in lime, blue and purple, with a numbered "EXPERIMENTAL KIT 01" plate under it. Put the loose-parts diagram on the back, not the front. Zero animal suffering in any ingredient. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** loose parts on the front, humans, hands, Earth animals, hazard trademark symbols, microtext, real brand marks, watermarks.
**Output:** 1:1 (1024 x 1024). Rerun the logo alone, transparent.
**Goes to:** Goo Sluice, stock face `gunkworks-kit` on the S3/W run at 0.84 m along the run, deck 1.0 m, and the Goo Crew set. Nothing 3D placed yet; neighbours are Galltank (-28.58, 0, 25.97) and the Asphalt Jelly case (-28.7, 0, 30.0).

## 24. Black Lagoon, case with visible black goo

Status EXPLORE. Steven (Products #158-180): "Keep the logo on #158 and retire the radio treatment in #159. Design the case so the black goo is visible. Hint at an alien intelligence in the liquid through subtle movement or forms. The precise product is still open." Studio #80 asks for black goo beside the green goo; the goo seat's black goo is named Nightsilk (separate piece).

**Attach** (2)
- #158 `ST/neon/vendor-art/02-slime-habitats-sensory/black-lagoon-ooze-tin/black-lagoon-ooze-tin_master.jpg` (the tin; the logo on its lid)
- #159 `ST/astra/packaging/references/black-lagoon/black-lagoon-logo.png` (logo only; drop the radio)

**Keep:** the teal-and-cream dripping "Black Lagoon" logo from the tin, the glossy black ooze.
**Drop:** the "Radio" word, the antenna, sound waves and sunset graphic.

**Prompt**
```prompt
Product render of a collectible display case holding living black goo, for an alien toy store, soft studio light on a dark slate seamless background. A clear-fronted case on a dark base with a hinged lid. Inside, glossy black goo with chrome-like highlights that shows faint slow ripples and soft constellation-like patterns, as if something intelligent were thinking beneath the surface. The teal-and-cream dripping "Black Lagoon" logo is on the case front. The goo is clearly visible from the front and sides. Small teal pinpoint glints only. An original alien design. No humans, no Earth animals, no real brands, characters or likenesses, no Esper Elfy logo.
```
**Avoid:** the word Radio, antenna and sound-wave graphics, eyes or faces that look like known characters, humans, Earth animals, real brand marks, watermarks.
**Output:** 3:2 landscape (1536 x 1024). No transparency.
**Goes to:** goo area, near the black goo trough: x -31.7 to -30.4, z 20.25 to 33.25, header "NIGHTSILK" at (-31, 0.84, 20.05), pool at (-31.07, 0, 34.3). Nothing placed yet; the case would sit beside the header.

## 25. Foamline, foam blaster

Status EXPLORE. Steven (Products #158-180): "Explore a foam blaster for the goo area. Use the rising foam in #169 as the visual reference. Crop the F badge from #170 and set the rest aside."

**Attach** (2)
- #169 `ST/astra/packaging/references/foamline/foamline-logo.png` (the rising foam stream)
- #170 `ST/astra/packaging/references/foamline/foamline-scene.png` (the F badge only; the scene has a worker and a real-looking spray rig)

**Keep:** the creamy rising foam ribbon and the bold F badge.
**Drop:** the spray-insulation wording, the worker, the industrial spray gun, the orange and white logo lettering.

**Prompt**
```prompt
Product render of a toy foam blaster for the goo area of an alien toy store, soft studio light on a clean seamless background. A chunky, rounded, playful blaster in cream and orange with a big translucent tank of lime foam on top, a wide nozzle and a pump handle. A thick ribbon of creamy foam rises and curls from the nozzle in a tall swirl, like the reference. On the side, a newly drawn bold "F" badge in a soft rounded shield. Kid-friendly, clear safety-scaled shapes, glossy plastic, tactile buttons. No word "insulation". An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** "Foamline" lettering, "spray insulation", a worker or any human, a realistic tool, real brand marks, watermarks.
**Output:** 3:2 landscape (1536 x 1024). The F badge alone: 1:1, transparent.
**Goes to:** goo area; not placed. Foamline stock rows are retired in the schedule (`applied/schedule.md`), so this is a new product.

---

# Curio

Where the curio goods go: Opal Atelier (A1), level 2, room x 26 to 40, z 23 to 35, floor y 12.08, scent row at z 24.9 to 26.1. Module `docs/plans/park/spring-arcade/art-curio.mjs`, group `curio1`.

## 26. Odd Orchid, new name and logo

Status READY. Steven (Products #107-147): "Keep the two characters. Explore placement near Velvet Chainsaw and fragrances. Choose a new name and revise the logo with GPT Image. Keep #125 as reference. The product is still open." Working name: **Odd Whorl** (alternates: Oddlace, Knit Nebula).

**Attach** (3)
- #124 `ST/astra/packaging/references/odd-orchid/odd-orchid-logo.png` (fuzzy lettering style)
- #123 `ST/neon/vendor-art/06-plush-nursery-fashion/odd-orchid-apparel/odd-orchid-apparel_master.jpg` (the two nonhuman characters)
- #125 `ST/astra/packaging/references/odd-orchid/odd-orchid-scene-apparel.png` (layout only; it shows two people)

**Keep:** the oversized fuzzy, puffy letters in pink, yellow, blue and purple with a four-lobed flower and a star, the pink portrait field, the two characters (teal friend with looped antennae, lilac friend with a gem-bubble helmet).
**Drop:** the name "Odd Orchid", the orchid flower, the two real-looking girls in #125.

**Prompt**
```prompt
Logo and department sign art for an alien apparel line, replacing "Odd Orchid" with the new working name "Odd Whorl". Keep the style of the reference: oversized soft, fuzzy, puffy-embroidered letters in pink, yellow, blue and purple on black, with a four-lobed bloom and a small gold star. The O becomes a spiral whorl. Add a rounded pink portrait field with the two original alien friends from the character reference: a teal friend with looped lit antennae and striped knitwear, and a lilac friend in a faceted gem-bubble helmet and a blue collared sweater with a cream heart cut-out. Tactile knit texture. Transparent background. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** the word Orchid or any orchid flower, human faces or girls, website nav, real brand marks, microtext, watermarks.
**Output:** 3:2 landscape (1536 x 1024), transparent background. Rerun the wordmark alone at 3:2.
**Goes to:** Odd Orchid plinth plate (reads "(new name)"), scent row x 31.2 to 33.0, z 24.9 to 26.1, between Bad Apple and Velvet Chainsaw. The knit-rail island A1/I (x 28.5 to 37.5, z 28.55 to 29.45) carries the sweater stock rows, which also need the new name.

## 27. Alien-girl product with a new name (not perfume)

Status EXPLORE, product open. Steven (Products #59-79): "Keep the alien girl as inspiration for a separate product. Explore a new name and a product other than perfume." Sunpogo is now the drink, so the name and product are new. The alien character carried over in the blockout is named Scarfling (a working name).

**Attach** (2)
- #74 `ST/astra/packaging/references/sunpogo/sunpogo-scene-mist.png` (colour and mood only; it shows a person and a perfume bottle)
- Studio #32 `ST/astra/studio/chatgpt/counter-club/08-sunpogo-portrait.png` (the alien character with a knit scarf)

**Keep:** the magenta, lime and indigo palette, the tactile knit scarf, the playful mood.
**Drop:** perfume, the Sunpogo name, the human woman, the website layout.

**Prompt**
```prompt
Concept sheet of four alternative products inspired by an original alien girl character, for an alien toy store, soft studio light on a clean seamless background. The character: a smiling pearly-teal alien with three big golden eyes and a chunky pink knit scarf. Four products, none of them perfume: a squishy scarf-buddy plush, a colour-changing mood pocket lamp, a pair of knit hair-clip charms, and a sticker-and-stamp kit. Each has its own invented working name on a small label (for example "Wooly Glow", "Mood Pebble"). Palette of hot magenta, lime and deep indigo. Tactile fabric, soft glow, simple friendly shapes. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** perfume bottles and atomisers, the Sunpogo name, a human girl or face, website nav, Earth animals, real brand marks, watermarks.
**Output:** 3:2 landscape (1536 x 1024). No transparency.
**Goes to:** nothing placed. The ledger holds it open. The Scarfling sculpture stands at (-9.6, 0, 14.7) near Star Post (`art-garden.mjs`).

---

# Sound

Where the sound goods go: Listening Room (L2), level 1 floor y 6, room x -19 to -7, z 60 to 80. Module `docs/plans/park/spring-arcade/art-sound.mjs`, group `sound1`.

Both tasks below are **WAITING** on Steven. His note: "I don't think that there is a second echo mix image. The drums signed Rift [transcript; the Opus review reads it as "stays RIFT"]. You know, I'm not sure about the echo drums. And I'm not sure about our other instruments either. Maybe discuss that with Claude Opus." The [Opus review](instruments-review.md) found that both lettering sets came from logos of local service businesses (a junk-removal company and an appliance-repair company), so the real-marks rule applies. Its recommendation (b) keeps the RIFT name and the Echo Mix card but redraws both. Run these only once Steven picks a direction. If he chooses to trim or cut instruments, the prompts below change or drop.

## 28. RIFT Echo Drums redraw (waiting on Steven)

Status WAITING. Studio #67: "Tentative candidate for development." Opus recommendation: "RIFT becomes three domed drums grown on one root or stone yoke, as if split from a geode. Skins are translucent leaf membranes, not hide. Keep the lime ripples and the amethyst centre. The RIFT wordmark is carved into the split stone with lime light in the crack. No chrome, pinheads or brush-script rail."

**Attach** (1)
- Studio #67 `ST/astra/studio/chatgpt/sound-garden/05-echo-drums.png` (three-pad silhouette only; the chrome lettering must go)

**Keep:** the name RIFT, three drum pads with the large amethyst-ringed centre pad, lime ripples.
**Drop:** the chrome chamfered lettering, the black rail with brush-script "ECHO DRUMS", the lime swoosh, the black void and scratched chrome.

**Prompt**
```prompt
Product render of an alien toy drum set named RIFT for a toy store listening room, soft studio light on a clean seamless background. Three domed drum pads grown on one split-stone yoke, as if cracked from a geode: a large centre pad with an amethyst rim, two smaller flanking pads. The skins are translucent leaf membranes with lime ripple rings, glowing softly from within. The word "RIFT" is carved into the face of the split stone with lime light seeping from the crack. Warm mid-grey stone and moss textures, soft round shapes, easy for a child to hit. Matte, no chrome, no brush-script. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** chrome or silver chamfered lettering, pinheads, brush-script second line, swooshes, hide or leather skins, a black void, humans, Earth animals, real brand marks, watermarks.
**Output:** 3:2 landscape (1536 x 1024). No transparency.
**Goes to:** RIFT hero station, plinth 1.5 x 0.9 at (-10.4, 6, 65.0), x -11.15 to -9.65, z 64.55 to 65.45, top y 6.65, 1.45 m west of the east run L2/E, facing south.

## 29. Echo Mix redraw (waiting on Steven)

Status WAITING. Studio #65: "Keep the packaging. Look for the alternate exploration." Steven now says there is no second image. Opus recommendation: "Keep the card, blister, wave shoulder and 'ECHO MIX'. Replace the deck with a palm-sized spiral shell and one dial. Show its snap socket matching a socket on RIFT and on the Pixel Pod."

**Attach** (1)
- Studio #65 `ST/astra/studio/chatgpt/sound-garden/03-echo-mix.png` (card, blister and wave shoulder only; the "Fix&Flow" wordmark and dial badge must go)

**Keep:** the charcoal hanging card, clear blister, die-cut sound-wave shoulder, the name "ECHO MIX".
**Drop:** the "Fix&Flow" wordmark, the dial badge with three cyan bars, the hose-fitting lead.

**Prompt**
```prompt
Retail packaging render of a toy sound add-on named ECHO MIX, soft studio light on a clean seamless background. Keep the format: a charcoal hanging card with a hang slot, a clear plastic blister, and a die-cut sound-wave shoulder glowing cobalt on the left and tangerine on the right, with "ECHO MIX" printed on the card. Inside the blister, a palm-sized spiral shell device in pearly lilac with one chunky dial and a small snap socket on its edge, plus a short soft lime cord. A second small socket shape is printed on the card, showing it snaps onto other toys. Simple, friendly and readable. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** "Fix&Flow" text, the dial badge, a hose-fitting or plumbing look, chrome lettering, humans, Earth animals, real brand marks, watermarks.
**Output:** 2:3 portrait (1024 x 1536). No transparency.
**Goes to:** Echo Mix hero station, plinth 1.1 x 0.8 at (-9.7, 6, 70.0), x -10.25 to -9.15, z 69.6 to 70.4, top y 6.8, 1.25 m east of island L2/I, facing south.

---

# Vehicles and workshop

Extra tasks found in the seat reports. The vehicles seat redrew each logo as a canvas plate and said "replace with finished art when it exists" (`applied/vehicles.md`, flag 6).

## 30. Dirt Angel, alien girl on a hover dirt bike

Status READY. Studio #133: "Rework around an alien girl riding a hover dirt bike. Reference the original logo and replace Earth-style wheels with VEYR-inspired pads." Vehicles #15: "Integrate the original logo more effectively in the next pass."

**Attach** (3)
- Studio #133 `ST/astra/studio/nb3/playsets/06-dirt-angel.jpg` (bike body, pink and chrome, number plate 14)
- Vehicles #15 `ST/astra/packaging/references/dirt-angel/dirt-angel-logo.png` (the winged "dirt Angel" lettering)
- Studio #128 `ST/astra/studio/nb3/playsets/01-veyr-scout.png` (hover pads and eye lights)

**Keep:** the long low chrome body, pink fenders and tail cowl, number plate 14, checker band, the winged logo.
**Drop:** the wheels and skis, any human rider, the desert as a real place.

**Prompt**
```prompt
Toy-store product render of a hover dirt bike with an original alien girl rider, soft studio light on a clean pale background. The rider: mint skin, two antennae with small star bulbs, two big dark glinting eyes, a pink helmet with a checker stripe, teal fin ears and a pink suit, leaning into the bars. The bike: long low chrome body, pink fenders and tail cowl, number plate "14" and a pink and black checker band, clear canopy. Replace the wheels with two inline hover pads, front and rear, with a pink rim and glow, in the style of a sleek hover vehicle with round lights. The winged "Dirt Angel" logo in pink bubble letters and chrome script across the base. An original alien design. No humans, no Earth animals, no real brands or marks, no Esper Elfy logo.
```
**Avoid:** wheels, skis, tyres, a human rider, real motorbike brand marks, Earth animals, microtext, watermarks.
**Output:** 3:2 landscape (1536 x 1024). Rerun the logo alone, transparent.
**Goes to:** R1 Cycles, Dirt Angel hover bike display centre (17.3, 74.0), footprint x 16.0 to 18.6, z 72.7 to 75.3, backdrop at x 15.5, z 72 to 76 (`art-vehicles.mjs`).

## 31. Mobile Mechanic, a more alien pod van

Status READY. Vehicles #43-45 and Studio #141: "Rethink both vehicles. Keep the #45 logo as the starting point for a more alien design." Studio #141: "Keep the opening truck side with equipment inside. Rework the little yellow part." Group with Bolt Crew.

**Attach** (3)
- Vehicles #43 `ST/astra/studio/nb3/playsets/14-mobile-mechanic.png` (opening side with equipment inside)
- Vehicles #44 `ST/astra/production/series/toys/mobile-mechanic-bench.png` (fold-out service bay)
- Vehicles #45 `ST/astra/packaging/references/mobile-mechanic/mobile-mechanic-logo.png` (logo lettering only; the van drawn there resembles a real branded van)

**Keep:** the raised roof lid, the interior of tools and drawers, the fold-out service bay deck with hazard stripes, the "Mobile Mechanic" wrench logo idea.
**Drop:** the real-looking van body and any real vehicle badges, the little yellow arm part as drawn.

**Prompt**
```prompt
Toy-store product render of an alien mobile-workshop vehicle, soft studio light on a clean grey seamless background. An original pod van: a wedge nose, a bubble canopy, fat round wheels with orange glow and a glowing underside, a tendril antenna and a wrench clipped to the cab. The side opens and the roof lid lifts to show a socket shelf, red drawers and tool lamps inside. A fold-out service bay deck with hazard stripes sits at the back, and a three-legged clamp holds a glowing lime orb. The logo "THE MOBILE MECHANIC" in ivory with a yellow outline and a small wrench. An original alien design. No humans, no Earth animals, no real brands, badges or marks, no Esper Elfy logo.
```
**Avoid:** a realistic van body, any car brand grille or badge, humans, hands, Earth animals, microtext, real brand marks, watermarks.
**Output:** 3:2 landscape (1536 x 1024). Logo alone: transparent.
**Goes to:** Understone S5, workshop display table 4 (z 64.40) on the east face of the west screen (x -3.9, z 60 to 69), table centre x -3.38; wordmark banner at x -3.83, z 62.75 to 66.05, y 2.38 to 3.48 (`art-workshop.mjs`).

---

# Not in this pack

Steven's review has other "refine" or "rename" notes where the blockout carries a finished form and no seat left a placeholder, so no prompt is written yet: Citralore logo (#9), Bloom Tonic bottle (#2), Moonmilk crescent vessel (#30), Cap Fizz mushroom label (#31), Licoria gel (#21), Zoomchews wrapper (#85-87), Void Snacks Nebula Beet bag (#84), Ravine Club and Packier pack art (#126-136), Wildflower Frequency scene (#149-150), Taffy Circuit plump lettering (Studio #66, Products #77-79) and the Plume Shard pins (#38). The Sapstone and Curlcrop prompts above are the exceptions where Steven asked for type to be redrawn. Ask Astra if any of these should be added. The names Fuzzwick, Emberbean, Swirlcrumb, Twinmoon Ridge, Tallymark Press and PETALSTACK come from the seat reports; Loamlight, Odd Whorl, Mossgate and Dewvalve are new working names in this pack.
