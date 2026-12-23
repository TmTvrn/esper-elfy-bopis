# Moon Buddies · let the rocket keep its exhaust

**Try 165 above the left launch wall.** An earlier exhaust placement puts the cheek on a fin and the nozzle. Keep a tiny blue fingertip against the crescent, with a broad peach underside that reads from below. From the gate side, reveal the moon first. From Cloud Choir, let the cheek dominate. Use a few existing star positions to lead the eye toward Cloud Stack without crossing the passenger.

![Dimensioned Moon Buddies elevation comparing exhaust and upper cloud placements](moon-test.svg)

**[Preferred tilt after the aisle test](moon-more.md)** · Keep the lower cheek at d 1.60. Bring the upper edge back to d 1.20, gaining 21 px over the crown in the 540 high cart shot. The face-on comparison below keeps depth fixed to isolate the height change.

### Two placements on the existing wall

Coordinates are metres in the [wall frame](../../art-source/shelf-atlas/display-lab/floor/sky-walls.js#L253-L255). For a customer facing the wall, u increases to the right, h rises from the Attic and d projects into the aisle. World (x,y,z) = (16 − u, 10.8 + h, 45.98 − d). Both trials use a **2.64 × 1.44 m** face and a **1.08 m** moon, front at d 1.60.

- **A · Exhaust.** Face center (−4.85, 3.37), moon (−5.24, 5.01). A 0.48 m deep cheek occupies h 2.65–4.09. The [lower fin](../../art-source/shelf-atlas/display-lab/floor/sky-walls.js#L50-L80) centers at (−4.04, 2.99, 1.062) and extends to d 1.338. Even the gold nozzle centered at (−4.88, 3.28) is inside the outline. Reject this position.
- **B · Upper cloud.** Face center (−4.85, 6.32), moon (−2.92, 6.49). Sculpt the cheek from d 1.12 to 1.60, tapering the underside up from h 5.60 at front to 6.18 at back. Keep the [ceiling](../../art-source/shelf-atlas/display-lab/floor/hall.js#L338-L351) clear at h 7.70. Set **173 Skipwick** on the right horn at (−2.35, 6.82), 0.32 × 0.44. Put **147**, the violet courier, at (−1.55, 6.55), 0.42 × 0.44. Line up the orange sphere with a small arc behind it. Their 13–22 px widths make them silhouette discoveries. Keep the logo, all three gates and the original passenger. No new stock positions.

### What each approach can show

Measured projected center spans in pixels, width × height. These are geometry estimates for a deliberate upward glance, with no new assets rendered.

| Approach and eye | A cheek | B cheek | B moon | Porthole | Cloud Stack price panel |
|---|---:|---:|---:|---:|---:|
| Choir, cart 0.95 | 230 × 110 | 185 × 72 | 61 × 51 | 87 × 82 | 51 × 10 |
| Choir, standing 1.65 | 245 × 123 | 194 × 79 | 63 × 55 | 91 × 91 | 54 × 12 |
| Gates, cart 0.95 | 80 × 72 | 72 × 56 | 40 × 46 | 49 × 68 | 32 × 8 |
| Gates, standing 1.65 | 83 × 78 | 73 × 59 | 41 × 49 | 51 × 73 | 34 × 9 |

From Choir the [logo](../../art-source/shelf-atlas/display-lab/floor/sky-walls.js#L97-L116) spans 171–175 px. The gate-side turn crops it at the right edge. Check the full wordmark on the frontal pass. Even the closest angle barely fits the Cloud Stack panel. Use the [Updraft close view](../../art-source/shelf-atlas/display-lab/floor/updraft-feature.js#L19-L31) for the $24 read and test **TURN, LIFT, ROLL, TOSS, LOOP** on the four demos. The [panel](../../art-source/shelf-atlas/display-lab/floor/updraft-art.js#L145-L151) is 603 × 94 mm at (−2.9122, 0.387, 1.641). The porthole reference is the 1.253 m outer disc at (−3.232, 4.046, 1.801).

### Reproduce before approval

- **Walk.** Query [buildFloor().world.solids](../../art-source/shelf-atlas/display-lab/floor/plan.js#L87) at 6026f1be. Walk world z 40.15 between x 21.50 and 14.50. The Soft Friends end reaches z 39.35, leaving 0.80 m to the centerline. The Moon Buddies [footprint](../../art-source/shelf-atlas/display-lab/floor/walls.js#L45-L53) starts at z 44.33. The proposed front sits 50 mm inside it. Check both directions with a passing shopper.
- **Look.** At each mark aim horizontally at world (x,z) = (19.80, 44.77), then pitch up 22°. At 960 × 640 and [75° vertical field](../../archive/gray-store/src/render/cameras.js#L9), project with focal length 417.032 px. Divide camera-right and camera-up offsets by forward depth after pitch. Subtract opposite edge-midpoint projections, using horizontal differences for width and vertical differences for height.
- **Check the crop.** Inspected the existing standing and cart captures of both named shots. [Moonport](../../art-source/shelf-atlas/display-lab/floor/tour.js#L11-L17) uses x 16, z 39.41, local eye 1.62 and pitch atan(1.40 / 5.78). [Cart preserves pitch](../../art-source/shelf-atlas/display-lab/floor/play.js#L714-L752). At d 1.60 the upper frame reaches h 7.11 from the cart, leaving only **4 px** above B, versus 40 px standing. Updraft’s named close view starts at 1.075 m and intentionally omits the upper wall. Verify moving headroom, supports, mesh overlap and whether the passenger still separates from the cheek on the oblique return before committing.
