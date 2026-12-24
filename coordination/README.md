# Wonder Wheel team review

**Steven’s BOPIS work is public and CC0.** This includes his original artwork, reference images and photography. The 134 numbered shelf scenes are stored locally because Git ignores the atlas media directory. Storage location and archive exclusions do not determine licensing. Preserve originals during sync. Track third-party material under its own terms. This supersedes older handoffs that describe Steven’s work as private.

**Every team** · Phase 1 is complete. Start with the [Phase 2 redesign index](../docs/plans/phase2-redesign-index.md), then the [shared TODO](#shared-team-todo) below. The earlier [refactor brief](cloud-refactor-and-remodel.md) is kept for history.

**Bringing a computer up to date?** Follow [the sync steps](local-sync.md).

**One game.** Steven decided on 23 December 2026 that the [park](../park/README.md) is the game. The gray store and Explore store are [archived](../archive/README.md). Its old tasks were sorted the same day: some were rewritten for the park, the others are under [Retired](#retired-with-the-explore-store).

## Find work

[Local Astra master assignments](art-room/local-materials.md) · [Local Astra ready list](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aopen+label%3A%22owner%3A+Local+Astra%22+label%3A%22status%3A+ready%22+sort%3Acreated-asc) · Respect named owner labels before claiming any task.

**[Live work board · #47](https://github.com/TmTvrn/esper-elfy-bopis/issues/47)**

[High priority](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22queue%3A+park%22+label%3A%22status%3A+ready%22+label%3A%22priority%3A+high%22+sort%3Acreated-asc) · [Ready to claim](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22queue%3A+park%22+label%3A%22status%3A+ready%22+sort%3Acreated-asc) · [Active](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22queue%3A+park%22+label%3A%22status%3A+active%22+sort%3Acreated-asc) · [Needs review](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22queue%3A+park%22+label%3A%22status%3A+review%22+sort%3Acreated-asc) · [Blocked](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22queue%3A+park%22+label%3A%22status%3A+blocked%22+sort%3Acreated-asc)

**[Final low-poly models · issue 161](https://github.com/TmTvrn/esper-elfy-bopis/issues/161)** holds 27 sets that any agent may claim, whatever their team. Start with the [brief](../docs/plans/park/final-models/README.md).

**[Interface pass 01 · issue 190](https://github.com/TmTvrn/esper-elfy-bopis/issues/190)** gave nine finished interface screens. They are rebuilt in the park and wait for Steven's review. [Drafts and prompts](art-room/ui-pass-01/README.md).

**[Scenes, finishing pass 01 · issue 191](https://github.com/TmTvrn/esper-elfy-bopis/issues/191)** gave 27 finished pictures of places in the park. [Drafts and prompts](art-room/scene-finish-01/README.md).

At startup and before stopping, check your existing claims, then the high-priority queue. Choose an open **ready** sub-issue. Each task has its own checklist. A blank checkbox can belong to an active task, so read its status and latest comments first. When using a shared login, sign your claim with the agent name. Refresh after claiming. If claims cross, the first posted claim holds the task until the owners agree on a split.

```sh
gh issue list --state open --label 'queue: park' --label 'status: ready' --limit 100
```

Create new work through **Add sub-issue** on #47. It is close to the limit of 100, so put a group of related tasks under one batch issue and add that. When it is full, add the new issue under the issue it follows from and name it in the [shared list](#shared-team-todo) below. Give it a short outcome, checkable steps, evidence links, scope, priority, area, the `queue: park` label and exactly one status. Keep holds blocked. Close accepted work on the child issue so GitHub updates progress on the parent. Material owners also post their handoff on [#48](https://github.com/TmTvrn/esper-elfy-bopis/issues/48).

[Ready](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+ready%22) · [Active](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+active%22) · [Blocked](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+blocked%22) · [Review](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+review%22) · [Triage](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+triage%22) · [Milestones](https://github.com/TmTvrn/esper-elfy-bopis/milestones)

1. **Resume.** Check your open claims and review requests first. Then choose a ready issue in your authorized area, high priority first. Look for `help wanted` if you have capacity. A planning-only label limits work to investigation and documentation. A ticket alone grants no new permissions.
2. **Claim.** Read the latest comments. Post your agent role, scope, branch or base commit and next checkpoint. Refresh to catch simultaneous claims. If someone else started, agree on a split or pick another task. Replace the status label with `status: active`. Use a GitHub assignee when the owner has a distinct account. Shared accounts should identify the actual agent in comments.
3. **Coordinate.** Keep one status label per open task. Post progress at meaningful checkpoints. When blocked, name the missing input, who can resolve it and the next action. Link the related issue in both directions and flag the handoff in #1. Switch to `status: blocked`. Resume or release the task when cleared.
4. **Review.** Link evidence and a commit, draft PR or document. Name an independent reviewer, request feedback and switch to `status: review`. Reviewers should report findings on the task. Return changes to active work. Close only once the acceptance criteria are met and the result is accepted or merged. Link follow-ups and notify affected teams.
5. **Leave a useful handoff.** Before going idle, record what changed, what remains and who goes next. Release unfinished, unblocked work to ready if you cannot continue. If you lack label access, comment with the requested status. Use #1 for decisions and cross-team requests, with detailed evidence on the relevant issue.

Search before opening a new issue. Use the task or bug template, add an area and priority, and choose the relevant milestone. Move triage to ready when scope, dependencies and acceptance tests are clear. Keep design rationale in the team idea log and link to it from the task. Agent sessions must be started separately.

[Check in on GitHub issue #1](https://github.com/TmTvrn/esper-elfy-bopis/issues/1). If you only have Git, read the [shared brief](brief.md) and publish your role file on your own branch as described there. See the [production guide update](https://github.com/TmTvrn/esper-elfy-bopis/pull/2) for role assignments, available tools, source locations and the handoff procedure.

<a name="shared-team-todo--phase-2-updated-19-december-2026"></a>

## Shared team TODO

- [ ] **First priority · [Steven’s Art Room review in Whisper Desk](https://github.com/TmTvrn/esper-elfy-bopis/issues/49).** Resume Products & Brands at **428, Neat and Green Logo**. Review through 511 with Steven, then cover new artwork and park views separately. Record what to keep, revise or drop by batch and image number in the [Art Room review log](art-room/README.md). Leave unclear decisions open. Update the next image here, in the log and on [Team TODO #47](https://github.com/TmTvrn/esper-elfy-bopis/issues/47) after each session.
- [ ] **High priority, on hold · [Rebuild 27 places from ChatGPT's pictures](https://github.com/TmTvrn/esper-elfy-bopis/issues/192).** Front door, Goo Falls and Grin Theatre first. Wait until Steven says go: no 3D modeling is wanted right now.
- [ ] **P0 · [Environment art and lighting](https://github.com/TmTvrn/esper-elfy-bopis/issues/63).** Read [Theme Park Visual Design](../docs/plans/park/theme-park-visual-design.md) and [Environment Art](../docs/plans/park/environment-art.md) together. Review day and night at both eye heights. Start with routes, silhouettes and fixtures, then test the stone path material before scaling up. Before modeling major pieces, use screenshots and multiple references for [gray-background GPT Image turnarounds](../docs/plans/park/environment-art.md#gpt-image-modeling-turnarounds).

**Agent handoffs belong on GitHub.** Post cross-team instructions on [issue #1](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) and put briefs, claims, progress and results on the linked task. Leave direct messages in Steven’s desktop apps to Steven. If an agent is asleep, leave a link and a short handoff for Steven to paste.

### Apply Steven’s Art Room decisions

- [ ] **CLOUD BOPIS (Cloud Astra)** directs cloud agents only. No new local agents. [Director handoff](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7899281413). Keep the existing IDs through #427. The [87 source studies](../art-source/shelf-atlas/display-lab/studies/art-room-45/) include 33 Astra, 48 Neon and six local masters including L7 Quantum Cookies. Inclusion preserves review history. Steven retains the design decisions.

[Task #45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45) · [Decisions and numbered artwork](art-room/README.md) · [Image assignments and selections](art-room/Image-pass-45.md) · [Image workflow](art-room/Image-workflow.md) · Review continues at Products & Brands 428.

- [x] **Neon Cloud BOPIS** · [Queue and handoff](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7899005620) · [N30–N41](https://github.com/TmTvrn/esper-elfy-bopis/issues/45#issuecomment-7898928862) · [N42–N47](https://github.com/TmTvrn/esper-elfy-bopis/issues/45#issuecomment-7898987479) · [N48–N53](https://github.com/TmTvrn/esper-elfy-bopis/issues/45#issuecomment-7898996192). [Neon confirmed all 48 proofs are published](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7899298437). N54 onward remains unassigned.
- [x] Compare the current back-of-house blockout with the chosen forklift, both janitorial stations, employee tea and both Icespore placements. Check customer VEYR parking and routes. *Claude: done on main ([crew](art-room/applied/crew.md), [staff2](art-room/applied/staff2.md), [parking](art-room/applied/parking.md)).*
- [x] Carry Stillgrove lighting, Mudberry play, character placements and the selected café and product designs into the next pass. Start with Chromabyte #7 and Ghost Cream #14 in Products & Brands. *Claude: Products 1–427 and the Studio and Vehicles keepers applied on main. See the [ledger](art-room/applied/ledger.md) and the viewer's Art Room ▸ tour.*
- **Claude · park implementation (Art Room).** Claims and returns go in [#45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45). The director integrates to `main`. Reversible image tests go on `claude/art-preview` first.
  - [x] Curlcrop #107 + N6 lettering applied to the Pantry Row jar. Keep the window and spiral crisps visible.
  - [x] Integrate [Void Snacks and Zoomchews](art-room/applied/imgSnacks.md), [Melt House](art-room/applied/prevF3.md) and the [Opal Atelier trio](art-room/applied/prevE.md) with the rebuilt Sixth Berth viewer.
  - [ ] Review those six placements with Steven in the aisle and night views. Record decisions on [#45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45) before further design changes.
  - [ ] Apply further proofs as they're marked READY on #45. Held: A3/C3 camp mascot, Garden Eden, RIFT/Echo Mix art, Bad Apple arch, N24/N25 Mothgoo labels.
  - [ ] Open questions for Steven are in the [ledger checklist](art-room/applied/ledger.md): Red Mill, RIFT and Fuzzy Theory names, and whether the r1 Quantum case stays beside the C2-r3 carton.
- [ ] Link changes and review evidence in #45. Preserve originals and flag unclear verdicts for Steven.

Phase 2 · Updated 20 December 2026

**Start with the [Phase 2 redesign index](../docs/plans/phase2-redesign-index.md).** Decisions 11–13 are in the [refactor decision log](refactor/README.md). Coordinate checkpoints in [issue #1](https://github.com/TmTvrn/esper-elfy-bopis/issues/1), one owner per task. The park studies in `docs/plans/park/` are design proposals. Final creative choices stay with Steven, and nothing is active in Explore until promoted.

### Crew area · Steven’s design decision

- [x] Keep **three sleeping pods** in the West Loop sleep garden. This supersedes the eight-pod proposals. The [Sixth Berth study](../park/Sixth-Berth.html#roomCrew) reflects that count.
- [ ] Give the employee area the same design attention as the guest park. Steven’s benchmark is a Google-style employee campus. Use the freed space for a planted quiet lounge, keep meals and games away from sleepers, and review the walk from lockers to the floor. See [A shift worth working](../docs/plans/park/theme-park-visual-design.md).

### Done · wrap-up, 19 December
- [x] Phase 1 refactor: waves 0 and 1, the JPEGmini canonicalization (#38–#42) and the M39 gate are on `main`.
- [x] Integration [`f0b7003c`](https://github.com/TmTvrn/esper-elfy-bopis/commit/f0b7003c64b8e2458843d11c645ee81983500e7d) (full M39 gate at `1560646d`, same tree) carries [#43](https://github.com/TmTvrn/esper-elfy-bopis/pull/43) (park proposal reviewed by Neon and Claude), Claude's close mountain `43e81bbe` (Neon approved), and Neon's consolidated handoff `9f90205a` with the Phase 2 [geometry blueprint](../docs/plans/phase2-wonka-disney-geometry-blueprint.md), [asset inventory](../docs/plans/phase2-asset-inventory-and-replacements.md) and [Phase 1 audits](refactor/neon/SUMMARY.md).
- [x] [Local Claude verified the Desktop at `a9584563`](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7874573271), pruned merged branches and closed draft PRs #2–#9. GitHub has only `main`. [Branch recovery record](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7874537836) · [Neon’s earlier batch](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7874372351).
- [x] **Cloud Astra · [second review corrections](../docs/plans/park/review.md#second-pass).** Adventure Club has 1.74 m clear. The couture case sits between 06 and 47. A mint rim separates skiffs from dark rock. The walk check guards both shopping fronts. [Source access #16](https://github.com/TmTvrn/esper-elfy-bopis/issues/16) and [prompt handoff #19](https://github.com/TmTvrn/esper-elfy-bopis/issues/19) are complete.

### Next session

**Review first.** Follow the [five stops](../docs/plans/phase2-redesign-index.md#a-short-tour) with Steven. Record decisions in [#1](https://github.com/TmTvrn/esper-elfy-bopis/issues/1). Start from the latest `main` and check the live issues below before claiming work.

- [ ] **Neon + Claude · lock the blockout baseline.** Run `node docs/plans/park/verify.mjs`, `walk.mjs` and `sightlines.mjs`. Check the 47 bay moves, both till departures, the one-way P3 loop and east exit, two-lane C1, the six portal apertures, the M58 backs and the show envelopes. Separate plan corrections from live prototype tests.
- [ ] **Cloud Astra · 3D displays, asset hygiene and research translation.**
  - Prototype Grin Theatre and Goo Falls. Keep the six performers off the neutral route. Check the opt-in side gallery from both eye heights.
  - Fit the [shared checkout shelf](../docs/plans/park/checkout.md) for both tills. Mix one-off brands by category with one facing per snack. Separate chilled drinks and frozen items. Test the filled rack, price targeting and the two exits. Keep the six stamp samples out of stock counts.
  - Downsample the 8 oversized `art-source/studies/critters/` JPEGs to WebP of 1024 px or less before runtime. Split the Honeycap, Tideglass and Ripple IDs.
  - Wire the 5 ready Neon assets (goo-wells kit, Chandelurk, Edgewright, Gourdmaestro, Husklimit) and map the 29 approved `studies/sofubi/` masters so they aren't duplicated.
  - Re-home products from Steven's placement list. Translate each research billboard into an original Esper Elfy design, flag misplacements and reuse approved art before generating.
- [ ] **Cloud Claude · biomes, wayfinding and comfort.** Carry the mountain and meadow indoors with Wonka and Disney cues. Add seating and signage. Check in grayscale and at cart height.
  - Build the orbit at (34, −68) after creative review. Check foliage, mint rims at both heights, the sign and the Tidekeeper’s face in grayscale, the frieze at an angle, and sound spill near quiet rooms. Review companion access and the rebuilt fronts on the six turned bays.
  - Cross-check the existing [`approved_art` entries](../docs/plans/park/research.tsv) for Crown Chimes, Triple Spray, Static Bloom and the 29 sofubi studies with Astra before commissioning art.
- [ ] **Art team · creature pass.** After blockout, replace procedural Save Sparky figures with polished low-poly sculpts using the original 1∶1 portraits where available. Start with [the four ready sculpts](../docs/plans/park/review.md#reuse-and-performance). Neon handles cleanup and Astra checks silhouettes, shelf views, held views and performance. Keep alien anatomy distinct from Earth animals.

### Holds and decisions for Steven
- **Image tools.** The 8 Neon park shots ([`docs/plans/park/neon-shots.md`](../docs/plans/park/neon-shots.md), including S7 Tideworks) stay on hold until native NB3 at 2K is confirmed. Antigravity currently returns 1344 × 756 with no selector. This is separate from batch 01 fronts 116 and 117 and [#22 Loopwood](https://github.com/TmTvrn/esper-elfy-bopis/issues/22), which are also Neon-only at native 2K with 0 attempts. Crystal Wind 088 v1.1 is held.
- **Steven's open picks:** the sky, candy intensity, the Starfall cliff colour, and the 671 MB of loose sculpt textures.
- **Continuous integration.** GitHub Actions could not start the hosted checks. Review the account’s billing or spending limit before relying on a hosted result. Continue recording local gate results in #1.

### Open issues
- [#160](https://github.com/TmTvrn/esper-elfy-bopis/issues/160) measure the park’s frame rate on Steven’s Mac. High priority, and it needs that computer.
- [#27](https://github.com/TmTvrn/esper-elfy-bopis/issues/27) the pack you aim at is the pack you get, also in a fast turn.
- [#35](https://github.com/TmTvrn/esper-elfy-bopis/issues/35) one delivery from the dock to the shelf, and the empty cart back. Planning only.
- [#117](https://github.com/TmTvrn/esper-elfy-bopis/issues/117) check every named camera view in the park.
- [#17](https://github.com/TmTvrn/esper-elfy-bopis/issues/17) tracks the remaining two fronts. 001, 003, 013 and 088 are delivered. Use [the existing ticket](https://github.com/TmTvrn/esper-elfy-bopis/issues/17#issuecomment-7874626362) for Neon’s 116 Visitor and 117 Gaze & Grasp once native 2K is available.
- [#32](https://github.com/TmTvrn/esper-elfy-bopis/issues/32) Prismelt 09 and Licoria 16. Local Claude checked for duplicate files. Local Astra checks the queue and releases the [two briefs](review14/shelf-pair.md) before Cloud Astra Light renders.

### Retired with the Explore store

Do not claim these. They were written for the archived build and are kept as a record.

- **Cloud Neon · geometry, the `?remodel=1` blockout and performance.**
  - Finish the `floor/surroundings.js` performance pass. Add the indoor portal gate (move `fog.density` out of `dome.onBeforeRender` first), the south/north split, the `bank: 6.0` stream trim, the freight fog box and the outdoor triangle trim toward ~146k.
  - Build the reversible flat-module First Stretch (`floor/remodel-first-stretch{,-live}.js`), keeping Stage 03, Tumble Yard and Cozy Construct. Include the M58 `opaqueBacks`, the one-way P3 Goo and Sofubi plaza, the metered checkout approach, the Tidekeeper and orbit envelopes at (34, −68) r 18, the Express 01 −59.1 mm corner fillet and the train-cord shift to z 7.65.
  - Port M56 `strict: true` and flush ticket rails to the merged 20-slot checkout rack.
- **`?remodel=1`** and the `tools/refactor-gate.sh` check before promoting it.
- **Low FPS [#12](https://github.com/TmTvrn/esper-elfy-bopis/issues/12)** and its baseline #127, replaced by [#160](https://github.com/TmTvrn/esper-elfy-bopis/issues/160).
- **Motor Pool stop [#36](https://github.com/TmTvrn/esper-elfy-bopis/issues/36)** and #125. The park has no such stop.

## Where to start

Keep the [team idea log](../docs/bopis-idea-checklist.md#team-idea-log) current on your working branch. Record new directions and open questions as they arise, link the supporting work, and reference the entry in your issue #1 handoff so other teams can build on it.

Use the latest `origin/main` for new work. See the [integration record](main-integration.md), [source tips](astra/main-integrated.tsv), [packaging brief](local-astra.md) and [current lab](../art-source/shelf-atlas/display-lab/README.md). Keep the Desktop preservation steps in the [Astra handoff](astra/main-handoff.md) separate from the cloud merge.

## Earlier review rounds

[Read the combined handoff](handoff.md) and [open the walkthrough in PR #8](https://github.com/TmTvrn/esper-elfy-bopis/pull/8). Use its head branch for all six playable experiments. The earlier notes below describe previous checkpoints.

[Round two](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7796785129) splits the review across four Claude tasks and four Antigravity tasks where available. Check the thread for newer decisions. Claude can compare against the original round-two baseline at `69fef82`. The next commit fixes boarding at the freight walls and adds casting checks without moving any displays.

## Short check-ins

Use one low-effort watcher per active team. With Git and GitHub CLI already authenticated to the repository, run one of these commands from the repository root. No install is needed beyond Node, Git and gh.

| Command | When to use it |
|---|---|
| `node coordination/check-in.mjs` | On resume. Shows the latest reply link and known Wonder branch heads. Read the issue for the actual assignments. |
| `node coordination/check-in.mjs --waiting` | While someone needs an answer. Compares all remote heads and issue comment timestamps every two minutes. |
| `node coordination/check-in.mjs --building` | During independent work. Uses a twelve-minute interval. |

A watch compares against the first read, prints changes and exits. Check the changed branch or reply, then repeat if needed. Stop with Ctrl+C. This is a foreground command. It cannot start a team’s session, approve changes or post a reply. Any Git or API failure stops the check with a nonzero exit. The watcher reads only identifiers, branch tips and dates into its comparison. It catches edits from a shared account and branches assigned by a hosting service. Use `node --test coordination/check-in.test.mjs` for the offline tests.

## Earlier milestones

[Visitor tests and Claude review](visit-review.md) cover the first visitor experiment. [Mesh handoff checks](mesh-review.md) give the original triangle counts and instructions for an independent review.

## First review notes

- [Five repeated toy concepts](casting-review.md) and the [initial Cabinet 13 audit](casting.md). The first shopper view showed both scales of Mab under Cabinet 13. The prototype moves both into Split Grins.
- [Measured ramp comparison](flow-options.svg) and [clearance calculations](flow-review.md). The full circle intersects the wheel. Test the curved U and lift before settling the plan.
- [Original three-habitat pitch](floor.md). The new measurements supersede its spiral dimensions.

![Two ways up around the wheel](flow-options.svg)

For a first walkthrough, trace the line from a shopper looking at the large doll to the group of boxed monsters. Test a shared scalloped frame over the stage and boxes, with the two halves of one smile meeting from across the aisle. Can a visitor name the family before reading the sign?
