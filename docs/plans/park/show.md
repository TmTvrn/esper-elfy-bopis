# The sixth boat · Show direction

## Frame the surprise

**Bridge.** Keep the mountain close enough that visitors lose its summit as they pass under a shelf of blue basalt. Look through a slit between two fans of luminous leaves. A pod glides out over empty air, and a second curved rail catches it a beat later. Daylight between the crescents is essential. Retain the winged wheel crest at the entrance. Split the brass pavement inlay into three arcs with the same gaps. Put six pink pips in it. One is dark.

**Threshold.** Let the low lintel temporarily cut off the creature's eyes. Through it, the spring looks like an ordinary fountain until a drop climbs. After two more steps the whole face appears. Keep a broad area of dark plum rock behind the eyes. Remove competing starbursts in that cone. Use the ramp for a long, oblique view of the translucent fin. Leave clear glass around the lift for an equivalent reveal.

**Loop.** The boat appears to come to the railing. It actually holds well inside the void. Line up a small empty gold cradle on the near side of the glazing so that the boat appears to dock for a visitor looking across it. Show a miniature sleeping seed in that cradle for visitors outside the alignment. Etch a shallow map of the six berths in the top. Keep the handrail continuous.

**Attic.** The underside of the crown looks like an uninhabited rock from below. From up here, a tiny illuminated funicular carries a seed from the orchard to a home. Set the first windows low on the sloping front edge so a seated visitor can see them. One little room contains a model of the entire store. Put a model of that room in the miniature homes case at A1.

## Let visitors catch the show halfway through

| Time in a 90 s cycle | Action | Light and sound |
| --- | --- | --- |
| 0–36 s | A single droplet hangs crookedly. The seed sleeps on an open fin. | Warm eyes, quiet water and constant shelf light. |
| 36–44 s | The last droplet climbs. The gaze follows it. | A soft rising interval travels up the spring. |
| 44–55 s | The fin turns slightly. A seam opens and the seed blinks. | The pink hull lights the underside of the face. |
| 55–70 s | A tiny carriage crests the orchard. One window answers, then a whole street. | Three warm notes. Keep the rail, floor and prices steady. |
| 70–90 s | The seed curls up. The fin settles. | Hold one window lit as the clue for late arrivals. |

Reduced motion holds the open seed, hanging drop and lit street. Muting preserves the full story. Use emissive surfaces for the water streaks, opaque faceted cobalt for the head, small translucent fin edges and a single soft light at the boat. Test the warm eyes against the background in grayscale. Prefer one readably dark recess to stacked glowing signs.

## Different tricks in different rooms

![Understone mech and assembly table under the garage overhang](understone.png)

The painting opens up the wall for the camera. Keep the actual portal narrow enough to hide the pilot until the visitor steps through. Make the three mint sensors and hollow hex joint legible at both scales. The pilot has stopped work for tea. A tiny cup in the kit rewards anyone who spotted it.

- **Understone.** Use the rock over the garage as a cutaway. From the main walk see only a four-panel shutter and a line of tiny workshop lights. Inside, the ceiling is the underside of a half-built giant mech. A folding finger overhead demonstrates the same snap joint sold in the kit. Send its shadow across the bench, away from the floor.
- **Grin Theatre.** A huge row of enamel teeth doubles as a proscenium. The teeth withdraw vertically to reveal a second smaller smiling stage inside the first. Mab and the split-face cast take their bows in the inner stage. Only a deliberate press starts the performance. Keep a continuously lit side gallery with still product portraits.
- **Couture.** From across the void a large suspended jewel reads as a pearl. Up close it is six open lacquer wardrobes seen edge-on. Walking past the curved cases changes the silhouette from a pearl to a fan of complete outfits. Use parallax so the effect survives reduced motion.
- **Goo Falls.** Echo the rising spring in miniature. Follow one lime bead from the well up to the nozzle, then behind the [five arches](well.svg). Leave the two selling faces still. Hold this sequence during the Tidekeeper reveal where both are visible.

## Blockout checks

All dimensions below are proposals in metres. Keep the current wheel and train assets available for comparison.

- Put the spring at (x 0, z 20). Retain the [existing wheel collision rectangle](../../../art-source/shelf-atlas/display-lab/floor/plan.js) of 11.30 × 5.00 for the first walk. Mark the full footprint with a shallow island so the boundary is visible. Keep every pose within x ±5.50 and z 17.60–22.40. Try the boat at y 6.65, eyes at 9.10, first windows at 11.35 and highest spire at 15.00. Replace the old 12.50 m height in the blockout. Verify shadows, cameras and clipping at the new top.
- The [roof train](../../../art-source/shelf-atlas/display-lab/floor/train.js) follows an ellipse at y 14.55 around (0, 16.8). At the crown's far corner (5.50, 22.40), (5.50/9)² + (5.60/11.70)² ≈ 0.60, inside the track centreline. Check swept car volumes, suspended scenery and roof supports before freezing the crown.
- Test the exterior orbit centred at (80, −22) beside the [stream](../../../art-source/shelf-atlas/display-lab/floor/surroundings.js). Pitch the orbit plane 32° above horizontal. Try a 28 × 14 m ellipse centred 11 m above the local waterline. At 14 m maximum radius the centreline stays east of x 62. Check pod overhang, terrain, sightline from Luna and the bridge approach. Start with scenery only. Boarding and new traversable paths need separate tests.
- At P3 the gold pedestrian trace cuts too close to the west pier for a buffered cart. Keep the centre path open. Visit the well via the optional reversing spur in [walk.mjs](walk.mjs), turning at z 19.74. A stopped 1.80 × 1.10 m group at (−20.50, 21.40) leaves 0.227 m minimum sampled clearance to the rotating cart envelope. The group size is assumed. Still test a second moving cart, queue spill and actual crowd steering.
