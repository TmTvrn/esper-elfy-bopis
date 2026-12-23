# Files in park/

Everything here is drawn from code. A model is built once with [kit.mjs](kit.mjs) and placed by the plan, [layout.json](../layout.json). Coordinates are metres: x east, z north, y up; the front door is at 0, 0.

- **Change what stands where** in the plan files one folder up, then run `python3 -B plan.py && python3 -B verify.py`.
- **Add a prop** with `define(name, draw)` and place it from the plan or with `place(...)`.
- **Make it move** with `every(fn)` from [clock.mjs](clock.mjs). At time 0 it stands in its still pose, so test pictures match.
- **On the hour**, `since(x, z)` from [turn.mjs](turn.mjs) gives the seconds since the wave from the spring passed that spot.
- `figures.bin.mjs`, `minis.bin.mjs`, `fill.json`, `fill-skip.json` and the `.webp` files are written by the tools at the end.

## Whole park

The parts every land uses.

| File | |
|---|---|
| [allergens.mjs](allergens.mjs) | Six small characters, one for each thing people need to know about in food. |
| [figures.mjs](figures.mjs) | Modelled characters as kit props, and the stands and cases they are shown on. |
| [fill.mjs](fill.mjs) | Shelves full of products. fittings.shelve() hands each run its frame: every face is drawn as a printed pack, and runs named in fill.json get boards, a price rail and display duplicates. |
| [kit.mjs](kit.mjs) | Prop kit. A model is built once from primitives with colours in its vertices, then instanced wherever the plan asks for it. |
| [lands.mjs](lands.mjs) | One style sheet for every street in the park. |
| [lettering.mjs](lettering.mjs) | Fredoka, Copyright 2016 The Fredoka Project Authors, SIL Open Font License 1.1 (Fredoka-OFL.md beside this file). |
| [packs.mjs](packs.mjs) | Twenty-six pack shapes for the shelf fill, plus the dim carton that stands behind a front pack. |
| [pantry.mjs](pantry.mjs) | Shelves for the online lines that have no plan run, in present-plan metres. |
| [people.mjs](people.mjs) | The crowd. Seven small travellers, each as an adult and a child, plus the same folk in crew uniform. |
| [places.mjs](places.mjs) | One name per place, and one list of the things people look for, for the wall boards and the page's map alike. |
| [props-a.mjs](props-a.mjs) | Street furniture for tide, star, pipe, dig, yard, crew and under. |
| [props-b.mjs](props-b.mjs) | Street furniture, set B: market, clock, collect, midway, paper, cloud, orchard. |
| [props-crew.mjs](props-crew.mjs) | The back of house: warehouse, moving goods, dock, orders and crew life. |
| [props-out.mjs](props-out.mjs) | The outdoors: the mountain's rock, its planting, the grounds furniture and the drive-up bays. |
| [props-use.mjs](props-use.mjs) | The things people rely on. Part 1 keeps one ivory body in every land so guests know it at once; the crest on top and the trim change with the land. |
| [rock.mjs](rock.mjs) | Cut rock in tilted layers, for the giant, the gate and the ridge. |
| [seedling.mjs](seedling.mjs) | One plant grows up through the building (guide: the seedling). |
| [signage.mjs](signage.mjs) | Every word in the park. Letters live on shared canvas pages, frames are kit parts in each land's own shape, and finishSigns() merges both, so hundreds of signs cost a few draw calls per level. |
| [streets.mjs](streets.mjs) | Everything between the rooms: floors, ceilings, walls, lift towers, gates, rails, lamps, seats, bins, signs and people. |
| [surfaces.mjs](surfaces.mjs) | Street surfaces: polished paving, inlays, water lines and a themed ceiling for every land. |
| [walls.mjs](walls.mjs) | Walls, service cores, land gates and floor edges. |
| [washroom.mjs](washroom.mjs) | The outer walls of the washroom cubicles, on all three guest floors (atlas/pond.md, detail B: the pearl trail). |
| [water.mjs](water.mjs) | All moving liquid in the park: guide streams, pools, the spring, waterfalls and goo. |
| [wayline.mjs](wayline.mjs) | The brass line carries on upstairs: up the spring ramp here, and round the two rings as plan routes (plan_loop, plan_attic). |

## Light, sky and picture

| File | |
|---|---|
| [air.mjs](air.mjs) | What floats in the air of each land (guide, layer 7: mist, dust, pollen, fireflies). |
| [finale.mjs](finale.mjs) | The evening show: fireworks over the roof when the park closes, three quarters of a minute long. |
| [hills.mjs](hills.mjs) | The country round the bay: banded islands standing in the far water, the ridge the western roads tunnel through, and a viaduct. |
| [lens.mjs](lens.mjs) | What the eye adds. The scene is drawn once into a wide-range picture, then: contact soft dark where things meet, from the depth picture (half size) gloss polished floors mirror the room above them, sh |
| [light.mjs](light.mjs) | Light for the whole mountain, worked out from what stands in it. |
| [power.mjs](power.mjs) | Department power (environment-art.md, "One rig, independently controlled rooms"). |
| [shelflight.mjs](shelflight.mjs) | Shelf light without a single lamp: a warm strip under every shelf edge, a pale back panel that is brightest just under it, and the small printed cards on the shelves. |
| [sky.mjs](sky.mjs) | The sky over the park through one whole day. |
| [tune.mjs](tune.mjs) | Keeps the picture smooth on slower machines. |
| [turn.mjs](turn.mjs) | The Turn of the Tide: the park's hourly moment. |
| [worn.mjs](worn.mjs) | The worn floor. park/worn.py works out where feet go and saves one small picture; the floor shader in light.mjs reads it. |

## Movement, sound and touch

| File | |
|---|---|
| [clock.mjs](clock.mjs) | One clock for everything that moves. |
| [dusk.mjs](dusk.mjs) | What comes out after dark: each land keeps one small thing of its own that moves, gathered round its own lamps. |
| [hosts.mjs](hosts.mjs) | A host in each land that had none, doing that land's own job. |
| [hour.mjs](hour.mjs) | What RAIL and the car park do when the Turn of the Tide reaches them: moon lamps light in a row, the departure flaps turn over, the row posts nod and their kites jump. |
| [march.mjs](march.mjs) | The Lantern March: a small parade out of the crew lane, once round the Loop ring above the spring, and home again. |
| [motion.mjs](motion.mjs) | The crowd on the move. Walkers stroll along street paths in the people.mjs figures: one instanced model per people, with the legs, arms and head driven in the shader, so a planted foot stays put and nothing is swapped between frames. |
| [moves-machines.mjs](moves-machines.mjs) | The machines people came to see. |
| [moves-small.mjs](moves-small.mjs) | The many small things: leaves stir and the boards on rods swing a little. |
| [moves-spring.mjs](moves-spring.mjs) | The Spring's small extras. park/tide-motion.mjs already breathes and rocks the Tidekeeper; this adds its blink, the bob of each boat and, every few minutes, one more boat rising out of the pool. |
| [moves-work.mjs](moves-work.mjs) | The working park: what goes on behind the show. |
| [moves.mjs](moves.mjs) | The park's movers. Everything runs off the one clock in clock.mjs, and at t = 0 stands in the pose the still scene had. |
| [rig.mjs](rig.mjs) | Takes finished, static geometry out of the park and hands it to a mover, so no module has to be edited for it to move. |
| [sound.mjs](sound.mjs) | The park's sound (guide §13): a bed for every land, sounds that come from a place, and the job game's cues. |
| [tide-motion.mjs](tide-motion.mjs) | The Tidekeeper breathes, looks about and rocks its boats. |
| [touch.mjs](touch.mjs) | The little things answer. While you walk, the nearest touchable thing ahead offers one action: E, or a tap. |

## Spring and mountain

| File | |
|---|---|
| [falls.mjs](falls.mjs) | What frames the spring: the Falls table on the Loop with its little viaduct, and the lit display arches at the root columns. |
| [hub.mjs](hub.mjs) | The open spring, all three floors: Tidekeeper with a body of rising water, the gift boat in its palm, five boats that ride a ring of water, the pool with its seat rim, the ramp, the root columns and the gallery edges. |
| [line.mjs](line.mjs) | The Night Circuit's beam and what holds it up: one swept girder with running lights, and reed columns beneath it. |
| [mountain.mjs](mountain.mjs) | The mountain the store grew inside: one terraced strata mesh, with the kit's crags, vines and planting set into it. |
| [roofs.mjs](roofs.mjs) | The old working roof, north of the Orchard station. |

## Station, south and west

| File | |
|---|---|
| [front-acts.mjs](front-acts.mjs) | What happens in the front lands when the Turn of the Tide passes: the sorting drum races and parcels rush the tubes, the lockers blink a pattern, the goo face gulps, and the Little Lagoon glows from below. |
| [front-aid.mjs](front-aid.mjs) | First aid: a small warm room where a frightened child calms down. |
| [front-care.mjs](front-care.mjs) | The care court: fronts for First aid and the Calm room, and the meeting star that everyone can find. |
| [front-drive.mjs](front-drive.mjs) | Drive Up, the guest's side: a call post at every bay, three hover cars being loaded, a window over the waiting bench where the parcels go by, and an arch that shows the way out. |
| [front-far.mjs](front-far.mjs) | What you walk towards in Pipe Row: the great clean-water gauge on the lift housing, tall on the Lagoon side and a second dial over the filter wheel. |
| [front-figures.mjs](front-figures.mjs) | Name plates on the stands of the figures in the Sluice and the Lagoon, read back from where the plan put them. |
| [front-glass.mjs](front-glass.mjs) | Road front on level 0: shop windows between the facade columns, toys standing in them, and the pay doors. |
| [front-keel.mjs](front-keel.mjs) | The way in. Guests walk under the hull of the sixth boat, lying in its cradle: stern over the door, planks lapping down to the keel overhead, cradle ribs with lanterns on both sides, and the prow leaning out over the spring court. |
| [front-lagoon.mjs](front-lagoon.mjs) | North wall of the Agate Lagoon paint shop: a mural of the lagoon at sunrise, drips running down to the skirting, brush marks at the ends, and a last patch that is only drawn, with the ladder still in front of it. |
| [front-out.mjs](front-out.mjs) | Outside the south front: the paved way from the pay doors to the cars, its crossing over the fire lane, and real water in the channel that runs in through the entrance arches. |
| [front-pickup.mjs](front-pickup.mjs) | The Pickup counter, seen by a guest: a rail and a number to wait by, a bench, a table to try things on, a low ledge for small guests, a bell to call with; on top the card, stickers and ribbon; behind it an alcove for each size of order. |
| [front-pipe.mjs](front-pipe.mjs) | Pipe Row and the Lagoon: the settling run, the filter wheel that turns, and the pool of clean water. |
| [front-post.mjs](front-post.mjs) | The Post Office and Collect: the self-pay ring, the helper's post, the send-home desk, the guest care hatch, wall bodies. |
| [front-rock.mjs](front-rock.mjs) | Life on the plain rock beside the doors: a thin spring down the cliff at the east end of the front, and a crystal seam in each of the two standing stones of the geode gate. |
| [front-stairs.mjs](front-stairs.mjs) | South-east stair hall: the lobby between the Rail side, the Pond and the stair (x 35.5 to 39.9, z 9 to 12.4), and the stairwell behind its door (z 0 to 9). |
| [front-store.mjs](front-store.mjs) | Corners that people only reach by looking: the lost and found store behind Guest care, the end wall of the Goo Sluice, and the frosted window that closes the Pond's wash hall from the road. |
| [land-front.mjs](land-front.mjs) | Station from the front door to the spring: the Keel, the Post Office, guest care, Pipe Row, the Lagoon: everything modelled new for the present plan. |

## Station, north and east

| File | |
|---|---|
| [land-north.mjs](land-north.mjs) | Station north of the spring and east of x 13: the north departments, Tumble Yard, Skyway, the Rail door: everything modelled new for the present plan. |
| [north-canyon.mjs](north-canyon.mjs) | The canyon hall over Skiff Works, Cycles, Crawler Canyon and the east half of the Switchyard: rock vault with open skylights, layered cliff wall to the east, two natural arches across the lane, pennants and rock planting. |
| [north-climbers.mjs](north-climbers.mjs) | Two small friends on the climbing hill of the Tumble Yard. |
| [north-extras.mjs](north-extras.mjs) | Things to stop at in the north-east: the moon photo spot, the pin cart, a loot wagon by the exit, a nest on the canyon ledge, and the painted back of the skiff rack. |
| [north-far.mjs](north-far.mjs) | The big things you see first from a doorway, and what the evening does to them: the signal bridge of the Switchyard, the folded mountain of the Ink Arcade, the hill and the low moon of Tumble Yard, the race loop of Crawler Canyon. |
| [north-games.mjs](north-games.mjs) | Game Night: a six-sided table under a lamp crown, a wall of puzzle pieces, and the dice that keep the door. |
| [north-gate.mjs](north-gate.mjs) | East Gate: the claim desk and its hatch, two staffed tills, two pay posts and the arch out to the Rail. |
| [north-ink.mjs](north-ink.mjs) | Ink Arcade: a press as tall as the room, its ribbon of folded paper, a mountain cut from paper and the spirit that paints it. |
| [north-lean.mjs](north-lean.mjs) | The northern builds, drawn with fewer triangles where nobody can tell from three metres: thin rods get four sides, small blocks lose their cut edges, thin hoops three sides and beads eight faces. |
| [north-marks.mjs](north-marks.mjs) | Three lands you know from a postage stamp, by one large shape each: a drop of ink caught on a paper moon (Ink Arcade), a game piece as tall as the room that leans over the table to throw (Game Night), |
| [north-relief.mjs](north-relief.mjs) | The last blank walls of the north: the freight yard by night above the Relay steps, the enamel line map in the lift passage, three lit boxes in the cliff of Crawler Canyon, and the marks that feet leave. |
| [north-rooms.mjs](north-rooms.mjs) | Walls that used to be blank: the wheel bench in Crawler Canyon, the departures wall of Relay Works, the lit passage by the freight lift, and the big wheel at the back of Cycles. |
| [north-survey.mjs](north-survey.mjs) | The dig crew's survey of the sleeping machine in Understone, drawn life size on six dark boards across from the real one. |
| [north-tumble.mjs](north-tumble.mjs) | Tumble Yard: padded floor of big stitched cells, low walls, the keystone arch and its keeper. |
| [north-turn.mjs](north-turn.mjs) | What the northern lands do when the wave from the spring passes them: one act each, 8 to 14 seconds, then back to work. |
| [north-under.mjs](north-under.mjs) | Understone: a giant mech asleep along the back wall. |
| [north-walls.mjs](north-walls.mjs) | Room sides of the kit walls: the kit dresses only the street face, so each shop here gets its own inner skin. |
| [north-yard.mjs](north-yard.mjs) | The Switchyard: the robot arch of Relay Works, the turntable court with its engine, and the tower clock. |

## The Loop

| File | |
|---|---|
| [chime.mjs](chime.mjs) | The chime post of the Clock Garden. |
| [land-loop.mjs](land-loop.mjs) | Level 1, the Loop, and the Grin hall: everything modelled new for the present plan. |
| [loop-aloft.mjs](loop-aloft.mjs) | One thing to look up at in each land: melon balloons sailing down the Canopy Market, a brass orrery over the wind-up table, a ring of surprise capsules at the gate of the Collectors' Quarter, and a sleepy moon on a swing over the Showground. |
| [loop-cove.mjs](loop-cove.mjs) | Hushed Cove: a low room by the goo portholes. |
| [loop-crew.mjs](loop-crew.mjs) | Where the crew spends a break: the games room, the tea kitchen, and three corners off the Underway streets. |
| [loop-ear.mjs](loop-ear.mjs) | The Listening Room's ceiling listens: ripples run out from the lamp over the Pulse Garden, felt shells ride on them and grow on the way, and at the north end a great ear trumpet hangs with its mouth towards the harp. |
| [loop-foyer.mjs](loop-foyer.mjs) | The Grin's foyer on the Clockwork Garden walk (ticket desk under the sign, three playbills, a coat rail), and brass telescopes at the rails. |
| [loop-front.mjs](loop-front.mjs) | The Listening Room's front on the street: a bowed marquee with a sunburst of record grooves, a scalloped border with lamps, tied curtains, padded side walls with framed discs, and footlights sunk flush in the floor. |
| [loop-gate.mjs](loop-gate.mjs) | Sky Gate: the Loop's front door for everyone who comes by train. |
| [loop-grin.mjs](loop-grin.mjs) | The Grin hall, level G: lift doors that open into the house, a padded wall round the seats, lamps along the aisles, lit ways out and the lamp that stays burning on the empty stage. |
| [loop-hour.mjs](loop-hour.mjs) | The Loop on the hour, and the works that carry it: the Strike over the benches of Clockwork Row (a lit dial, a gallery and five jacks that walk round when the wave arrives), the marble run along the s |
| [loop-kit.mjs](loop-kit.mjs) | Helpers shared by the Loop's files: one-draw hero models, moving and repeated models, shopfront friezes and wall linings. |
| [loop-kitchen.mjs](loop-kitchen.mjs) | The Open Oven: the Canteen bakes behind a big street window on the Canopy Market. |
| [loop-lived.mjs](loop-lived.mjs) | Signs of use on the Loop: floors worn where people turn and queue, things left behind, a mender's bench, a lost-property rail, drawings pinned up by children, a height post with its marks, and a coat on a theatre seat. |
| [loop-memory.mjs](loop-memory.mjs) | What the show remembers, on the three bare walls backstage of Grin: a hundred nights of bills pasted over each other at the street end, the cast's height chart opposite the costumes, and the back of the great moon flat at the north end. |
| [loop-movement.mjs](loop-movement.mjs) | The Glass Movement: the inside of the garden's own clock behind an arched window, on the end wall beside the northwest stairs. |
| [loop-one.mjs](loop-one.mjs) | The Loop's own way of drawing: everything still is gathered by quarter, everything that moves shares one mesh per material, and the acts on the hour read their time here. |
| [loop-parade.mjs](loop-parade.mjs) | Cast Parade: the cast marches behind the long south window, stage by stage, toward a sun that never sets. |
| [loop-puppets.mjs](loop-puppets.mjs) | The puppet stage by the south-east stair plays The Moon Who Lost Her Hat, a one-minute show for three puppets of our own: Lady Crescent, Bramble (all eyes and tufts) and the Gulp, who has the hat. |
| [loop-rooms.mjs](loop-rooms.mjs) | The Loop's smaller places: portholes in the Goo Sluice, the wind-up table on Clockwork Row, the Figure Nook, the stage crew's room behind the band, and the closed-up slot behind the Canteen. |
| [loop-show.mjs](loop-show.mjs) | The Midway's islands: a swing carousel of toy boats, two back-to-back throwing stalls, a sweet cart, a double row of games, curved benches before the band and high tables beside them. |
| [loop-tessel.mjs](loop-tessel.mjs) | Tessel Morrow at the way out of the Grin: a lit window at the end of the exit lock. |
| [loop-tour.mjs](loop-tour.mjs) | The Grin on tour: a painted canvas in relief along the north edge of the Showground, lit from below, with two torn openings where the canyon rock shows. |
| [minis-src.mjs](minis-src.mjs) | The street-size Drizzle Bead, opened up again so minis-bake.mjs can thin it to shelf size. |

## The Attic

| File | |
|---|---|
| [attic-acts.mjs](attic-acts.mjs) | What each Attic land and the Tidekeeper do when the Turn of the Tide passes. |
| [attic-cast.mjs](attic-cast.mjs) | The keepers of two Attic shops and their floors: the conductor of the Crystal Choir with the floor that answers a step, and the six-armed weaver of the Opal Atelier. |
| [attic-cloud.mjs](attic-cloud.mjs) | Cloud Garden's own new places: the Quiet garden, the moon arch into the Cloud Room, and the paper lanterns and houses of Paper Lane. |
| [attic-corners.mjs](attic-corners.mjs) | Walls between the big rooms of the Attic. |
| [attic-evening.mjs](attic-evening.mjs) | One great lamp for each Attic land, large enough to be read from the other side of the spring: a sleeping moon for the Cloud Garden, a folded lantern dragonet for Paper Lane, an open blossom for the Orchard Trail. |
| [attic-eye.mjs](attic-eye.mjs) | The ceiling over the spring: twelve painted petals round the glass eye, open to the sky, washed by brass bowls hung below. |
| [attic-fronts.mjs](attic-fronts.mjs) | The shop fronts of the Attic: each one is a different open portal, so a guest can tell the shops apart by shape alone. |
| [attic-geode.mjs](attic-geode.mjs) | The front door of the Crystal Choir: one stone the height of two guests, split down the middle. |
| [attic-lean.mjs](attic-lean.mjs) | Keeps the spring and the top floor light. |
| [attic-lived.mjs](attic-lived.mjs) | Small signs of who uses the Attic: a folding table on Paper Lane, slippers and a book by a nap pod, a mended quilt, scuffed boards. |
| [attic-orchard.mjs](attic-orchard.mjs) | The orchard's own walls: bark cladding with nest boxes above the east windows, and the little root theatre on the ring side of the tree station. |
| [attic-runway.mjs](attic-runway.mjs) | The Atelier runway: eight dresses come out of a curtained gate, ride a slow belt round a folding mirror and go back in. |
| [attic-trail.mjs](attic-trail.mjs) | Orchard Trail, the outdoor land of the Attic: a rock gate, the stone giant that holds a small mountain, a cooled lava path, the camp under Twinmoon Ridge and the lookout over the train. |
| [attic-walls.mjs](attic-walls.mjs) | Walls of the Attic that used to be bare: the quilted Cloud Room, the trailhead by the east stairs, the platform's departures wall, the night niche under the crystal pipes, the back of the Paper Lane map, and wear where people lean. |
| [land-attic.mjs](land-attic.mjs) | Level 2, the Attic: everything modelled new for the present plan. |

## Crew side and Underway

| File | |
|---|---|
| [crew-backs.mjs](crew-backs.mjs) | The backs of things. Walls and cupboard ends that a crew member passes every day and that used to be blank: what gets pinned up, hung up and grown there. |
| [crew-boards.mjs](crew-boards.mjs) | What the crew boards say. Each prop has a blank panel; this file writes on it: live orders, aisle letters, temperatures. |
| [crew-clear.mjs](crew-clear.mjs) | Cart ways. The first plan's furniture is drawn from its own files, and some of it stands where the park plan now has a door, an aisle or a lift. |
| [crew-doors.mjs](crew-doors.mjs) | The line between shop and crew side. |
| [crew-front.mjs](crew-front.mjs) | The south front of the crew wing, beside the arrival road. |
| [crew-garden.mjs](crew-garden.mjs) | Roof garden: a winding stone walk, raised beds with real planting, vines and lamps on the pergola, and a round lookout at the south end where the crew can see the whole car park, the harbour and the train line. |
| [crew-hall.mjs](crew-hall.mjs) | The dock hall as a room. A sorting wheel twelve metres above the clean racks turns all day: one basket for every land. |
| [crew-hour.mjs](crew-hour.mjs) | On the hour. When the wave of the Turn passes, each crew corner does one thing of its own: the pump whistle blows and the tanks boil up, the dock lamp turns, the mountain on the garden wall yawns, the shift clocks flip. |
| [crew-lanes.mjs](crew-lanes.mjs) | The pick face of stock control. |
| [crew-laundry.mjs](crew-laundry.mjs) | The laundry below the crew wing. |
| [crew-pack.mjs](crew-pack.mjs) | The pack room. Three benches at hand height, each with paper, tape, labels, a scale and a parcel chute; tubes carry the finished parcels over the room to the ready shelves beside the gate, where every order has a numbered place. |
| [crew-plant.mjs](crew-plant.mjs) | Plant gallery: the works under the Goo Sluice, behind a long shop window on Tide Way. |
| [crew-power.mjs](crew-power.mjs) | The all-lands board: one lever for every land, laid out under a painted mountain. |
| [crew-rest.mjs](crew-rest.mjs) | The quiet end of the crew side: a linen closet between the kitchen and the pods, a shut door in the arch, daylight by the crew lift, and the name of the land over every staff door, on the side the crew see. |
| [crew-rooms.mjs](crew-rooms.mjs) | The rooms and street ends nobody had dressed: backstage of Grin, the fire pump room, the east street downstairs, the shore where the tide runs out, the portholes of the lagoon plant and the backs of the dock lifts. |
| [crew-show.mjs](crew-show.mjs) | Show control: one wall that shows the whole day, and the desk where somebody gives the go. |
| [crew-stock.mjs](crew-stock.mjs) | The stock racks hold the real goods: every open case in Stock control and on the dock's clean racks is filled with one product from the shelves upstairs, so a crew member can find by eye what a guest has ordered. |
| [crew-street.mjs](crew-street.mjs) | Works Street and Seed Spur: one thing to remember every twenty metres, tied to what is upstairs at that point. |
| [crew-top.mjs](crew-top.mjs) | The freight dock from above. The train runs past it at roof height, so its tops are part of the ride: painted berth numbers on the canopy, a mossy low roof under the rail, a ring-toss court beside the hatch and a hoarding the crew painted for guests. |
| [crew-under.mjs](crew-under.mjs) | Pictures for the Underway. Every lift down here has a round picture on a post that says where it comes up, big enough to steer by from the far end of the street. |
| [crew-wardrobe.mjs](crew-wardrobe.mjs) | The costume wall at the end of the rehearsal hall: four bulb-lit alcoves with a whole character waiting in each, a mirror between them, drawers below and hats on top. |
| [crew-welcome.mjs](crew-welcome.mjs) | The plain faces along a shift: the clock-in porch, the base desk at Drive Up, the receiving counters, the backs of the wardrobe screens and the wash-room wall. |
| [crew-workshop.mjs](crew-workshop.mjs) | The workshop below the crew wing: where the park gets mended. |
| [crew-yard.mjs](crew-yard.mjs) | The waste yard behind the dock hall: a walled court with a compactor, a baler and six sorting chutes under one low roof. |
| [land-crew.mjs](land-crew.mjs) | Crew side, roof garden, Underway, freight dock and Drive Up: what the kit does not already draw. |

## Outdoors

| File | |
|---|---|
| [carpark.mjs](carpark.mjs) | The car park and the road west of it: kerbs, hedges, the covered walk to the arch, row posts, planting and parked pods. |
| [folk.mjs](folk.mjs) | Small stories out of doors: somebody unloading, somebody lost, a balloon, old friends on a bench, a gardener, a crew member at a bin. |
| [geode.mjs](geode.mjs) | The gate between the lake walk and the doors is a geode cut in two. |
| [lake.mjs](lake.mjs) | On and around the lake: the two rides, the pier and its sky ferry, the beach, the lookout, and places to sit and watch. |
| [lakelife.mjs](lakelife.mjs) | Who lives on the lake, and the small things people leave along it. |
| [land-out.mjs](land-out.mjs) | Outdoors: the mountain front, plaza, parking, Drive Up, pond and tram: everything modelled new for the present plan. |
| [palace.mjs](palace.mjs) | The outside of the building, seen from the road, the Rail and the gardens: the great door with its stone fan and two toy statues, one crest for every land over the shop windows, the station front on t |
| [paths.mjs](paths.mjs) | The park's own paving, laid where people go: flags in three warm tones between violet kerb stones, with low lamps. |
| [rail.mjs](rail.mjs) | The Rail station and its two garden terraces, x 40..68, z 0..55. |
| [shelfwalk.mjs](shelfwalk.mjs) | The front cliff above the top floor. |
| [shore.mjs](shore.mjs) | The land around the store: rolling meadow, the lake and its shore, the beach, and the stream that falls off the summit. |
| [spiral.mjs](spiral.mjs) | The Spiral Garden on the front lawn: flower bands that wind like the Tidekeeper's water round a gravel walk, with a small pavilion at the eye. |

## How the page works

| File | |
|---|---|
| [fast.mjs](fast.mjs) | "Fast picture": one plain setting for slower machines. |
| [film.mjs](film.mjs) | The tour: the park as a film of about three minutes, shot live from dawn to the fireworks. |
| [lean.mjs](lean.mjs) | Memory, after the park is built. |
| [map-art.mjs](map-art.mjs) | The park map's drawings: the Outside sheet as a souvenir map, and the pictograms and land crests the signs use. |
| [near.mjs](near.mjs) | Test pictures only: ?near=x,z,r keeps what stands within r metres of a spot and drops the rest of the park, so one corner opens faster and in far less memory. |
| [page.mjs](page.mjs) | The page round the park: the opening card, the control bar's panels, the map, the Places list and the name of each land as you cross into it. |
| [passport.mjs](passport.mjs) | The park passport: a stamp for each land, the friends greeted, the prizes found and the buttons pressed. |
| [quick.mjs](quick.mjs) | Draw only what can be seen. Built from the scene at load, with no lists of objects, so it follows whatever is built. |
| [relocate.mjs](relocate.mjs) | Every finished room was modelled at fixed plan coordinates. |
| [stamps.mjs](stamps.mjs) | The visitor's passport has a post in every land: a slim pedestal, an ink pad on its slanted top and a brass stamp on a sprung arm whose head carries the land's crest. |
| [thin.mjs](thin.mjs) | Takes triangles out of a finished painted mesh where nobody can tell from three metres. |

## Tools that write other files

Run by hand; the results are kept.

| File | |
|---|---|
| [cast-bake.py](cast-bake.py) | Small copies of the Figure Vault sculpts for the page: the same models with their pictures made smaller. |
| [figures-bake.mjs](figures-bake.mjs) | Bakes modelled characters into park/figures.bin.mjs: a few thousand flat one-colour triangles each. |
| [fill-skip.mjs](fill-skip.mjs) | Finds the display duplicates that would poke into another module's work and writes them to park/fill-skip.json, so the page does not have to measure four million triangles on every visit. |
| [fill.py](fill.py) | Builds park/fill.json and the shared 4096 front atlas park/fill-atlas.webp. |
| [index.py](index.py) | Writes README.md in this folder: which file draws what, taken from the first comment of every file. |
| [minis-bake.mjs](minis-bake.mjs) | Shelf-size copies of the Pond Pals sculpts for the Cast Parade gondola, a few hundred triangles each. |
| [worn.py](worn.py) | Where the floor is worn. Guests and crew walk from every way in to every counter, shelf, seat and doorway by the easiest path, each with small whims of their own; the paths are counted and saved as one small picture that the floor shader reads (park/worn.mjs). |

## Also here

| File | |
|---|---|
| [big-tick.mjs](big-tick.mjs) | The Big Tick: the pendulum of the Clockwork Garden. |
| [clearance.mjs](clearance.mjs) | Freight and trains share one piece of sky: the Night Circuit bends round the dock. |
| [friends.mjs](friends.mjs) | Where each friend of the park stands on skins/friends.webp: [x, y, size] in pixels. |
| [friends.py](friends.py) | Bakes the album of the park's friends: park/skins/friends.webp and park/friends.mjs. |
| [gallery.mjs](gallery.mjs) | The Hall of Friends, between Sky Gate and the Spring: thirty-five square portraits of Steven's Save Sparky cast. |
| [goods.mjs](goods.mjs) | What stands in the lit wall cases (niche() in walls.mjs): every land sells its own small collection. |
| [green.mjs](green.mjs) | Green that found its own way. Three parts: 1 spill(): every planter and potted tree in the plan gets growth that hangs over its rim. |
| [hung-figures.mjs](hung-figures.mjs) | Second signs: where a shop's own sign is hidden from the street by a stall, a figure or a track, what the place is hangs over the street: a skiff, a cup of cloud, a fruit, an oven, a moon with its hoop. |
| [letters-land.mjs](letters-land.mjs) | Each land writes its names in letters of its own: pipes that drip, crates stencilled for the railway, runes cut in stone. |
| [map-backs.mjs](map-backs.mjs) | What a guest sees who walks past a map board from behind: one evening for every land, cut from flat shapes and drawn into the board itself. |
| [mended.mjs](mended.mjs) | Old damage, mended by hand. One place per land: something broke long ago and somebody who lives there put it right with what they had. |
| [railscreen.mjs](railscreen.mjs) | The screen between the line and the freight yard: modules of planted scaffold, containers painted as scenery and a painted cloth, on the yard side of the viaduct where the train swings round the apron. |
| [skin-crew.mjs](skin-crew.mjs) | Painted surfaces on the crew's side: six of Local Astra's originals, each on the one thing it was made for. |
| [skin-loop.mjs](skin-loop.mjs) | Four paintings on the Loop and in the Attic: an inlaid panel in the apron of the Midway bandstand, the sundial round the chime post of the Clock Garden, the lining of the seven bays in the Figure Vault, and the quilts round the reading pit. |
| [skin-north.mjs](skin-north.mjs) | Five paintings fitted to real things in the north: the canyon awning, the planked stage, the ring field under the loop, the sand of the dig tray and the slate at the back of Understone. |
| [skin-out.mjs](skin-out.mjs) | Four of Local Astra's paintings outdoors: embossed copper round the Tanglefin's hull, quay timber on the freight wharf, the wake terrazzo on the ferry landing and forest canvas with the VEYR Scout family. |
| [skin-staff.mjs](skin-staff.mjs) | The painted tiles of the crew's tea kitchen, and the sample for every other painting: look at the place, choose the real size, let something real cover each free edge, darken what lies in shade. |
| [skins.mjs](skins.mjs) | Painted surfaces: tiles, cloth, inlay and planks from Local Astra's twenty originals (art-source/environment/nb3/worlds and crew). |
| [smell.mjs](smell.mjs) | A smell you can only be told about: a nose-high post by the spring with a little flap, in the Tide Court's letters. |
| [stair-chain.mjs](stair-chain.mjs) | The two openings beside the south-east stair, one above the other: from the Attic the eye falls through the Loop to the Station. |
| [tryit.mjs](tryit.mjs) | Something to try in every room (guide 19.3). |
| [windows.mjs](windows.mjs) | What stands in the shop windows of park/walls.mjs. |
| [yardrock.mjs](yardrock.mjs) | Close work on the rock that stands behind the freight dock: ledges that follow the dipping beds, a spring line under the lowest one, and tufts where soil has lodged. |
