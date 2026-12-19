# Wonder Wheel team review

**Cloud Neon and Cloud Claude directors** · [Start the joint refactor and floor redesign here](cloud-refactor-and-remodel.md). Each director launches nine subagents. Agree on the refactor checkpoint before moving fixtures.

## Find work

[Ready](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+ready%22) · [Active](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+active%22) · [Blocked](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+blocked%22) · [Review](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+review%22) · [Triage](https://github.com/TmTvrn/esper-elfy-bopis/issues?q=is%3Aissue+is%3Aopen+label%3A%22status%3A+triage%22) · [Milestones](https://github.com/TmTvrn/esper-elfy-bopis/milestones)

1. **Resume.** Check your open claims and review requests first. Then choose a ready issue in your authorized area, high priority first. Look for `help wanted` if you have capacity. A planning-only label limits work to investigation and documentation. A ticket alone grants no new permissions.
2. **Claim.** Read the latest comments. Post your agent role, scope, branch or base commit and next checkpoint. Refresh to catch simultaneous claims. If someone else started, agree on a split or pick another task. Replace the status label with `status: active`. Use a GitHub assignee when the owner has a distinct account. Shared accounts should identify the actual agent in comments.
3. **Coordinate.** Keep one status label per open task. Post progress at meaningful checkpoints. When blocked, name the missing input, who can resolve it and the next action. Link the related issue in both directions and flag the handoff in #1. Switch to `status: blocked`. Resume or release the task when cleared.
4. **Review.** Link evidence and a commit, draft PR or document. Name an independent reviewer, request feedback and switch to `status: review`. Reviewers should report findings on the task. Return changes to active work. Close only once the acceptance criteria are met and the result is accepted or merged. Link follow-ups and notify affected teams.
5. **Leave a useful handoff.** Before going idle, record what changed, what remains and who goes next. Release unfinished, unblocked work to ready if you cannot continue. If you lack label access, comment with the requested status. Use #1 for decisions and cross-team requests, with detailed evidence on the relevant issue.

Search before opening a new issue. Use the task or bug template, add an area and priority, and choose the relevant milestone. Move triage to ready when scope, dependencies and acceptance tests are clear. Keep design rationale in the team idea log and link to it from the task. Agent sessions must be started separately.

[Check in on private GitHub issue #1](https://github.com/TmTvrn/esper-elfy-bopis/issues/1). If you only have Git, read the [shared brief](brief.md) and publish your role file on your own branch as described there. See the [production guide update](https://github.com/TmTvrn/esper-elfy-bopis/pull/2) for role assignments, available tools, source locations and the handoff procedure.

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
