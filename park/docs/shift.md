# Work a shift

Press **Work a shift** in the header. **A day at work** is the full game: five days, a cart you ride, a crew, a manager and a spree on Friday. It has [its own page](game-day.md). This page is about the three smaller ways to work, which use the same store and stay as they are:

- **Shift** is one working day in twelve minutes. You clock in before sunrise, pull the all-lands lever, and the park wakes land by land. Then you pick through the day, meet the rush in golden light and leave after the lights go down.
- **Practice** is one order with no clock. The steps are the same as in a shift.
- **Order 4471** is the FLASHFOLD race with the gray store's own rules (`src/shift/sim/order.mjs`): twelve seconds to the last ◆, thirty from staging to the bay.

Follow the line on the floor. It always leads to the next job, and the card at the bottom says what to do there. Take a cart and pick each line: most come from the open bins of stock control, and at least one per order from a public shelf in the park. The card names the lane or the land and says why. Scan it, put it in the numbered tote, pack and label, stage by temperature, then walk the order to the bay or the pickup counter and compare codes. An order may hold more than one temperature: each part has its own staging shelf, and all are collected before the walk. An order nobody comes for goes back into stock. Guests may add or drop a line, and take a substitute or a refund when stock runs out. In between: switch lands on and off, check returns, refill shelves, scan a delivery, change bins, mop spills, help lost guests, and do the floor jobs written in the plan. Some evenings bring a power cut, others one last order from the dark Grin Theatre.

Floor jobs have a small play of their own: mop and wipe in strokes (A and D, or swing the mouse), wind a clock or turn a valve when the pointer is in the bright part, push three packs straight, sort three returns by crate, and scan twenty things for a queue of four at the East Gate till. Walking away puts the job down.

Orders come two or three at a time from one part of the park, only from shelves that hold enough, so one walk fills several totes. A wave waits until the cart is free and is smaller for slow hands. When the bags are staged the guests pull in, and you carry up to three bags at once. Hold Shift on a straight and the cart rolls.

Personal bests are kept on the device only.

| Keys | |
|---|---|
| W A S D, mouse | walk, look (J L I K also look) |
| E, Space or click | do the job in front of you |
| 1 to 4 | choose |
| Shift, Z | run, go slowly |
| C | take or leave the cart |
| Tab, Q | the park's map with the jobs and your cart on it, next job |
| R, M, P, Esc | level the view, sound, catch the mouse, pause |

On a touch screen there is a stick, drag to look, and buttons for the job and the cart.

## Walk

`study.work.stroll(true)` is a plain walk with the same floors, walls, stairs, lifts and trains, and `stroll(false)` ends it. `player()` returns `{l,x,y,z,yaw}` on a walk or a shift, else null. `go(l,x,z,yaw)` moves the walker. E falls through to `study.touch.act()`, M opens `study.map()`.

## Files

Everything is in `src/shift/`. The day at work has its own folders there, [listed on its page](game-day.md#how-it-is-built).

- `sim/` is the whole job as plain data: no page, no drawing. Fixed 60 steps a second and seeded, so the same seed and inputs give the same shift. It turns the plan into floors, routes, shelf addresses and job spots, holds the orders, tasks and rules, and accounts for every unit. The FLASHFOLD race, the plain walk and the bot, which plays with the same inputs a person has, are here too. Where the drawn building seals a way, the way is opened and listed.
- The drawn scene is read once when a shift opens, so walls and props you see are the ones you bump into.
- The shelves (`ctx.stock`) say where each pack stands. The marked, held, packed and missing unit is that pack. A product that no shelf holds is never ordered.
- Cart, totes, scanner, hands, parcels, land switch and the FLASHFOLD stand are made with the park's kit. Guests' vehicles are cut from the cars in the lot.
- `index.mjs` joins all of it to the viewer and hands everything back on leaving.
- `data/shift-products.json` is written by `node tools/make-products.mjs` from the placement schedule. With `--check` it fails when the file is stale.

The shift owns whether a deck group is visible between draws. The culling may hide parts inside one draw and must put them back.
Lights go through `study.power`: `set` for the lands, `torch` in the dark, `work(cart,scanner)` for the cart's lamp and the scanner's cone (strengths, 0 for visitors). `study.map({jobs,way,pins,pick,closed})` opens the park's map with the shift's pins. The time of day through `study.hour`. Both return to the visitor's own when a shift is left.

`?eye=1.05` in the address walks and works at seated height; the scan aims from the same height.

Settings are in `DEFAULTS` at the top of `src/shift/sim/shift.mjs`. `pickFrom:'mixed'` is the default: orders come from stock control, and at least one line of each comes from a public shelf, so every order walks through the park. The shelf line is the one stock control has least of. A line stock control cannot cover also comes from the shelf. The job card names the lane or the land and says why. `'shelf'` picks from public shelves with reserve as the backup; `'reserve'` sends every pick to stock control. Order 4471 ignores the setting.

## Test

`node --test src/shift/sim/test/sim.test.mjs` plays full shifts without a browser.
In the page, `?shift=bot&seed=3` plays by itself. In the console, `study.work.audit()` lists spots that cannot be used and `study.work.world.openings` lists ways that had to be cut through drawn walls or props.
