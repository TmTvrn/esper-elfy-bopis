# Night Circuit and west gates

[West gate detail](apron.svg) · [Alignment and checks](transit.py) · [Transport review](audits/05-transport.md) · [Staffing tests](service.md)

## Three stops across the building

**Decision 14 · movement.** Keep the three boarding levels. Let a passing car cast the first moving shadow across the rust skiff court. Frame SKY through the canopy, darken the northwest bend in ink-blue rock and screen both sides over receiving. Open the south window on the sixth boat as TREE approaches. Come out above the orchard, turn toward the tide clock and disappear behind ferns before crossing the entry. Hold the cold-blue platform edge, warm station windows and embossed Spring / Tills arrows steady when the scene stops. Hide the Pond behind a solid return wall. Test views in both directions at cart and standing height before approving the screens.

| Stop | Track centre x, z | Level | Platform reservation | Link back |
|---|---|---:|---|---|
| RAIL | 70, 18 | 0 | x 62…68, z 4…32 | 6 m level veranda west to east entrance at z 16. The rock shelf continues south. |
| SKY | 0, 90 | +6 | x ±14, z 84…88 | Full-width level bridge to z 80. Keep the west end open toward the north stair. |
| TREE | 0, 60 | +12 | x ±14, z 54…58 | Direct Orchard threshold at z 54. Use PL-E or PL-W for the short trip. |

All three faces have 28 m of level tangent. Reserve 2.4 m through and 1.6 m at the edge on the narrow decks. At 1.2 m² per waiting rider, 36 need 43.2 m² before companion and cart allowances. Hold boarding behind gates on the veranda or bridge and use reservations at TREE. Admit only after alighting. No boarding queue in the Orchard through aisle. Keep a second exit from each deck under review. Rail shutdown sends guests back through these level links to the building lifts. Do not count the train for evacuation.

### Geometry and clearance

Rebuild the gate drawing and run the checks with `python3 -B transit.py` using the plan dependencies. Coordinates in metres +x east, +z north, +y up. Exact tangent lines and circular arcs give **R20 minimum**, versus the R18 planning floor. Vertical parabolic transitions at both ends of each climb or descent replace sharp pitch changes. The steepest is the final 5.7 m descent over 86.56 m with two 4 m easements, **6.9043%**. Plan and inclined lengths by chords of at most 0.25 m are 884.2 and 884.8 m.

Use three short articulated cars on 7 m pitch. Use a 6.2 × 3.3 m body within a 6.6 × 3.3 m check box with centre guidance. At R20 a corner reaches √(21.65² + 3.3²) − 20 = 1.90 m. Reserve 2.25 m per side including 0.35 m allowance, 1.10 m below and 3.70 m above. Through a platform, check the straight boarding face separately at 2 m from centre. Limit lateral displacement to 0.20 m, giving 0.15 m static reserve beyond that limit. Extend interlocked bridge plates after stopping across the nominal 0.35 m gap. Confirm car-end articulation, bearings, edge gates and gap sensing with a supplier.

The check expands the corridor another millimetre for chord error and takes the worst end height on every intersecting segment. Every pair of segments within two half-widths is tested except neighbours along the same continuous tube within 6 m of chainage. There is one crossing at (70,60). Values below are rounded down where safety margins matter.

| Interface | Residual clearance after the reservation |
|---|---|
| Train against train | ≥5.05 m vertical, including adjacent segments either side of the crossing |
| North public and receiving roofs | ≥0.39 m vertical over a hard cap of +10.5. Track stays at +12 from x −74 through +44. No plant or lift overruns in this strip. |
| Southern hall and west crew wing | ≥1.74 m lateral |
| Ground freight apron / vertical cage | ≥4.13 m above a 5 m load / ≥3.74 m lateral from protected shaft |
| DUG / crew parking / guest flying pad | ≥25.74 / 2.74 / 2.74 m lateral |
| Arrival walk / guest motor court | ≥4.01 / 4.62 m total clear height. Keep high vehicles off the walk. |
| Coral / Moon / Lantern Dock | ≥7.74 / 5.74 / 1.74 m lateral |
| Luna 18 m reserve / 14 m tide clock radius | ≥3.74 / 8.26 m lateral |

Span the apron without posts in truck paths. Bring the mountain to the edges of the corridor, recess all supports and keep the joint above the skiff court visible behind glass. The check covers the proposed plan volumes. Existing terrain, station canopies, supports, emergency walks, thermal movement and aircraft approach cones still need engineering. A 0.39 m allowance cannot absorb a new transfer girder above the cap.

### Running time and alternatives

At 4 m/s in plan and 0.8 m/s² starting and braking, each leg takes distance / 4 + 5 seconds. Lateral acceleration at R20 is 0.8 m/s². RAIL → SKY → TREE → RAIL takes **38.1 + 59.5 + 138.4 s** moving. Budget 12 s off, 12 s on via six doors at one person per two seconds each and 6 s interlock at every stop. Cap boarding at 36 including cart parties, subject to mockup. If carts need longer, hold the doors and reduce dispatch frequency.

A lap takes 326.1 s. Two equally spaced sets give 163.0 s headway, 81.5 s average random wait and a theoretical 795 riders/h past one point. One set doubles mean wait. A 45 s dwell instead makes the two-set lap 371.1 s and capacity 699/h. No allowance for missed trains, a recovery margin, a depot or block protection. [Study 02](../revision/README.md) reached five destinations on 990.2 m but crossed the store only at Attic height. Five 30 s stops alone would consume 150 s versus its assumed 30 s total.

Compare the inner edge of RAIL at the veranda with the middle of TREE. Count a full boarding dwell after waiting for arrival, a SKY stop and 12 s to clear TREE. Expected time is **251 s**, or about 333 s with one set. Use a 22 m veranda, 1 m to the interior sample, the measured 23.02 m east lift approach, 36.66 m upstairs and 3.5 m to mid-platform. At 0.9 m/s on foot or 1.6 m/s by cart with the first and last 5 m at 0.8 m/s, plus 20 s wait and a 30 s two-level lift trip, allow **146 s walking or 110 s by cart**. With PL-E out the PL-W approach is 64.71 m and the upstairs route remains 36.66 m. Allow **192 s or 136 s** before added queuing. These are route comparisons under assumed speeds. Keep walking and the lifts open during rail holds.

## Arrival and work outside

At the west boundary use separate access bands for freight, staff, pickup, guest drop and guest parking. Count **30 public and 42 staff** spaces in pairs of rows with a central 8 m lane. Each row ends in a 5 × 6 m allocation including a striped access aisle. Other spaces are 3 × 6 m. Place the raised crossing at the east end of each lane and keep the end walks free. Separate the drop curb from parking with the z −15…−13 strip. Link it east to the arrival walk beneath the train. Flying guests transfer west from the 16 m square pad only after shutdown. Screen with stepped low planting and leave the brass sight point at (1.5,−32) open. Access to Lantern Dock comes from that walk under the viaduct, never across the RAIL track.

At 162 simultaneous holders and one per parked car, schedule transport for up to 120 staff. A 10-seat accessible shuttle requires 12 full visits across the arrival period, more when seats are converted for chairs. Gate the staff aisle during the east-end transfer and supervised reverse. At two hours per guest car the lot turns only 15 parties/h. Require timed vehicle bookings and off-site transit before promising peak admission. Check turning templates, accessible unloading, crossing controls, landside queuing and a clear public drop turnaround before committing this site.
