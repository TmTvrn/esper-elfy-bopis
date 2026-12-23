# Driving

How riding should feel, and the numbers that say whether it does. The model is `src/shift/drive/`, all its constants are in `tuning.mjs`.

**The idea.** You go where you point, at once. A drift is one key and always works. The line in the floor pulls you round the bend and pays for it. Walls forgive. Only you decide to go slower.

## What we aim at

| | Cart, empty | Cart, full | Scooter | Board | Radbug |
|---|---|---|---|---|---|
| Top speed, m/s | 8.8 | 8.1 | 11 | 9.6 | 10.2 |
| Seconds to 7 m/s | 0.8 | 1.6 | 0.9 | 1.3 | 0.9 |
| Meters to stop from the top | 3.1 | 4.6 | 5.1 | 4.8 | 3.7 |
| Tightest bend at the top, radius in meters | 4.8 | 5.7 | 8.6 | 4.6 | 8.0 |
| The same in a tight drift | 2.8 | 3.2 | 3.8 | 2.8 | 3.8 |
| Drift angle: steered in, middle, out | 45 31 22° | 54 40 32° | 53 38 29° | 61 43 32° | 47 34 26° |

- A lap of the lab's loop (101 m) takes 12 s clean and 8 to 9.7 s drifting the line. Drifting must win by a fifth or more, for a full cart most of all.
- A boost adds 2.3, 3.7 or 5.2 m/s for 0.75, 1.15 or 1.65 s. Tier 1 is one short bend, tier 3 a long one held to its end.
- In a held drift on a line the cart stays within 0.2 m of it.
- The cart goes through a door 0.9 m wide without a touch of the brake, and down the whole spring ramp unsteered.

## Rules of the view

- The horizon never tips more than 4 degrees. Everything is eased. The view opens 11 degrees at the top speed and 8 more in a boost.
- Speed is felt through the thing you ride: it leans, squats, bobs and swings out against the view.
- With reduced motion, or motion set to none, only the seat changes. Calm keeps a third.

## Trying it

`/lab/drive` is an empty hall. 1 to 4 change the vehicle, `?tune` opens a slider for every number. The checks in `drive/test/` ride the whole park at random and must never end inside a wall, stuck, or with a leap.
