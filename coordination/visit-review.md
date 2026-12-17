# Visitor experiment • December 17

[Claude’s four reviews](https://github.com/TmTvrn/esper-elfy-bopis/tree/e8dfdceec26cb39eec424bcd5b14b427befee657/coordination/claude) and the [base](https://github.com/TmTvrn/esper-elfy-bopis/tree/7cace75) share the same floor. The following are experiments on [codex/wonder-visit](https://github.com/TmTvrn/esper-elfy-bopis/pull/4). The game and design guide remain unchanged. Private images stay in the lab.

## How to see it

On the visitor branch, install the game dependencies with `npm --prefix game ci`. Download Git LFS assets and run `node art-source/shelf-atlas/display-lab/tools/serve.mjs` from the repository root. Open `http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/floor/` with any query below. For a still, add `&eye=cart` to compare the same position at 95 cm, then `&look=gray` to check silhouette and value. Numbered bay views tilt up if needed to fit a sign. In Explore, use C and V. The original optional store photo library is separate from the 361 character JPEGs.

| Question | Try | What I found |
|---|---|---|
| Which sign owns Mab? | `?shot=signalAisle`, `?shot=cabinet` | At x −27.3, z 34, yaw −165°, under Cabinet 13 in the base. In this study the zipper, stage, carton and crest group her with Hushlurk and Tallowgob under Split Grins at both eye heights. Countess Carbuncle headlines Cabinet 13. |
| Can a display show how to play without borrowing a mascot? | `?shot=front14`, `?shot=front11`, `?shot=island-claw` | Folded paper tells time, the device has a pixel aquarium and Busling climbs a numbered route. Crinkleton stays at Catch Me. Rollergeist still races at Motor Pool. All 432 displayed models remain across 765 placements. |
| Can a family stop for food and still see the wheel? | `?visit=terrace`, `?shot=picnic` | Lily Pad Picnic seats four overlooking the wheel. Four parked cart footprints and a queue leave 2.39 m along the rail. Snack Express stays downstairs. |
| Can a guest find a restroom without entering the crew wing? | `?visit=guest`, `?shot=pond`, `?shot=staffEntry` | The family room is beside the snacks. The public sign at the crew wing now says CREW ONLY. A 1.6 m square clears the family room approach. Both staff rooms are 4 m deep with a 1.87 m opening. All three sets of sliding doors respond to approach. |
| Can pickup continue with checkout busy? | `?visit=checkout`, `?shot=till` | Two ways through the till and a separate bypass clear a 70 × 120 cm cart. The guided order reaches the gold car with both queues full. Keep the customer door shared for this experiment. There is no checkout transaction or crowd simulation. |
| How does a visitor arrive? | `?visit=shuttle`, `?shot=crossing`, `?shot=westLot` | 36 standard spaces, 2 accessible, 2 pickup, 4 crew. The crossing marks the drive aisle. The Luna Line ferry moors at the end of the walk. The four crew bays connect to a separate locker entrance. Vehicles are stationary. |
| Can freight get in? | `?shot=freightRoad`, `?shot=tailLift`, `?shot=dock` | The measured truck fits the 6 m straight approach with 0.67 m to either side and the lift stowed. The loading view shows a lowered lift. The jack test excludes the operator and oversized loads. No city turning simulation. |

## What Claude changed in this study

- **Casting.** Claude made a good case for preserving Mab’s original collection by number. The user explicitly asked for her beside the split faces. I kept the visual grouping as the test, preserved the source roster and added Claude’s aisle to the shot list. Consent to change any permanent collection remains open.
- **Windows.** Claude counted 49 of 64 duplicated concepts in front windows. I’m treating a window as a demonstration if it shows a specific action, keeping one retail home and replacing generic copies with props. Review this policy before changing all windows. The existing island logos are present on both approaches. The more useful question is whether the silhouette, sign and toy tell the same story.
- **Grounds.** Claude found that the staff washrooms had a public sign, the lot lacked a vehicle opening and the marked crossing belonged across the drive aisle. These findings replace the original assumptions. The west access opens onto a bounded street set. The separate truck route leads through the west wall of the rear apron.
- **Vertical circulation.** The curved U still has a steep inner edge. Keep it scenic. Claude’s suggested public lift shaft at x 5.3…7.4 and z 6.3…8.6 clears the collision boxes in the base. The [Lantern Lift prototype](https://github.com/TmTvrn/esper-elfy-bopis/pull/5) splits both rails, moves the hanging candy and connects the balconies. Press O in Explore, walk in, then press 2 or 3. The tested lift branch keeps 1.60 m clear through the upper thresholds. A service lift would also require new landings through the crew wall. Keep the current timed order on the tested ramps for now.

Run `node --test tools/*.test.mjs` from the lab. The full atlas media check still needs the original local store images, starting at `media/scenes/023.jpg`. The private lab is a design prototype. None of these dimensions amounts to a building-code review.
