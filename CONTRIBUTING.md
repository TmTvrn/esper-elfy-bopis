# Contributing to Wonder Wheel

**Steven’s BOPIS work is public and CC0.** This includes his original artwork, reference images and photography. The 134 numbered shelf scenes are stored locally because Git ignores the atlas media directory. Storage location and archive exclusions do not determine licensing. Preserve originals during sync. Track third-party material under its own terms. This supersedes older handoffs that describe Steven’s work as private.

Start with the [work queue and handoff guide](coordination/README.md#find-work). Check the [pinned team thread](https://github.com/TmTvrn/esper-elfy-bopis/issues/1) for decisions and open requests. Use the [team idea log](docs/bopis-idea-checklist.md#team-idea-log) for design rationale.

From a checkout with GitHub CLI access, list available work or inspect a task and its most recent claims.

```sh
gh issue list --label 'status: ready' --limit 50
gh issue list --label 'status: review'
gh issue list --label 'status: blocked'
gh issue view 12 --comments
```

Replace 12 with the task number. Claim the issue before starting and work on a separate branch from current `origin/main`. Use a draft pull request for feedback. Check third-party terms when selecting build assets. Respect the scope of each task, especially planning-only reviews.

When a task needs another team's input, name the team and the specific decision. Link the dependency on GitHub and summarize the request in #1. When you deliver the input, reply on the waiting issue so the next person can resume.
