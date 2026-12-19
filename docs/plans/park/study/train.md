# The roof express and the sixth boat

[Show cues](../show.md) · [Sweep test](check-train.mjs) · [Explore train](../../../../art-source/shelf-atlas/display-lab/floor/train.js) · [Hall pendants](../../../../art-source/shelf-atlas/display-lab/floor/hall.js)

**Keep the train. Shift one existing pendant.** The proposed Tidekeeper and orchard clear the train at every phase, including a 36–70 s hold. Explore already has a collision independent of the show. At train clock 8.727048 s the engine’s lower wheel pair at instance 2 cuts through the front east cord. A ray up the cord hits the wheel mesh at (3.939477, 13.183774, 7.00). Move this cord, gem, bulb and ceiling anchor together to z 7.65, holding x and height. This is a tested proposal. The live hall still needs the change.

Run `node docs/plans/park/study/check-train.mjs` after installing the game dependencies with Node 22.15+ or 24. The test expects to reproduce the old strike and clear the proposed layout. When the live pendant moves, remove the simulated offset and replace the strike assertion with a saved old-position fixture.

| Pair | Conservative gap, metres |
| --- | ---: |
| Show to engine, three cars and all 16 wheel pairs | ≥ 0.466 |
| Show to rails, sleepers and hangers | ≥ 1.680 |
| Show to track bulbs | ≥ 1.699 |
| Show to all twelve pendants, before and after | ≥ 0.910 |
| Train moving parts to pendants after shift | ≥ 0.186 |
| Track and bulbs to pendants after shift | ≥ 0.251 |

## What the bounds cover

- **Show.** Transform every mesh vertex in [keeper](keeper.mjs) and [village](village.mjs) at 0.25 s steps through 90 s. Compare against a deliberately loose box spanning x ±5.2, y 0–15 and z 17.6–22.30. This extra 0.30 m at the rear is test padding only. Keep the tighter [design limits](check.mjs). Between samples the static meshes stay fixed. Moving lenses stay within 1.71 + 0.182 + 0.177 m of z 19.8. The hull rotates about z and seed petals extend at most 0.336 + 0.105 m radially. The tram follows its short wire. Even the wrapped droplets remain inside the box at either end of their reset. This argument depends on the present motion equations.
- **Train.** Run the actual update across a full 22.9141 s lap, independent of the show clock. Enclose each baked vehicle, including the headlamp and couplers, and use full-spin wheel bounds in its local frame. This covers any wheel phase after multiple laps. Check static track and lights by triangle boxes. Read both rows of six pendants from the hall instances and validate each suspension, gem and bulb, including distant geometry.
- **Between train poses.** At 4,096 uniform time steps the nearest pose is within 0.00280 s. The 200-chord length lookup on the 9 × 11.7 m ellipse gives angular speed under 0.317 rad/s at 2.85 m/s. Its minimum chord length per radian exceeds 8.999 m. Centre displacement stays under 0.0104 m. Tangent heading changes at most 11.7/9 times the anomaly change. Add 0.00041 rad for Three’s endpoint tangent approximation. At a checked maximum reach of 2.30 m this costs under 0.0037 m. Subtract 0.016 m from every moving gap.
- **Still open.** Recheck after changing geometry, train speed, curve sampling or animation. This test excludes cable sway, new rigging, particles, ride-camera framing and the train parking cue. The parking cue can be tuned for sightlines independently of clearance.
