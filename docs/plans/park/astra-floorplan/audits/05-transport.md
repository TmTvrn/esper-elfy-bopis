# 05 · Transport and logistics

**Keep three stops. Move both north faces, cap the crossing roofs and gate the shared freight lift.** [Site engineering](../transit.md) · [West gates](../apron.svg) · [Rerun checks](../transit.py) · [Operational replay](../peak.md)

I read the review brief, visual guide §§1–18, Connected Worlds and Study 02. For Study 03 I inspected [map source](../../../../../coordination/park-review/study-03/maps.mjs) and the blockout plan, navigation, operations and [mobility source](../../blockout/mobility.mjs). This was a drawing and source review. No 3D walkthrough or vehicle simulation.

## Challenges to the baseline

- Study 03 puts the ground line through the forecourt at z −18, with six-second stops. [Neon](../../neon-floorplan/plan_data.py) separates the routes but sends SKY along the very edge of z 84 receiving, then TREE directly along the z 56 crew / freight seam. Even a 2.1 m half-width penetrates both buildings. At x −14 the TREE soffit at 12 − 1.1 = 10.9 falls inside a nominal 12 m shell. The [verifier](../../neon-floorplan/verify_and_simulate.py) samples selected objects and the highest point near the entry centre. It omits the shell, nonlocal track pairs and much of the site. The 1.70 m platform offsets also need a station-specific exception.
- Neon assigns 84 crew cars to 576 m². At 6.86 m² each the boxes do not fit even before aisles. Its nominal 39 guest cars get 27.08 m² each. Budget the actual slots and accept a shuttle dependency. No suspended parking deck counted.
- Neon reports 2,191 riders/h assuming full loads, 14 s exchanges and two sets. The proposed three-car accessibility test cuts the ceiling to about 795. Keep the ride for discovery and use lifts for errands. For the original five-stop comparison and one-lift failure see [the timing test](../transit.md).
- The former 11 m handoff and 5.75 min cold acceptance are inputs to the verifier. They cannot establish service times in the revised shell. A centre inside a service tunnel cannot prove a shaft fits either. The new checks cover every core footprint on each served slab and buffer the three ground logistics legs by 1.1 m against the cores. They do not certify finishes, carts turning through doors or clear cab sizes.

## One booked freight wave · test assumptions

Use [the marked gates](../apron.svg) with 4.5 m clear openings, trucks up to 10 m inside 14 m boxes, and a protected 4.5 m receiving strip inside x −69.5…−65. Keep the entire 28 m outside turning court clear. Admit vehicles under a marshal one at a time before starting the service clock. Nine assigned staff and one load per berth per quarter-hour follow [review 06](06-workforce.md).

| Minutes | Movement and controls |
|---|---|
| 0–2 | Lock the 16 m cage to people. Drop the strapped load vertically, verify tether clear, lift the tug away. In parallel dock the four pre-positioned loads. Open only sealed dock doors. Nobody works beneath a suspended load. |
| 2–6 | Cold B1 goes from (−70,59.5) via (−52,59.5) and inspection (−52,58) to a cold door at (−51,51). At 0.8 m/s the 27.5 m push takes 35 s. Add 90 s for scan, inspection, temperature and seal. From opening that is 125 s for one pallet. Reject excursions. B2 dry stops sealed in its own bay until QA releases it. A six-minute door cycle assumes transfers to a protected buffer, with downstream work still pending. |
| 3–9 | B3 damaged load goes directly into locked isolation x −63…−58, z 70…77. A 7 m straight transfer at 0.8 m/s plus 90 s to isolate is about 99 s. Tag and hold backhaul there. Inspect the dry pallet next. Clear the cage only after tug lockout and an empty receiving aisle. Delay aerial unloading if QA is occupied. |
| 6–12 | B4 winches the 3.2 × 1.8 m crate straight into the segregated north pocket x −64…−58, z 78…83.5. Uncrate there. A 3.2 m rigid length cannot be assumed to fit a 3.4 m shaft including walls and doors. Split it into rated modules or hold it for a separately surveyed installation. |
| 12–15 | Lock the doors before departures. Clear empties separately. Defer the next appointment if the truck turn, cage or protected pocket remains occupied. |

The 16 loads/h schedule is conditional. It fails if batches arrive unbooked, if one berth closes or if the magnetic interlock and buffers cannot isolate four simultaneous transfers. Reserve a basement shuttle for sealed carts only. No automated movements through people. A full-scale turn test and timed cold-chain trial precede release.

## From dock to shelf and back

Stage clean goods in OPS. Within 262.5 m² allow 40 m² actual reserve footprint, 48 m² refrigerated and frozen room including partitions, 32 m² unpack and tote prep, 20 m² QA and 122.5 m² for access, buffers and the lift approach. Keep the 2.2 m marked aisles open. Stow damaged stock separately in the dock enclosure.

Follow [the plotted routes](../routes.py). Receiving → FL-OPS 28 m, west Underway landing to FL-NW 35.19 m, public leg 17.63 m. Park in the service recess and open the tote by hand. Do not leave a trolley at the shelf. Return closed reusable totes in a reverse slot and flatten cardboard in unpack. These 80.82 m exclude lift interiors, the staging move across a landing and the worker's reach to the shelf. The runner and stocker merge at (−52,39), then share a 9 m approach to FL-OPS. Book one cart, hold the next at source and give returning loads their own slot. If FL-OPS fails, use only units already on shelves and defer bulk moves.

Return dirty trays directly to L4 scullery. Keep DW-SW for sealed clean food only. After clean dispatch, take sealed waste via FL-SW to (−29,17.2), gate the clean crossing, move west to x −30.75 and south onto the 2 m curbed strip centred z 15. At x −46 load WL-W from the south. The checked 0.9 m radius clears the basement cores. Discharge north to separated SWV sorting on ground. Use locked waste-only windows via the staff spine to B3 after quarantine removal, followed by washdown before reopening. Verify separate fire and exhaust compartments in SWV. Hold waste locally if a dirty lift fails.

## Order 4472

Reserve 12 pick carts, a packing bench with a relief position, and insulated ambient / chilled / frozen holding for 18 prepacked orders each in DUG. Use Garden Eden at A4/stillgrove/2 as the stocked proxy for the Hatchwood trip via FL-OPS and FL-NE. Cosmic Sprout stays an atlas reference. Verify the order at Stage 03 (−58,23), retain cold goods until the car confirms, then use the outbound strip at z 10.5 to Bay 03. Match customer and bay again. A Bay 06 report stops release. Call holds forward to an active bay. Keep returns and substitutions on a separate exception bench.

Allow 20 s pull, 15 s verification, 28 s loaded walk and 60 s trunk load, **123 s to handoff**. Budget another 30 s to return under cover through z 13 and reset. Bay 08 adds up to 20 m each way, still 143 s to handoff at 1 m/s. Four runners at 153 s can theoretically finish 94/h. Four at 193 s fall to 74.6/h. Use the fourth during the burst and throttle bookings if handoffs slow. Keep the protected walk free at the z 5 stair and stop dispatch on alarm.

**Hardest unresolved conflict.** The shared lift, waste crossing and four truck gates depend on enforcement. Require a staffed dispatch test with a failed interlock and a full staging queue before accepting simultaneous operation. The route checks establish reserved space only.
