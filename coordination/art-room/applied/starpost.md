# Star Post: Comet Post capsule wall (seat `starpost`, Opus walkthrough §3 seat E)

Module: `docs/plans/park/spring-arcade/art-starpost.mjs`. Groups: `starpost0` (day) and `night0` (warm floor pools, shown with the Night button). Shots are in `applied/starpost/` (960 px JPEGs, `before-*` and `after-*` pairs with matching numbers).

This is a rough blockout with flat colours and simple primitives. Nothing outside the owned files was edited (no `layout.json`, `fittings.mjs`, `viewer.mjs`, `plan.py`, schedule or stock). Nothing in Steven's commentary was touched.

## Source

This is not a numbered-image verdict. It follows the Opus art director's "cool stuff" idea 5 and seat brief E, plus Steven's answers relayed by the coordinator:

- "Use your best judgment on the cool stuff to make and where to place things."
- Food lives in food service (Pantry Row), so **Star Post gets no food**.
- SipZip are reusable water bottles, not toys or drinks. They go near outdoor gear and the café.

## Before

Star Post (S1, level 0, room b `[-35.5, 0, 28.5, 12.5]`) was a hall of ten till lanes with nothing to look at. The east end was the 9 m `S1/W` "split-cold" chiller. `fittings.mjs` draws it as lit pale-blue chiller panels with about 44 faces of cans, a dark header and the Star Post plate. `S1/I` was a low maker table with four boxes and a plate. See `before-01` to `before-05`, `before-08`, `before-10`, `before-11` and `before-deckSP`.

## What I built (all coordinates plan metres: x east, height, z north; floor top y 0.08)

### 1. Capsule wall on `S1/W` (x -7.85..-7.15, z 1.5..10.5, faces west)

The wall stands in front of the old fittings, on a lit backing panel at x -7.92 (z 1.5..10.5, y 0.08..2.58).

- **Backing and tiers.** The panel is near-white and lit, tinted warm, mint and lilac by tier. Tier floors are at y 0.08, 0.92 and 1.76. The shelves are plum boards with a lit gold front edge, with a capping board at y 2.5. Uprights stand at z 1.5, 5.25, 6.75 and 10.5.
- **30 small alien capsule machines** in three tiers:
  - South block: five columns at z 1.92..4.88.
  - North block: five columns at z 7.12..10.08.
  - Pitch is 0.74 m. Each machine is 0.66 m wide and 0.42 m deep, so fronts reach x -8.34.
  - Six species vary the plinth (box, tapered flute, drum), the 1 to 3 lit eyes with pupils, and the cap (disc, cone, crown, dome, button, twin horns).
  - Each has a globe of 14 to 17 lit capsule balls in one of six pastel sets. The balls stand in for glass, since the kit has no transparency. A crank knob and a dark chute complete each face.
- **COMET, the 2.4 m crank machine**, x -8.87..-7.92, z 5.3..6.7. It is centred on the wall at z 6.0, 0.9 m south of the lane row's centre line (z 6.9), so it is visible straight down the queue lanes.
  - Violet cabinet 1.1 m tall, with a "COMET" plaque, crank wheel with handle and pink knob, coin slot and chute.
  - Spilled capsules on the floor in front.
  - A 1.0 m globe of 47 lit capsule balls on a cream collar, with a lid and gold finial at 2.4 m total.
  - A tilted gold orbit ring with two lit moons.
  - A gold halo with a dark inner disc behind it. The dark disc is there so the bright globe still reads against the white panel in grayscale.
- **Header sign** "COMET CAPSULES", 4.0 x 0.88 m at y 3.8, on two plum posts at z 4.15 and 7.85. It sits above the old Star Post plate and leaves it visible.
- **No food, no brands, no humans or Earth animals.** Names are generic: "Comet", "Maker pins", "Stickers", "SipZip".

### 2. Pin and sticker rail on `S1/I` (x -10.45..-9.55, z 9..11)

- Two plum posts, a gold-lit top rail at y 1.76, and header signs both ways ("MAKER PINS" faces west, "STICKERS" faces east).
- Four peg-board wings, two per side at z 9.08..9.74 and 10.26..10.92, leave the island's own star plate visible in the middle.
- Each wing has 8 pin cards, with alien enamel pins (eyeball, ringed planet, crescent, blob with eyes) and 2 sticker sheets. That is 32 pin cards and 8 sticker sheets in all.
- It stays inside the island's footprint. The four boxes that fittings draws on the table are untouched.

### 3. SipZip spot (optional, easy to delete)

- Position: x -12.0..-11.2, z 0.93..1.77, beside till 10's exit leg.
- Dark round pedestal with a cyan lit foot, six SipZip bottles in the six logo colours plus a taller centre one, and a mast with a SipZip plate and a "Water bottles" tag.
- The bottles are reusable water bottles, not a drink and not a toy.
- Steven placed SipZip near outdoor gear and the café, and `art-logos.mjs` / `art-products.mjs` already hold two towers (Pantry Row east end and the A4 trail wall). This third spot is an "it is the last stop, bring your own bottle" extra. Delete the "Optional: a small SipZip" block, plus its pool in the night section, if Steven would rather keep SipZip at two.
- I first put it at x -9.0, z 0.82, but the `Site` rock reaches into that corner (bbox x -10.34..-7.1, z up to 2.07), so I moved it west.

### 4. Night

Three warm additive floor pools (`night0`): in front of the wall, under the island and under the SipZip spot. The lit capsule and sign materials already glow, so the wall is the brightest place in the room at night too (`after-03`, `after-07`).

## Checks

- `node build.mjs` passes. The Sixth-Berth page loads with **0 page errors** across all the check frames.
- **Cart eye, lane 5** (x -25.5, eye 1.03, z 7.2): the COMET machine, its halo and the header sign read clearly down five or more lanes in colour, grayscale and night (`after-01`, `after-02`, `after-03`).
- **Grayscale.** The wall panel renders as the brightest large surface in the room apart from the lit lane numbers. The floor queue stripes and ceiling light bars are comparable, but the wall is bright over a much larger, busier area. COMET stays legible as a dark disc with a bright globe and gold ring. See `after-02` and `after-06`.
- **Clearances.**
  - Tills, lanes and queue marks are untouched. Till 10 is at x -13.6..-12.9; the nearest new object (the hero's front) is at x -8.87.
  - The 1.2 m aisle between the island's east edge (x -9.55) and the machine fronts (x -8.35, including eyes) is **1.20 m**, so it is at the minimum. If it needs margin, shave the machine depth in `machine()` (`cf` and the plinth depth).
  - The hero stands at z 5.3..6.7 and the island at z 9..11, so the gap between them is over 2.3 m.
  - The Pay exit (x -20..-14, z 0..3) is untouched and the view out through it is unchanged. The open north edge of the room is clear.
- **Not run:** `python3 verify.py` (I changed no layout), so connectivity is unchanged.

## What remains visible of the old `S1/W`

| Part | State |
| --- | --- |
| Lit pale-blue chiller panels, cans and door frames | **Hidden** behind the lit backing panel (x -7.92, y to 2.58). They are still in the scene, drawn by `fittings.mjs`. |
| Dark header and its lit accent strip (y 2.1..2.34) | Hidden behind the panel and the capping board. |
| Star Post plate (centre x -7.27, y 2.4..3.3) | **Visible** above the cap, between the header posts. The hero stands below it. |
| Back and ends of the old cabinet (x -7.15) | Visible from the plaza side, as before. |

The 44 can faces on `S1/W` remain in `stock.json` and the schedule and are only hidden. The plan seat should still move them to Pantry Row and make the S1/W run non-food.

## Flags for Steven and the director

1. **`viewer.mjs` still promises a "shared snack wall".** The `roomMarket` view text (`viewer.mjs` line 33) reads "Ten lanes with independent returns and a shared snack wall." It is now wrong. I did not edit `viewer.mjs`, per instructions. Suggested text: "Ten lanes with independent returns, a capsule-toy wall and the Comet crank machine at the end." The same view's camera, `[-19, 1.7, 11.7]` looking at `[-21, 1.6, 4]`, does not look at the wall, so a later pass might add a new `roomComet` view. Shots `04` and `05` give a camera to copy.
2. **The 38 food rows on S1 are still tagged `Pantry Row (pending plan seat)`.** They remain drawn (hidden) on `S1/W`. The plan seat should move or retire them, and also retire the `S1/W` "split-cold" run kind.
3. **Capsule-toy names and brands.** I used only generic words (Comet, Maker pins, Stickers, SipZip). "Comet" is also part of the Atelier's "Velvet Comet" product name, so check the two do not clash before this goes beyond blockout.
4. **Capsule globes are made of opaque balls.** The model kit has no transparency, so the "glass" is implied by the ball cluster. A real build would use a clear dome.
5. **Optional SipZip spot** (see above): keep or drop.
6. **Minimum-width aisle** (1.20 m) beside the pin rail (see Checks).
