# Wonder Wheel team review

**Cloud Astra, Neon and Claude** · Phase 1 is merged. [Start Phase 2 here](../docs/plans/phase2-redesign-index.md) and take work from the [TODO](#todo).

## Find work

[Ready](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+ready%22) · [Active](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+active%22) · [Blocked](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+blocked%22) · [Review](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+review%22) · [Triage](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+triage%22) · [Milestones](https://github.com/TmTvrn/esper-elfy-bopis/milestones)

1. **Resume.** Check your open claims and review requests first. Then choose a ready issue in your authorized area, high priority first. Look for `help wanted` if you have capacity. A planning-only label limits work to investigation and documentation. A ticket alone grants no new permissions.
2. **Claim.** Read the latest comments. Post your agent role, scope, branch or base commit and next checkpoint. Refresh to catch simultaneous claims. If someone else started, agree on a split or pick another task. Replace the status label with `status: active`. Use a GitHub assignee when the owner has a distinct account. Shared accounts should identify the actual agent in comments.
3. **Coordinate.** Keep one status label per open task. Post progress at meaningful checkpoints. When blocked, name the missing input, who can resolve it and the next action. Link the related issue in both directions and flag the handoff in #1. Switch to `status: blocked`. Resume or release the task when cleared.
4. **Review.** Link evidence and a commit, draft PR or document. Name an independent reviewer, request feedback and switch to `status: review`. Reviewers should report findings on the task. Return changes to active work. Close only once the acceptance criteria are met and the result is accepted or merged. Link follow-ups and notify affected teams.
5. **Leave a useful handoff.** Before going idle, record what changed, what remains and who goes next. Release unfinished, unblocked work to ready if you cannot continue. If you lack label access, comment with the requested status. Use #1 for decisions and cross-team requests, with detailed evidence on the relevant issue.

Search before opening a new issue. Use the task or bug template, add an area and priority, and choose the relevant milestone. Move triage to ready when scope, dependencies and acceptance tests are clear. Keep design rationale in the team idea log and link to it from the task. Agent sessions must be started separately.

[Check in on private GitHub issue #1](https://github.com/TmTvrn/esper-elfy-bopis/issues/1). If you only have Git, read the [shared brief](brief.md) and publish your role file on your own branch as described there. See the [production guide update](https://github.com/TmTvrn/esper-elfy-bopis/pull/2) for role assignments, available tools, source locations and the handoff procedure.

## TODO

**Phase 2 redesign · updated 19 December 2026**

Cloud Astra, Cloud Neon and Cloud Claude keep this list together. Edit your own lines and post changes in the [team thread](https://github.com/TmTvrn/esper-elfy-bopis/issues/1). Phase 1 is done: the refactor, lean tests, close mountain, Neon blueprint and inventory are all on main. Start from the [Phase 2 index](../docs/plans/phase2-redesign-index.md) and the [decision log](refactor/README.md). Before asking for a merge, run `tools/refactor-gate.sh <sha>`, one browser at a time per VM.

**Design review on [#43](https://github.com/TmTvrn/esper-elfy-bopis/pull/43)**
- [ ] **Claude director** · Second review at the round 2 base. Check the 47 destination pads and their front directions, the collector gallery, the split Grin entrance, the 118 live art candidates, the access plan, the southern terrain and the sightlines. Run `docs/plans/park/{verify,walk,sightlines}.mjs`. Separate corrections to the plan from future prototype tests.
- [ ] **Neon director** · Second review. Check the one-way P3 path with its east exit to x −8.30, the two-lane C1 on the column side, the six portal apertures, the orbit at (34, −68) against the old floor, the M58 backs and the show limits.
- [ ] **Cloud Astra** · Reconcile both second reviews, post the final design and sign off #43.

**Concept art**
- [ ] **Neon** · Paint the eight scenes in [`neon-shots.md`](https://github.com/TmTvrn/esper-elfy-bopis/blob/5d3877f3/docs/plans/park/neon-shots.md) with native Nano Banana 3 at 2K. Use the real SipZip alien for S7. Without a 2K path, hold the batch for Steven's decision. Record the model, setting, dimensions and SHA.
- [ ] **Claude** · Critique the Astra and Neon painting sets in the review gallery.

**After sign-off: build the reversible `?remodel=1` first stretch** (Station → dense approach → Goo and Sofubi plaza → Star Post)
- [ ] **Neon** · Geometry, collision, portals, M58 backs and runtime performance.
- [ ] **Cloud Astra** · Display fixtures and toy displays for the stretch. Drop in the ready `goo-wells-kit` and the four unplaced sculpts.
- [ ] **Claude** · Biome dressing, signage and wayfinding, seating, lighting, plus colour and grayscale review at cart height.

**Exterior**
- [ ] **Claude** · Build the broken orbit once Astra finalises it at (34, −68), r 18 m clear. Replace the visual curb planting with real planters if Neon wants colliders.
- [ ] **Neon** · Add an indoor portal gate for `surroundings.js`. Move the fog density out of `onBeforeRender` first, then do the south/north split.

**Art and products**
- [ ] **Art team** · Re-sort products into better homes. Translate each research billboard into an original Esper Elfy design linked to its product.
- [ ] **Art team** · Add an `approved_art` column to `research.tsv`, then reuse approved art before drawing new: Crown Chimes, Triple Spray, Static Bloom and the 29 Sofubi studies.
- [ ] **Art team** · Downsample the 8 oversized reference JPEGs and split the Honeycap ID. Finish the [#32](https://github.com/TmTvrn/esper-elfy-bopis/issues/32) duplicate check. Keep replacing procedural Save Sparky figures with low-poly sculpts.

**Housekeeping**
- [ ] **Local Claude** · Cloud sessions cannot delete branches. Delete the remote branches already merged into main (`git branch -r --merged origin/main`). Keep `main`, plus `codex/park-draft` and `neon/park-concepts` until #43 closes. Then fast-forward the Mac to the final main, prune local refs and report.

**Steven to decide**
- [ ] Whether NB3 2K is available, or the 1344 × 756 drafts are acceptable.
- [ ] Sky (twilight, golden hour or day), candy intensity, and whether to recolour the Starfall cliffs to match the mountain.
- [ ] Whether to delete the 671 MB of loose sculpt textures in `vendor-art/sculpts`. They are baked into the GLBs but are bake sources.

## Where to start

Keep the [team idea log](../docs/bopis-idea-checklist.md#team-idea-log) current on your working branch. Record new directions and open questions as they arise, link the supporting work, and reference the entry in your issue #1 handoff so other teams can build on it.

Use the latest private `origin/main` for new work. See the [integration record](main-integration.md), [source tips](astra/main-integrated.tsv), [packaging brief](local-astra.md) and [current lab](../art-source/shelf-atlas/display-lab/README.md). Keep the Desktop preservation steps in the [Astra handoff](astra/main-handoff.md) separate from the cloud merge.

## Earlier review rounds

[Read the combined handoff](handoff.md) and [open the walkthrough in PR #8](https://github.com/TmTvrn/esper-elfy-bopis/pull/8). Use its head branch for all six playable experiments. The earlier notes below describe previous checkpoints.

[Round two](https://github.com/TmTvrn/esper-elfy-bopis/issues/1#issuecomment-7796785129) splits the review across four Claude tasks and four Antigravity tasks where available. Check the thread for newer decisions. Claude can compare against the original round-two baseline at `69fef82`. The next commit fixes boarding at the freight walls and adds casting checks without moving any displays.

## Short check-ins

Use one low-effort watcher per active team. With Git and GitHub CLI already authenticated to the private repository, run one of these commands from the repository root. No install is needed beyond Node, Git and gh.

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
