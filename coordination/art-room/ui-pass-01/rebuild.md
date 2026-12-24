# Rebuilding the nine screens

The finished pictures are in [targets/](targets/). The screens stay live: real text, real buttons, colors that follow the time of day. Get as close to the picture as the browser allows, with behavior from [the interface rules](../../../park/docs/interface.md).

## What is shared, and finished first

- **Type**: `park/src/style/type-faces.mjs` holds `Elfy Name` and `Elfy Text`. Always write those names, through `var(--f-title)` and so on. Our own alphabet replaces them there.
- **Glass**: `skin.mjs` with `style.mjs`: colored edge, white line of light inside it, color soaking inward. Colors by the hour are in `glass-hours.mjs`.
- One screen's agent does not change shared files (`style.mjs`, `skin.mjs`, `kit.mjs`, `scale.mjs`, `glass-hours.mjs`, `shapes.mjs`, `icons.mjs`, `type-faces.mjs`). Put what you need in your own files, and report what should become shared.

## Who changes what

| Screen | Files |
|---|---|
| 01 Watch, hand, water, orders | `cuff.mjs` `cuff-style.mjs` `cuff-body.mjs` `cuff-orders.mjs` `cuff-orders-style.mjs` and a new file for the hand |
| 02 Map | `cuff-map.mjs` `cuff-map-style.mjs` |
| 03 Crew and messages, 05 clock-in card | `cuff-people.mjs` `cuff-people-style.mjs`, `../crew-life/clockin.mjs` `../crew-life/office/` |
| 04 In play | `glance.mjs` `glance-style.mjs` `sun-arc` `score` `tote-pods` `curb` `charge-tube` `palm` `notes` `sonar` |
| 06 Front menu, 07 catalog | `home/` `home.mjs` `front.mjs` `catalog.mjs` |
| 08 Settings, 09 end of day | `settings-screen.mjs` `page-style.mjs` `result.mjs` |

## Changes from the pictures

- Our own toys, portraits, land logos, map shapes and landmarks stay as they are in the game.
- 04: quiet pieces are dimmer, so the next shelf and what is late stand out.
- 07: Back does not cover a slot. The pink is the clean peach of 08.
- 08: more room between the rows.

## Rules that decide

- Words 4.5 to 1 at every hour, targets 44 px, text at 140 % still fits, reduced motion and high contrast still work. Amber means only "do this next".
- Glass is painted. No `backdrop-filter`, no blur or filter that is redrawn every frame. Move with `transform` and `opacity`.
- The target pictures, and pieces cut from them, never go into the game. Draw it (SVG, CSS, canvas) or render our own model.

## Built

All nine screens are rebuilt. Two more rounds then brought each one closer to its target. `built/` shows them: 05 in the running park, the others on the test page. Still open: the lettering, which waits for Steven's own alphabet, the smoothness on a real graphics card, and whether the five glass painters named in the [wrist notes](../../../park/src/shift/wrist/README.md) can become fewer.
