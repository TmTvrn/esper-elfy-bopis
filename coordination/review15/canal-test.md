# 159 · A grin above Canal Races

**Test a suspended head with the smile on its underside.** On the walk toward the race, let the green arc at the Minnow end clear the cheek first. On the return, let the tail curl up above the supply pipe. Keep the moving winner star as the reward for finishing. The yellow face can look delighted even when motion and sound are off. This is scenery with no new sales slot.

![Dimensioned aisle plan and alternate head envelopes](canal-test.svg)

## Two placements above the same table

Coordinates are metres at Station on `6026f1be`. [Table geometry](../../art-source/shelf-atlas/display-lab/floor/play-tables.js#L7-L38) and [floor solids](../../art-source/shelf-atlas/display-lab/floor/plan.js) give x 23.80–25.18, z 16.62–19.96, top y 1.60. Both head boxes span z 17.94–19.18. Green loop centres sit 160 mm behind the head centre in x at z 17.30 and 19.52. Keep the entire body over the table.

|Trial|Head x and y|Finding|
|---|---|---|
|A · Low far bank|23.97–24.67, 1.70–2.39|The face fits in the race view. Only 100 mm separates it from the collision top. It fails the 2.40 m overhead criterion. Do not use a low arch or add feet behind the table.|
|B · Hung from above|23.91–24.61, 2.45–3.14|Leaves 850 mm above the collision top. Place the smile at (24.26, 2.50, 18.56). Test the whole expression on approach and the lower grin at the controls. Suspension, lights and sightlines through the actual mesh still need review.|

## What changes on the way back

These projections compare the two unbuilt positions. At x 26.755 aim at (24.49, 1.00, 18.29) using the [75° vertical field](../../archive/gray-store/src/render/cameras.js#L9-L13). Read each trip in either direction. Numbers are degrees above the aim point, cart / standing at .95 / 1.65 m.

|Eye z|A head centre|B head centre|B smile|
|---|---:|---:|---:|
|14.79 · wheel end|13.0 / 13.9|21.5 / 23.1|18.2 / 19.5|
|18.29 · race|22.9 / 25.2|35.2 / 40.7|30.6 / 34.8|
|21.79 · return|14.5 / 14.5|23.7 / 24.6|20.2 / 20.7|

The upper frame edge is +37.5°. B’s head top crops at the race from both heights. The smile centre stays inside, with only 2.7° spare standing. On approach the first loop is 13.1° from the head in plan and the tail only 4.2°. Returning, the tail separates by 11.8° and the first loop by 7.1°. Check the silhouette with the body drawn before promising a reveal. The supplied standing Canal, aisle and Pond Pals reference cameras use 2.02, 1.62 and 1.289 m respectively. They show the existing fixtures only.

## Protect the game and the neighbors

* [Both checkers](../../art-source/shelf-atlas/display-lab/floor/canal-live.js#L73-L86) span x 23.986–24.994 at z 17.874 and 19.444, each ±.046. The [water heights](../../art-source/shelf-atlas/display-lab/floor/canal-feature.js#L3-L14) are .874 and 1.012 m. Both proposed boxes sit above every eye-to-stripe segment. The upper pool is already above a .95 m eye. Its top cannot be read from below. Preserve the portholes, badge and [side view of the lock](../../art-source/shelf-atlas/display-lab/floor/canal-live.js#L120-L165). Do not promise a visible checker through the mouth. Keep the gates, [spray, moving boats and tie result](../../art-source/shelf-atlas/display-lab/floor/canal-live.js#L275-L332) untouched.
* Calling [shopTarget](../../art-source/shelf-atlas/display-lab/floor/shop.js#L74-L96) against the four banks at x 26.755, both eyes, exact slot aim returned **8/8** lever and button centres at z 18.29. Facing the opposite wall at z 20 gave **12/12** Pond Pals and **16/16** Boatyard sale and demo targets. At z 23.64 SipZip and the rain action gave **8/8**. Those 44 center aims verify selection geometry only. Keep all cartons, the Minnow and the [wheel](../../art-source/shelf-atlas/display-lab/floor/splash-wall.js#L52-L65) in place.
* The east aisle to x 28.33 is 3.15 m wide. A .90 m parked cart leaves 2.25 m, below the turn requirement. Keep both 2.40 m squares free during turns. They overlap active visits, so simultaneous use remains unverified. Only .99 m separates the rear from Build & Rescue. Keep the queue, supports and any new point of interaction out of that gap.
