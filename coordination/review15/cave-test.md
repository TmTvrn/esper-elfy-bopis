# Bristlebat’s cave under the Moon Theatre bridge

**Try the largest arch under the existing Moon Theatre bridge.** Let Bristlebat edge into a shaft of light. The curved shapes behind the plush turn out to be horns. Bristlehorn lowers its head until its nose almost touches the little crest. This is scenery on the Loop. Keep the six Split Grins figures, their names, the price rails and the gallery opening unchanged.

![Measured floor detail and elevation of the proposed shared cave](cave-test.svg)

### Keep the family resemblance

- [Bristlebat](https://github.com/TmTvrn/esper-elfy-bopis/blob/4ca31220/art-source/studies/critters/Bristlebat.jpg) has a low, round yellow-green body, swept magenta crest, red nose, long leading paw with a dark claw and a tail flicking up behind it. Reserve one dark notch for the little toothy grin.
- [Bristlehorn](https://github.com/TmTvrn/esper-elfy-bopis/blob/4ca31220/art-source/studies/critters/Bristlehorn.jpg) carries a hot pink ridge down a much larger purple back. Leave air between its ribbed, inward-hooked horns. Put the amber eye in shadow and let a mint brow break into the long green beard. Use the shaggy shoulder to fill the left darkness.

Steven [paired the two](https://github.com/TmTvrn/esper-elfy-bopis/blob/4ca31220/docs/bopis-idea-checklist.md#L102). Local Astra proposed the [leading paw](https://github.com/TmTvrn/esper-elfy-bopis/blob/4ca31220/docs/bopis-idea-checklist.md#L86) and sniff. Try the final pose first, lit steadily. Keep a pale edge behind each horn in grayscale. If animated later, let the paw lead and the head follow, with a still equivalent and no required sound or flash.

### Two actual openings

**A · Gallery-facing arch.** The [folded paper scene](../../art-source/shelf-atlas/display-lab/floor/moon-theatre.js#L139-L168) already sits in the recessed wall. Use its 0.744 m cutout at u 1.835, apex 1.496 m. Keep the moon and heart gate above, brass stripe below. Use [the same coordinates](../../art-source/shelf-atlas/display-lab/floor/moon-theatre.js#L12-L18). World (x,y,z) = (−29.985 + layer, 5.40 + h, 46.135 − layer − u). Center the horn detail at (u,h) = (1.728,1.219), bounding 208 × 220 mm at layer .102. Bristlebat is 246 × 346 mm centered at (2.005,.627), layer .121. This leaves 14 mm inside the [staff wall collision face](../../art-source/shelf-atlas/display-lab/floor/plan.js#L112-L116). Keep the relief flat against the existing plum paper with no projection into the route.

**B · Rear return.** Reject the 529 mm arch at u −.887. At layer .112 its center is (−28.986,46.023) in x,z. From Mab, the center ray crosses z 44.46 at x −27.90, inside the [stock wall](../../art-source/shelf-atlas/display-lab/floor/cabinet-wall.js#L88-L91). Even the ends cross between −28.01 and −27.79, directly behind Tallowgob and Gorehusk.

### What reads at eye height

At 810 × 540, aim level at world (x,z) = (−29.873,44.188). Project opposite edge midpoints using [75° vertical field](../../archive/gray-store/src/render/cameras.js#L9). Widths match at both heights with this level gaze. The vertical ranges include the whole proposed group, measured from screen top.

| Approach, world x,z | Horn pair / plush widths | Cart 0.95 m | Standing 1.65 m |
|---|---:|---:|---:|
| From gallery (−28.40,40.70) | 7 / 10 px | 232–320 px | 298–390 px |
| From [Mab stop](../../art-source/shelf-atlas/display-lab/floor/grins-feature.js#L33-L40) (−27.1495,43.38) | 24 / 30 px | 221–334 px | 308–423 px |
| Close (−28.45,43.00) | 28 / 41 px | 189–376 px | 325–525 px |

**The gallery gets a hint, the shelf side gets the joke.** At 7 px the horns can merge. Test the light shaft and crest as the first cue. Require the sniff and grin to read at the close mark from both paths.

Checked [buildFloor](../../art-source/shelf-atlas/display-lab/floor/plan.js#L87) at 6026f1be. Nearest solid distances at the three marks are 2.00, 1.08 and 1.40 m, enough for a stationary 0.80 m radius. The close mark is for a brief look. A parked cart there can crowd the outer claim cards. Test a passing cart and a stopped shopper from both directions before approval. Keep [Abyss Club and freight signage](../../art-source/shelf-atlas/display-lab/floor/site.js#L97-L104) clear. No new stock, collision or live visibility test is implied.
