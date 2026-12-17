# Shelf placement (W8)

Placement plans and fit numbers for the 224 proposed product lines on the 32 department boards in `studies/astra/packaging/references/README.md`. Everything here is a proposal: floor code is untouched and **Astra owns the floor**. Status is `practice`, made from archival references, and nothing here has been approved.

Sizes are game millimetres (floor metres × 1000), as in `coordination/local-astra.md`. Positions are floor metres. Source commit: `e24008f`.

## Files

| File | What it is |
|---|---|
| `plan.tsv` | One row per board product line (224 rows, 21 columns). Each row gives the best existing fixture with floor and file:line, the reason, the slot size, the package format and size, facings and units per shelf, whether it fits, toy-led or adult side trip, what the shopper sees first, conflicts with existing stock, and whether it needs a new fixture (with coordinates). Rows from board 32 (Steven Casteel finishes) point to the product they finish. |
| `fixtures.md` | Inventory of the floor's fixture types: dimensions, pitch, depth, capacity and file:line. Use it to size packages. |
| `first-pass.md` | Concrete placement for the snack market, the bohemian room and the salvage yard, plus the food row and the Star Post cooler cap. |
| `bays.tsv` | Measured shelf levels, pitch, depth and pack sizes for all 47 bays |
| `make_plan.py` | Regenerates `plan.tsv` from the board README |
| `measure_bays.mjs` | Regenerates `bays.tsv` with `buildFloor()` |
| `check_footprints.mjs` | Tests the 18 proposed footprints and clearance zones against live colliders |
| `*.json` | Provenance: sources with sha256, source commit, tool and status |

Run each script from the repository root:

```sh
python3 art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/make_plan.py
node art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/measure_bays.mjs > art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/bays.tsv
node art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/shelf/check_footprints.mjs
```

## Results

- **Fit:** 194 of the 224 lines fit their slot. 12 are displays or signage, and 18 are service, study or treatment rows with no stock.
- **Mostly toys:** excluding the 19 finish cross-references, the lines split 118 toy-led, 80 adult side trips and 7 service. The adult lines are grouped on the Loop food balcony, the Attic room, the charm and scent fixtures and the apparel rail. Each has a view back to a toy demo.
- **New fixtures:** 87 lines need one, in 17 proposed fixtures: six snack-market kiosks, the Thrum stall, the bohemian room, the Duet table, the nursery table, three food counters, the cooler cap, the salvage table, the ride pad and the apparel rail. The other 137 lines use existing fixtures. All 18 proposed footprints and clearance zones pass `check_footprints.mjs`.

## Fixed points this plan respects

- **Bay 23 Hatchwood front:** the order 4472 pick shelf (`floor/plan.js:20`). No vendor stock goes there.
- **Lantern Lift landings** on the Loop and the Attic stay clear (x 4.6–8.1, z 3.4–6.0).
- **Ramp 1 head** on the Attic front-left, where order traffic turns, stays clear.
- **Noise Parade cabinet shelf tops** are fixed (`floor/parade.js:60`), so no rows are added there.
- **Snack Express** keeps its popcorn sill pitch (263), its ICE POPS chest and its generic drinks. Vendor equivalents go to the market.

## Limits

- Wall-feature and island capacities are taken from rack sizes, not from every sculpted face. Check pack counts in the lab view before promoting.
- Proposed fixtures are only tested against collision boxes. Camera framing, shopper routes, signage and the timed race still need a lab walk from both eye heights. For the cooler cap, also run the checkout tests listed in `first-pass.md`.
