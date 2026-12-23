# Handoff: a day at work

For Steven, and for whoever merges this. It says how to run the new pickup game on your own computer, what to try first, what only a person can judge, and what is not finished. How the game plays and how it is built is in [A day at work](docs/game-day.md).

## Get it running

You need Git with Git LFS, and Node 22 or newer. In your copy of the repository:

```sh
git fetch origin
git switch codex/design-guide
git lfs pull --include "park/**,art-source/shelf-atlas/display-lab/scenery/gamepad.glb"
npm --prefix game ci
npm --prefix park run dev
```

`npm ci` is needed once. It fetches the physics engine (Rapier), which is new. Then open http://127.0.0.1:5180/ in Chrome, Edge or Safari. The park takes half a minute to a minute to build. For one file that works without a server, run `npm --prefix park run build` and open `park/Sixth-Berth.html`.

## The first ten minutes

1. **Work a shift → The week.** The front menu is the cuff's own software. Arrows or the mouse, Enter opens a bubble.
2. **Clock in on Monday.** The first morning teaches you one thing at a time.
3. **Ride before you work.** Hold Shift to kick off, Space in a bend to drift, let go to boost. Keep a wheel on a brass or painted line and the charge builds by itself.
4. **Tab** looks at your cuff: which land, which shelf, which tote. **Q** pings the shelf through the walls. **E** takes a pack and puts it in the tote. **F** scans, if you want to be sure.
5. **Hit something on purpose.** A shelf at full speed. Then Mr. Brightly.
6. **Skip ahead.** http://127.0.0.1:5180/?day=friday opens the week on Friday (any day works). The spree and your room are bubbles on the front menu.

| | Keys | Gamepad |
|---|---|---|
| Walk, look | W A S D, mouse | sticks |
| Ride, drift | Shift, Space | RT, RB (LT brakes) |
| Use, scan | E, F | A, X |
| Bell, ping | B, Q | LB, Y |
| Cuff, cart | Tab, C | View, B |
| Totes 1 to 4 | 1 2 3 4 | D-pad |
| Five more minutes | G | right stick click |
| Level the view, sound, pause | R, M, Esc | Start pauses |

Every key can be changed in the settings bubble.

## What only you can judge

Everything here was built and tested on a machine with no screen, no speakers, no gamepad and no graphics card. Programs have played hundreds of days; no person has played one. In this order:

1. **How riding feels.** http://127.0.0.1:5180/lab/drive?tune opens an empty hall with a slider for every number. Keep what you like in `src/shift/drive/tuning.mjs`; [Driving](docs/driving.md) says what each one does.
2. **How it sounds.** Nobody has heard a note of it. http://127.0.0.1:5180/lab/sound plays every sound and every tune.
3. **Speed.** A working day adds 37 draw calls and under 1 ms of script a frame to the park. How many frames a second that makes on your computer is unknown.
4. **Is it fun, is it funny, is it too much?** Orders at once, seconds on the clock and patience are in `src/shift/day/day-plan.mjs`.
5. **A real gamepad and a real phone.**

The labs show one part alone and load in a second: `/lab/` and then `drive`, `crash`, `wrist`, `sound`, `ways`, `guests`, `crew-life` or `training`.

UNFINISHED

## For the merge

- Branch `codex/design-guide`, on top of `main` at 93b7073c. Nothing on `main` is missing from it.
- `Sixth-Berth.html` is not rebuilt here, because the page is built when work reaches `main`.
- New: `@dimforge/rapier3d-compat` in `game/package.json`, Apache 2.0, named in [the readme](README.md#third-party) and in the first lines of the built page.
- Untouched: the gray store and order 4471, Practice, the older shift, the plain walk, the art-room record and every original.
- Checks: `node tools/check-repo.mjs`, `npm --prefix park run check`, `npm --prefix game test`, and `node --test park/src/shift/*/test/*.test.mjs`.
