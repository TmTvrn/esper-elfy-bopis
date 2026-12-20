# Dock seat: apron, Dock, waste bay and Drive Up

Source: `docs/plans/park/spring-arcade/dock.mjs` (one module, all flat primitives, batched through `ctx.put`). Guide sections cited: the Wonder Wheel brief ("A shift worth working", "Follow a carton", "Follow an order"), 7 (60/30/10), 9 (props that tell stories), 11 (ground), 12 (night layers), 15 (hiding the machinery).

Before and after: `before-dock-apron.jpg` / `after-dock-apron.jpg`, `before-driveup.jpg` / `after-driveup.jpg`, plus `after-apron-night.jpg`.

## Follow a carton, left to right
- **Quay (x -112, z 80-84).** Sandy paver path with two lanes (teal east for water-landed freight, sky blue west for tote return), rails on the water side, roll cages and tote towers for the skiff.
- **Landing pad** centred on ANCHOR.hover (-91, 70): target rings, hazard collar, four pallet slots, eight beacons, one pallet hanging on straps, a contact shadow under the hull.
- **Pallet road** (teal stripe, z 77) to the dock face. Station signs share one style: 1 Unload, 2 Scan (arch on the road), 3 Unpack, 4 Inspect.
- **Berths 1-4** on the dock face, one colour each: 1 magenta returns-out with a hover-van, 2 brown waste, 3 and 4 teal inbound. Numbers, bumpers, door lights, pylon signs.
- **Dock interior.** Unload pads and levellers at the west doors, a second scan arch on the inbound aisle, a magenta stripe along the table fronts that carries rejects west to the **Quarantine cage** (the one magenta mesh cage, with beacon and a glowing spill), a carton lane that turns teal, sky, then lime, **four clean-stock lanes** (C1-C4 by temperature class) in the east cage with a release aisle to BACK and the OPS lifts, a **tugger rank** on the north wall, roll cages beside the freight lift tower, three colour-coded service runs overhead.
- **Waste bay.** SWV compactor with a power pack and stack; Berth 2 carries five stream bins, a cardboard baler, strapped bales, dirty-tray racks and a roll-off skip. A cardboard chute stub at the dock west wall feeds it.
- Alien crew (three eyes, feeler stalks, sash colour by station), tuggers with trains, pick carts, hand pallet jacks.

## Follow an order (Drive Up)
Yard: enter and exit lanes, eight numbered bays in four paired colours under stepped lean-to canopies, hand-off posts with number plates and ready lamps, hold stalls for late arrivals, a swaps and returns booth, an entry gantry, a cart return under cover. Team room: pick carts in the 12 plan slots, three packing benches, cubby racks on the ambient, chilled and frozen blocks (frost curtains, icicles, temperature plates), team base with radio charging, an exceptions shelf and a lit hand-off gate.

## Notes for the integrator
- Merged `origin/claude/boh-plan` (03cb2386) so the DOCK room starts at z 60 and the tables are at z 61. Nothing of mine stands in z 56-60 except the lift sign and hazard apron at z 60.
- Everything near the rail stays under 8 m; masts are 7 m. The Tanglefin hull at y 18 would clip the rail near (-94, 70); at the new y 23 the lowest hull point should clear it, worth a check.
- Groups: `Site`, `shell0`, `peopleSite` is not used (crew are in `Site` and `shell0`; hide-figures does not hide them), `nightSite`, `night0`.
- Cage roof, Aerial pallets and the hoist block are plan fixtures from fittings.mjs and hide the clean lanes from directly above.
- Shell seat: door openings expected on the DOCK west wall at z 71-76 and 78-83; interior props keep 0.3 m off x -65.

## Open ideas
Hanging pallet could be driven by the Tanglefin tentacle length; a baler hopper animation; coloured pool lights could become real spot lights if the budget allows; Underway lift doors could carry the same class colours.
