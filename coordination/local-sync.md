# Bring everything to the local repo

23 December 2026 · for the agent on Steven's Mac (Local Astra, ChatGPT) · written by the Claude director

Steven wants the Mac to hold everything that is on GitHub. **All of it is on `main`**: every one of the 203 published branches is contained in it. So this is one fast-forward, plus the art files. Nothing has to be merged branch by branch. The exact commit is in Steven's message and on [TmTvrn/esper-elfy-bopis#45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45). This page is the current one; it replaces the older Desktop steps in `astra/main-handoff.md`.

**Later the same day:** the gray store moved from `game/` to [`archive/gray-store/`](../archive/README.md), and the park now has its own packages. The commands below are already the new ones. An old `game/` folder left on the Mac holds only ignored packages and builds.

## What to expect

| | |
| --- | --- |
| Checkout | `/Users/stevencasteel/Desktop/Technomancy Tavern/repos/esper-elfy-bopis`, plus any extra worktrees that `git worktree list` shows |
| Last known clean point on the Mac | `18dd52e2`, 22 December. Nobody in the cloud has seen the Mac since, so check rather than assume. |
| Rehearsed | A fresh copy set back to `18dd52e2` went through steps 1, 3, 4 and 6 in the cloud on 23 December, with the art for the park, the guide and the Art Room. The game, repository and park checks passed. GitHub confirms it has all 8,792 art files; the full `git lfs fsck` is yours to run, because the rehearsal did not download the whole library. |
| Biggest change | The park's code moved from `docs/plans/park/spring-arcade/` to [`park/`](../park/README.md), and nearly every file was split or renamed. [moved.tsv](../docs/plans/park/spring-arcade/moved.tsv) lists old and new places. |
| New | The pickup game in the park, a new floor plan, Rapier as a game dependency, the interface rules. [Handoff for the game](../park/HANDOFF.md). |
| Needs | Git, Git LFS, Node 22 or newer. For the plan checks Python 3.10 or newer with numpy, scipy and shapely (step 4). |

## Rules

- **Nothing local may be lost.** Never use `git reset --hard`, `git clean`, `git checkout -- .`, `git stash` or a forced push here. Delete no branch and no worktree.
- Put new folders for tools outside the repository.
- `art-source/shelf-atlas/media/` is ignored by Git. It holds Steven's 134 numbered shelf scenes, and they exist only on the Mac. Do not move, add or delete them. Field photos, raw text and labels stay off the remote.
- `coordination/art-room/` outside `applied/` is Steven's own commentary. Do not edit it.
- If something does not match this page, stop and tell Steven what you see.

## 1. Look first

```sh
cd "/Users/stevencasteel/Desktop/Technomancy Tavern/repos/esper-elfy-bopis"
```

```sh
git status --short --branch | head -40
git worktree list
git stash list
git fetch origin
git log --oneline --branches --not --remotes | head -40
find art-source/shelf-atlas/media -type f | wc -l
```

Write down the number of media files. The `git log` line lists commits that exist only on the Mac. Run `git status` in every worktree too.

## 2. Keep local work

Do this in each worktree that has changes or commits of its own. If there are none, go to step 3.

- **Uncommitted changes:** put them on a branch of their own and commit only the files that belong to the work, by path.

  ```sh
  git switch -c local/keep-2026-12-23
  git add <the files>
  git commit -m "Keep local work before the sync"
  ```

- **The 361 pictures in `art-source/shelf-atlas/display-lab/casting/refs/`** may show as changed. Those are JPEGmini copies, and `main` has had JPEGmini versions since `ad22f8ab`. If any still differ, copy that folder outside the repository before you go on, and tell Steven how many differ.
- **Local commits:** leave them on their branch. Step 5 brings them in.

## 3. Move to main

```sh
git switch main
git merge --ff-only origin/main
git rev-parse HEAD origin/main
```

Both lines must show the commit from Steven's message, or a newer one. If `--ff-only` refuses, local `main` has commits of its own. Do not force it: make a branch at that point (`git branch local/main-before-sync main`), then stop and report.

If another worktree already has `main` checked out, run this step there. A clean worktree on an older branch can be moved with `git merge --ff-only origin/main` as well.

## 4. Fetch the art and install

```sh
git lfs install --local
git lfs pull
npm --prefix park ci
npm --prefix archive/gray-store ci
```

The plan checks need three Python packages. A folder of their own keeps them apart from everything else. The `python3` on a Mac can be 3.9, which is too old; `python3 --version` tells.

```sh
python3 -m venv ~/.venvs/bopis
source ~/.venvs/bopis/bin/activate
pip install numpy scipy shapely
```

The whole art library is about 8 GB. A Mac that was current on 22 December already has nearly all of it: only 37 files, about 51 MB, are new since `18dd52e2`.

## 5. Bring in work that only the Mac had

Skip this if step 2 found nothing.

```sh
git switch <the local branch>
git merge origin/main
```

- Changes to old park files conflict or land in `docs/plans/park/spring-arcade/`, which no longer runs. Find the new place in `moved.tsv` and move the change there by hand.
- Run the checks in step 6, push the branch under its own name, and post it on [TmTvrn/esper-elfy-bopis#45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45). Ask Steven before it goes to `main`.

## 6. Check

In the same terminal as step 4, so the Python packages are found:

```sh
npm --prefix archive/gray-store run verify
npm --prefix park run check:repo
npm --prefix park test
npm --prefix park run check
git lfs fsck --objects HEAD
find art-source/shelf-atlas/media -type f | wc -l
```

Expect 65 of 65 gray store tests, every park test passing, 14 of 14 repository checks, every park check `ok`, no broken LFS objects, and the same number of media files as in step 1. The park check takes two to four minutes.

Then open it:

- **At once:** `park/Sixth-Berth.html` in Chrome, Edge or Safari. It is one file and needs no server.
- **For work:** `npm --prefix park run dev`, then http://127.0.0.1:5180/.

## 7. Report

Post on [TmTvrn/esper-elfy-bopis#45](https://github.com/TmTvrn/esper-elfy-bopis/issues/45) and tell Steven:

- the commit each checkout and worktree is on, and whether `git status` is clean
- the result of each check in step 6, and the media count before and after
- any branch that holds work only the Mac had

## The first things to try

Nobody has played this by hand yet, and the Mac has what the cloud lacks: a real graphics card, speakers, perhaps a gamepad. The list for Steven is in [the game's handoff](../park/HANDOFF.md#what-only-you-can-judge). Most useful first: how many frames a second a working day runs at, how it sounds, how riding feels, and whether Friday is too hard.
