# Agent 9 · Work and yard objects

Read the [shared brief](README.md) first. Branch: `neon/final-09-objects`.

![Work and yard objects before](before/09-work-and-yard.jpg)

These are the objects you see again and again: your own hands, the shoppers' trolleys, soft toys on the stockroom racks, parked cars and planting. Each is small, so the gain comes from repeating a good one.

**Yours:**

- `park/src/shift/work-tools.mjs`, only the four `hand_*` props
- `park/src/people/walking-crowds.mjs`, only `cartModel`
- `park/src/props/back-of-house.mjs`, only `toy` and `sack`
- `park/src/lands/diggings/sleeping-mech.mjs`, only the prop `north_buildtable`
- `park/src/crew/underway/east-street.mjs`, only the prop `swimmer`
- `park/src/outdoors/car-park.mjs`, only the prop `pod_out`
- `park/src/outdoors/drive-up-guests.mjs`, functions `bubble`, `skiff` and `camper`
- `park/src/outdoors/landscape/plants.mjs`, props `hedge` and `shrub_a`

## 1. Your hands

`hand_bar`, `hand_hold`, `hand_scan` and `hand_side`, now 930 to 1,210 triangles. Limit 1,300, and 1,600 for `hand_scan` with its scanner.

They fill the lower part of the screen for a whole shift. The fingers are strings of balls, the palm is an egg and the sleeve is a hollow cone.

- One continuous glove-like hand: palm with a thumb base, knuckles, three thick fingers with two bends each, soft pale tips. Loops at every bend.
- A cuff with thickness and a seam, sleeve folds at the wrist, and a closed sleeve end that never shows when the arm moves.
- `hand_bar` must close round the bar, `hand_hold` must carry a pack on the palm, and `hand_scan` must have a finger on the trigger.
- They belong to a Finback of the crew. Match the blue and the light-blue sleeve with orange. Agent 1 keeps those colors.
- Keep origin, bar position, palm height and scanner place. Used in `shift/stage/cart-and-hands.mjs`, `shift/drive/view/cart-model.mjs` and `vehicle-view.mjs`. Test with `npm --prefix park run dev`: start a shift, push the cart, scan a pack and drop it in a tote.

## 2. The shoppers' trolley

`cartModel` makes `walk_cart` and `walk_cart_crew`, 570 triangles. Limit 700.

- A curved shell basket, a real frame down to four casters with forks, a handle with grips and a low shelf. The wheels must touch the floor.
- Handle at 1.0 m high and 0.42 m ahead of the pusher, as now.

## 3. Stockroom soft toys

`toy` and `sack`. They sit on racks that repeat dozens of times, all as the same pink or mint animal with long ears. It reads as a rabbit ([#78](https://github.com/TmTvrn/esper-elfy-bopis/issues/78)).

- Make three small alien plushes, chosen by the `k` already passed in: a three-legged button-eyed blob, a long one with a curled tail, a round one with a fan crest. No long ears.
- Limit 90 triangles each, about what one has now. A clear outline and two big eyes are all that reads.
- Keep size `r`, floor contact and color argument. In `sack`, the crest shows out of the tied neck.

## 4. The build table

`north_buildtable`, 1,640 triangles. Limit 2,400. View `artRiftwick`, very close.

- The table is fine. The two robots on it are plain cubes, and one is a red block figure with a square head. It looks unfinished and close to another maker's toy.
- Make two half-built Bolt Crew robots: a round body shell with an open chest and visible gears, one arm on and one waiting beside it. Look at [the Bolt Crew kit](../../../../park/src/lands/diggings/bolt-crew-kit.mjs) for their shapes.
- Lay the loose parts out like a real kit in the trays, and give the two cups proper tools.

## 5. Bobblers

`swimmer`, 548 triangles. Limit 800. They swim past the portholes in the Underway and take a tint, so their body is gray on purpose. **Keep it pure gray.**

- Join cap, body and tail into one swimming shape. Give the paddles thickness and an edge.
- Set the three eyes in a brow band. They must read through thick glass.

## 6. Parked cars and drive-up cars

`pod_out`, 596 triangles, limit 900. Its body is white because each car takes a tint. `bubble`, `skiff` and `camper`, limit 2,400 each.

- Bring them to the level of the VEYR Scouts beside them, without copying their eyes or name.
- Cut clear body panels, a window line with pillars, seats inside, lamps set in, real hover pads with a skirt and a belly that is not flat.
- `bubble` is a round family car with one big gate. `skiff` is a long open boat with a tailgate. `camper` is a tall shell with cupboard doors. Keep doors, pivots, loading height, bay and size. Guests and crew load them in the drive-up job.

## 7. Hedge and shrub

`hedge`, 332 triangles, limit 420. `shrub_a`, 408, limit 480. They repeat all over the grounds, so stay close to the present count.

- `hedge` is a green box with half balls on top. Make a clipped alien hedge: broad overlapping leaf shingles, a wavy top and gaps with darker depth. Both long sides must be finished. The ends must meet the next one, 2.0 m along.
- `shrub_a` is three balls. Make cushions of broad leaves in three greens, darker underneath, with the pink buds growing from stems.

## Look

```bash
node park/tools/model-sheet.mjs /tmp/hands.jpg src/shift/work-tools.mjs 'hand_*'
```

```bash
node park/tools/model-sheet.mjs /tmp/yard.jpg src/outdoors/landscape/kit.mjs hedge shrub_a
```

The same works for `src/props/back-of-house.mjs` (`rack_full_a`, `shelfbay_full_a`, `quarantine`), `src/lands/diggings/sleeping-mech.mjs`, `src/crew/underway/east-street.mjs` and `src/outdoors/car-park.mjs`. It does not work for the trolley, so look at that in the park.

Views: `artRiftwick`, `northMech`, `bohUnderway`, `artDriveUp`, `artVeyr`, `roomStock`, `bohPickPack`, `Arrival`.

**Order:** as numbered.
