# What moves with a toy?

[Room plan](README.md) · [Set ledger](sets.tsv) · [Bay addresses](bays.tsv) · [Product homes](products.tsv)

Start with the mechanism a visitor can touch. Move its controls, camera, subtitles, sound, sample, stamp and stock together. A wall can stay in place while the whole activity changes. A child turning the crank near the water arch should see a wave forming, not a clock advertising the other floor.

The ledger covers [38 wall assemblies](../../../art-source/shelf-atlas/display-lab/floor/walls.js), [14 islands](../../../art-source/shelf-atlas/display-lab/floor/islands.js), [68 feature visits](../../../art-source/shelf-atlas/display-lab/floor/features.js), eight other [visit keys](../../../art-source/shelf-atlas/display-lab/floor/site.js) and 23 physical sets or exceptions. These overlap by design. For example, wall-slime releases the rear shell and visit-monstermaker assigns its counter. Public facilities, crew rooms, freight and lift clearances follow [amenities](amenities.md). SweepVolt stays crew-only on the service side of the Station.

Read source coordinates in metres as wall or island origins, visitor positions or representative set anchors, rounded to 1 mm. The target is a room and fitting instruction. For a cameo the room owns the motif and the source footprint stays in place. Keep allows a new pin or finish. Move transfers the activity into the named host. Retire removes the old use, including its prompt. Preserve source assets. No placement changes have shipped.

## Build the exchanges first

- **Rear wall pairs.** Reuse the two 12.60 m shells at x ±16, z 45.98 on each lower floor. Station west takes the mech, east takes the ink rollers. Loop west takes silent co-op, east takes the escapement. Refit within the existing depth and 4.66 m wall height. Keep tall Attic backdrops within their own 7.38 m envelopes. No imported Attic crowns downstairs.
- **The west well.** Keep the Bubbleform and wand silhouettes for the ledge sightline. Relieve them as rock and gauges. Send actual water toys to 31 at address 22. Avoid a second selling face on the back of Brickworks at address 31. Fit Gunkworks flush into the south face of Goo north, x −22.50…−15.50, z 29.15…29.65. Reduce its projection to the 0.50 m strip. Arch 5 carries the dry pack, the well carries the wet trial and the seven vinyl sales windows stay upstairs. Release the old slime wall only after the Gloop return and dry counter are assigned.
- **Split the benches.** Leave the crystal cradle in the Station listening bench. Send the music controls and Aftertone to L2. Carry the left and right Noise Parade actions into separate panels of the former clockshop wall. Retire competing audio at the public Wander Stage. Stage 03 remains a separate operational pickup.
- **Keep P4 neutral.** Remove the Jawbox trigger and Windwonder satellite before testing the route. Place the puppet in the rear curtain cabinet with one opt-in palm. Fit its action inside the cabinet instead of stacking the old 4.54 m box on the stage. Gravity play belongs to the opposite wall at L3.
- **Service access.** Remove the old garage shutter, slate, bevel and Science endcap together. Keep the 2.50 × 2.40 m opening and east bypass clear. Move Riftwick 0.36 m east. Keep the reading chair and quiet room approaches clear when installing the seed trail. Preserve the cold return separately from the [dry checkout assortment](checkout.md).

## Three stale visits fail routing

In the draft collision model, Goo north covers Solweft, P5 west covers Seed Games and the Spring Seed press stop lies 0.19 m from P5 east. All three original targets fail. The following replacement points reached their destinations using the same-floor planner from the Lantern Lift approach (x 6.35, z 9.47 downstairs or 5 upstairs). Clearance is distance from the point to the nearest solid intersecting the 0.05–1.80 m body band. These are visitor points, never new fixture centres.

| Visit | Floor | New x, z | Path m | Clearance m |
| --- | --- | --- | ---: | ---: |
| Seed Games | Attic | 22.12, 7.01 | 18.65 | 0.910 |
| Spring Seed press | Attic | 27.14, 4.68 | 21.67 | 0.842 |
| SipZip | Station | 26.67, 23.66 | 29.99 | 1.026 |
| Gunkworks | Station | −22.34, 28.08 | 35.35 | 1.070 |
| Riftwick | Station | −24.34, 28.76 | 37.42 | 1.881 |

Remove the Solweft pin outright. Fold the thread sample into the loom visit on A1. Deactivate the tasting stop beside Bolt Crew when sampling joins L4. Re-aim the Spring Seed press toward its new visitor, checking the P5 jamb and the reach of the interaction. Recheck all relocated targets, approach direction, queues, sightlines and moving parts with production geometry. These results use [sketch.mjs](sketch.mjs) over Explore solids and do not certify cart turns or hand reach.

## Prevent phantom stock

[Inventory builder](../../../coordination/vendor/stock/build.mjs) gives 213 registered slots across 75 banks. All 204 IDs belong to one bank each. Six have multiple slots within that bank. Petals, Coil, Stars and Drizzle Bead each have two, Dewdrop Minnow has three and the Riftwick box has four. Keep the 690 units. Windwonder's island repeats the display without creating another inventory bank.

Use the product ledger for all 52 selling stops. The only cross-room split is the two Packier Expedition Packs from knitrail into A4 trail gear. Within S1, chill and treats also split across fixtures. Rebind the nine keepsake presses to their host activity, including Nectar Keeper with tasting, Copper Scoop with Gunkworks and Night Pearl with the lit gallery.

Finally inspect [stock.js](../../../art-source/shelf-atlas/display-lab/floor/stock.js). The partners array for bays 01–24 and the related overrides can silently refill relocated ends with another family's prints. Rebuild ends, rear shelves, window cards and fitEnd from the destination bay's approved family. Keep deliberate samples inert, including the workshop latch demo. If a source has no matching family, leave its facing empty for review. Never fall through to another vendor or create a new hit target from a printed pack.
