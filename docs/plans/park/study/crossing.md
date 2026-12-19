# Crescent crossing

[Arrival and floor maps](../README.md) · [Art direction](../gallery.md) · [Terrain survey](../orbit-survey.md) · [Inside the store](README.md)

The crossing starts with a counting game. Watch five boats leave the stream. There is room for one more. Find the empty dot in the deck, the empty setting over the door and the sixth boat in the Tidekeeper’s hand.

![Five pink skiffs move between three floating arcs above the blue stream](bend.jpg)

## Try the exterior

From the repository root, with Node 24 and the game dependencies installed, build a local standalone file. Use a fresh output name. The landscape reads the [close mountain at 43e81bbe](https://github.com/TmTvrn/esper-elfy-bopis/blob/43e81bbe3a1ecba80241f8c546f58673c09062c7/art-source/shelf-atlas/display-lab/floor/surroundings.js) from the checkout or Git history. You can also pass that unmodified source as the last argument to each command. The build verifies its digest. The [earlier comparison of sites](../orbit-survey.md) preserves the original planting at 8029539f. No external requests are needed to play the result.

```sh
node docs/plans/park/study/check-flight.mjs
node docs/plans/park/study/build.mjs /tmp/Crossing.html --exterior
```

Choose **Window** to stand on the brass deck inlay. Switch between **Boarding** and **Window** at each eye height. Drag to look around. Choose **Bend** for the complete ellipse or **Skiff** for a moving close-up. **Tour** covers two circuits, then turns toward the shop. The clock can hold any pose. **Dusk** changes the illumination. **Garden** switches the new façade and its warm pools of light on and off. Check the crest and shadow values in grayscale.

![View of the pink boats from the brass crescent between the moored vessel and the cart shelter](window.jpg)

## A visible hull at every sampled moment

The [silhouette test](check-flight.mjs) compares each opaque boat and its two passengers against the landscape, nearby arcs, the other four boats, the forecourt and the moving ship. It samples 24 evenly spaced times over one lap, five boats each time at 800 × 450. The clear bubble and spark trail are excluded. The percentage measures projected area at the individual pixel centres. The [separate centre-ray survey](../orbit-survey.md) checks the route itself at one-degree intervals.

| Place | Eye height | Whole | Partial | Hidden | Visible range |
| --- | ---: | ---: | ---: | ---: | ---: |
| Window | 0.95 m | 77 | 43 | 0 | 60.50–100% |
| Window | 1.65 m | 67 | 53 | 0 | 63.24–100% |
| Boarding | 0.95 m | 0 | 10 | 110 | 0–2.37% |
| Boarding | 1.65 m | 0 | 0 | 120 | 0% |

From Window the most common obstruction is one of the arcs. Let the boats pass behind a golden edge for a moment, then emerge into the open. Keep the viewing mark at (1.50, −32.00) before the central boarding stripe. The camera at (0, −34.50) sees at most a sliver of the ride.

![Close-up of two original travellers with sensory filaments in a rose-coloured skiff](travellers.jpg)

## How to build it

- **Motion.** The [flight](flight.mjs) covers 67.82 m in 45 seconds at about 1.51 m/s. Space the boats by distance. Each passes a given point 7.5 seconds after the previous one. The empty slot gives a 15-second gap. Keep the horizon level inside each transparent canopy. Turn the hull along the horizontal tangent. The smallest sampled spacing is 8.83 m. The two low portholes carry the warm light. The wake is a particle effect. For the offline loop the ship completes thirteen breaths in 90 seconds.
- **Rock and planting.** The blades clear ground by 5.69, 2.58 and 13.35 m respectively. All hulls and bubbles fit inside the survey envelope. The integrated mountain reserves the 18 m circle, moves the east lollipop to x 14.40 and joins the fir trunks to the lower cones. The study alone adds [root corrections](landscape.mjs) for 1,394 stalks and trunks and [lantern sedges](bank.mjs) beyond the circle.
- **Light.** The [lighting test](twilight.mjs) keeps five warm reflections following the moving hulls and a cool wash around the bend. The glazing has an edge highlight. Use the minimum necessary glow for the warm dot to read in motion. The planting, close mountain and foreground ship should retain distinct values.

![The evening view across the zebra crossing of the low-poly BOPIS storefront with the petal gate and hanging gardens](storefront.jpg)

## Turn back to the shop

The [garden proposal](front.mjs) keeps the working BOPIS lettering, turrets, parade, comets, awnings, entrance header and curb layout. Five pink crystal petals sit over the canopy. The sixth is an outline. From **Petal gate** a tiny boat behind the frame appears to fill the gap. Move past it to break the illusion. The upper arcade models are dioramas with no sales stock.

![An empty petal frames the small boat in the window behind the entrance](gate.jpg)

The setting frames the little gold passenger from (0, −13.90) at eye heights 0.95, 1.10 and 1.65 m. The garden triangles avoid the existing roof slab between y 18.50 and 18.80 m. The new trim leaves a 3.40 m wide, 2.40 m high path clear from the crossing to the threshold. The ground guides are 2 mm inlays. Keep that opening when modeling the full entrance.

The exterior study substitutes a short false perspective behind the doors for the full interior. Replace the far bank with the real spring when assembling Explore. Keep the ledges on the outside of the roof. Confirm roof, delivery, upper-window sightlines, weathering and clearance against the complete building before adopting them. The drawings and flight checks do not certify those interfaces. Profile the garden and water lighting in the actual renderer. The viewer is a local design comparison and leaves all game and Display Lab files untouched.
