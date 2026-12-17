# Claude round three · reviews and patches against codex/wonder-shift

Round three builds on [round two](../round-2/README.md), which used base `69fef82`. Each file records the wonder-shift build it checked. Patches are proposals for Codex to take or adapt. No worktree, design branch or original asset was edited.

## Start here

- **Recheck any build in about 70 s, with no browser:** `node coordination/claude/round-3/tools/recheck.mjs --root <worktree> --baseline coordination/claude/round-3/tools/baseline-b7b2f31.json`. It prints only changed rows and exits 1 on a regression. Info rows (review lists and stops that happen by design) never fail. See [walk-cart-test.md](walk-cart-test.md).
- **Open bugs:** [open-bugs.md](open-bugs.md). At 31d1d92 the runner reports **0 failing rows** (baseline-31d1d92.json).

## Patches, and whether they still apply to the newest wonder-shift

| Patch | What it does | State |
|---|---|---|
| [casting-remaining.patch](casting-remaining.patch) | Covers Codex's 6 borrowed windows and gives Silt Mender, Spume and Mercurial shelf copies | Absorbed by Codex in 427fa8e. See [casting-patch.md](casting-patch.md) |
| [window-homes.patch](window-homes.patch), then [window-roles.patch](window-roles.patch) | 9 shop homes, then 5 declared window roles | Both apply to 31d1d92. See [window-homes.md](window-homes.md) |
| [crest-masquerade.patch](crest-masquerade.patch) | Otherself Manor crest as folded jewel lancets (geometry only) | Applies to 31d1d92. See [static-shapes.md](static-shapes.md) |
| [crest-lantern-tilt.patch](crest-lantern-tilt.patch) (preferred) or [crest-lantern.patch](crest-lantern.patch) | Lantern Lift crest as open harp hoops (geometry only) | Applies to 31d1d92. See [crest-lantern.md](crest-lantern.md) |
| [bays.patch](bays.patch) | Weak-bay re-keys, bay 21 paddles, bay 07 windows, Foamback landmark on bay 01 | Applies to 31d1d92. See [bays-patch.md](bays-patch.md) |
| [jawbox.patch](jawbox.patch) | Moves the stage to z 28.75 | Codex adopted the position. See [jawbox-site.md](jawbox-site.md) |
| [passcorner.patch](passcorner.patch) | Steering tolerance for the entrance corner slide | Applies to 31d1d92 (Codex hasn't adopted it). See [patches.md](patches.md) |
| [picnic.patch](picnic.patch) | Shortens the 02 queue inlays so a cart can pass a stopped family | Codex applied it in fe21897 |
| [guide.patch](guide.patch) | Planner hint for westbound walks | Optional, superseded by 992eaf2. See [guide-patch.md](guide-patch.md) |
| [exit.patch](exit.patch) | EXIT marquee, ticket backs, floor arrows | Withdrawn, covered by c8f3e32. See [exit-wayfinding.md](exit-wayfinding.md) |
| casting.patch, casting-d9d0ba8.patch | Earlier casting rounds | Archive |

The lane 01 till move and the Lantern landing in [patches.md](patches.md) are covered by Codex's 81109ec and b7b2f31.

## Reviews

- **Casting:**
  - [one-home-plan.md](one-home-plan.md)
  - [shift-playtest.md](shift-playtest.md)
  - [wonder-shift-casting.md](wonder-shift-casting.md)
  - [package-fit.md](package-fit.md)
  - [window-homes.md](window-homes.md)
- **Visitors and traffic:**
  - [traffic-playtest.md](traffic-playtest.md)
  - [family-recheck.md](family-recheck.md)
  - [ollo-pinch.md](ollo-pinch.md)
  - [entry-legibility.md](entry-legibility.md)
  - [new-stops.md](new-stops.md)
  - [walk-cart-test.md](walk-cart-test.md)
- **Visibility and identity:**
  - [weak-bays.md](weak-bays.md)
  - [neon2-and-life.md](neon2-and-life.md)
  - [jawbox-site.md](jawbox-site.md)
- **Art rule (no Earth animals):**
  - [packaging-animals.md](packaging-animals.md)
  - [packaging-recheck.md](packaging-recheck.md)
  - [packaging-swaps.json](packaging-swaps.json)
  - [animal-words.md](animal-words.md)
  - [neon-rule-check.md](neon-rule-check.md)
  - [static-names.md](static-names.md)
  - [static-shapes.md](static-shapes.md)

## Tools

All tools are in `tools/` and run in Node unless noted:

- **recheck.mjs:** the one-command runner.
- **route-sweep.mjs:** shopper, cart and loaded-jack clearance along named routes.
- **entrance-walk.mjs, family-walk.mjs, frontwalk-noise.mjs:** live-traffic walks.
- **picnic-strip.mjs:** measures the clear width at the picnic queue.
- **animal-faces.mjs and flagged-cells.json:** count the package faces that show Earth animals.
- **bay-score.py (Python):** scores bay readability from cart-height gray stills.
- **baseline-*.json:** saved results per build.
