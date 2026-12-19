# The sixth boat · Show direction

[Try the 3D model](study/README.md) from seven viewpoints. The model tests a lens on each side of each eye so the open front and the dock can both see a smile. The camera on the ramp shows the edge. Keep the glowing orange in the boat visible around the water column.

## Frame the surprise

**Bridge.** Keep the mountain close enough that visitors lose its summit as they pass under a shelf of blue basalt. Look through a slit between two fans of luminous leaves. A pod glides out over empty air, and a second curved rail catches it a beat later. Trace the skiffs with a fine mint rim and the inner rail with warm brass light. Leave a strip of dark violet mountainside visible between the crescents. Check that the gaps read from the bridge at both eye heights, even in grayscale. Retain the winged wheel crest at the entrance. Split the brass pavement inlay into three arcs with the same gaps. Put six pink pips in it. One is dark.

**Threshold.** Let the low lintel temporarily cut off the creature's eyes. Through it, the spring looks like an ordinary fountain until a drop climbs. After two more steps the whole face appears. Keep a broad area of dark plum rock behind the eyes. Remove competing starbursts in that cone. Use the ramp for a long, oblique view of the translucent vanes. Leave clear glass around the lift for an equivalent reveal.

**Terrace.** Sit at the east end of the spring. Beneath five arches of a tiny viaduct, the boats have come to rest. The water runs through the sixth. The big drop in the spring has an opening here. Through it you can see the missing boat, small enough to fit under the arch. Let the visitor watch it rise to the full-sized cradle.

**Loop.** The boat appears to come to the railing. It actually holds well inside the void. Line up a small empty gold cradle on the near side of the glazing so that the boat appears to dock for a visitor looking across it. Show a miniature sleeping seed in that cradle for visitors outside the alignment. Etch a shallow map of the six berths in the top. Keep the handrail continuous.

**Attic.** The underside of the crown looks like an uninhabited rock from below. From up here, a tiny illuminated funicular carries a seed from the orchard to a home. Set the first windows low on the sloping front edge so a seated visitor can see them. One little room contains a model of the entire store. Put a model of that room in the miniature homes case at A1.

![The nursery reveals a living seed while the funicular crosses the village](sixth-boat.png)

## Let visitors catch the show halfway through

| Time in a 90 s cycle | Action | Light and sound |
| --- | --- | --- |
| 0–36 s | A single droplet hangs crookedly. The seed sleeps on an open palm. | Warm eyes, quiet water and constant shelf light. |
| 36–44 s | The last droplet climbs. The gaze follows it. | A soft rising interval travels up the spring. |
| 44–55 s | The palm turns slightly. A seam opens and the seed blinks. | The pink hull lights the underside of the face. |
| 55–70 s | A tiny carriage crests the orchard. One window answers, then a whole street. | Three warm notes. Keep the rail, floor and prices steady. |
| 70–90 s | The seed curls up. The palm settles. | Hold one window lit as the clue for late arrivals. |

Reduced motion holds the open seed, hanging drop and lit street. Muting preserves the full story. Use emissive surfaces for the water streaks, opaque faceted cobalt for the head, small translucent vanes edges and a single soft light at the boat. Test the warm eyes against the background in grayscale. Prefer one readably dark recess to stacked glowing signs.

## Different tricks in different rooms

![Understone mech and assembly table under the garage overhang](understone.png)

The painting opens up the wall for the camera. Keep the actual portal narrow enough to hide the pilot until the visitor steps through. Make the three mint sensors and hollow hex joint legible at both scales. The pilot has stopped work for tea. A tiny cup in the kit rewards anyone who spotted it.

- **Understone.** Use the rock over the garage as a cutaway. From the main walk see only a four-panel shutter and a line of tiny workshop lights. Inside, the ceiling is the underside of a half-built giant mech. A folding finger overhead demonstrates the same snap joint sold in the kit. Send its shadow across the bench, away from the floor.
- **Grin Theatre.** A huge row of enamel teeth doubles as a proscenium. The teeth withdraw vertically to reveal a second smaller smiling stage inside the first. Mab and the split-face cast take their bows in the inner stage. Only a deliberate press starts the performance. Keep a continuously lit side gallery with still product portraits.
- **Couture.** From across the void a large suspended jewel reads as a pearl. Up close it is six open lacquer wardrobes seen edge-on. Walking past the curved cases changes the silhouette from a pearl to a fan of complete outfits. Use parallax so the effect survives reduced motion.
- **Goo Falls.** Echo the rising spring in miniature. Follow one lime bead from the well up to the nozzle, then behind the [five arches](well.svg). Leave the two selling faces still. Hold this sequence during the Tidekeeper reveal where both are visible.

## Test the reveals

The first paintings describe a mood. For the mock-up, keep the current store shell, the painted barrel ceiling and the original spiral. [The section test](sightlines.mjs) traces centre rays, checks the rail locations in the real floor and measures nominal colour swatches. Run it with `node docs/plans/park/sightlines.mjs`.

- **Outside.** Mask the eyes from the south without blocking the ground-floor doors. Try a thin opaque frieze on the Loop glass at z 0.19, x −6 to 2.2 from y 5.40 to 8.40. Integrate the west end into the back of Moonmilk. From z −30 and −40, the central rays from both 0.95 and 1.65 m arrive between y 6.12 and 6.85. Show a pink reflection below the mask. Test off-axis views before wrapping the ends.
- **Portal.** P0 stays 3.40 m wide and 2.85 m high. Suspend a second layer of foliage as a garden canopy ending at z 4.87, underside y 2.40. Keep the walk clear below. At spawn z 1.60 the eye rays hit it at 2.62 and 3.17 m. After the step into the light at z 4.20 both rays pass underneath. Keep a pool of still light on the spring so the fountain reads first.
- **Loop north.** Put the seed at (0, 6.20, 21.80) for the presentation pose. Aim the cradle at x 0 and z 23.15 from z 24.20. At 1.10 m eye height the match line crosses the guard 0.969 m above the floor. At 0.95 and 1.65 m it crosses at 0.884 and 1.278 m. Make the cradle a pair of small marks on the clear guard, leaving the middle transparent so the higher view sees the open seed.
- **Attic north.** First responding window at (0, 12.20, 21.80). The 0.95 m view from z 27.20 hits the guard at z 26.00 exactly 1.05 m above the floor. Retaining the old top rail would hide it. At both overlooks use a 2.4 m wide clear guard bay centred on x 0, with opaque posts at the edges. Carry a clear cap across the opening. Preserve continuous collision and hand support. Check reflections, the ramp behind the fin and seated views from either side.
- **Body.** Use a faceted opal core suspended inside a hollow cobalt water shell. Three independently folded glass vanes open around the seed socket like gloved fingers. Give the face a pair of asymmetrically set amber lenses. Repeat the broken crescent motif at the shoulders. Drop the coral antlers, fish tail and fins from the early study. Separate the blue plane `#4083e8` from the plum backdrop `#211535` with a thin mint edge `#7eeae7`. Nominal contrast is 4.60 to 1 for blue and 12.11 to 1 for mint. Measure the lit result in grayscale as well.
- **Clearances.** Retain the 11.30 × 5.00 m island at (0, 20). Below y 3.00 restrict all movement to |x| ≤ 4.00 so people can sit on the ends. From y 3.00 to 12.80 stay within |x| ≤ 5.20 and z 17.60–22.00. This leaves 1.08 m to the overlook rail. The eyes sit at y 9.10. Above y 12.80 taper to |x| ≤ 4.80 and z 18.00–22.00. Cap the highest spire at 15.00. The [train sweep](study/train.md) leaves at least 0.466 m from the show to the moving cars and 0.910 m to all twelve pendants. Shift the front east pendant from z 7 to 7.65 to resolve the existing train strike.
- **Focus.** At 36 s berth the train behind the far ridge. Pause the tube launches, other bright shows in view and the bank of signs. Release the train first after 70 s. Keep the track clock continuous through each pause. Hold nearby effects in their quiet poses until the face settles.

## Southern stream bend

See [Crescent crossing](study/crossing.md) for the working flight, the petal gate, the mountain changes and silhouettes at both viewing heights.

Set the centre at (x 34, y 11.69, z −68). The original east site is hidden by [Starfall](../../../art-source/shelf-atlas/display-lab/floor/arrival.js). Picture the orbit coming up out of the water. Pitch the 28 × 14 m ellipse about the x-axis, its south end high by 32°. For angle t, use x = 34 + 7 cos(t), z = −68 + 14 cos(32°) sin(t), y = 11.69 − 14 sin(32°) sin(t). Hold the pods upright. Keep the south side free of supporting spokes. The low pass is on the stream side.

On [Claude’s closer mountain](https://github.com/TmTvrn/esper-elfy-bopis/tree/8029539f/coordination/refactor/claude/exterior) reserve a radius of 18 m around (34, −68) for the track and planting. Move one eastern flower from x 8.40 to 14.40 at z −38.80. The [mesh survey](orbit-survey.md) gives 2.56 m of vertical clearance at any upright yaw for a 2.40 × 3.20 m pod hanging 1.80 m below the rail. Reject the x 40 alternate. One planting variant leaves only 58 mm, and another grows through the hull.

From the crescent at (1.50, −32.00), all 360 sampled pod centres are visible at eye heights 0.95 and 1.65 m. Two neighbouring positions share that view. Keep it before boarding. Behind the gondola at (0, −34.50) all 360 are hidden. Test the whole silhouette against the sky in the live lighting before fixing the finish.
