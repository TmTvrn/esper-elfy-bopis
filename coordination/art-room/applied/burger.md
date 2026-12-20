# Applied · Vegetarian burger place, Melt House and Jelly Milk (seat: burger)

Module: `docs/plans/park/spring-arcade/art-burger.mjs`. Rough blockout only (flat colours, primitives). Screenshots are in [burger/](burger/): each name has a `before-` and an `after-` version taken from the same camera on level 1 (the Loop).

Scope: Sky Canteen L4, `[-35.5,0,22,12]` at y 6, the "Sprout Riot • Plant burgers" visit set. Packaged food ("Pantry Row", plaza north of the room, x -26.2..-17.7, z 12.4..16.6) belongs to the products seat; nothing here is inside that box and everything built stays at z < 11.3.

## What was already there

Only layout pieces, no art: a solid 13.3 x 10.6 x 1.7 "Plant kitchen" block (x -35.5..-22.2), the 8 m `L4/W` menu wall (x -20.8..-20.2, z 2..10, faces east), the `L4/I` 2 m service table (x -15.45, z 8..10) and the `L4/E` kiosk (x -15.3, z 1.5). Before shots show a maroon block, one wall and a table. No menu boards, queue, kitchen or signs.

## Decisions

### Products #58, primary vegetarian burger counter (verdict: adopt, rebrand, retire #57)
- **New name, proposed:** PETALSTACK (plant burgers). Alternates if Steven prefers: Gladeburger, Sproutwich. It replaces the Secret Menu logo; no real mark is used. The venue is still "Sprout Riot" in the schedule (visit-foodline, `retail/sprout-riot-menu`); I treated PETALSTACK as the counter's brand and kept "Sprout Riot" as the visit name. **Flag for Steven:** should PETALSTACK also replace "Sprout Riot" everywhere, or sit under it?
- **Counter:** x -18.45..-17.55, z 5.7..10.3, face toward the queue (east). Ink-violet body, cream laminate top, lime/violet checkerboard band along the base (the splash page's checker strip), taped torn-paper stickers in hot pink, cream, cyan and lime ("ORDER HERE", "ZERO SUFFERING", "STACK IT UP", "PLANT POWERED"), two registers, a hero stack on a cake riser, and wrapped burgers under an orange heat-lamp rail.
- **The burger photograph, as a 3D object** (`burger()` in the module): heel, sauce, beet slice, leaf frill, black-bean patty, melted cheese with corner drips, second patty, portobello caps, onion strings, sauce crown, sesame bun. Used five ways: counter display (0.27 m radius), menu-board "polaroid" relief, sandwich board, and the large floating stack (below). The plant-like sauce is the lit pink crown with drips.
- **Alien girl sticker** ("Pip": periwinkle skin, two antenna bobbles, jelly topknot, big glossy eye, wink, tongue out) replaces the smiley. Stickers: counter face (-17.55, h 0.93, z 10.05), gantry wordmark, both ends of the street marquee. Built as `pip()`; the same character is the Jelly Milk portrait.
- **Overhead menu gantry** (faces east, h 3.05..4.3, x -17.93, z 5.9..10.25, hung from the ceiling on four rods): SIDES / PLANT BURGERS / DRINKS panels with prices, "polaroid" burger, PETALSTACK wordmark with offset pink shadow plate, crown tabs, hot-sauce bottle charm. Item names and prices follow the existing Sprout Riot cards (House Stack 6, Crunch Double 7, Twist Fries 3, Loaded Twists 4, Cloud Fizz 2, Blue Pop 2).
- **Street marquee** on the Loop side, x -34.3..-22.9, h 2.7..4.0, z 11.12, supported by two rods: wordmark with lime offset plate, "ZERO SUFFERING", "GROWN RIGHT HERE", alien stickers at both ends. A growers' strip on the block face (h 0.95): "PLANTS ONLY GROWN UP THERE PICKED GRILLED".
- **Floating stack:** the whole burger rebuilt in the air above the queue at (-16.75, h 3.45..4.7, z 7.9), exploded with 0.06 m gaps, radius 0.8, lit lime ring below, two rods to the ceiling. Clearance 3.45 m, which respects the 3.4 m aisle rule. This follows the Sky Canteen gallery note ("Look up. Sprout Riot has built the same stack on the ceiling").
- **Sandwich board:** PETALSTACK A-frame at the queue head (-16.9, z 11.2) with a mini stack.
- **Left behind:** all website interface (nav, login, ratings, "Explore near you"). Only the composition, graphics, burger and palette are carried.

### Melt House, Products #23-24 (verdict: logo approved as is; adapt #24 to a vertical menu, sandwich board, near Jelly Milk)
- **Counter:** x -18.45..-17.55, z 2.7..5.4, directly south of and touching the PETALSTACK counter (side by side), with a fin divider at z 5.55. Red body, cream top with scalloped trim, golden band, blue "SCOOPS THAT HIT HOME" plaque, yellow "FRESH DAILY" roundel, four lit-pastel dipping tubs and a scoop.
- **Vertical menu behind the counter** (x -20.155, z 3.3..4.8, h 0.7..3.9, on the L4/W wall): chocolate-brown header, red field, mustard blobs, cream wave, teal photo panel with the cone, three rows (Melt Cup Cloud / Vanilla / Berry, 4 each) and the blue plaque. The logo plate is the cloud-shaped cream badge with the cherry, wordmark and red "ICE CREAM" strip (a stand-in for the approved #23 artwork; swap the final logo in when a textured quad is available).
- **Subtle cone change:** the waffle cone is faceted (8 sides) and wears a teal paper cuff. The scoops, chocolate drizzle and cherry stay recognisable. Five cones stand in a rack on the counter.
- **Sandwich board:** MELT HOUSE A-frame at (-15.75, z 3.2).

### Jelly Milk, Studio #85 and Products #18-20 (verdict: dessert on this menu; café ad with alien girl; salvage #20 graphics; distinct from the blue drink)
- **Counter:** x -18.45..-17.55, z 0.9..2.5, touching Melt House at the south end. Pink body, lilac sign, bubble row, and a brass-framed chilled case with three shelves: pink jelly-milk cups with lilac lids and straws, ruby gummies (red cubes with lit cores), and flans with red jam on a golden-caramel base.
- **Ad panel** (x -20.145, z 0.95..2.45, h 1.4..3.7 on an ink extension of the wall): the alien girl as a portrait in a cream arch holding a cup, glossy pink "JELLY MILK" lettering, "SOFT SIDE OF JOY", a ruby gummy and a flan with red jam. Salvaged from #20: the lettering style, gummy and pudding cup, the pink/yellow/purple blob colours. Dropped: the couple, the website nav and "Find us" button, the cherry and strawberry.
- Colours are pink/lilac/ruby. The blue drink (Blue Pop) keeps cyan, so the two cannot be confused in grayscale (pink reads mid grey, cyan lighter).
- **Sandwich board:** JELLY MILK A-frame at (-15.75, z 5.2).

### The space
- **Queue:** lane x -17.4..-16.3 inside the room, floor runner in lime/violet checks, pink-rope stanchions at x -16.3 every 1.6 m. The head of the line is at z 10.9 and the foot at z 0.9, so the line never reaches the Loop (z 12+) or the Pantry Row box. Guests flow north to south past all three counters.
- **Order:** counter registers plus the `L4/E` kiosk (x -15.3, z 1.5), which gets an "ORDER HERE" header and a lit cyan tablet face toward the lane.
- **Pickup, separate from ordering:** the `L4/I` table (x -15.45..-14.55, z 8..10) at the north end, east of the lane. Gantry with PICKUP header, lit orange ready lights, numbered paper bags and a green ready lamp. It is not on the path from the order point.
- **View of the dining seats:** counters, queue and pickup all face east, open to Canopy dining (x > -13.5). A double-sided "NOW SERVING" board at (-14.1, h 2.4, z 9) can be read from the tables. Nothing taller than 1.2 m stands between the lane and the dining edge except the two kiosk/pickup posts.
- **Through route:** the Loop passes north of the room and Canopy dining is open at x -13.5, so the NE corner (x -16.3..-13.5, z 10..12) stays empty.
- **Visible kitchen and where the food comes from** (guide §15 and the zero-suffering rule):
  - *The line* sits against the east face of the L4/W wall (x -20.15..-19.0) and is visible over the counter: griddle with eight patties, two fryers with twisted fries, assembly table with five colour-coded tubs, a lit ticket rail with order slips, a heat-lamp pass rail with wrapped burgers, and a steel hood (h 2.25..2.7) with a lit lip and flue.
  - *The Source Garden* is on the roof of the solid Plant kitchen block: six lit grow towers with tiered leaf beds, canopy frame, planter beds along the Loop edge and the dining edge, and a lit-green glass chute from the nearest tower into the kitchen hood. A guest sees what grows, where it enters, and where it is cooked.
  - No animal products appear anywhere; "ZERO SUFFERING", "PLANTS ONLY" and "GROWN RIGHT HERE" are on the marquee, the counter and the block face.
- **Guide §12 night:** the `night1` group holds two warm floor pools; signs, tickets, heat lamps, the stack ring, the pass rail, the kiosk tablet and the ready lights are lit, so the area reads as a landmark layered over the base light.
- **Guide §7 palette:** the dominant family stays the room's own cream, plum-rose and teal (the L4 palette); the splash colours (ink, lime, hot pink, cyan) are the 10 % accent, confined to boards, stickers and the stack.

## Uncertain, for Steven
1. **Name:** PETALSTACK is my proposal. Does it replace "Sprout Riot" or sit under it?
2. **Layout conflict:** the solid 1.7 m Plant kitchen block and the menu wall are layout pieces I cannot move from this seat. The kitchen line works around them (it uses the wall as the back-bar), but the block's own 13 m of floor is unusable as a kitchen. If Steven wants the cooks fully visible from the dining side, `layout.json` should replace `prep` with open kitchen space.
3. **Products seat positions:** the coordinator's suggested spots (Melt House at (-20.5, 11.05), Jelly Milk cart at (-19.1, 11.3)) would put the Melt House on the north edge and beyond the end of the L4/W wall. I kept all three counters in a single line along the wall so Melt House sits side by side with the burger counter and Jelly Milk next to it. Easy to move.
4. **#23 logo:** blockout uses a cream cloud plate and lettering, not the actual artwork.
5. Cards already on the L4/W wall (rings, Moonmilk, Six Spoons) are partly hidden behind the kitchen line and the Melt House board; the products seat owns those.

## Before / after shots

| View | Before | After |
|---|---|---|
| Plan, level 1 | [before](burger/before-plan.jpg) | [after](burger/after-plan.jpg) |
| From the dining tables | [before](burger/before-dining.jpg) | [after](burger/after-dining.jpg) |
| Kitchen line and counter | [before](burger/before-line.jpg) | [after](burger/after-line.jpg) |
| Floating stack and queue | [before](burger/before-stack.jpg) | [after](burger/after-stack.jpg) |
| Melt House | [before](burger/before-melt.jpg) | [after](burger/after-melt.jpg) |
| Jelly Milk | [before](burger/before-jelly.jpg) | [after](burger/after-jelly.jpg) |
| Pickup and Now Serving | [before](burger/before-pickup.jpg) | [after](burger/after-pickup.jpg) |
| Street marquee from the Loop | [before](burger/before-marquee.jpg) | [after](burger/after-marquee.jpg) |
| Whole front from the east Loop | [before](burger/before-marqueeFar.jpg) | [after](burger/after-marqueeFar.jpg) |
| Night, from the dining tables | [before](burger/before-night.jpg) | [after](burger/after-night.jpg) |
