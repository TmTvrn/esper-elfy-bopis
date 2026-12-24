# Agent 1 · Guests and crew

Read the [shared brief](README.md) first. Branch: `neon/final-01-guests`.

![Guests and crew before](before/01-guests-and-crew.jpg)

These are the most repeated characters in the park. A better guest improves almost every view.

**Yours:** `park/src/people/traveller-figures.mjs`. You may split parts of it into new files beside it, such as `traveller-heads.mjs`. Everything it exports stays exported from it.

**Read, do not change:** `person-shaders.mjs` (tint, breathing, steps), `walking-crowds.mjs`, `src/shift/guests/puppet.mjs` (moves the parts of `sculptFigure`), `src/shift/guests/looks.mjs`.

## What is wrong

- Every coat is the same tube. Cape points stick out like shards.
- Child heads have six sides and read as blocks. `few()` in `sculptor` cuts them down.
- Seated legs are straight boxes, and the coat does not fold over the lap.
- Hands are cubes. The scarf is a flat ribbon.
- From behind, most peoples are a plain cone. That is how you see them when you follow them.
- The Shellback's shell is thin plates with gaps. From behind it is three loose lines.
- The crew wear the same tube in blue, so a picker and a clerk look alike.

## The seven peoples

Keep the seven keys, names, skin colors and crests in `SPECIES`. Give each its own body, clothes and back.

| Key | Now | Final design |
| --- | --- | --- |
| `finn` Finback | sail on a ball head | The brow flows into the sail as one line. Short swimmer's jacket, open at the front, with a tail split for a small back fin. |
| `frill` Fanfrill | flat ear fans | Fans of folded ribs, thick at the root. Wide shoulders, cropped round coat, sturdy legs. |
| `plume` Longneck | thin tube | A real curved neck above the collar and a long muzzle. Narrow wrap coat with one diagonal edge. The tendril ends in a drop. |
| `pod` Sproutling | two stacked balls | One pear shape from head to hem. Leaf collar with thickness, tiny feet, a seam like a seed husk down the back. |
| `trine` Three-eye | cone and hat | Hat tipped back so all three eyes show. Layered poncho with stepped points and a bag strap across the back. |
| `shell` Shellback | loose plates | One closed shell of three overlapping bands with a rim. Heavy forearms, short coat that ends above the shell. |
| `peak` Peakhood | hood on a cone | Hood and cloak as one flowing shape, open round a dark face with bright eyes. The hood tip curls back with its tassel. |

**Children** are their own shapes: larger head, short round body, bigger feet and a crest that has not grown in yet. Use at least eight sides on a head seen from 1 m.

**Hands:** a mitten with a thumb and one split is enough. **Feet:** a sole, a toe and a heel. **Eyes:** keep the big rim, colored iris, pupil and glint. They work.

**Crew:** keep the seven roles, their peoples and the light blue with orange. Give each role one shape you can tell at 6 m:

- picker: scanner holster and short vest
- clerk: high collar and cuffs
- stocker: back brace and knee pads
- cleaner: long apron and gloves
- host: shoulder cape and a badge
- driver: padded collar and cap band
- technician: tool roll and rolled sleeves

## Poses

Adults: `stand walk1 walk2 sit look carry push wave`. Children: `stand walk1 walk2 sit look tug`. Crew poses are at the end of the file.

- `sit`: hips on the seat, thighs forward, knees bent over an edge, coat parted over the lap. The seat height and foot position must not move.
- `push`: hands stay on the trolley bar, at 1.0 m high and 0.42 m ahead.
- `carry`, `serve` and `lift`: fingers wrap round the box edge.

## Keep exactly

- Prop names `guest_<key>_<age>_<pose>` and `crew_<role>_<pose>`.
- The exports `SPECIES`, `TINTS`, `STRIDE`, `GUEST_POSES`, `sculptFigure` and any other export.
- **Cloth that takes the tint is pure gray** (r = g = b). Everything else must not be pure gray, or it will be tinted too. That is how `person()` sets `aPerson`.
- The `tag` calls for head, arms and legs, with their pivots, sides and reach. The shader and the puppet move those parts. A limb must be closed where it enters the body, so no hole opens in a step.
- Head pivot, hip, shoulder and head heights in `BODY`, within 3 cm.

## Limits

Up to 820 triangles for an adult, 900 for `shell`, 560 for a child and 900 for crew. Hundreds of these can be drawn at once, so come in lower wherever you can. No new materials or draw calls.

## Look

```bash
node park/tools/model-sheet.mjs /tmp/guests.jpg src/people/traveller-figures.mjs 'guest_*_adult_stand' 'guest_*_child_stand' 'crew_*'
```

Views: `Arrival`, `artSkyInside` (seated, very close), `frontMeet`, `artSkyway`, `artPantryBay`, `northCanyon` (from behind), `artCloudDen`, `roomDock`. Add `&crowd` to the address to keep people who stand near the camera in still pictures. Watch a walking group without `?still` for a minute: no holes at hips and shoulders, and no feet through hems.

**Order:** `finn` in all its adult poses as the pattern, then the other six adults, the children, and the crew. Show the finished `finn` on #47 and carry on without waiting.
