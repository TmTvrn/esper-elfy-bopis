# Pond and Motor Pool · occupied routes

**Trial bay A at (18.44,10.80). Keep the side aisle open for visitors and move Motor Pool’s G view out of the restroom.** This complements the [entrance and dining checks](amenity-test.md) on 6026f1be. Coordinates are Station (x,z) in metres. All changes below were modeled in memory.

![Station parking, restroom and second-cart test](amenity-test.svg)

## Parking comparison

| Check | A · beside Ladder Track | B · beside Pond |
|---|---:|---:|
| Center of parked 0.90 × 1.52 m envelope, long axis along z | (18.44,10.80) | (18.18,3.20) |
| From (15.25,6.10), across then along z | 7.89 m | 5.83 m |
| Nearest existing stop to parked rectangle | Quarry 1.55 m | Bay 25 close approach 1.64 m |
| Side pass via (18.45,6.10) → (18.45,1.65) | 100 mm spare with close-up occupied | 630 mm overlap |
| Existing landing positions displaced | 0 | 0 |

I compared each box against the 0.50 m player at 147 ground entries including shared positions from [tour](../../art-source/shelf-atlas/display-lab/floor/tour.js), [sitePlaces](../../art-source/shelf-atlas/display-lab/floor/site.js) including 29 feature stops, and bay viewPoint at default and 2.12 m. No authored center ray with finite yaw and pitch hit A in the first 5 m at eye heights 0.95 or 1.65 m using 1.8 m obstacle height. This covers standard stops. Custom runtime offers and off-axis sightlines still need a loaded-store pass.

## Waiting family and second cart

Both parking cases include a waiting family at (17.05,7.55), represented by a 1.20 × 0.70 m footprint. The parked cart stays in its bay. Test these movements separately, in both directions, starting at the X snack stop.

* **Pass, 19.35 m.** (10.50,4.61) → (12.20,4.61) → (12.20,6.10) → (18.44,6.10) → (18.44,8.95) → (17.34,8.95) → (16.85,14.90). The diagonal leaves 127 mm to the stationary crane family’s buffered bounds. The two turns at z = 8.95 leave 167 mm to the waiting family.
* **Room, 9.74 m.** From (12.20,6.10) turn at (15.25,6.10) toward (15.25,2.60). Minimum 187 mm at the column. Turn inside with 107 mm spare to the changing bed.

I swept the buffered rigid rectangle along each leg, testing projections on cart and world axes. Each swivel turn uses a square enclosing its full diagonal. The [crane party](../../art-source/shelf-atlas/display-lab/floor/browsing.js) at (18.13,13.99), yaw −0.15 rad, was enclosed by the axis bounds of its rotated buffered cart. The animated mesh stayed within these horizontal bounds over 360 samples at 30 Hz.

With A occupied I also moved the player at 1.20 m/s through CollisionWorld.slide, avoidShoppers, browsing.step and [shopperFlow.step](../../art-source/shelf-atlas/display-lab/floor/shopper-route.js) at 60 Hz. Starting at 0, 11, 29 and 67 seconds, all 16 runs reached the endpoint with zero shopper corrections. The 11 moving checkout carts never exceeded x = 1.13. These trials exercise the nearby browsing party. They provide no evidence about moving crowds entering the east aisle. Cart sweeps and live player simulations are separate.

## Motor Pool camera

In the private lab, [the settled speedway view](https://github.com/TmTvrn/esper-elfy-bopis/issues/36) shows the changing table and the patterned doors. The [current G stop](../../art-source/shelf-atlas/display-lab/floor/tour.js#L36) at (14,2.10) is **inside Pond**. Its authored ray hits the east wall at (16.98,3.54), height 1.51 or 2.21 m. This predates either parking candidate.

Use [the ramp-side view at (10.85,8.85)](speedway-test.md) for the overview. Both eye heights show the loop with its sign in Explore.

Reserve (17.65,3.60) for a close-up facing the [magnetic loop](../../art-source/shelf-atlas/display-lab/floor/speedway.js) point (19.56,4.33,2.54). Yaw −1.064 rad, pitch +0.997 cart or +0.887 standing. The rays cleared world solids to the target and hit the isolated Speedway assembly at 40 quarter-second samples per eye. B overlaps this viewer. Even a perfect aim here crops more than half the rail at 960 × 640 with a common +51° pitch.

## Privacy is separate from collision

[The 161-stop screen](tour-audit.md) found that the Ladder Track viewpoint opens a 51.52 mm seam behind the visitor. Start by testing a 200 mm shift toward the ramp.

[The pocket doors](../../art-source/shelf-atlas/display-lab/floor/privacy.js) are visual. The fixed jambs define physical collision. For reproducibility use center (15.25 + offset,4.26) plus t × (sin θ, ±cos θ), t = −1.20…1.20 in 0.001 m steps, θ measured from the normal. Sweep the buffered cart tangent to the line. Feed its center to addPrivacy’s update and test the two 54 mm thick panel bodies at their returned positions, excluding decorative relief.

| Case | Jamb overlap | Panel envelope overlap in either direction |
|---|---|---|
| Centered, 0° | None | None |
| 0.20 m to the right, 0° | None | Yes |
| Centered, 15° or 30° | None | Yes |
| Centered, 0°, observer 0.85 m behind cart | None | Yes |

These are buffer incursions. A person alone can pass. At 0.80 m normal distance the panels expose 0.92 m. For an attached cart only, a test input using distance to the nearest edge, max(0, |t cos θ| − 0.76 cos θ − 0.45 sin θ − 0.05), centered on the sensor, cleared those samples. Gate that signal on a crossing trajectory and confirm closure after the trailing person. Reject opening for bystanders, especially the waiting family. Retain normal on-foot privacy behavior and rerun the original timed control before integration.
