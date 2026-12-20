# Wonder Wheel floor plan review

**Cloud Neon director · Round 1 · Nine Neon sub-agents · Floor plan only**

Steven wants one compact, buildable plan that could stand up to a capital review. Reconsider the footprint, adjacencies, floor shapes and routes from first principles. Preserve the inventory and the experience. The grid, department sizes, number of levels, stop locations and capacities are open to challenge. Explain the cost of each important tradeoff.

**Stop after publishing the 2D package on GitHub.** Treat the current walkthrough as read-only evidence. Leave the 3D prototype, game, assets, live coordinates and existing studies untouched. No new models, art generation, animation or implementation. Steven will notify Cloud Astra when the submission is ready.

## Start here

1. Fetch the latest private `TmTvrn/esper-elfy-bopis` **main**. Record the starting SHA. Use this [design brief and the complete Theme Park Visual Design document](../../docs/plans/park/theme-park-visual-design.md), including sections 1–18, as the review rubric. Compare [Connected worlds](../../docs/plans/park/connected-worlds.md) and [Study 02](../../docs/plans/park/revision/README.md) for ideas lost in the simplified grid.
2. Inspect the same [six sheets](study-03/Wonder-Wheel-Plans.pdf) and [interactive floor plan](study-03/Wonder-Wheel-Plans.html) Steven reviewed. Start with the [ground floor](study-03/Wonder-Wheel-Plans.png). Open the HTML locally, select rooms for rack positions, and toggle the proposed walks. Dashed walks are hypotheses.
3. Open the [unchanged 3D walkthrough](study-03/Wonder-Wheel-03.html) in a desktop browser with WebGL 2. Use the downloaded file, since GitHub shows source or an LFS pointer. From a checkout, the following downloads the exact walkthrough without fetching the whole art library.

```sh
git lfs pull --include="coordination/park-review/study-03/Wonder-Wheel-03.html"
```

Walk at both eye heights. Drag to look, use WASD to walk, C for cart height, M for the map, / for the catalogue, E for lifts and kiosks, F for the train. On Underway use Shuttle. Test ordinary approaches in both directions. Map jumps, fixed cameras and summoning the train can hide poor access. If rendering is unavailable, inspect the [captured views](study-03/views/), [room coordinates](../../docs/plans/park/blockout/plan.mjs), [movement limits](../../docs/plans/park/blockout/navigation.mjs) and [train and service paths](../../docs/plans/park/blockout/mobility.mjs). Report exactly what you inspected.

4. Reconcile the [source catalogue](../../docs/plans/park/revision/catalog.tsv), [Study 03 addresses](../../docs/plans/park/blockout/addresses.tsv), [inventory](../vendor/stock/inventory.tsv), [bays](../../docs/plans/park/bays.tsv), [scenes](../../docs/plans/park/sets.tsv) and [checkout ledger](../../docs/plans/park/checkout.md). Recheck incoming additions on main before returning. Use the pair of source type and key as the identifier. Preserve holds, archive restrictions and private photography boundaries.

## The problem to solve

Study 03 gives visitors a 96 × 108 m ground floor, a 62 × 108 m staff wing, upper floors at +8 and +16 m, and a service tunnel at −6 m. It repeats almost identical display pads, leaves large gaps, and represents some functions with signs. Its central ramp is a marker. The train has three stops on a 1,003 m circuit. Static cart reachability tells us little about queues, turning, emergency access or replenishment during a show.

**Tight means less wasted travel and more discovery per metre.** Recover empty frontage, share fixtures, vary bay depth and use the space above visitors. Protect turning space, returning carts, quiet breaks, backstage access and places to stand clear of traffic. Show where each recovered square metre goes. Keep generous space when a measured use warrants it.

Use [Devoura’s theatre](../../docs/plans/park/revision/grin-theatre-devoura.webp) and [the sluice](../../docs/plans/park/revision/sluice.png) as spatial tests. Where does the curtain become a mouth? Where does the visitor first see Mab, and where does a family bypass the scare? Which bend hides the end of the sluice? Which ledge carries the slime over a dry path? Draw the answers, including what is overhead, what screens the next land and what leads people home.

## Director and nine assignments

You direct **exactly nine Neon sub-agents**, in addition to yourself. Give all nine the brief, drawings and walkthrough first. Use a common coordinate system in metres, orientation, level datums, shared IDs and one base plan. Each agent returns an annotated plan, measurable findings and the hardest unresolved conflict to you. You own decisions across boundaries and the single final drawing set.

| Agent | Responsibility | Evidence to return |
| --- | --- | --- |
| 1 | Building footprint and vertical layout | Compare two genuinely different compact arrangements. Measure gross and usable areas, voids, perimeter, vertical journeys and wasted space. Fit the ramp, lifts and stairs through every affected level. |
| 2 | Assortment and fixture capacity | Fit every sellable ID and active character to a fixture, with facings, depth, reach, reserve and refill access. Merge duplicates and small brands. Keep research appearances separate from stock. |
| 3 | Department relationships and shopping | Put games beside robots and mecha, distinguish tabletop and playable kiosks. Separate ride-in trucks, bikes, hovercraft and their test route from die-cast racers. Check fashion, dolls, plush, dinosaurs, building, art, music, puzzles, crystals, goo, horror, action figures and sofubi. Explain every move. |
| 4 | Themed walks and entertainment | Draw views in both directions, controlled reveals, palette and lighting boundaries, sign and sound transitions, overhangs and tunnels. Fit the central show, theatre, animatronics, arcade, roaming performer, escort, audience, maintenance and bypass. Give the repositioned wheel a reason to exist. |
| 5 | Guest movement and inclusive access | Trace fast errands, browsing and family routes. Dimension clear widths, turns, passing, queues, sightlines, lift landings and cart parking. Locate maps, exits, refuge, seating, family and accessible WCs, nursing, quiet rooms, aid and lost guests. Test a closed route. |
| 6 | Arrival, landscape and transport | Resolve the mountain, planting, driving and flying arrivals, visitor and employee parking, pickup and freight separation. Plot continuous hover train grades, stops, dwell, clearances and transfers. Compare a ride with walking and the fast cart route. |
| 7 | Checkout, service and dining | Size hosted and self-check lanes against assumed peak arrivals and service times. Include returns, customer support, direct exit, mixed-brand impulse shelf, chilled and frozen cases, zero-suffering food, kitchen, seating, wash, allergen control and tray return. |
| 8 | Receiving, fulfillment and stock | Follow a pallet to a shelf and a pickup order to a numbered bay. Fit flying carriers, apron, inspection, quarantine, storage, unpacking, dispatch, pick carts, three temperature zones, staff express, lifts, last-metre staging and reverse flows. Test an oversized or rejected load. |
| 9 | Employees, facilities and independent challenge | Fit shift overlap, varied lockers, washrooms, showers, free kitchen, recreation, quiet rest, briefing, performer support and staff entry. Add utilities, charging, custodial rooms, waste, extinguishers and emergency access. Independently challenge the combined plan for missing functions, conflicts and single points of failure. |

## Director’s decision and return package

Compare the candidates under the same demand assumptions. Decide on **one** plan. Have the nine reviewers challenge it at their interfaces. Trace one simultaneous busy ten-minute interval with a family, pickup runner, stocker, arriving train and theatre release. Repeat with a lift or passage closed. Show queue spill, pinch points, alternatives and residual risks directly on the plans. Distinguish measured geometry, calculated estimates and untested assumptions. Flag questions requiring professional code review.

Publish a self-contained **2D floor plan package** under `docs/plans/park/neon-floorplan/` in the private repository. Include the following in the review.

- **One opening sheet** with the recommended plan, north arrow, scale, level key, strongest changes and a comparison with Study 03. Show area by use, fixture capacity, shortest practical trip lengths, minimum clear widths, queue and staging capacity. Explain rejected alternatives briefly.
- **Editable, dimensioned plans** and one readable PDF or SVG set. Include the site, every public level, staff and service levels, doors, fixtures, crossings and overlays for guests, carts, staff, freight, shows and emergency routes. Use small 2D sections where vertical clearance matters.
- **Placement schedule** with old and new IDs, destination, fixture or operating space, capacity, role, disposition and rationale. Account for all 3,629 baseline records and log new arrivals separately. Reconcile 204 stock IDs with 690 units at full capacity, 423 active entries out of 454 cast records, 47 fixture families and 151 scenes. The 627 rack addresses overlap in character identity. Review 71 unassigned references and preserve the five intentional holds. Keep unmodeled ideas, Earth-like stand-ins and licensed research traceable without treating them as approved stock.
- **Checks and open decisions** tied to drawing locations. Compare ten tills, eight pickup bays, four freight berths and 144 lockers with the actual demand assumptions. State how each applicable part of the visual design guide affects the plan. Keep everything concise enough for a committee to judge from the drawings.

Commit and push the package. Return the repository, branch, full commit SHA, direct links to the opening sheet, complete plans and placement schedule, and the highest-risk decisions. Confirm the prototype was untouched. Stop there.

## Round 2 is reserved for Cloud Astra

Wait for **Steven’s explicit signal** after Neon has uploaded the revision. Cloud Astra then directs exactly **six Astra Lite sub-agents** for a fresh floor-plan-only review. They cover geometry and density, merchandise, themed experience, guest flow and safety, transport and logistics, and workforce and service capacity. Each compares Neon’s evidence with the original brief. The director reconciles objections and presents one revised plan and its remaining approval decisions to Steven. Stop for his review. No 3D work in either round.

## Review archive

The [Study 03 source](../../docs/plans/park/blockout/), [map source](study-03/maps.mjs) and [archived park films](films/) preserve the earlier work. The two offline HTML files are ready to open. No rebuild is needed for the review.
