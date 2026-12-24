# Set 1 · Guests and crew

Work in the [gray work area](../../../../studio/README.md), after the [shared brief](README.md). Claim it on [issue 162](https://github.com/TmTvrn/esper-elfy-bopis/issues/162). Any agent may.

![Guests and crew before](before/01-guests-and-crew.jpg)

These are the most repeated characters in the park. A better guest improves almost every view.

## What is wrong

- Every coat is the same tube. Cape points stick out like shards.
- Child heads have six sides and read as blocks.
- Hands are cubes. The scarf is a flat ribbon.
- From behind, most peoples are a plain cone. That is how you see them when you follow them.
- The Shellback's shell is thin plates with gaps. From behind it is three loose lines.
- The crew wear the same tube in blue, so a picker and a clerk look alike.

## The seven peoples

Keep the skin colors and crests. Give each its own body, clothes and back.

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

## Models and parts

`guest_<key>` and `guest_<key>_child` for the seven peoples, and `crew_<role>` for the seven roles above. Make the standing pose only. The reviewer makes walking, sitting, carrying and pushing from your parts, so joints matter:

- `head`, and for each side `arm_left`, `fore_left`, `leg_left`, `shin_left` (and `_right`). The `fore` part is forearm and hand and goes `on: 'arm_left'`. The `shin` part is lower leg and foot and goes `on: 'leg_left'`. The coat and all else go into `body`.
- Put pivots at neck, shoulder, elbow, hip and knee. Close every limb where it enters the body. Round the joint, so no gap opens when it bends. The sheet has a row with every part moved.
- **Cloth is pure gray** (red = green = blue, for example `#9a9a9a`), because the game tints it. Nothing else may be pure gray.
- Limits: 820 triangles for an adult, 900 for `shell` and the crew, 560 for a child. Hundreds are drawn at once, so stay lower where you can.

**Order:** `guest_finn` as the pattern, the other six adults, the children, then the crew.
