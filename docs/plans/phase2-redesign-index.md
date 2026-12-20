# Explore · Mountain Park review

**[Floor plan review and Neon handoff](../../coordination/park-review/README.md)** · [Six sheets](../../coordination/park-review/study-03/Wonder-Wheel-Plans.pdf) · [Interactive map](../../coordination/park-review/study-03/Wonder-Wheel-Plans.html) · [Read-only 3D walkthrough](../../coordination/park-review/study-03/Wonder-Wheel-03.html)

**[Wonder Wheel design brief](park/theme-park-visual-design.md#wonder-wheel-design-brief)** · Steven’s direction for the next blockout, the guest and crew journeys, and the capacity tests still to run. [Theme park design techniques](park/theme-park-visual-design.md#contents)

**[Connected worlds](park/connected-worlds.md)** · Six design principles, the art behind the transitions and a [walk under Sky Hall](park/revision/crossing-walks.svg). Start here to compare the guest experience across drafts.

**Open study 02** · Compare the [hover train, larger hall, darker theatre and product inventory](park/revision/README.md) with the first draft below. These remain alternatives for review.

**Start with the [seven blueprints and new cutaway](park/atlas/README.md).** Compare the [Pond room](park/atlas/pond.md) with its [painting](park/pond.png), then follow the [three walks](park/atlas/README.md#three-walks). See the [24 scene studies](park/gallery.md) and the [earlier plans](park/README.md) for the full design history. The close mountain is in Explore. The new store layout, show, packaging and checkout are proposals for Steven’s review. The single [team TODO](../../coordination/README.md) tracks work across agents. The [decision log](../../coordination/refactor/README.md) records the refactor and the scope of Explore.

## A short tour

| Stop | What to look for | Evidence |
| --- | --- | --- |
| 1 · Approach | Claude’s mountain frames the sign. Compare the doors and the Attic windows, then look for five skiffs in the proposed south bend. | [Before](../../coordination/refactor/claude/exterior/entrance-close-before.jpg) · [After](../../coordination/refactor/claude/exterior/entrance-close-color.jpg) · [Attic](../../coordination/refactor/claude/exterior/skyline-close-color.jpg) · [Crossing](park/study/crossing.md) |
| 2 · Look up | The Tidekeeper carries the village above the spiral ramp. A child at Falls Terrace can spot the sixth boat before it rises to the Loop. | [Moving model and stills](park/study/README.md) · [Show cues](park/show.md) · [Train clearance](park/study/train.md) |
| 3 · Follow a toy | Find Tessel Morrow and Mab Milktooth together in the opt-in Grin Theatre. Compare the goo, crystal, mech, atelier and soft-play rooms. | [454 model IDs](park/cast.md) · [47 bays](park/bays.tsv) · [151 displays and visits](park/sets.md) · [204 products](park/products.tsv) |
| 4 · Choose a snack | A single shelf serves both tills. Check the six new makers, turn over their packs and collect the six stamps without buying anything. | [3D shelf and album](park/study/post/README.md) · [Stock ledger](park/checkout.md) · [Till exits](park/tills.md) |
| 5 · Walk it as a family | Compare the full circuit and checkout shortcut. Check the seats, Pond family rooms, two register queues and return path to the lift. | [Station](park/station.svg) · [Loop](park/loop.svg) · [Attic](park/attic.svg) · [Facilities](park/amenities.md) |

[Build the offline guide](park/README.md#take-the-guide-offline) to switch among the three models, maps and search. It includes the 361 square Gallery portraits. The earlier [vendor collection](../../coordination/vendor/README.md), [integration record](../../coordination/main-integration.md) and [Neon audit](../../coordination/refactor/neon/SUMMARY.md) cover the work behind the review.

## Which version governs

| Earlier proposal | Current decision |
| --- | --- |
| Wheel in the atrium or east of the cliffs | The [site comparison](park/orbit-survey.md) puts the tilted skiffs at (34, −68) with an 18 m planting exclusion. The spring takes the centre. |
| Original portal and shelf sketches | Use the [revised portal coordinates](park/review.md) and [cart turns](park/tills.md). P0’s west foot ends at z 1.20, P3 is one way, C1 serves two metered lines and the Express exit uses the 1.33 m cut. The cold cases return separately. |
| Product repetitions in paintings | The ledgers control product identity, stock and bay moves. Preview figures can point upstairs. A demonstration or sample never doubles inventory. [Research replacements](park/research.md) track the source families. |
| Giant bottle in the [first Neon sketch](park/neon/README.md) | Keep the amber niches. The [eight reverse views](park/neon-shots.md) call for the blue SipZip alien. Only one 1,344 × 756 sketch was received. The requested NB3 2K set is pending. |

The [review record](park/review.md) separates study checks from work that still needs a live walkthrough. [Neon’s second pass](https://github.com/TmTvrn/esper-elfy-bopis/pull/43#issuecomment-7874302606) approves the design proposal. [Claude’s three corrections](park/review.md#second-pass) are in the Attic plan and skiff lighting notes. Use the [shared team TODO](../../coordination/README.md#shared-team-todo) for next steps and the [team thread](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) for integration and Desktop confirmations.

## Direction from Steven

**[Theme park visual design guide](park/theme-park-visual-design.md) · the highest point of truth.** Steven's guide to how Disney, Universal and similar parks build landscapes, biomes, colour worlds and controlled views. Every floor plan, blockout, refinement and review is held to it. Where any other plan, painting or note conflicts with it, the guide wins, unless Steven decides otherwise. Use its [design worksheet](park/theme-park-visual-design.md#18-design-worksheet) for every area and its final checks before sign-off.

**[Leave room to breathe](../bopis-floor-plan-revisions.md#leave-room-to-breathe)** · Reserve generous walks and open views between busy biomes. Use the latest panoramas as palette and spatial references. Test a roomier layout if the current footprint feels crowded.

**[Perimeter hover train](../bopis-floor-plan-revisions.md#perimeter-hover-train)** · Steven wants a quiet scenic ride circling the park and climbing through Station, Loop and Attic. Reserve its path and landings in the first blockout.

| # | Decision | Meaning |
|---|---|---|
| 8 | Explore only | Polish the walkable store first. The BOPIS employee slice waits. |
| 11 | A huge, close mountain and colourful lush nature around the building | The mountain, stream and candy meadow frame the store. |
| 12 | Willy Wonka joins Disney as the set-design reference | Small door into a vast room, an edible-looking landscape with a river and waterfall, working machines in view, and lifts and tunnels as rides. Use these as principles only, with no characters, names, marks or recreated sets. |
| 13 | Short path | The refactor is done (main `be26a345`). Layout-specific tuning moves into the redesign. |
| 14 | The theme park visual design guide is the highest point of truth | Plans, blockouts and refinements follow it. Each area gets a filled-in worksheet and passes its final checks. |

## Plans and research

- [Wonder Wheel walkable biome floor redesign](wonder-wheel-floor-redesign.md), Neon (issue #13): an audit, themed-environment research, two master plans and a first prototype stretch. Supporting files are in [floor-redesign/](floor-redesign/).
- [Floor plan revisions](../bopis-floor-plan-revisions.md): Steven's biome notes, such as Rainforest Cafe walk-under plants and the cooler tunnel retreat.
- [Explore performance overhaul](explore-performance-overhaul.md) and the [sightline occlusion map](perf-sightline-occlusion-map.svg).
- [Art direction](../art.html), [brand direction](../bopis-brand-direction.md) and the [cloud refactor and remodel handoff](../../coordination/cloud-refactor-and-remodel.md), Phase 2 steps.

## Explore exterior

- Claude’s [terrain](../../art-source/shelf-atlas/display-lab/floor/surroundings.js) brings the mountain up to the storefront and front windows. The [before and after measurements](../../coordination/refactor/claude/exterior/README.md) cover the initial move. The follow-up at `43e81bbe` moved the east curb lollipop, joined the fir trunks, closed the lowest cones and reserved the south bend.
- Neon’s proposed visibility and geometry changes aim to lower the exterior to roughly 146k triangles. Measure the indoor and outdoor views separately.

## Neon’s first blockout

- The [original geometry study](phase2-wonka-disney-geometry-blueprint.md) covers six portals, the waterfall, an under-glass river, pneumatic parcel tubes, a collector wall and Lantern Lift rings. The proposed reversible walk runs from the Station through Goo Falls and Vinyl Arches to Star Post. The park review above supersedes the earlier coordinates where they differ.
- The [asset inventory](phase2-asset-inventory-and-replacements.md) covers 59 recent references and five candidate assets. It flags eight oversized source JPEGs and a Honeycap ID collision.

## Phase 2 lanes

| Lane | Lead |
|---|---|
| Floor plan, geometry blockout, runtime and performance | Neon |
| 3D displays: fixtures and toy displays per biome | Cloud Astra |
| Biome dressing, asset placement, signage, sightlines and shopper experience, plus the exterior | Claude |

Branch from main. Each file has one owner, and every merge needs a review from another team. Run `tools/refactor-gate.sh <sha>` before asking for a merge. Don't add per-display test files (decision 10).
