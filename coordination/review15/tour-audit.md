# Tour privacy and obstruction audit · 6026f1be

**Speedway is the only confirmed wrong-room destination on G.** The other 160 stops passed the structural sightline screen. Two additional privacy problems involve the Ladder Track sensor and the separate N itinerary.

## Stops to test

| Stop | Observed | Candidate for a reversible trial |
|---|---|---|
| G 3 · Motor Pool | All 36 sampled rays hit Pond before the target. The first rendered wall surface is 3.33 m away. | Use the [ramp-side trial](speedway-test.md). |
| G 150 · Ladder Track | The camera faces its own display but opens Pond 51.52 mm behind it. | Move x from 13.90 to 13.70 at z = 5.12. Keep the target at (14.10, 2.17, 10.00). |
| N 6 and 7 · Sun and Moon | These are explicitly named staff washroom visits. Each lands 0.40 m inside its doorway, opening both leaves. | Prefer hall-side stops for the public tour at x = −47.75 and −43.25, z = 5.40. Keep direct room inspection separate. |

The [Ladder Track pose](../../art-source/shelf-atlas/display-lab/floor/tour.js#L26-L30) triggers the [Pond sensor](../../art-source/shelf-atlas/display-lab/floor/privacy.js#L90-L97) because max(0.86, 1.35 − 0.31) = 1.04 m, inside the 1.10 m activation zone. With that pose held, an independent ray from (15.93418, 6.10) in the cross aisle to the WC at (14.03, 0.466, 0.979) reached its mesh through the seam from both 0.95 and 1.65 m. This models a bystander. The G camera itself faces away. At the shifted pose the panels intercepted both rays, the player cleared the jamb by 430 mm, and the two Explore center rays still hit Ladder Track 3.74–3.82 m away.

[The N list](../../art-source/shelf-atlas/display-lab/floor/site.js#L35-L40) has 96 entries. Press 6 for lockers, then N twice to check the [two staff stops](../../art-source/shelf-atlas/display-lab/floor/staff.js#L14-L17). The existing z = 3.60 positions separate the leaves by 1.94 m. Moving to 5.40 closes them and leaves ≥605 mm spare around a 0.50 m player. Use yaw 0 and pitch +35° for the trial. The current −0.16 rad pitch would crop the signs entirely from there. All four corners of each 2.28 × 0.65 m sign fit at +35° from both eyes at 960 × 640. Verify legibility and the shared crew walk in use.

## What the browser showed

* **Ladder Track** · Open `?qa=1&visit=island-claw`. Turn back toward Pond from the original stop. The gold line splits at cart height. The doorway is oblique from there. The view through the seam above is from a separate bystander. Reload, hold Z and D for 10 frames at 60 Hz, coast for 15 and keep the original aim. At (13.726,5.127) the Ladder Track sign and E prompt stayed visible. Turning back showed a continuous pattern with the doors closed. Repeat with C for the lower view. Check both the 960 × 640 default and 640 × 360 with `cast=original`.
* **Sun and Moon** · Start at `?qa=1&visit=lounge`, press 6 and then N once or twice. From the room, hold S for 34 frames at 60 Hz, coast for 15, then move the mouse up 381 px at default sensitivity. The camera reaches z 5.393 with yaw 0 and pitch about +35°. At 810 × 540 both signs were readable and both sets of doors closed at standing and cart heights. The standing frame crops the foot of the artwork. Keep the crew route clear for a separate moving test.

## Reproduce the screen

* Read [tour.js](../../art-source/shelf-atlas/display-lab/floor/tour.js) before its final tuple mapping. Retain target X and Z. Check Station 59, Loop 51 and Attic 51 in Explore at 1.65 and 0.95 m, then with the [named-shot adjustments](../../art-source/shelf-atlas/display-lab/floor/play.js#L713-L755) at standing and cart heights. These 644 poses all passed the player footprint check, including Speedway.
* Cast the center and eight surrounding rays using horizontal offsets −8°, 0°, +8° and vertical offsets −6°, 0°, +6°. Add the tangent offsets along camera right and up to the unit forward vector. Stop at the plane perpendicular to forward through the center ray's authored horizontal range. Against the room, crew partitions, gates, lift walls, rails, columns and exterior walls in buildFloor, only Speedway had a hit across 5,796 probes.
* Cross-check center hits with buildHall geometry, moving privacy panels and box approximations for stocked displays. A near hit can be correct. At front25 both named poses reach Motor Pool's own fixture at 3.45–3.55 m. Moon Buddies' cart ray reaches the nearer tier at 4.01 m. Neither supports moving those stops.
* For every other G pose, project the [Pond WC, basin and changing pad](../../art-source/shelf-atlas/display-lab/floor/guest.js) centers into a 75° vertical, 16∶9 frame. All 365 in-frame probes hit room geometry or a panel at least 420 mm before the fixture center. No G pose opened a crew washroom.

This is a static geometry audit. It does not certify complete display visibility, runtime stock, text legibility, passing traffic or every peripheral ray. Keep the timed route and door behavior fixed for the stop trials.
