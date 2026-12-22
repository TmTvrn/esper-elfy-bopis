# Work a shift

A pickup shift inside the park viewer. Press **Work a shift** in the header, then **Start shift**. Follow the line on the floor: it always leads to the next job, and the card at the bottom says what to do there.

Guests order ahead. Take a cart, pick each line from the public shelves, put it in the numbered tote, pack and label, stage by temperature, then walk the order to the bay and compare codes. Guests may add or drop a line while you pick, and ask for a substitute or a refund when stock runs out. In between: open and close departments, check returns, refill empty shelves, scan a delivery, change bins, mop spills, help lost guests, and do the floor jobs written in the plan.

| Keys | |
|---|---|
| W A S D, mouse | walk, look (J L I K also look) |
| E, Space or click | do the job in front of you |
| 1 to 4 | choose |
| Shift, Z | run, go slowly |
| C | take or leave the cart |
| Tab, Q | map and jobs, next job |
| R, M, P, Esc | level the view, sound, catch the mouse, pause |

On a touch screen there is a stick, drag to look, and buttons for the job and the cart.

## Files

- `sim/` is the whole job as plain data: no page, no drawing. Fixed 60 steps a second and seeded, so the same seed and inputs give the same shift. `world.mjs` turns the plan into floors, routes, shelf addresses and job spots; `mend.mjs` opens ways that the drawn building seals and lists them; `shift.mjs` holds the orders, tasks and rules; `ledger.mjs` accounts for every unit; `bot.mjs` plays with the same inputs a person has.
- `solids.mjs` reads the drawn scene once when a shift opens, so walls and props you see are the ones you bump into.
- `stage.mjs` draws the line, marker, cart and visitors. `hud.mjs` is the handheld. `index.mjs` joins them to the viewer and hands everything back on leaving.
- `products.json` is written by `node data.mjs` from the placement schedule. `node data.mjs --check` fails when it is stale.

Settings are in `DEFAULTS` at the top of `sim/shift.mjs`. `pickFrom:'shelf'` picks from public shelves with reserve as the backup; `'reserve'` sends every pick to stock control.

## Test

`node --test docs/plans/park/spring-arcade/play/test/sim.test.mjs` plays full shifts without a browser.
In the page, `?shift=bot&seed=3` plays by itself. In the console, `study.work.audit()` lists spots that cannot be used and `study.work.world.openings` lists ways that had to be cut through drawn walls or props.
