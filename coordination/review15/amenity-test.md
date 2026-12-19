# Visitor amenities · Station and Loop

**Keep the family room and both table fronts. Protect the door approach first.** At [6026f1be](https://github.com/TmTvrn/esper-elfy-bopis/tree/6026f1beab31a6bf0f67e1dea0ffdc2a1a872bb4/art-source/shelf-atlas/display-lab) the unoccupied routes fit a buffered cart. A single stopped cart directly outside the restroom defeats the approach. The ground-floor snack train points upstairs for seating.

[Parking, panel motion and Motor Pool sightlines with visitors present](amenity-more.md) · [Measured Station plan](amenity-test.svg)

## Observed layout and controls

* Station has one public [Family Restroom](../../art-source/shelf-atlas/display-lab/floor/guest.js) in the visitor directory. The Pond doors at (15.25,4.26) give 1.80 m clear between jambs with a 2.29 m header. The room includes a WC, washstand and changing bed. A turn at (15.25,2.60) clears the bed by 107 mm using the buffered cart's full rotation circle. Sun and Moon are crew facilities.
* In Explore, Tab opens the directory, X jumps to [Snack Express](../../art-source/shelf-atlas/display-lab/floor/snacks.js), O visits the Lantern Lift and C changes eye height. Enter the lift from the rear on Station. Select 2 inside for Loop and 1 for the return. I exercised the movement and lift logic directly. The shortcuts were checked in [source](../../art-source/shelf-atlas/display-lab/floor/play.js).
* On Loop the [Chimepuff Picnic](../../art-source/shelf-atlas/display-lab/floor/terrace.js) counter has two 0.86 m painted lanes and two tables with two cushions each. The bench front at z = 0.895 and table edge at 1.265 leave just 0.370 m between collision boxes. A 0.50 m player cannot walk between them. The front is open for a rolling seat. The painted lanes are narrower than a buffered cart by 40 mm each.

## Reproducible approaches

Coordinates are (x,z) in metres. I drove MovementSystem forward between each pair, reorienting at each waypoint, at up to 1/60 s per step. Each listed route worked in both directions. Separately I swept a 0.90 × 1.52 m rectangle along straight segments against buildFloor solids and the job display. At interior bends I reserved a 1.7665 m square enclosing all swivel angles. Margins below are conservative axis gaps to static solids. Lift and door animations are separate checks.

| Level and trip | Centerline in travel order | Length | Minimum margin |
|---|---|---:|---:|
| Station entrance via snack till to Pond | (0,1.6) → (0,2.65) → (12.20,2.65) → (12.20,6.10) → (15.25,6.10) → (15.25,2.60) | 23.25 m | 187 mm at column |
| Station X stop to Pond | (10.50,4.61) → (12.20,4.61) → join previous route at (12.20,6.10) | 9.74 m | 187 mm |
| Station entrance to lift | (0,1.6) → (0,9.65) → (6.35,9.65) → (6.35,7.42) | 16.63 m | 227 mm |
| Loop lift to east or west table | (6.35,7.42) → (6.35,4.68) → (x,4.68) → (x,2.90), x = 2.41 east or −2.81 west | 8.46 / 13.68 m | 85 mm at table |
| Loop Sprout Riot to either table | (10.69,3.72) → (10.69,4.68) → (x,4.68) → (x,2.90) as above | 11.02 / 16.24 m | 85 mm |

The one-floor ride took 5.28 s including gates in each direction. For the dining approaches I added a stationary queue at x = −1.14…0.74, z = 1.19…3.50. The west approach also passed a buffered cart at the east table. That cart extends to z = 3.66, leaving 2.27 m to the rail at z = 5.93. Keep the lift apron and table approaches clear of further queueing.

## Hidden barriers and proposed trial

**Door.** A stationary buffered cart centered at (15.25,5.30), long axis along z, stopped the player at z = 4.691 from outside and 4.289 from inside on the centerline. The [privacy panels](../../art-source/shelf-atlas/display-lab/floor/privacy.js) follow player position. At 0.80 m from the threshold I measured 0.92 m between leaves in both directions. At 1.45 m they were closed. A person pushing a 1.20 m cart from 0.85 m behind its center would still be 1.45 m away when its nose reaches the seam. The doors have no collision solids, so a successful player walk can hide visual clipping. C changes the camera only.

**Trial.** Mark the turn at (15.25,6.10) with a flush ripple and a literal KEEP CLEAR legend. Repeat the three fluted spouts from the [Chimepuff Picnic crest](../../art-source/shelf-atlas/display-lab/floor/picnic-crest.js) as a stationary brass trail to a CART PARK outline via (18.44,6.10) → (18.44,10.80). This 7.89 m spur cleared Motor Pool by 217 mm at the bend. I rejected parking at (18.18,3.20) because it occupies the side passage protected by [guest.test](https://github.com/TmTvrn/esper-elfy-bopis/blob/c192e476cdbf38c3bfe91ddb0dc8faafd181fdbe/art-source/shelf-atlas/display-lab/tools/guest.test.mjs). Add a low PICNIC · LOOP 2 sign with a lift pictogram at the snack train. If a physical cart is attached later, open the doors on its leading edge and hold through the last axle.

**Validation.** With the proposed parked cart added in memory, the timed 4472 planner still measured 99.65 m to shelf and 223.16 m through Stage and Bay, identical to control. All 47 tests passed across guest, privacy, terrace, lift-access, lift-geometry, lift-ride, foodline, picnic-family and route in tools. The [occupied-route follow-up](amenity-more.md) checks a second cart, waiting family and four shopper phases. Before painting the outline, check its visibility from both eye heights on the live floor. Check both exits, privacy closure, lift controls, adjacent toy access and food pickup. Reject any loss of the side passage, blocked browse position or changed timed route. A moving pusher, transfer space, usable sitting interaction, visitor capacity and building-code compliance remain unverified.
