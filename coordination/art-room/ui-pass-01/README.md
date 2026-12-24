# Interface pass 01 · nine finished screens from GPT Image

Nine screens of [the park](../../../park/README.md) as they are now, each with a prompt that asks GPT Image for the final, shipped version. The pictures are **targets to rebuild from**. They never go into the game as pictures.

Task, status and handoff: [issue 190](https://github.com/TmTvrn/esper-elfy-bopis/issues/190).

| No. | Screen | Attach | Use | Save as |
|---:|---|---|---|---|
| 01 | Wrist device: orders | [Draft](before/01-cuff-orders.webp) · [image link](https://raw.githubusercontent.com/TmTvrn/esper-elfy-bopis/claude/sweet-euler-0zipa8/coordination/art-room/ui-pass-01/before/01-cuff-orders.webp) | [Prompt](prompts/01-cuff-orders.txt) | `targets/01-cuff-orders.png` |
| 02 | Wrist device: map | [Draft](before/02-cuff-map.webp) · [image link](https://raw.githubusercontent.com/TmTvrn/esper-elfy-bopis/claude/sweet-euler-0zipa8/coordination/art-room/ui-pass-01/before/02-cuff-map.webp) | [Prompt](prompts/02-cuff-map.txt) | `targets/02-cuff-map.png` |
| 03 | Wrist device: crew | [Draft](before/03-cuff-crew.webp) · [image link](https://raw.githubusercontent.com/TmTvrn/esper-elfy-bopis/claude/sweet-euler-0zipa8/coordination/art-room/ui-pass-01/before/03-cuff-crew.webp) | [Prompt](prompts/03-cuff-crew.txt) | `targets/03-cuff-crew.png` |
| 04 | On the glass while playing | [Draft](before/04-play-hud.webp) · [image link](https://raw.githubusercontent.com/TmTvrn/esper-elfy-bopis/claude/sweet-euler-0zipa8/coordination/art-room/ui-pass-01/before/04-play-hud.webp) | [Prompt](prompts/04-play-hud.txt) | `targets/04-play-hud.png` |
| 05 | Clock-in card | [Draft](before/05-clock-in.webp) · [image link](https://raw.githubusercontent.com/TmTvrn/esper-elfy-bopis/claude/sweet-euler-0zipa8/coordination/art-room/ui-pass-01/before/05-clock-in.webp) | [Prompt](prompts/05-clock-in.txt) | `targets/05-clock-in.png` |
| 06 | Front menu | [Draft](before/06-front-menu.webp) · [image link](https://raw.githubusercontent.com/TmTvrn/esper-elfy-bopis/claude/sweet-euler-0zipa8/coordination/art-room/ui-pass-01/before/06-front-menu.webp) | [Prompt](prompts/06-front-menu.txt) | `targets/06-front-menu.png` |
| 07 | Catalog | [Draft](before/07-catalog.webp) · [image link](https://raw.githubusercontent.com/TmTvrn/esper-elfy-bopis/claude/sweet-euler-0zipa8/coordination/art-room/ui-pass-01/before/07-catalog.webp) | [Prompt](prompts/07-catalog.txt) | `targets/07-catalog.png` |
| 08 | Settings | [Draft](before/08-settings.webp) · [image link](https://raw.githubusercontent.com/TmTvrn/esper-elfy-bopis/claude/sweet-euler-0zipa8/coordination/art-room/ui-pass-01/before/08-settings.webp) | [Prompt](prompts/08-settings.txt) | `targets/08-settings.png` |
| 09 | End of the day | [Draft](before/09-day-end.webp) · [image link](https://raw.githubusercontent.com/TmTvrn/esper-elfy-bopis/claude/sweet-euler-0zipa8/coordination/art-room/ui-pass-01/before/09-day-end.webp) | [Prompt](prompts/09-day-end.txt) | `targets/09-day-end.png` |

## For the image maker

1. Make **01 first**. It sets the typefaces, the glass and the finish for all the others.
2. For 02 to 09 attach two images: that screen's draft first, then your finished 01.
3. Use the prompt file as it is. Actually attach the draft image. A picture made from the words alone does not count.
4. Open each result and compare it with the draft. Every word spelled right, everything still in its place, nothing added? If not, try once more with one sentence about what was wrong. Then keep the better one and note what is still off.
5. Save the original file at full size under the name in the table. PNG goes through Git LFS here. If you cannot use Git LFS, save a WebP at the highest quality under the same name instead.
6. Fill in [notes.md](notes.md): model, size and what is still off for each picture.

Work on a branch of your own, `ui/pass-01-targets`, and change only this folder. Do not merge it.

## For the rebuild afterwards

The rules of [the interface](../../../park/docs/interface.md) still hold: contrast at every hour, 44 pixel targets, text at 140 percent, calm motion settings, amber for one thing only. Take the look from the pictures and the behavior from the rules. Fonts must be ones we may ship, so we draw or license them, and never trace a commercial font.

The drafts are 1920 x 1080 captures of a real played day from `23dc657c`, taken with `park/tools/day-shot.mjs`.
