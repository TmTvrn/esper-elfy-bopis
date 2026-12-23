# Handoff: a day at work

For Steven, and for whoever merges this. It says how to run the new pickup game on your own computer, what to try first, what only a person can judge, what was checked, and what is not finished. How the game plays and how it is built is in [A day at work](docs/game-day.md).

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
3. **Speed.** A working day adds 37 draw calls to the park. Its script took under 1 ms a frame on this machine when it was quiet and about 5 ms when it was busy, with single frames of 20 to 30 ms after a big crash. How many frames a second that makes on your computer is unknown.
4. **Is it fun, is it funny, is it too much?** Orders at once, seconds on the clock and patience are in `src/shift/day/day-plan.mjs`.
5. **A real gamepad and a real phone.** On a phone, hold it sideways: the left thumb walks, the right thumb looks, and the buttons are glass beads. This was tried with simulated touches only, never on a phone, and never upright. No gamepad has been connected.

The labs show one part alone and load in a second: `/lab/` and then `drive`, `crash`, `wrist`, `sound`, `ways`, `guests`, `crew-life` or `training`.

## What works, and how it was checked

Programs played these in the real page, and the pictures were looked at:

- Monday from clock-in through every phase to the result, then on to Tuesday.
- Friday from clock-in to the shopping spree, the count, the leaderboard and your room, and Friday's start with the keyboard only.
- A careless Wednesday: a guest and a crewmate sent flying, the forms, the bill, let go, hired again on Monday.
- A guest and a crewmate hit at full speed in the park: the pillar of light, the crowd with cameras, the hover ambulance and the medics.
- A mean player: every order at once, all of them refused, the day restarted, the cart left in the car lane, the cuff and the pause opened during a crash, the day left halfway.
- Practice, order 4471 and the older shift, before and after a day.
- On a simulated phone held sideways: the menu, clocking in, taking an order, putting the cuff away and walking.

None of the finished runs logged an error, and memory stayed level.

## The look of the screens, December 2026

Six companies' published design guidelines were read and compared with our screens. What suits us is in [the interface rules](docs/interface.md), in our own words and with the sources named. Every screen was then gone over once and polished once more.

- **One place for sizes and colors.** New glass takes its numbers from `src/shift/wrist/scale.mjs` and `glass-hours.mjs`. A test fails if anyone writes one by hand (`src/shift/wrist/test/look.test.mjs`).
- **Ten steps of one color.** `src/core/ten-steps.mjs` turns any color into ten, lighter toward the sun and darker toward the night. The map on your cuff wears them, the kit builds with `sunlit` and `shaded`, and the finished picture does the same to every shadow (`dusk` in `src/render/lens.mjs`). The strength is `uDusk` there: 0 is off, 1 is now.
- **To judge by eye.** Is the shade in The Midway and the Market right for you? Do the lands on the cuff's map read apart at arm's length? Both were only judged from pictures.
- **Known and left alone.** If a script starts the older shift during a walk, walking and working run at once. No button does this.

## What is not finished

**Balance.** The numbers come from programs, not people.

- A careful player beats an ordinary one by only 9 to 20 points.
- Taking every order pays off only on Wednesday, and there by about a point. It should tempt you more often.
- A careless Wednesday still scores 52, which is too kind.
- The same player's score can swing by 15 points between two tries at one day.

**Thin or missing.**

- Break time has two small games. Four or five would fill it better.
- The spree has few sounds, and your room looks sparse until you have won a few things.
- The hidden ways have no sounds of their own, and the crew lift opens without a wait or a door.
- Nothing happens after closing apart from the office, the spree and your room.
- A phone gets no slice of map.

**Built, never seen working in the park.**

- Guests' cars braking for you, and guests stopping you at the spring ramp.
- The parcel tubes' send and arrival, and the way signs glowing at night.
- The giant thing in the spree when a player goes for it, rather than a script.
- The hoverboard at break time with the final driving model.
- Phone vibration, and keys 1 to 4 for the totes.

**Rough edges.**

- A shelf that lands on your face disappears until you move.
- The charge arc covers part of the cart.
- The first big crash of a day can stutter if it comes in the first seconds, before the shelves are ready to fall.
- Three things count as knocked over but do not move: the Moon photo spot, the Loot wagon and one figure.
- The camera can end up flat against a door frame.
- The roster lists Gutter; the painted "On today" board in the crew hall does not.

## For the merge

- Branch `codex/design-guide`, on top of `main` at 93b7073c. Nothing on `main` is missing from it.
- `Sixth-Berth.html` is not rebuilt here, because the page is built when work reaches `main`.
- New: `@dimforge/rapier3d-compat` in `game/package.json`, Apache 2.0, named in [the readme](README.md#third-party) and in the first lines of the built page.
- Untouched: the gray store and order 4471, Practice, the older shift, the plain walk, the art-room record and every original.
- Checks: `node tools/check-repo.mjs`, `npm --prefix park run check`, `npm --prefix game test`, and `node --test park/src/shift/*/test/*.test.mjs`.
