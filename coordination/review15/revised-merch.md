# The play area at risk is Cozy Construct

**Keep bay 30 and Cozy Construct in place for the six-maker trial.** The [updated map](https://github.com/TmTvrn/esper-elfy-bopis/blob/0d26d28f6bc1394c026a624088f794667d71bd49/docs/plans/floor-redesign/plan-b-star-hub-constellation.svg) puts the shelf east of Tumble Yard. Moving that bay alone buys **zero** clearance in the new checkout. The [trial brief](https://github.com/TmTvrn/esper-elfy-bopis/blob/0d26d28f6bc1394c026a624088f794667d71bd49/docs/plans/wonder-wheel-floor-redesign.md#L264-L267) still calls for testing the trade. Keep the isolated experiment separate from a whole west-wing rebuild.

![Station with both live payment lines and two alternative Attic trials](revised-merch.svg)

## What occupies the drawing

Measured from [buildFloor](../../art-source/shelf-atlas/display-lab/floor/plan.js) at `6026f1be`. Areas are unions of collision rectangles at each level. They measure fixture occupation. Usable play space needs a separate check. The Attic doorway, family and parking places are explicit test assumptions. No live doorway named Soft Play exists here.

* **Earlier trial.** Both [old crossings](circulation.md) at z 7 and 9 cut through [bay 30](../../art-source/shelf-atlas/display-lab/floor/anchors.js) at (−20.40, 6.50). Its shelf and two ends occupy 11.34 m². In revised B the shelf’s front edge at x −19.9225 leaves 1.92 m to the new wall at −18. A single shopper can stand there, but the wall cuts off the eastward viewing approach and leaves less than a 2.40 m turn. Leave out the full divider and pickup pod in the isolated test. The pod would absorb both bay 30 and Try Me, **33.14 m²** of fixtures combined.
* **Mapped checkout.** The 5.15 × 9.60 m box occupies **49.44 m²**. Of [Cozy Construct](../../art-source/shelf-atlas/display-lab/floor/islands.js)’s 9.92 m², **9.23 m²** falls inside it. The first obstruction starts at z 9.616. Ending a short trial at 9.60 leaves only 16 mm nominal clearance. Do not put trim or a parked family there. The separate 63.24 m² allowance has no assigned corners. Charging 6.80 m east from −17.50 would reach −10.70, overlapping the x −11.13 pillar edge and Express. Those two envelopes cannot be substituted for one another.
* **Two payment lanes.** Preserve the shared [till](../../art-source/shelf-atlas/display-lab/floor/checkout.js) at (−9.60, 8.80), Express at x −11.30 and Family at −7.90. Both enter from +z and depart toward z 2.62. The [Express return](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js) follows x −12.16 after turning, only **0.74 m** from the proposed line at −12.90. That fails the 1.47 m cart spacing if occupied abreast. Stage 03’s [scan approach](../../archive/gray-store/src/game/stations.js) at (−15.50, 3.75) also sits in the first pad. Meter arrivals before branching to the two sides of the till. Do not send eastbound departures back through waiting shoppers.

## Attic stress test at y 10.8

Use a 2.40 m square inside W8 at x −16.33…−13.93, z 32.50…34.90, just beyond Orbit Loom. In both cases the cart is .90 × 1.52 m along z and the family occupies 1.50 × 1.10 m. These are static obstruction checks.

1. **Tumble Yard at (−18.00, 35.90), same heading.** A cart parked at (−19.20, 33.60) would overlap the shifted shelf. Move the cart to (−14.70, 33.60) beside the family at (−16.15, 33.60). Both now intrude into the turn. Reject this doorway. The transfer removes 11.34 m² at Station and adds the same in the Attic. Keep bay 30’s eventual water-play destination separate from this stress test.
2. **Cozy instead at (−17.85, 36.30), unchanged rotation.** Park at (−19.20, 33.60), family at (−17.50, 33.60). The square clears by just 16 mm at Cozy’s nearest corner. Farther along, only 2.16 m remains to W8’s edge at −13.93. Moving this fixture would transfer 9.92 m² upstairs with no net gain. Reject the narrow route. A better future entrance is the **3.00 m** strip x −20.20…−11.00, z 27.60…30.60 between Little Homes and Orbit Loom. Keep the firstcrack display outside that strip and check the Crown route before reserving it.

The Attic tests cannot certify the outgoing Station queue. Passing both levels independently is necessary before any relocation.
