# A day at work

The pickup game: one working day, five days to a week, and a shopping spree at the end of it. This page says what the game is and how its parts meet. The older [shift](shift.md), Practice and Order 4471 stay playable beside it.

## The idea

**A lovely place, a silly quota.** The park is somewhere you want to be. Management wants it faster. You are a new hire who learns the back ways, rides the cart like a racer and keeps the guests happy, or does not.

The skill is knowing the park. Nothing leads you to the shelf. The device says *which land and which shelf*; the way is yours to know.

What keeps it fun, in this order:

1. **Good hands.** Riding, drifting and stacking feel good with nothing at stake.
2. **Greed.** One more order on this trip, or play it safe?
3. **Interruption.** A car pulls up. Drop everything, or finish? Both cost something.
4. **Getting better.** Four minutes on Monday is one minute on Friday, because *you* learned it.
5. **Curiosity.** Each day opens a door, brings a tool, sends an odd guest.

If a feature does not serve one of these, leave it out. Small chores (mopping, bins, clocks, returns, cartons) are not part of a day.

## The day

| Phase | Clock | Minutes of play | What it is |
|---|---|---|---|
| Clock-in | 7:30 | untimed | Lockers, the roster board: who is here, who is not. Put the cuff on. Pick a cart. |
| Morning | 8:00–11:00 | 3½ | Quiet. One order at a time, then two. Learn today's shelves. |
| Midday | 11:00–13:00 | 2½ | Flash orders begin. The runner has more than one car. |
| Break | 13:00 | up to 1½, may be skipped | The park is yours: ride, play, try a toy. Late back costs. |
| Rush | 13:30–17:00 | 4 | Everything at once: overlapping promises, crowds, a parade across the street. |
| Closing | 17:00–18:00 | 1½ | Last promises, a last guest. Three things lie at the bench; bring them back to their shelves if you like. It ends early when nothing is left to do. |
| The office | after | untimed | The result, what the crew says, a write-up if you earned one. |
| Spree | after | 90 s | On the last day of the week. Also from the menu, for the score. |

A day is about 13 minutes. Every number lives in `day/day-plan.mjs`. The light follows the work: sunny from the first minute, golden in the rush, dusk when the gates shut. Cars pull in at least 8 s apart, and what asks something of you waits about five seconds for the last thing that did. With nothing on the cart and nothing on offer, the next order comes after six seconds: **being quick earns more orders, not more waiting.**

**The week.** Five days, told by who turns up: Monday full crew, Tuesday one runner, Wednesday *you* are the runner, Thursday short-staffed, Friday everything and the spree. Monday must be complete and polished; the others are the same systems with other settings.

## An order

1. **Offered.** Orders arrive on the cuff with a promise: "ready by 10:15". You choose which to put on the cart, four at most, one per tote. More orders is more reward and a worse cart. An offer waits 55 s, a flash order 24 s; then a colleague takes it, or nobody does, and either way it costs you a little. Saying no is free while there is work on your cart, and noticed when it is empty. The promise allows for what the cart already holds, and nobody comes after the gates shut.
2. **Pick.** Each line names a land, a shelf sign (`B 3`) and a tote. E takes the pack you look at, E again puts it in the tote that is lit; 1 to 4 choose another. A tote holds 80 liters, and four big boxes ride loose on top. Nothing stops you taking the pack beside the right one, or using the wrong tote, and nothing tells you. **Scanning is optional**: it takes half a second, catches a wrong pack and lights the right tote. Skipping saves time, and the mistake comes out at the car window.
3. **Stock is a belief.** The cuff says how many the computer *thinks* are there. Sometimes the shelf is empty: look in the next bay, in stock control, offer a swap, or leave it out.
4. **Pack and stage** at the crew bench, by temperature. Frozen things last 130 s on the cart, chilled ones 230 s: the tote sweats, then drips, then the ice pop is soup.
   A hard hit can dent anything in the totes, and a box that fell off often is. The cuff marks the line; leave the thing out and it opens again, for a fresh one. Otherwise the guest sees it: one in three gives it back, the rest sigh.
5. **Handoff.** The guest pulls in. A runner takes it out, if there is one free. Otherwise it is you.

**Flash orders** pay double, are due in a few minutes and jump the line. Two a day, more in the rush. You may say no.

**The ping.** Tap, and the shelf of the line you are on shows through the walls for four seconds. Then it charges for about forty. It shows what the computer believes, so it can be wrong.

## Cars and runners

A guest says "on my way" (**Nearby**, about 40 s of warning), then pulls into a bay. From then a clock runs: smile at first, tapping at 60 s, leaving at 150 s.

- **Runner free:** they take it. One car at a time, about 40 s for the round trip. If all are out, you may ask a colleague who likes you.
- **Runner busy or nobody on the roster:** it is yours. Leave the cart where it is (remember where), fetch the bags, bring them to the bay, come back to a cart that kept warming up.
- **Running late:** send "five more minutes" from the cuff. It buys 45 s of patience. Three a day.
- **The bags have codes.** You carry two, and on the day you are the runner that is the whole skill. Give somebody the wrong one and most of them notice; the others find out at home.
- **Very late orders drop off** by themselves with a complaint. A bad minute must not ruin the day.

On an awful day, the win is choosing well who to disappoint.

## Moving

One driving model, tuned for each thing you ride. **Mario Kart's handling, Crazy Taxi's job, Burnout's sense of speed.** Arcade, not simulation.

- **On foot:** quick and exact.
- **The cart:** push it, or kick off and ride. Hold drift into a corner. Its load decides how heavy it is, how wide it slides and how long it takes to stop. Big boxes stick out and can fall off.
- **Riding the line.** Lines run through the floor: brass through the lands, painted lanes through the crew side and the Underway. Keep a wheel on one and the cart starts to hum. The hum rises and the charge builds. Leave the line or let go of drift and it fires you forward. Bends charge fastest, if you drift to stay on. Guests walk across it. **Ring the bell** and most of them move.
- **Hover scooter:** quick, floaty, slides through turns. Carries two bags, never the cart. Docks on the crew side.
- **Hoverboard:** leans and carves. For breaks.
- **Radbug:** chunky, springy, a bit silly. For the outdoor course and big deliveries.
- **Guests' cars** drive themselves, but they brake, dip and settle like something with springs.

## Ways to be quick

Each has a catch, and each is found or earned, not listed.

| Way | Good for | Catch |
|---|---|---|
| Crew doors | Skipping the crowd | Need a key; easy to get lost behind them |
| The Underway | Crossing the park with no guests | No windows, few signs |
| Parcel tube | Sending small things ahead to the bench | Not big, not fragile, not frozen for long |
| Crew lift | Takes the cart | You may have to wait. Crew who like you hold it |
| Scooter dock | Runs to the bays | The cart stays behind |

## Crashes

Anything in the way can be hit, and **anyone**. Guests, crew, the manager. It is a cartoon: people tumble like rag dolls, see stars, get up furious. No blood, nobody is really hurt.

| You | What happens |
|---|---|
| Brush someone | "Oof", a look, the charge is gone |
| Knock them over | Down they go, boxes fly, Smile Score drops |
| Hit someone at full boost | They fly. Stars, a crowd with cameras, a tiny hover ambulance with a silly siren, an incident form. The crowd really does block the street |
| Hit a shelf | Slow: it rattles. Fast: it tips, the packs spill, it may take the next one with it |
| Hit a display | Each kind fails in its own way: pyramids burst, balls roll away, balloons float off, signs swing and drop |
| Hit a wall | The cart crumples where it was hit. A bent wheel pulls to one side and squeaks. A crushed corner holds less. Swap it at the cart bay, if you have the time |

The mess stays until crew clear it. It is in the way, and it is on your bill. Bills come out of Friday's spree: one second for every 120. A good week earns about 50 seconds.

## Being good at it, being bad at it

- **Smile Score**, 0 to 100, is management's number, on your cuff all day. Late, wrong, melted and crashed lower it. On time, right and complete raise it, by less the higher it is; below 60, blame counts for less and less, so a bad day can be saved. Half of an order's praise is for having it on the staging shelf by the time you promised, and each other order that shared the cart adds a little.
- **What a week is worth**, played by the bot (`day/bot.mjs`), six days each. Over a week the careful one earns about 54 seconds of spree; the ordinary one 34 when it knows every way and 20 when it wanders.

  | | Mon | Tue | Wed | Thu | Fri |
  |---|---|---|---|---|---|
  | Careful | 92 | 85 | 82 | 78 | 85 |
  | Ordinary | 79 | 70 | 65 | 58 | 76 |
  | Ordinary, knows every way | 80 | 66 | 72 | 61 | 77 |
  | Ordinary, wanders | 68 | 57 | 61 | 58 | 54 |
  | Careless | 26 | 30 | 52 | 21 | 23 |

- **The cart takes knocks.** A light knock with the cart only rattles; real speed dents it and throws boxes off.
- **What the crew thinks of you** is never shown as a number. You notice: someone holds the lift, covers a car, leaves you a doughnut. Or the lift closes in your face. They write to the cuff, sometimes ask a favor, and remember the answer.
- **Write-ups:** a day under 50, or one big crash, is a write-up: verbal, written, final, then you are let go. A day over 80 takes one off. The fourth lets you go. Being let go ends the week, not the game: you are rehired on Monday, and what *you* know stays with you.
- **Rewards:** seconds for Friday's spree, keys, tools, gifts from guests, and time in the park.
- **Relaxed** is the same day with patient guests, the line on the floor, a ping that is always ready, and no write-ups.

## The spree

After closing on Friday the gates shut, the park is empty, the lights are on, and you have a cart and 90 seconds, plus what the week earned. Grab anything. Heavy things are worth more and slide more. Be back through the gate when the horn goes, or lose what is on the cart. What you keep furnishes your room.

It is a race because all week was practice for it.

## The cuff

What every crew member wears on the wrist. Its software is the face of the game: orders, map, messages, ping, scores, and the front menu, the office, the room and the settings outside a day. `wrist/` owns the language and the pieces; everybody else builds with them.

**The feeling:** opening a console on a sunny morning. The calm grid and small sounds of the Wii menu; the odd living shapes, glass and little instruments of Pikmin 1 and 2; the water, light and air of Frutiger Aero; made by somebody who has never been to Earth. More refined than any of them. These are references for quality and mood. Copy no layout, icon, sound or mark.

## Tone

Funny, warm, a little sharp about management. Short lines. US English. No humans or Earth animals in new art, no real brands, no Esper Elfy logo in the park, no slogans about diet.

---

# How it is built

Everything is in `src/shift/`. A day is one more kind of shift: plain rules that run without a page at 60 steps a second, and parts that draw, sound and show it.

| Folder | Holds | Runs without a page |
|---|---|---|
| `day/` | The rules: orders, runners, cars, phases, scores, the week, saving. `Day` extends `Shift` | yes |
| `drive/` | The driving model and the vehicles' tunings; the riding camera and the drawn vehicles in `drive/view/` | the model |
| `crash/` | What can break (`breakables.mjs`, plain data); the physics world, tumbling people, the crushed cart | the list |
| `ways/` | Lines to ride, doors, keys, tube, docks (`plain`), and their pictures | the plain part |
| `wrist/` | The device: design language, component kit, screens, the front menu | no |
| `guests/` | Cars that arrive, the guest at the window, the runner at work, gifts | no |
| `crew-life/` | Roster board, crew and manager, the office, the incident form, the ambulance and the crowd | the words |
| `spree/` | The 90 seconds, the count, your room | the rules |
| `play/` | Break time: hoverboard, Radbug course, things to do | the rules |
| `sound/` | Music, the device's voice, hum, drift, crash, siren; vibration | no |
| `training/` | The first morning, relaxed mode, settings, gamepad, touch, saved choices | the settings |

## How the parts meet

- **`day/parts.mjs`** lists the parts. A part is `createSomethingPart(kit)` returning any of `{name, begin(day), fixed(day, dt), frame(day, eye, dt, now), event(e, day), action(id, day), end(day)}`. `action` returns true when it has dealt with a key or button. `src/shift/index.mjs` makes them when a day starts, calls them in order and ends them. **Do not edit `index.mjs`;** ask the director for a socket if you need one.
- **`kit`** holds what a part may use: `{scene, cam, renderer, canvas, ctx, world, goods, stage, lot, hud, head, park, layout, still, touch, feel, audio, eyeHeight, settings, parts, draw, action}`. `kit.parts.crash`, `kit.parts.wrist` and so on are the other parts, by name. They may be missing or late: write `kit.parts.crash?.shake?.(0.4)`.
- **Things happen as events.** Rules call `day.tell(kind, data)`; every part gets it in `event(e, day)`. `e.kind` is one of the kinds in `day/kinds.mjs`. Add a kind there, with its data in the comment, when you need one.
- **Outside a day** there are no parts. `wrist/home.mjs` shows the menu, the pause and the result. `kit.settings` is one live object for the whole visit.
- **The end of a day.** The office is the last phase, so `day.done` comes after it. Then the result shows. A set of rules with `ownsScreen` shows its own ending.
- **Pictures ask the rules, never the other way round.** A part changes the day only through `day.act(name, value)`, `day.hit(contact)` and the methods the day documents.
- **The device reads `day.view()`**, a plain picture of the day described in `day/view.mjs`. The rules own its shape. Need a field? Ask the day's owner.
- **Contacts.** The driving model reports what it touched: `{what: 'person'|'shelf'|'display'|'prop'|'wall'|'cart', id, l, x, z, nx, nz, speed, at}`. `Day.hit` decides what it costs. `crash/` decides what it looks like.
- **What falls.** `crash/breakables.mjs` lists everything that can fall, read from the park's own data, so a new shelf or display falls without code of its own. How a kind goes over is one word in `crash/how-things-fall.mjs`. Other parts may ask `kit.parts.crash`: `shake(0 to 1)`, `tumble(figure, push, {home, done})`, `bodies(l, x, z, r)` for walkers to hit, `mess()` and `tidy(id, share)` for the crew. Everything stands again, to the last number, when a day ends.
- **Plan and scene coordinates.** Rules use park meters: x east, z north, yaw 0 looks north. Three.js uses z south: `scene z = -z`.
- **What a hand can do** is one list: the top of `day/day.mjs`. The bot in `day/bot.mjs` plays through it with a person's inputs and a set skill, which is how the numbers are balanced.
- **A day that is left goes on.** The start of every part of the day but the first is kept (`day/keep.mjs`), so closing the page costs a few minutes. A new field of the day that has to outlast that goes on the list there. `day/save.mjs` keeps the write before the last one and falls back to it when the newest cannot be read.
- **Same seed, same day.** Rules use `this.rng`, never `Math.random`. Physics is picture only: a day played without it ends the same.

## Budget

On top of the park: no more than 2 ms of script a frame in ordinary play, 5 ms in a big crash, 60 draw calls, 1.5 MB in the page. The device repaints only what changed.
