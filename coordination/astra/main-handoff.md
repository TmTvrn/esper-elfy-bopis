# BOPIS handoff to Cloud Astra

17 December 2026 · [Branch inventory](main-branches.tsv) · [Team thread](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) · [Packaging brief](../local-astra.md)

Steven wants the BOPIS work brought together on **main** in the [TmTvrn/esper-elfy-bopis](https://github.com/TmTvrn/esper-elfy-bopis) repository and in the Desktop checkout below. Cloud Astra owns the GitHub integration. Local Astra owns the Desktop sync. Coordinate one integration PR and one final SHA. No main ref has moved as part of this handoff.

## Cloud Astra

1. Fetch the current remote heads and check for work newer than this snapshot, including anything still in your cloud workspace. Start a fresh integration branch from the latest `origin/main`. Bring in the **current tip** of `origin/astra/local-art` with history intact. Its last packaging commit is [73026f1](https://github.com/TmTvrn/esper-elfy-bopis/commit/73026f1466363394caa8ac631dd4ec4959af4fdf). This handoff follows it. Main was `826d5b6`, 197 commits behind that packaging commit with no exclusive commits. Recheck ancestry if either moved.
2. The packaging tip includes `codex/design-guide` at `7cace75` and **every head of [PR #3](https://github.com/TmTvrn/esper-elfy-bopis/pull/3) through [PR #9](https://github.com/TmTvrn/esper-elfy-bopis/pull/9)**, including `codex/wonder-shift` at `008324b`. Avoid replaying those PRs individually. [PR #2](https://github.com/TmTvrn/esper-elfy-bopis/pull/2) is separate. The following five branches merged cleanly in sequence in an isolated rehearsal starting at `73026f1`. The rehearsal changed no refs. These five additions together affected 554 files, with no additional changes under `game/`. Run the actual merged tests before landing.

| Order | Independent source | Tested tip | What to preserve |
| --- | --- | --- | --- |
| 1 | `codex/team-guide` | `bbbad4f` | PR #2, production guide and team instructions |
| 2 | `codex/wonder-review` | `8b7a4c1` | Mesh checks, coordination tools and review documents |
| 3 | `claude/wonder-review` | `e8dfdce` | Initial reviews and tools |
| 4 | `claude/wonder-review-2` | `ee0e702` | Later reviews including Batch 5 |
| 5 | `neon/wonder-pilot` | `ae6ac97` | Model studies and provenance. Keep opt-in, parked and unreviewed models in their current roles. |

3. Review the [57-head inventory](main-branches.tsv) against the fresh refs. It compares each head independently with the packaging commit. “No tree change” means the merge produced the same files despite distinct history. “Clean delta” means Git can combine the trees. It does not establish that an older version belongs in production. Eight older branches have 30 conflicting paths in total. The table lists the exact paths. Check older Neon pack results and study notes for unique art or provenance, especially `codex/neon-study2-04` and its three PNG conflicts. Check the two research notes, the older Claude branches and `main-bwh0ey` for still-useful work. Preserve original sources when resolving overlaps. Record what was included, superseded or deferred, with the source SHA. Keep unmerged refs intact.
4. Verify Git LFS before reviewing assets. Check the game build, layout, tests and Display Lab with the merged tree. Compare the lab’s order 4472 and the public game’s order 4471 independently. Preserve the export exclusions for the Display Lab and research. Use the atlas storage instructions for local scene files. A missing local photo in cloud is a separate archive check. Record it explicitly.
5. Use the repository’s normal PR checks and merge policy. After integration, return the PR link, full `origin/main` SHA, checks, LFS status and remaining decisions to Steven. Let Local Astra handle the Mac checkout from that exact SHA. Avoid force pushes, branch deletion or a parallel main update.

## Local Astra after GitHub lands

**Replaced on 23 December 2026** by [the current sync steps](../local-sync.md). Kept for history.

The exact destination is `/Users/stevencasteel/Desktop/Technomancy Tavern/repos/esper-elfy-bopis`. This is the BOPIS checkout. The packaging worktree lives separately under `~/.codex/worktrees/bopis-packaging/esper-elfy-bopis`.

- The Desktop checkout was on `codex/design-guide` at `7cace75`. Its local `main` was `826d5b6`. **361 tracked JPEGs under `art-source/shelf-atlas/display-lab/casting/refs/` have unstaged changes.** They carry JPEGmini metadata. The packaging checkout retains the committed versions. Preserve the Desktop versions on a separate local checkpoint with verified LFS bytes before switching branches. Compare the two sets before adopting any optimized copies. Keep unrelated work intact.
- All 134 numbered shelf scenes in `art-source/shelf-atlas/media/scenes/` are local and ignored. Preserve local copies during sync. Steven’s originals are public CC0.
- Recheck status, worktrees and local-only commits. After safeguarding local work, fetch the final SHA, switch the Desktop checkout to `main` and fast-forward only to the verified GitHub main. If the histories diverged, preserve both lines and reconcile them before continuing. Hydrate LFS, compare `HEAD` and `origin/main` with the SHA returned by Cloud Astra, rerun the archive checks and open the gallery from this checkout.

## Evidence and follow-up

- [Brand notes](../../docs/bopis-brand-notes.md) · [Direction](../../docs/bopis-brand-direction.md) · [Checklist](../../docs/bopis-idea-checklist.md) · [Remodel](../../docs/bopis-floor-plan-revisions.md)
- [Gallery](../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/index.html) · [Source hashes](../../art-source/shelf-atlas/display-lab/studies/astra/packaging/references/sources.tsv) · [Prompts](../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/README.md) · [Split Grins fit](../../art-source/shelf-atlas/display-lab/studies/astra/packaging/prompts/split-grins/README.md)
- Packaging checkpoint verified 196 submitted paths, three byte-identical aliases and 34 named or companion sources. All 227 unique images matched their originals, LFS pointers and export rules. The offline gallery loaded every image across 123 groups. The 140 prompt drafts include variants and a rejected Sunpogo mark kept only for review. Names and floor changes are proposals. Final artwork and live remodel work remain open.
- On the packaging checkout, 37 focused casting, Neon and figure-aim tests passed. The Desktop design-guide checkout passed `node art-source/shelf-atlas/prepare.mjs --check` and all five original-photo tests. These checks predate integration.
- Recheck with the repository’s Node version and hydrated assets. Run the game commands at the root and the lab commands inside `art-source/shelf-atlas/display-lab`.

```sh
npm --prefix game ci
npm --prefix game test
npm --prefix game run check
npm --prefix game run build
node art-source/shelf-atlas/prepare.mjs --check
cd art-source/shelf-atlas/display-lab
node --test tools/*.test.mjs
```

The next packaging review is Mab Milktooth in a formed blister versus a folding window carton. Review lower-row clearance, reflections and pickup before print. Keep character-model changes and store layout changes separate from the packaging review.
