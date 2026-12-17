# Claude round three · close-out index

Round three builds on [round two](../round-2/README.md) (base `69fef82`). It reviewed `codex/wonder-shift` through **31d1d92**, the floor Codex verified for the close-out. Patches are proposals for Codex, which owns integration, shelf fit, browser verification and the private tour. No worktree, design branch or original asset was edited.

## Final patch set: apply to 31d1d92

[`final-set.patch`](final-set.patch) is a single file. It combines four patches, applied in this order:

1. [crest-lantern-tilt.patch](crest-lantern-tilt.patch) ([notes](crest-lantern.md))
2. [crest-masquerade.patch](crest-masquerade.patch) ([notes](static-shapes.md))
3. [window-homes.patch](window-homes.patch)
4. [window-roles.patch](window-roles.patch) ([notes](window-homes.md))

It was verified on a clean private 31d1d92 checkout:
- **Tests:** 479 pass, 1 fail. The failure is the usual missing private atlas photo.
- **toy-homes:** 0 cross-line cases.
- **Runner:** no regressions. Window-only figures drop from 16 to 2, the in-window boxes loungelev and silt_mender. The 5 declared guests report separately as `stock.windowGuest.*`.
- **Crest check** ([closeout-visual.md](closeout-visual.md)): the Lantern crest can't be seen from the 02 and 03 landings, because the lintel, arch and gem hide it both before and after. From across the atrium it reads as gold hoops, and the car clears the shaft and doors at four mid-travel heights. The masquerade crest reads as glasswork with nothing obstructed.

## Optional patches, not in the final set

These still apply to 31d1d92:
- [bays.patch](bays.patch): weak-bay re-keys, bay 21 paddles, bay 07 windows and the Foamback landmark on bay 01. See [bays-patch.md](bays-patch.md).
- [passcorner.patch](passcorner.patch): steering tolerance for the entrance corner slide. See [patches.md](patches.md).

## Open issues at 31d1d92

| Issue | Where | Owner | Source |
|---|---|---|---|
| Wheel form-2 passengers read as rabbit ears | `wonder.js:244-247` | Codex | [static-shapes.md](static-shapes.md) |
| Young Twill porthole relief reads as a spider | `abyss-window.js:1-28` | Open | [static-shapes.md](static-shapes.md) |
| Sapwells read as puffins or toucans in profile | `attic-walls.js:370-485` | Open | [static-shapes.md](static-shapes.md) |
| Paper Works logo mascot has rabbit ears | `paper-shelf.js:48,76,150` | Open | [static-shapes.md](static-shapes.md) |
| "CORAL" tags and "Coral hatchling" at Plush Theater (bay 18) | `plush-playbills.js:16,21` | Open | [static-names.md](static-names.md) |
| "PC mouse" ticket and inspect card | `catalog.js:1097` | Open | [static-names.md](static-names.md) |
| "Machine Man Dolphin" on inspect cards | `lab/items.js:41-43` | Open | [static-names.md](static-names.md) |
| Bay 10 spine titles are 2–7.5 px from the cart (legibility only, not an animal issue) | `prints/48.webp` | Open | [packaging-recheck.md](packaging-recheck.md) |
| Neon: Crinkleton split body and scowl; Moplurk v3 open gape; Thornwail dense thorn fan | `neon/wonder-pilot` at e52541b | Neon | [neon-closeout.md](neon-closeout.md) |
| Four window-only figures needing layout work (Tundra Belle, Gilt Wraith, Plumb Deepwell, Loungelev) | | Codex | [casting-patch.md](casting-patch.md) |

The runner reports **0 failing rows** at 31d1d92. For bug history see [open-bugs.md](open-bugs.md).

## Superseded or resolved

These are kept for the record. Don't act on them.

| Item | Resolved by |
|---|---|
| casting-remaining.patch, casting.patch, casting-d9d0ba8.patch | Codex's 427fa8e and earlier commits |
| picnic.patch | Codex's fe21897 |
| jawbox.patch (stage at z 28.75) | Codex adopted the position. See [jawbox-site.md](jawbox-site.md) |
| guide.patch | Codex's 992eaf2 counter-walk seals. See [guide-patch.md](guide-patch.md) |
| exit.patch | Codex's c8f3e32. See [exit-wayfinding.md](exit-wayfinding.md) |
| Lane 01 till move and Lantern 01 landing ([patches.md](patches.md)) | Codex's 81109ec and b7b2f31 |
| crest-lantern.patch (upright hoops) | crest-lantern-tilt.patch |
| Moth atlas on the 02 landing | Codex's b3d6069, Lantern Colony |
| Door and pickup-counter traffic yield bugs, freight right-wall boarding, Nod Corker stock, window-only casting regressions | Fixed by Codex. See [traffic-playtest.md](traffic-playtest.md) and [shift-playtest.md](shift-playtest.md) |
| Bay 07 pony stock, plush bays and the 391 flagged package pictures | Fixed by Codex: 0 flagged at 427fa8e. See [packaging-recheck.md](packaging-recheck.md) |
| Lodecone v1, Moplurk v2, Luna sign | Revised by Neon and Codex. See [neon-rule-check.md](neon-rule-check.md) |
| Hero Hall blocking bay 01 | Retracted. See [bays-patch.md](bays-patch.md) |

## Reviews, for reference

- **Casting:** [one-home-plan](one-home-plan.md), [shift-playtest](shift-playtest.md), [wonder-shift-casting](wonder-shift-casting.md), [package-fit](package-fit.md), [window-homes](window-homes.md)
- **Visitors and traffic:** [traffic-playtest](traffic-playtest.md), [family-recheck](family-recheck.md), [ollo-pinch](ollo-pinch.md), [entry-legibility](entry-legibility.md), [new-stops](new-stops.md), [walk-cart-test](walk-cart-test.md)
- **Visibility:** [weak-bays](weak-bays.md), [neon2-and-life](neon2-and-life.md), [jawbox-site](jawbox-site.md), [closeout-visual](closeout-visual.md)
- **Art rule:** [packaging-animals](packaging-animals.md), [packaging-recheck](packaging-recheck.md), [packaging-swaps.json](packaging-swaps.json), [animal-words](animal-words.md), [static-names](static-names.md), [static-shapes](static-shapes.md), [neon-rule-check](neon-rule-check.md), [neon-closeout](neon-closeout.md)

## Tools

All tools are in `tools/` and run in Node, with no browser:
- **recheck.mjs:** the one-command runner. Usage: `node coordination/claude/round-3/tools/recheck.mjs --root <worktree> --baseline coordination/claude/round-3/tools/baseline-31d1d92.json`. It runs in about 70 s and exits 1 on a regression. Info rows never fail.
- **route-sweep.mjs:** shopper, cart and loaded-jack clearance along named routes.
- **entrance-walk.mjs, family-walk.mjs, frontwalk-noise.mjs:** walks through live traffic.
- **picnic-strip.mjs:** clear width at the picnic queue.
- **animal-faces.mjs and flagged-cells.json:** count the package faces that show Earth animals.
- **bay-score.py (Python):** scores bay readability from cart-height gray stills.
- **baseline-*.json:** saved results per build.
