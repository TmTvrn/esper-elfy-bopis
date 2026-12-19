# A place to pause

[Map coordinates and checked approaches](amenities.tsv) · [Park plans](README.md)

Only the Station has a built public restroom. On each map distinguish built rooms from proposed ones. Put the symbol inside the room, break the wall at the actual door and lead the arrow to the approach. Keep signs legible from both 0.95 and 1.65 m. Coordinates are metres from the middle of the front glass. East is +x and north is +z.

![Bubbles from the basin rise toward a seed boat in the ceiling of the Pond family room](pond.png)

The [Pond study](gallery.md) keeps the existing layout. Use a shallow printed light box above the changing ledge. Recess the flowers and bubbles outside the transfer space and keep service panels accessible. The two upstairs rooms each get a different overhead view of the same journey.

## Follow the Lantern Lift

- **Station.** Board on the north side of the [glass car](../../../art-source/shelf-atlas/display-lab/floor/lift-shaft.js) at z 8.54. The [Pond family restroom](../../../art-source/shelf-atlas/display-lab/floor/guest.js) sits behind its own wall beside Snack Express. Follow the lily crest around to the north face and enter southward through the 1.80 m opening at (15.25, 4.26). The sightline stop at z 7.60 is out in the aisle. [Sun and Moon](../../../art-source/shelf-atlas/display-lab/floor/staff.js) are crew facilities beyond the west wall. Keep their markers off the public plan.
- **Loop and Attic.** Leave the opposite side of the lift over the short bridge through the 1.60 m gap at z 6.00. Reserve the landing at (6.35, 5.00). From here turn west along the window walk. Two proposed family rooms stack above one another, each with a 1.60 m sliding door facing west at (−16.80, 6.575). Extend the Pond motif with brass reeds, a changing ledge and silhouettes of floating seeds. Keep the south passage free. The Loop has 3.44 m between the room and Six Spoons before any queue. Close off narrow residual gaps behind room walls when fitting neighboring displays.
- **Service.** The [freight car](../../../art-source/shelf-atlas/display-lab/floor/freight.js) sits outside the 60 m public rectangle. On each floor its south sill is (−31.90, 42.60). An off-map arrow belongs in the service overlay. On upper floors use the [west gallery connection](../../../art-source/shelf-atlas/display-lab/floor/site.js). Never draw a path through the west wall.

## Watch without standing in the route

- **Spring.** Cut two 1.50 × 0.50 m ledges at seat height 0.45 m into the east and west edges of the existing island. The center walk at z 15.70 stays clear. Angle the ends toward the rising water. Reserve 0.90 × 1.30 m companion spaces centered at (±6.20, 21.45) for people using mobility devices. Keep moving parts clear of seated heads and reach. The two ledges occupy the final 0.50 m of the island on either side, so the original show envelope requires trimming or lifting at those ends.
- **Goo.** Set a matching ledge behind the Wand bin, facing north with a view east into the tilted well mirror. Its north edge is z 22.70, leaving 1.97 m to the vinyl wall before knees and companions. Reserve a 0.90 × 1.30 m companion space at (−22.25, 23.45). Test the mirror from the seat before fixing its pitch. Enter and return from the west, independently of the one-way P3 route. The planner’s default 34.35 m trip from the lift cuts through the narrow Arch 1 pinch. The table uses the 47.18 m detour via (−27.20, 17.50) and (−26.80, 23.67). The last 3.20 m runs east across a flush, matte band from z 23.07 to 24.27 with no light strip. This approach has 0.97 m minimum clearance from the centerline to static obstacles.
- **Garage bypass.** The well ledge stops 0.745 m short of the Wand bin’s western edge. Keep the northbound walkway west of the ledge on x −26.80. From z 23.67 to 31.50 minimum side clearance is 1.375 m. Deep Glow and Riftwick currently leave 2.755 m at z 25.54–26.775. The revised sketch shifts Riftwick 0.36 m east. The west segment clears 3.10 m with little tolerance. Recheck its joint with the Brickworks back during modeling.
- **Loop.** The two existing [Chimepuff Picnic booths](../../../art-source/shelf-atlas/display-lab/floor/terrace.js) face the atrium. Their tables occupy the space directly ahead of the cushions. Mark the approach beyond the table and keep a companion space beside it.
- **Attic.** The [Stillgrove reading room](../../../art-source/shelf-atlas/display-lab/floor/readingroom-feature.js) is an open interactive display. Add a separate enclosed Orchard quiet room east of the rear puzzles, with a 1.60 m east door, no through traffic and no show audio. Put a fixed bench at x 13.15–13.65, z 34.00–35.50. Keep the center at (15.20, 34.75) clear. Use low steady light and a tactile leaf on the door. Point to this room at every lift lobby.

## What was checked

The walking distances start at each floor’s Lantern landing and end at the approach, excluding lift travel. The radius is the horizontal distance to the nearest solid at that point. For open seating, empty door coordinates mean the approach faces the named side. Booth bounds cover the cushions, and lift bounds cover the car or shaft apart from the entry bridge.

The check used [Explore geometry](../../../art-source/shelf-atlas/display-lab/floor/plan.js) at `be26a345`, the ten Station rectangles and stopped group in the [walk study](walk.mjs), the well ledge, three proposed room shells with 0.15 m walls and the quiet bench. No added amenities overlapped an existing solid at walking height. The pedestrian planner connected the lobbies to all listed approaches. Entering the rooms also worked at Pond (15.25, 2.75), the two upper family rooms (−15.30, 6.575) and Orchard (15.20, 34.75).

An independent 0.10 m grid search blocked the upper atrium opening, Station ramp and floor obstacles inflated by 0.80 m per side. It connected each public approach to its own lift landing, allowing a 1.50 m wide path to the nearest grid point. This checks static space. Recheck with fitted interiors, queues, companions, moving props and the final layout. Sightlines, acoustics and accessible use still need an in-world trial.
