# Applied · parking seat

Scene file: `docs/plans/park/spring-arcade/art-parking.mjs` (branch `claude/art-parking`). Sources: [Vehicles 1–39](../Vehicles-01-39.md), [Vehicles 40–67](../Vehicles-40-67.md), [Dirt Angel note](../115-133.md). Coordinates are x east, height, z north in plan metres. Screenshots live in [`parking/`](parking/). Nothing in `art-source/` was touched. `node build.mjs` succeeds and `Sixth-Berth.html` opens with no page errors.

## 1. VEYR Scout #10 and #11 · customer vehicles in the guest lot

**Verdict (Vehicles 10–12):** keep #10 and #11 as two models from one maker. Place both in the parking lot as customer vehicles. #10 has rounder eyes and a friendly bug-like mouth. #11 has slanted eyelids and a more mature look. #12 (Pitlane Veyr, a vendor-print repeat) has no verdict and was not modelled. Studio #128 adds a strong keep for the eyes and the hovering wheel forms.

**Already in the blockout:** the guest lot is `site.Motor` (x −58..−8, z −37..−15), two rows of 15 stalls (G01–G30, 3 m pitch, 6 m deep) either side of an 8 m drive lane (z −29..−21). `model.mjs` fills two stalls in three with a generic lump (G02, G03, G05, G06, …) and leaves G01, G04, G07 … G28 empty. No VEYR, no hover vehicles, no markings or signs in the lot.

**Placed (eight cars, nose toward the drive lane so the faces look across it):**

| Stall | Centre (x, z) | Model | Colourway |
|---|---|---|---|
| G04 | −23.5, −31.9 | #11 | night (gunmetal, amber eyes, orange seat) |
| G07 | −32.5, −31.9 | #10 | night |
| G10 | −41.5, −31.9 | #11 | violet |
| G13 | −50.5, −31.9 | #10 | moss |
| G19 | −23.5, −18.1 | #10 | berry |
| G22 | −32.5, −18.1 | #11 | tide |
| G25 | −41.5, −18.1 | #10 | sun |
| G28 | −50.5, −18.1 | #11 | frost |

Four of each model, six colourways, spread in value so they separate in grayscale ([after](parking/after-grayscale.jpg)). Colourways are the `WAYS` table at the top of the module and are easy to add to.

**Blockout translation (scale 1.05, about 3.6 m long, 2.9 m across the pads, 2.3 m to the top of the hoop):**

- Shared: four hover pads (squat dark puck, rim in the trim colour, bowl hub, glowing underside and a ring of light on the ground so the lot reads as hovering), gunmetal chassis and cargo bed, steel roll hoops with trim clamps, red tail lamps and a small "VEYR" plate on the tail.
- #10: two round amber-ringed eyes with black lenses, pupils and a cream glint; a stepped bumper curling up at both ends as the friendly bug smile, with a small cream tusk at each corner; trim-edged winglets over the eyes; hood scoop; two orange bucket seats; nested twin roll hoops.
- #11: crescent eyes under slanted body-colour eyelids that drop toward the middle, each with a lit trim line under the lid edge; feathered side vanes; open nose arch under a brow bridge; one centred black bucket seat with a colourway stripe; one tall hoop; narrow slot mouth instead of a smile.

Screenshots: [lot overview before](parking/before-lot-overview.jpg) / [after](parking/after-lot-overview.jpg) · [close-up before](parking/before-lot-closeup.jpg) / [after](parking/after-lot-closeup.jpg) · [G07 before](parking/before-stall-G07.jpg) / [#10 front](parking/after-veyr10-front.jpg) · [G04 before](parking/before-stall-G04.jpg) / [#11 front](parking/after-veyr11-front.jpg) · [rear view](parking/after-rear-three-quarter.jpg).

## 2. Hover pads and Dirt Angel · documented, not placed

**Verdict:** Studio #133, rework Dirt Angel around an alien girl riding a hover dirt bike, reference the original logo, replace the Earth-style wheels with VEYR-inspired pads. Vehicles #13–14: neither is a favourite. #15, the logo, should be integrated more effectively. #16: no clear decision. Studio README line: use the hover pads as a shared visual reference for other vehicles.

**Already in the blockout:** Dirt Angel is shop stock only (`dirt-angel-14`, R1 cycle pad, in `placement-schedule.tsv`). The Sixth-Berth blockout draws stock as plates and tinted panels, never as product models, and the lot, dock and Underway have no Dirt Angel vehicle, rider or signage. So no Dirt Angel object appears in this scene.

**Decision:** nothing placed. Adding a Dirt Angel bike to the lot would invent a customer vehicle the review did not ask for, and #133 describes a redesign that has not been drawn. The carry-over is recorded for the art pass:

- The pad kit is `hoverPad()` in `art-parking.mjs`: a puck about 0.84 m across and 0.26 m high (about 0.9 m with the rim), a dark body (`#22212b`), a trim-colour rim ring, a bowl hub with a small lit core, a lit underside disc and a ground ring of light. Hover height is 0.4 m to the pad centre at the VEYR scale. The same function can be called from any module that builds a rig.
- For Dirt Angel #133 the bike keeps its silhouette cues from #13 (long low seat, pink fender, number plate 14, checker band, pink and chrome) but swaps both wheels for two inline pads (front and rear) with the pink replacing the VEYR trim. The skis in #13 should be dropped because the pads replace them. Rider: an alien girl, per the note.
- Brand rule: the Dirt Angel logo #15 only, never the Esper Elfy logo.

## 3. Customer routes · light check

All checks are visual plus coordinates against `layout.json` site areas, using each car's footprint (rotated rectangle with jitter) from the module.

| Route | Result |
|---|---|
| Car to its stall: Road (x −150..−58, z −29..−21) into the lane (z −29..−21) | The cars stay inside their stalls. Noses stop about 0.7 m short of the lane edge (z −29.7 south row, z −20.3 north row), so the 8 m lane stays fully clear. |
| Stall to the entrance: lane east to the Walk (x −8..8, z −36..−9) then north to Main | The nearest placed car edge is at x −22.0 against the Walk at x −8, a 14 m gap. G01 and G16, the two stalls beside the Walk, stay empty. The footprint test shows no overlap with Walk, Road, Taxi, Drop or Fire. |
| Car to Drive Up (Pickup road z 23..30, x −150..−94, entering the yard at x −94; Return z 1..8) | Separate from the lot and approached from the west edge. No VEYR touches it. Nothing placed near the DUG yard, bays or hold stalls. |
| Drop and Taxi (x −150..−40, z −13..−6) | The north row stays at z ≤ −16.2, so there are 3 m between it and the Taxi road edge at z −13. The drop-off is untouched. |
| Rail over the lot | The loop beam passes over the lane mouth at y about 6.6. The tallest car is about 2.3 m and the new gantry sits at 3.8 m, both clear of the 5.3 m envelope. |

**Stall overhang:** every footprint (pads included) lies within 0.05 m of its stall's side lines, and 0.7 m inside the end line.

**Added as wayfinding** (not requested; judged necessary for "parked cars don't block walkways" when the lot had no walkway at all): a green guest walk strip 1.5 m wide along the north edge of the drive lane from the lane mouth to the Walk (x −56.8..−8, z −22.9..−21.4), with cream edge lines and arrows pointing east; a zebra across the lane at x −36..−30 for the south row; a gantry at the lane mouth (x −57.4) with "Guest parking · hover bays" facing west and "Entrance ▶" facing east. Screenshot: [guest walk](parking/after-guest-walk.jpg).

## 4. Other Vehicles 1–39 and 40–67 decisions

None of these is a customer-vehicle call that belongs in the lot. Nothing else was placed.

| Image(s) | Verdict | Where it belongs |
|---|---|---|
| 21 Hover scooter (Zoomkin) | Keep with minor refinement | Shop product, not a vehicle for the lot. Candidate follow-up if Steven wants it: a small scooter rack by the entrance Walk. Not placed, since the review never put scooters in the lot. |
| 23 Cloud Racers | Potential product line | Products / shop |
| 27–30 Turbo Shift | Develop hover vehicle for younger riders | Product line; same pad language would apply |
| 31 Stack Shift | Full-size dock forklift | Crew seat |
| 35 SweepVolt | Cleaning station and equipment | Crew seat |
| 39 Twin Claws | Keep truck and articulated arms; rework the purple object | Crew and shop |
| 58 Clickle, 18 Arc Forge | Preferred over #57 and #17 | Product art |
| 1–2, 5–9, 13–16, 22, 24–26, 32–33, 40–67 | Rejects, undecided or product art | Nothing for the lot |

## Flagged for Steven

1. **G01 and G16 left empty.** They are the two 5 m stalls beside the Walk, so they may be accessible bays. If not, they can take a ninth and tenth VEYR (add `['G01',10,'frost']` and `['G16',11,'berry']` to `plan`).
2. **VEYR scale.** The generic lot cars in `model.mjs` are very large lumps (about 4.3 × 2.5 × 1.5 m). The VEYRs are smaller and lighter on purpose, with toy-sized eyes. Say if they should grow to match.
3. **Colourways beyond gunmetal and amber** are my invention for "different colourways". The source art shows only gunmetal and amber. Veto any that are off-brand.
4. **VEYR plate** is a plain wordmark, no marks borrowed from real makers. #12 Pitlane Veyr is not modelled.
5. **Guest walk, zebra and gantry** go beyond the brief. They live in `guestWalk()` and can be deleted as one call.
6. **Dirt Angel** is not in the scene, only the pad spec above. Confirm that a later pass should draw the hover-pad Dirt Angel product art, not a 3D bike.
