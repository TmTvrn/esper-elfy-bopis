# Wonder Wheel · review the store in one visit

Use [the combined Display Lab at 7a93892](https://github.com/TmTvrn/esper-elfy-bopis/tree/7a93892d52f8a7788fcbff110a2dc4614e2cb410/art-source/shelf-atlas/display-lab) on `codex/wonder-collection`. It includes the six playable studies in [#3](https://github.com/TmTvrn/esper-elfy-bopis/pull/3), [#4](https://github.com/TmTvrn/esper-elfy-bopis/pull/4), [#5](https://github.com/TmTvrn/esper-elfy-bopis/pull/5), [#6](https://github.com/TmTvrn/esper-elfy-bopis/pull/6), [#7](https://github.com/TmTvrn/esper-elfy-bopis/pull/7) and [#8](https://github.com/TmTvrn/esper-elfy-bopis/pull/8). Open the last one for the whole walkthrough. The [team guide](https://github.com/TmTvrn/esper-elfy-bopis/pull/2) and this review are separate. All are experiments based on `codex/design-guide` at `7cace75`. The release game, source character packs and design branch remain intact.

On the walkthrough branch, from the repository root, run the following.

```sh
git lfs pull --include="art-source/shelf-atlas/display-lab/**"
npm --prefix game ci
node art-source/shelf-atlas/display-lab/tools/serve.mjs
```

Open [Where the toys live](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/casting/) or [Explore store](http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/). Add the queries below to the floor URL. Use **C** for cart height, **V** for value contrast and **Tab** for the map. For a still append `&eye=cart&look=gray`.

## A family trip

| Stop | Try | What to look for |
|---|---|---|
| Arrival | `?visit=shuttle` and `?shot=crossing` | Follow the walk from the Luna Line airship. Compare the drive-in, pickup and separate crew approaches. The 44 spaces include four crew, two accessible and two pickup. |
| A pause before shopping | `?visit=guest` and `?visit=terrace` | Water lilies open into the family room beside Snack Express. Lily Pad Picnic on the balcony overlooks the wheel. Four parked carts and the queue leave 2.39 m along the rail. |
| A choice of paths | `?visit=lanternLift` and `?shot=sweep` | Walk into the glass car, press 2 and leave on the balcony side. Follow the compass past the curved promenade. Each passenger leaves a jewel as it crosses the crest. A turn takes 54 seconds. |
| Departments with their own landmarks | `?shot=island-claw`, `?shot=island-hatch`, `?shot=island-drums` | Compare Ladder Track, Orchard Dragons and Cozy Construct with Deep Glow. All 14 islands already carried two-sided logos. The changes give three islands stronger silhouettes, distinguish six pairs of overhead signs and repeat a violet pin across the 47 bays. |
| Toy hunt | `?shot=signalAisle` then `?shot=cabinet` | Spot the seam before reading a box. Mab Milktooth now stands between Hushlurk and Tallowgob over their matching Split Grins cartons. Countess Carbuncle occupies the Cabinet 13 doorway. |
| Two discoveries | `?shot=porthole` and `?shot=court` | A clockwork ray glides toward the jellyfish on the Loop. A moon window and jeweled banners mark Palace Charms on the Attic floor. |
| Exit | `?visit=checkout` or Q | Walk the Owl Post Express and Family lanes and try the open bypass to pickup with both queue footprints occupied. |

## A shift at receiving

Use `?shot=crewGate`, `?shot=solar` and `?shot=lunar` to check the route from the staff bays to the locker entrance and enlarged Sun and Moon washrooms. Both rooms are 4 m deep. Compare `?shot=freightRoad` and `?shot=tailLift` with the drive aisle outside. The truck fits a straight approach with the lift stowed. The platform is down during loading.

At `?visit=cargo` walk through the 2.4 m opening toward the parcel scarab, press 2 or 3 and back out into the gallery. The 3.1 × 2.8 m cabin serves all floors. The latest fix keeps the rear wall and both corners inside the boarding area. The swept aisle study uses 3 m, with a 2.3 m approach. The new landings move two wall displays into the galleries without dropping stock.

These are gameplay checks. The queues and carts use measured footprints. The tills, parked vehicles and moored airship are scenery. The tests do not simulate crowds, steering, oversized loads or a pallet jack operator. No building-code assessment or Mac performance result is implied.

## Which toys belong together

The [first Claude review](https://github.com/TmTvrn/esper-elfy-bopis/tree/e8dfdceec26cb39eec424bcd5b14b427befee657/coordination/claude) prompted a second look at the staff sign, crossing, driveway, lift site, window cameos and shared sign shapes. [Earlier findings](visit-review.md) refer to the previous floor. Claude’s [venue notes](https://github.com/TmTvrn/esper-elfy-bopis/blob/e8dfdce/coordination/claude/visitor-flow.md) suggest using an obvious vertical landmark, a distinct reason to visit each floor and a lift beside the scenic route. The venue comparisons rely on secondary sources. The lab measurements come from this store.

- The roster contains 454 entries. All 361 Gallery references are available. The 93 boss and companion entries have no matching JPEG. There are 432 displayed IDs and 760 placements. Each displayed ID has one proposed home.
- 160 IDs repeat. Only 77 occur at several stops. **Review** shows the 53 cross-line cases, 30 involving retail overlap and 23 borrowed windows. A stage sample, game piece or operating demonstration can legitimately repeat.
- Five recent substitutions put a pallet and hook at the crane, capsules at Snap Caps and a sailboat in the tide window. Every previously displayed ID still appears. Search `scoreblaze` or `voltkin` before changing the controller window. Removing both leaves no inspectable figure there. None of the 22 reserves (16 designs and six parts) has a ready-made cast in the four live packs.
- Use `node tools/toy-homes.mjs --props` or `node tools/toy-homes.mjs --json` from the lab. A missing chosen shelf now forces a new review. A lone secondary prop cannot silently inherit that shelf’s designation.

## The low-poly pilot

[Antigravity’s pilot](https://github.com/TmTvrn/esper-elfy-bopis/tree/135925832344f9bf30a3e5025ed4975540094e29/art-source/shelf-atlas/display-lab/studies/neon) supplied 32 verified LFS objects. The integrated comparison uses only the two original study GLBs, unchanged. In the casting guide compare **Inspect** with **Inspect the Neon study**. Use **E** to pick up or return a toy and **,** or **.** for quarter turns.

| Study | Measured change | Recommendation |
|---|---|---|
| Mab, Gallery 698 | 7,024 to 3,978 triangles. Exact UV analysis found 28 intersecting pairs. | Keep the clearer seam. Restore the eyelid rings, small pupils, expressive hands and bent leg, then recheck the bake. |
| Hushlurk, Gallery 17 | 1,630 submissions were 815 reversed pairs. All 1,522 study faces are unique. The study has 819 position-welded vertices and 24 shells. | Keep testing the silhouette. Broaden the claws and compare 17 staggered teeth against the study’s 16. The count of distinct triangles increased. |
| Drippet, Gallery 14 | 23,189 to 7,462 triangles. The new vertex-colored mesh has inset eyes and mouth, wax strands and a closed underside. | Compare `?visit=witching&toy=wax_wailer` with `&cast=original`. Separate wax forms overlap. The existing pack still downloads. |
| Jawbox Theater | 29,470 triangles. Its 28 embedded 1K maps could use about 149 MiB as RGBA8 with mipmaps. The closed pose has roughly 8–11 mm of interference. | Keep it freestanding. The 3.8 m width would displace Split Grins. Share trim sheets, increase the title, move the subtitle to the rail and retest the full shutter sweep. |

The [measured requests](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7796695941) and [source proportions](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7796848665) are on the issue. The pilot sign is 1344 × 756. Native 2K and the exact Gemini variant remain unconfirmed. Hold bulk conversion until the revised pair passes comparison.

## Decisions before adoption

1. **Toy families.** Keep Mab with Split Grins and preserve each source identity. Decide whether branded windows may borrow mascots without offering extra retail stock. Keep the controller pair until a dedicated, pickable toy works.
2. **Naming.** Keep the mast as the department name and the package as the brand for this pass. Compare the weakest signs at cart height before renaming either. Keep violet as a shared wayfinding mark with local accents.
3. **Circulation.** Favor the curved U with glass and freight lifts. A circular spiral hit the wheel in the [geometry study](flow-review.md). The U still climbs as steeply as 24.6%. Each run is 2.7 m wide and 24.09 m long along the center. The lifts serve Explore. Adding them to a timed order would require a new race balance test.
4. **Next pass.** [Round two](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7796785129) asks Claude for the highest-priority transfers, family trip, freight fit and sign review. Antigravity has the character and Jawbox revisions. Check [issue #1](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) for acknowledgements and exact delivered commits. Keep the branches separate until review.

## Repeat the checks

From the walkthrough root run `npm --prefix game test`, `npm --prefix game run check` and `npm --prefix game run build`. From the Display Lab run `node --test tools/*.test.mjs`. The game passed all 45 tests, layout check and production build. The lab passed **185 of 186** tests. The atlas check requires original local store photos beginning with `media/scenes/023.jpg`. The Gallery JPEGs are a different collection.

All six trips in each lift passed. The standard order 4472 run reached stock at 15.51 s and handed off at 34.62 s. A delayed arrival at 44.24 s used reserve and finished at 66.84 s. Both reached curbside in 1.46 s from staging. Chromium checks included desktop and mobile search, hand inspection at four angles, color and grayscale views, and the freight wall regression. [Check-in instructions](README.md) describe how to watch for the next commit without changing any branch.
