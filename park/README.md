# The Sixth Berth

![The way in at dusk: the lit Wonder Wheel sign over a tunnel that ends at the blue spring](docs/views/park-front.webp)

A toy store inside a mountain, on a bay with a lake, a beach and a train that runs through the roof. Three floors of shops, food and rides turn round a spring where a water keeper holds up a small boat. Underneath lies the Underway, where the crew moves everything. You can walk all of it, watch a day pass, take the guided tour or work a pickup shift.

**Open it.** Save the raw [Sixth-Berth.html](Sixth-Berth.html) and open it in a desktop browser. It is a big scene, so give it up to a minute. That file is rebuilt when work reaches `main`, so on a branch it can be older than the source. To build the park as it stands, install the game's dependencies once and run this here:

```sh
node build.mjs              # writes Sixth-Berth.html, one file, works offline
node build.mjs --web out    # writes a folder for a web server, quicker to load
```

| Key | |
|---|---|
| W A S D, mouse | walk, look |
| Shift, Z | hurry, go slowly |
| E or click | touch what is in front of you, call a lift, sit down |
| M, Tab | map; in a shift, map and jobs |
| Esc | let go of the mouse, then stop walking |

## The floor plan

![Station, the ground floor](docs/sheets/station.svg)

[Station](docs/sheets/station.svg) · [Loop](docs/sheets/loop.svg) · [Attic](docs/sheets/attic.svg) · [Underway](docs/sheets/underway.svg). `plansheet.py` draws them from [layout.json](data/layout.json), so they always show the park as it stands.

- **One center.** The front door opens onto the Keel, a straight view to the spring. A ring of open floor runs round it on every level, and most lands open onto it. A brass line in the floor leads home from the far corners.
- **Lands with edges.** Fourteen lands, each with its own roof, floor, metal, light and sound. You pass from one to the next through a gate, a change of floor or a narrow place.
- **Crew on one side, and below.** Everything west of the Goo Sluice belongs to the crew: drive-up, stock control, clock-in, kitchen, sleep garden, wardrobe and dock. The Underway joins it to every corner of the park, so stock and waste rarely cross a guest.

What moved in the last redraw, with the finished rooms carried over rather than remade:

| Before | Now |
|---|---|
| Workshops stood close behind the digs | Five workshops went back 4.5 m, so the Switchyard is a real street with a train on a turntable |
| Ink Arcade was a 7 × 4 m corner | It has a hall of its own on the yard, 8 × 10 m |
| Cast Parade and the Midway shared the east side of the Loop | Cast Parade stands in the middle of the Collectors’ Quarter beside Figure Nook and Figure Vault. The Midway has the whole east side as an open fairground with a backstage |
| Opal Atelier closed the east side of the Attic | It joined the quiet side by the Cloud Garden, and the Orchard Trail runs open from the lookout to the tree station |
| Crew crossed the shop floor on the Loop | A crew lane and a crew hatch keep them behind the walls |
| Waste stood inside the dock | It has a yard outside, and the dock hall grew |

## Things to find

- **Passport** (More, Passport). A stamp in every land, fifty friends, prizes from the capsule machines and twelve buttons.
- **Mended with love.** One thing in each land was broken and lovingly repaired. Press its button and it does something. When all twelve are found, the star quilt in the Tumble Yard is finished.
- **Hall of Friends**, Loop (−4.7, 76). Thirty-five framed portraits of Steven's Save Sparky cast, in his original art, and a mirror. Look at one and press E, and the brass line on the floor leads to that friend.
- **Something to try in every room.** Twenty small creatures, each with a lever, crank or wheel at child height.
- **The Long Hello**, south-east stair. Five acrobats hold on to each other through all three floors. Look down from the Attic and you see the hall below.
- **Cliff walk.** The west stairs lead out to steps, a rock ledge and a view over the lake. Someone has made a nest up there.
- **Too big for its box.** A collectible by the spring on the Loop has outgrown its packaging. Its twin holds the lid at the Sky Gate.
- **The big clock** in the Clockwork Garden, Loop (−15.5, 40). Its pendulum swings down through the floor into the Station, with someone asleep on it.
- **The backs of the maps.** Walk round a map board: each land painted its own picture there.
- **Shop windows.** Small scenes along the streets, a different story in each kind of shop.
- **Show control**, Loop (−57, 33). Watch the day dial follow the park's clock, look into every land through its window, and press GO to start the Turn of the Tide.

## Read more

| Read | For |
|---|---|
| [The lands](docs/lands.md) | One filled worksheet per area: story, landmark, light, sound, little things, what is still missing |
| [Work a shift](docs/shift.md) | The pickup game in the park: orders, cart, packing, staging, handover, floor jobs |
| [Checked against the guide](docs/guide-check.md) | Every rule of the design guide, with the place in the park that meets it or still falls short |
| [Service tests](docs/service.md) | Lifts, doors, checkout, meals and pickup at the busiest hour |
| [Merchandise](docs/merchandise.md) | What stands where, and the counting rules |
| [Files in park/](docs/source-files.md) | Which file draws what |
| [Round 3 record](docs/round-3/README.md) | The drawing before this one, its decisions, tests and color study |

The [design guide](../docs/plans/park/theme-park-visual-design.md) leads. [Environment art and day/night lighting](../docs/plans/park/environment-art.md) comes next.

## How it is made

- **Plan.** `plan.py` with `plan_front`, `plan_north`, `plan_loop`, `plan_attic`, `plan_crew` and `plan_out` write [layout.json](data/layout.json). [authored.json](data/modelled-rooms.json) keeps the old drawing, and `park/relocate.mjs` carries every finished room from the old place to the new one.
- **Little things.** `plan.py` places bins, seats, water, maps, clocks, lamps, extinguishers and defibrillators. `verify.py` fails when a guest would have to walk farther than the guide allows, or when something leaves less than 0.9 m to pass.
- **Light.** `park/light.mjs` works out lamps, floors and soft shadow from what stands in the park. Its `KEY` table keeps each land at its own level of light, so neighbors also differ in gray. **More, Plain light** shows the artwork in its own colors for comparison.
- **Paintings.** `park/skins.mjs` fits one painting to one thing in real size: Local Astra's twenty materials and the portraits.
- **Letters.** `park/letters-land.mjs` gives each land its own lettering on signs, gates, map, passport and titles. Plain directions stay in one clear face everywhere.
- **Speed.** `park/quick.mjs` skips what walls and floors hide. The 17 measured views stay under 2.4 million triangles and 1,010 draws; without the skipping the way in would take more than 10 million. The heaviest pictures left are in the tour: the look at the Wonder Wheel with 4.2 million and closing time with 3.8 million. On the measured walks the most is 2.9 million, by the Tumble Yard.
- **Checks.**

```sh
python3 -B plan.py && python3 -B verify.py     # plan, reach of every small thing, rooms
python3 -B merch.py && python3 -B simulation.py
node --test play/test/*.test.mjs               # whole shifts without a browser
```

Handy in the address bar: `?still` stops all motion, `?near=x,z,r` draws only what stands near a spot, `?eye=1.05` walks at seated height, `?shift=bot&seed=3` plays a shift by itself, `?guest` hides what is only for design review: map jumps, the list of views, cutaways and studio looks.

## Open for Steven

Four choices are built so they can be judged, and each is easy to turn back:

1. **Where orders are picked.** Most lines come from stock control, as the guide says. At least one line of each order comes from a public shelf, so every order also walks through the park. `pickFrom` in `play/sim/shift.mjs` switches it.
2. **Shelves look full.** Display copies of real products fill the faces. What can be sold is unchanged.
3. **The pickup shift lives in the park.** The gray store and order 4471 still work as before.
4. **Each land has its own metal and floor tone.** Brass is kept for the spring and the way home. `park/lands.mjs` holds them all.

## Third party

The signs are lettered in Fredoka, Copyright 2016 The Fredoka Project Authors, under the SIL Open Font License 1.1. The font (inlined) is in `park/lettering.mjs`, its license in `park/Fredoka-OFL.md`. Each land also has a display letter of its own, sixteen fonts from Google Fonts under the same license: `park/letters-land.mjs` holds the letters in use, `park/letters-OFL.md` names every author and carries the license. None of them is covered by the park's own terms.
