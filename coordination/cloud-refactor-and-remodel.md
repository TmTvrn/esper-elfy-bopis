# Wonder Wheel • Cloud Neon and Cloud Claude director handoff

**Superseded by [the Explore-only direction](../docs/plans/phase2-redesign-index.md#direction-from-steven).** The employee order and pickup modes are parked. Use shopper visits and checkout for walkthroughs.

Steven’s earlier assignment for both directors. Start from the latest `origin/main` containing `28cfdcf9` and this brief. Record the actual shared SHA. **First review together, then refactor together, then build and walk the redesigned store.** Finish with a playable rough floor covering the whole store. Final toy modeling can continue after the blockout.

## Start together

Cloud Neon’s director launches **9 Neon cloud subagents**. Cloud Claude’s director launches **9 Claude cloud subagents using Opus at medium effort**. Directors coordinate outside those 18 seats. Each director owns launches in their environment. If concurrency is limited, run numbered assignments in waves and record any unavailable capability. Steven will direct both teams here.

Use the [team queue](README.md#find-work) and [shared thread](https://github.com/TmTvrn/esper-elfy-bopis/issues/1). Agree on one integration lead, one shared decision log and one baseline before edits. Record each pair’s owners, touched paths, branch, dependencies, reviewer and next checkpoint. Keep earlier planning-only issues as evidence. Track implementation separately and link the relevant reviews. Preserve source files and document third-party credits.

Two surfaces need explicit coverage.

* [Explore Store](../art-source/shelf-atlas/display-lab/floor/play.js) is the detailed walkthrough and first visual blockout target. Trace its actual placement, loading, billboard, visibility, picking and cart paths.
* [Game](../archive/gray-store/src/) and [layout data](../archive/gray-store/data/layout/) drive the playable shift and public build. Trace how the two surfaces share or diverge in coordinates, IDs, floors, collision and routes. Pick one authoritative placement source or a tested translation between them. Keep the public version playable with cleared art or neutral stand-ins.

## Phase 1 • Independent audits, then one refactor

Each seat starts read-only. Pair by row after independent findings. Bring specific paths and symbols, a reproducible example, impact, a proposed change, risks, test and rollback. Include decisions to leave good code alone. Each row has two distinct assignments.

| Pair | Neon | Claude Opus medium |
|---|---|---|
| 1 | Inventory confusing directories, duplicate roots and entry points | Check proposed folder moves against docs, scripts, static hosting and case-sensitive filesystems |
| 2 | Review file, module, function and variable names against store vocabulary | Trace public names, saves, stock IDs, asset keys, URLs and external consumers |
| 3 | Map dependency cycles, oversized modules and unclear ownership across both targets | Find copied behavior, dead paths and unnecessary abstractions, with reachability evidence |
| 4 | Trace state, event lifetimes, async loading, failures and cleanup | Reproduce lifecycle bugs on re-entry, restart, repeated trips and interrupted loads |
| 5 | Profile rendering, visibility, transparent packaging, batching and hot loops | Measure cold and warm loads, GPU texture cost, mesh sizes, cache growth and disposal |
| 6 | Trace collision, coordinates, floors, cart movement and customer routing | Check layout schemas, units, duplicated placement data and invalid combinations |
| 7 | Trace input, camera, reticle, price selection and interactions | Reproduce Star Post errors and check keyboard, touch, readability and comfort |
| 8 | Audit build boundaries, imports, generated files and asset lookup | Audit LFS hydration, provenance, duplicates, JPEGmini changes, rights and release exclusions |
| 9 | Establish repeatable performance routes and regression tests | Independently reproduce baselines, audit CI gaps and prepare integration and rollback checks |

Directors compare findings before edits. Rank blockers, measured bottlenecks and high-value cleanup ahead of cosmetic churn. Publish one old → new path and symbol table with reasons, callers, migration steps and ownership. Resolve naming disagreements against existing terms and the smallest safe change. Mark each finding **fix now**, **defer with reason** or **keep**.

Assign one writer per shared file and a reviewer from the other team. Land characterization tests first. Serialize moves with `git mv`, including a temporary name for case-only changes. Update imports, dynamic asset paths, manifests, links and tests in the same change. Preserve stable IDs and existing user data. Keep behavior changes, bug fixes and measured optimizations in separate reviewable commits. Coordinate large binary changes before rewriting anything. Rebase dependent work after the moves. Keep the store geometry fixed for before and after comparisons.

### Refactor checkpoint

* Start with the [performance diagnosis](../docs/plans/explore-performance-overhaul.md), [Star Post diagnosis](../docs/plans/starpost-price-selection-diagnosis.md) and [fix blueprint](../docs/plans/starpost-27-fix-blueprint.md). Verify findings against current code. Record known failures separately from regressions.
* From `game/`, run `npm ci`, `npm run check:repo` and `npm run verify`. Update these instructions if paths move. Smoke-test Explore separately. Verify navigation, a complete Explore visit, correct price selection beside adjacent packs, lift and ramp travel, restart, and return visits. Check for missing files, stale links, console errors and LFS pointers served as images.
* Replay the same Station → dense shelf → Star Post → return walk cold and warm. Record device, browser, backend, resolution, pixel ratio, route, sample duration, median FPS, p95 frame time, stalls, draw calls, visible triangles, transferred bytes and memory estimates. Compare identical conditions. Name unmeasured values and reserve target-device checks for actual hardware.
* Both directors review the integrated commit, record results and agree on budgets for frame time, loading, memory and traffic. Resolve blocking regressions and document deferred items. **Merge the verified refactor before starting layout edits.** Record the accepted SHA and branch the remodel from it.

## Phase 2 • Redesign the map around the collection

Read the [floor revisions](../docs/bopis-floor-plan-revisions.md), [two scaled alternatives and sections](../docs/plans/wonder-wheel-floor-redesign.md), [checkout review](review14/README.md), [independent second review](review15/README.md) and [idea checklist](../docs/bopis-idea-checklist.md). Recheck old assumptions against the refactored build. Neon leads geometry, travel and runtime performance. Claude leads asset placement, presentation and shopper experience. Each team walks and challenges the other’s work.

1. **Inventory before placement.** Reconcile the [shelf atlas](../art-source/shelf-atlas/), departments, landmarks, vendor packs, casts, shelf and in-hand meshes, existing billboards and [latest studies](../art-source/studies/). Include the 59 recent references, including all 30 Sofubi studies. Record stable ID, source, usage rights, dimensions or scale assumption, available representations, intended floor, zone, fixture, position, rotation, interaction, collision footprint and replacement status. Map each family or explain what is parked. Count alternate views of one product once.
2. **Compare routes at scale.** Overlay the same inventory, entrances, pickups, returns, queues, quiet spaces and vertical connections on both plans. Trace an urgent cart pick, a family browsing loop, a customer stopping at a popular display and a returning shopper traveling against traffic. Check real retail, queue and wayfinding precedents with primary sources. Link the evidence and distinguish measured dimensions from game assumptions. Choose or combine plans using route length, blind turns, queue spill, passing room, sightlines and cost.
3. **Make each biome recognizable from a distance.** Aim for the scale and staged reveals of a destination theme park such as Disney World, with original alien forms. Draw plans and sections. Use silhouettes, overhead sculpture, light and sound to guide turns. Keep a direct pickup path visible and provide bypasses around dwell areas. Test the wheel as an orientation point, a cave reveal for the colorful pair, neon sludge pouring into the Goo mushroom habitat, and a Sofubi collector wall with giant blister shapes. Preserve Stage 03, Tumble Yard and Cozy Construct during the first trial.
4. **Build a reversible first stretch.** Start with a continuous approach from The Station through a dense merchandise area to Star Post. Include a queue, an opposing cart, a stopping customer and one sculpted reveal. Use the existing billboard technique with the supplied original renders, selected crops and rough models. Keep a replacement list for remaining third-party toy placeholders. Use cleared or neutral artwork for public builds. Check cutout edges, scale, anchoring, back views, picking and depth sorting. Give billboards stable footprints independent of camera rotation.
5. **Expand to every public floor.** After testing the stretch, place every department, major fixture, landmark and travel connection in the rough build. Use simple distant packages, shared meshes for repeats and nearby shelf models, loading inspection detail only when needed. Measure a dense aisle with real art before setting final budgets. Keep map labels, cart collision, customer navigation, stock locations and the playable shift aligned with each move.

### Walkthrough and delivery

Run both directions at shopper and cart eye heights. Test full cart turns, passing a stopped group, crossing queues, dead ends, lift exits, ramps, blocked sightlines and repeated trips. Compare peak and quiet traffic against baseline using the same routes and seeds. Report travel time, stalls, conflicts, unreachable picks, minimum clearances and wrong-item selections. Fix traps, broken orders and queue blockages before expanding. Repeat the Phase 1 checks on the finished blockout.

Deliver a reviewable branch and launch instructions, a scaled map per floor with route overlays, the placement and replacement inventory, before and after captures from matching viewpoints, measured performance and traffic results, and a short list of decisions still needed from Steven. Show the shortest shopper route to checkout and the most scenic customer walk. Identify rough proxies and remaining art work. Keep a rollback point for each integrated phase.
