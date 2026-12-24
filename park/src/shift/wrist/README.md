# Dewglass, the language of the cuff

The cuff is an instrument grown on another world by people with a sense of humor. It is made of water that has learned to keep a shape. `node tools/day-shot.mjs out.jpg --lab wrist --do "lab.kit(20)"` shows what everything is made of and `lab.kit(20, 2)` every piece in each of its states; so do `lab.play`, `lab.cuff`, `lab.home` and `lab.result`. How to lay out, letter and color a screen with it: [The interface](../../../docs/interface.md).

**Five rules**

1. **Calm until it matters.** At rest almost nothing is on glass. When something matters it swells, warms and moves; it never only changes color.
2. **Nothing is a rectangle.** Every shape is one ring of 40 points with four different corners and slightly swollen sides (`shapes.mjs`), so any shape can turn into any other. Related things hang from one stem.
3. **Glass is thick.** Lit from the upper left, bright rim, light pooled on its floor, one gleam. It is painted, never `backdrop-filter`: blurring a moving park costs too much.
4. **One bright thing.** One amber `action` button on a screen. Accents keep their meaning all day: amber *do it*, aqua *you are here*, green *good*, coral *now or never*, ice blue *cold or new*. What is only chosen gets brighter glass and an aqua edge (`dw-chosen`), never amber.
5. **Words are short and kind of funny.** Elfy Name for names, numbers and buttons; Elfy Text for sentences (`src/style/type-faces.mjs`). Nothing under 13 px at 1280 x 720.

**The hour.** Glass takes its colors from the park's clock: white and aqua at noon, peach in the evening, violet at dusk, deep blue with lit edges at night. Use the CSS variables `--ink --dim --a --b --c --well --rim-b --deep`, never your own grays, and it follows.

**The four totes** (`TOTE`, `toteMark(i)`): 1 amber drop, 2 teal trio, 3 orange pebble, 4 violet moon. Always the mark with the number, never the color alone.

**Motion** (`MOTION` in `tokens.mjs`; the same springs are `var(--open) --close --pop --press --settle` in CSS). Things arrive one after another, 35 ms apart (`dw-arrive`), overshoot once and a little, and leave faster than they came. Only the tiny and glad wobble (`var(--jelly)`). Under a finger the glass is squeezed and flows back; `skinOf(element).morph('pod')` turns any shape into any other. The focus ring is a drop: its front runs ahead, its back catches up. With reduced motion everything simply appears.

**Icons** (`icon(name)`): a soft body, one round line, and one loose drop that says it is ours. Add new ones in `icons.mjs` on the same 24 grid, always with the drop.

**Sound** (`voice(name, options)`): `tick open close launch back confirm deny toggle stamp coin`. The pieces call these themselves.

## Building a screen

```js
import {openScreen, pane, make, button, toggle, slider, list, row} from '../wrist/kit.mjs'
const go = button({label: 'Clock in', key: 'E', tone: 'action', press: () => screen.close()})
const screen = openScreen({
  inside: pane([make('h2', '', 'Good morning'), toggle({label: 'Relaxed day', change: v => {}}), go]),
  first: go,
  back: () => (screen.close(), true), // Escape and B; return false to let the key go on
})
```

`openScreen` brings focus for mouse, keys, touch and pad: it finds every `<button>` and `[data-focus]` by itself, and `screen.focus.act('up' | 'down' | 'left' | 'right' | 'ok' | 'back')` takes a pad's actions. `'prev'` and `'next'`, the shoulders of a pad and PageUp and PageDown, turn the tabs of the screen without any work of yours. For something that only shows, use `createSurface({cls})` and `el.dw.end()`.

| Piece | Call |
|---|---|
| Glass around anything | `pod(inside, {shape, cls, tag, flat, lift: 1 2 3})`, `pane(inside)`, `dress(element, {shape})` |
| Shapes | `pane slab pod bean bud drop dropRight bead` |
| Button | `button({label, icon, key, tone: 'action' 'plain' 'quiet' 'danger', big, small, press})` |
| Choices | `toggle({label, text, value, change})`, `slider({label, text, value, min, max, step, show, ends: ['Slower', 'Faster'], usual, change})`, `pick({label, text, value, choices: [[value, words]], change})`; `.dw.value`, `.dw.set(v)` |
| Lists | `list([row({icon, art, title, text, end, press, quiet})])` |
| Tiles | `grid([tile({art, name, press})], {cols, named: name => {}})` |
| Values | `meter({value, tone})`, `dial({value, words, label, size, color})`, `numeral('9:40')`; `.dw.set(...)` |
| Marks | `badge(words, tone, icon)`, `landMark('pipe')`, `toteMark(0)`, `toy(key)` for the toy's own picture |
| People | `bubble({from, text, replies, answer})`, `createFace(0..100)` with `.el .set .start('joy' 'hurt') .step(dt)` |
| Nothing there, or more below | `nothing({art, title, line, action})`, `showMore(element)` for whatever scrolls |
| Many settings | `make('div', 'dw-lines', [toggle, slider, pick, …])`: lines instead of a rim around each, side by side where there is room |
| Pages | `tabs([{id, label, icon}], {change(id, way), shoulders})`, `slideIn(element, way)` for what the new page brings, `modal({title, text, inside, choices})` |

In your CSS take spaces, fonts, fades and layers from the scale: `padding:var(--s-8) var(--inset)`, `font:var(--f-label)`, `transition:opacity var(--fade)`, `z-index:var(--l-cuff)`. Tones are classes: `t-sap t-good t-alarm t-frost`, each with `bold`. Only the size of a *thing* is yours: `width:calc(58*var(--u))`. `node tools/look.mjs yourfile -v` lists what is still written by hand. Players can ask for high contrast and no motion; the kit does both for you.

A question that can lose something: `modal` with the harmless choice first and `tone: 'danger'` on the other. The first is lit, and Escape takes it.

**Marks of keys and pads** are plain text from `input.label(action)`; ask again when `dw:hand` is sent. `pad-marks.mjs` draws the signs of a pad's buttons as letters of a tiny font, so `make('span', 'dw-key', label)` is all you need. A pad nobody knows gets marks that show where the button lies.

## A place on the screen

While you work, one module owns the screen. Ask it for a place and nothing of yours can meet anything else:

```js
import {place} from '../wrist/kit.mjs'
const leave = place('banner', el) // leave() takes it out again
```

Left: `score lesson offer shelf`. Middle: `sun banner`, then `prompt choice charge` under the crosshair. Right: `task arrivals talk ping`.
Leave `position`, `top` and `left` out of your own styles; width comes from the column. `lab.full()` fills the screen and `lab.meets()` lists what touches: it should be empty.

## The files

- `scale.mjs` and `glass-hours.mjs` hold the numbers and colors, `tokens.mjs` gathers them, `style.mjs` is the look of the pieces and `kit.mjs` the pieces.
- `index.mjs` is the part of a day. `kit.parts.wrist` gives `up`, `raise(page)`, `lower()` and `hide(on)`, which clears the glass for a scene of your own.
- `places.mjs` owns the screen in play.
- `glance.mjs` is what is on glass in play, with one file for each instrument: `sun-arc score tote-pods curb charge-tube palm notes sonar`. At speed the middle stays empty.
- `cuff.mjs` is the device raised, `cuff-body.mjs` its skin (lobes, stem and lean are a table at the top), and `cuff-orders`, `cuff-map` and `cuff-people` its pages.
- `home.mjs` is the cuff outside a day: `front.mjs` with `home/` is the menu, `result.mjs` the end of a day. `settings-screen.mjs` and `catalog.mjs` open above the menu; settings and keys share `page-style.mjs`.
- The wet glass is painted in five places, each for its own screens: `glance-glass.mjs` (in play), `cuff-hand.mjs` and `cuff-body.mjs` (the hand, the water and the sheet), `thick-glass.mjs` (crew, messages, clock-in, office), `page-glass.mjs` with `page-sky.mjs` and `page-pieces.mjs` (settings) and `catalog-style.mjs`. Reuse one of them before painting a sixth.
- `cuff-map.mjs` has its picture in `cuff-map-shapes`, `-relief`, `-landmarks` and `-floors`. `result.mjs` has its room in `result-scene.mjs` and its folder in `result-style.mjs`.
- The hand is a picture, `assets/interface/cuff-hand.webp`. `studio/cuff-hand/` renders it again.
- `pad-hand.mjs` knows which gamepad is in the hand, `pad-keys.mjs` reads it outside a day.
