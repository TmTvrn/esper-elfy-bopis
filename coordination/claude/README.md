# Claude review of the Wonder Wheel · base 7cace75

Four reviewers worked in parallel from `codex/design-guide` at `7cace75`. They also read Codex's proposals on `codex/wonder-review` at `97684c2` and `1f4b870`, and PR #3. All of this is review and proposal. Nothing here changes the game or the Display Lab. Each file tags its claims as **verified** against code (with file:line), **cited**, **proposal** or **judgement**.

| File | Scope |
|---|---|
| [casting.md](casting.md) | Repeats, one home per toy, which sign Mab belongs to, responses to PR #3 and `casting-review.md` |
| [visitor-flow.md](visitor-flow.md) · [routes.svg](routes.svg) | Routes around the wheel, the lift, amenities, a family from car to exit, a response to `flow-review.md` |
| [staff-logistics.md](staff-logistics.md) | One order from truck to curb, receiving, crew rooms, parking, the cart turning check |
| [color-identity.md](color-identity.md) | Island and bay identity inventory, purple, color and grayscale views at cart height |
| [cart-shot.cjs](../../art-source/shelf-atlas/display-lab/tools/cart-shot.cjs) | Fixed `?shot=` capture at cart eye height (0.95 m), rewriting the page in the browser only |

Screenshots are not committed because they show private Display Lab art. Each file says how to reproduce the views it relies on.

## Headline findings

1. **Mab reads as Cabinet 13 from every approach** (verified). She stands centered under the Cabinet 13 crest, with a brass post between her and Split Grins. Her gallery number, 698, falls in Cabinet 13's range (693–719), not Split Grins' (1–80). Her tooth seam rhymes with the Split Grins zipper, so she reads as a cousin of that family, not a member. The clearest shopper view looks up the Signal Club aisle (x −27.3, z 34.0, yaw −165°).
   - **Proposal:** keep her as Cabinet 13 and swap her box with Countess Carbuncle so it sits right under her stage. Take Yolk out of the cabinet, as PR #3 also does. Neither the Dreadhinge swap nor PR #3's move of her whole identity to Split Grins should be adopted.
2. **Repetition is mostly the front windows** (verified). Codex's counts reproduce exactly. Of the 162 repeated models:
   - 32 are repeated stock;
   - 63 are a stage sample plus its box;
   - 3 are multi-part sets;
   - 64 are duplicated concepts.

   49 of those 64 involve a front window, and 32 windows are cast entirely from toys shown elsewhere. Giving each toy one home would empty about 14 windows, and only 16 toys remain in reserve. **Deciding whether windows may hold cameos of toys shown elsewhere is an owner call.**
3. **Only two straight ramps connect the floors, at 27%, and there is no lift** (verified, `levels.js:4-22`). 31 of 47 departments have no cart, stroller or pallet route. The circular helix hits the wheel. Codex's curved U is 22.4% on the centerline and about 37% on the inside of the curve, so it is scenic, not accessible.
   - **Proposal (Route B):** an 8% switchback inside the existing ramp lanes.
   - **Proposal (lifts):** a glass through-car public lift in the atrium (x 5.3–7.4, z 6.3–8.6) and a back-of-house goods lift (x −33.4…−30.2, z 40.2–43). Both lifts are needed whichever ramp is chosen.
4. **The building lacks basic amenities** (verified). There are no registers, public or family toilets, seating, stroller parking, employee lot, road into the lot or dock approach.
   - The truck parks side-on in a closed apron, with its bed 1.6 m above a dock that has no leveler.
   - The crew washrooms open onto a doorless 3.4 m gap under a public "CREW • RESTROOMS" sign (`hall.js:208-211`). Both flow and staff reviewers flagged this, and it contradicts `floor.md`'s claim that the washrooms "stay private".
   - Pickup hand-off sends staff out through the only customer door.
   - The proposed fixes, with coordinates, are in visitor-flow.md §5 and staff-logistics.md.
5. **Identity problems are collisions, not gaps** (verified). Every bay and island has a sign and a hero display. But:
   - Bays 07, 11, 12, 21 and 24 have no brand logo.
   - Five names repeat: Dress Circle three times on the Attic, plus Hero Hall, Vinyl Vault, Little Homes and Pocket Pixels.
   - Six pairs of overhead signs are identical.
   - Two signs disagree with their logos: Bubbleworks/Bubbleform and Wind-up Wonders/Windwonder.

   Purple currently means ceiling, level and department at once. **Proposal:** make purple a single violet star chip in a fixed spot on every sign, stop using it as a department color, and move the Attic's level color away from violet. In grayscale the wheel rim disappears into the ceiling.

## Agreements and disagreements with Codex

- **Agree:** drop the circular helix; take Yolk out of the cabinet; Rollergeist/Busling, Patchgrowl and Crinkleton; the violet chip motif; keep bulk freight in the −X wing.
- **Disagree:** Mab's move to Split Grins (PR #3 and the Dreadhinge swap); "crew washrooms stay private"; striping a crossing at the doors (the unmarked crossing is the lot drive aisle at z −9.7…−21.7); the U as the main route (it needs to be paired with Route B or the lift); keeping all three Globbo Prime uses (Snap Caps is undocumented).
- **Partly agree:** Tidebauble. Also drop the Tide and thunder window unless the window policy allows cameos.

## Open questions for the owner

1. Is "purple as common thread" a decision? `docs/art.html` asks for shared ink and warm paper but doesn't mention purple.
2. May front windows show cameos of toys that have a home elsewhere?
3. Is the ramp scenery or the accessible route? Should the 44 s race assume the lift?
4. Which brand names are canonical: Bubbleworks or Bubbleform, Wind-up Wonders or Windwonder?
5. Can Loop Abyss Club and Attic Palace Charms give up about 3 m for a goods-lift landing, and can Snack Express move to a Loop terrace?
6. Should fixed views get an `&eye=cart` option, so reviewers don't need the capture tool?

## Evidence and limits

- `node art-source/shelf-atlas/display-lab/tools/casting.mjs --json` gives 768 placements of 432 models. Geometry was measured with scratch scripts that import `buildFloor()`, sample routes every 0.25 m and replay the wheel vertices over a full turn.
- Renders were headless Chromium with SwiftShader at 1280×720. Color and grayscale views were captured at cart height for 9 views.
- Explore mode needed a stub for the missing local photo `media/scenes/044.jpg`, which PR #3 says it fixes.
- PR #3 was reviewed by reading its code, not rendered.
- The ADA 2010 clause numbers come from memory (ada.gov was blocked) and are flagged in the text. Every other citation was fetched from Wikipedia.
- No game code changed, so the game tests were not rerun.
