# What the shift reads from the plan

Everything comes from `layout.json`, `stock.json` and `shift-products.json` in `data/`, the last made from `placement-schedule.tsv`. No position is written in the code. A missing or blocked spot never stops a shift; it is listed by `study.work.audit()`.

| Field | Use |
|---|---|
| `floors`, `holes`, `levels` | where there is floor |
| `items` with `solid` | blocked boxes. `run` gives shelf places, `bulk` reserve lanes, `prep` staging, unpacking and returns, `park` carts, `compactor` waste |
| `cores` | the door side of each lift and stair. A stair or lift without a core is guessed |
| `walls`, `rails`, `props` | thin solids and small footprints. In the page the drawn scene is read too |
| `stalls` Bay01 to Bay08 | guest bays |
| `site.DUG`, room `DUG` | the drive-up yard and the pack room |
| `jobs` | spots written with `add_job(kind,level,x,z,ang,note)` in `plan/areas/` |

## Jobs

`x,z` is where the player stands and `ang` the way they look (0 south, pi/2 east, pi north).

Kinds with a full mechanic: `start` or `clockin`, `cart`, `pack` (or `bench` with "pack" or "label" in the note), `stage` (add `temp` of ambient, chilled or frozen), `receive` or `unpack`, `aside`, `compactor`, `bay` (add `tag` and `car:[x,z]`), `counter` (guests who collect on foot), `power` (a land's light switch: add `key`, such as `midway1`, and `name`), `bin`.
Any other kind is a timed task with the note as its text, so write the note as a short instruction: "Wind the big clock". `fill face mop wind tray hand till count escort fetch return dirty valve call scan` have their own verb and time.
One job of a kind replaces every fallback of that kind, so write all of them.

## Fallbacks

`data/fallback-job-spots.json` places a start, two benches and four bins relative to rooms, only while the plan has no job of that kind. Bins in `props` come before those. Pantry Row has no shelf boxes in the plan, so its addresses are spread over its room.
The spring centre is taken as 0, 28 with a 14.2 m clear eye unless `spring:{x,z,r}` is given.
An online product without a place on a run is left out of orders and is listed in the audit.

A land without a `power` job gets its switch on the wall nearest its staff door. Without a `counter` job the item tagged `Pickup` is used.

## Products

`ctx.stock.where(key)` comes first: `shelfPlaces()` sends each product to the nearest packs that stand there and have cart room, and lists the rest in `study.work.world.astray`. Without it, the unit on a shelf is found by its box: `x y w h d n cols rows` in `stock.json`. A model that stays inside that box, plus a centimetre, is used as the product. One that sticks out, or stands elsewhere, is not found, and a printed pack stands in.

## Room to work

A cart needs 0.85 m clear at the tightest point and 1.25 m to feel easy, on every way between the pack room, the shelves, the staging and the lifts. Lift doors need 1.3 m in front.
