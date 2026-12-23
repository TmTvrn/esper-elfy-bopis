# Dewglass, the language of the cuff

The cuff is an instrument grown on another world by people with a sense of humor. It is made of water that has learned to keep a shape. `node tools/day-shot.mjs out.jpg --lab wrist --do "lab.kit(20)"` shows every piece; so do `lab.play`, `lab.cuff`, `lab.home` and `lab.result`.

**Five rules**

1. **Calm until it matters.** At rest almost nothing is on glass. When something matters it swells, warms and moves; it never only changes color.
2. **Nothing is a rectangle.** Every shape is one ring of 40 points with four different corners and slightly swollen sides (`shapes.mjs`), so any shape can turn into any other. Related things hang from one stem.
3. **Glass is thick.** Lit from the upper left, bright rim, light pooled on its floor, one gleam. It is painted, never `backdrop-filter`: blurring a moving park costs too much.
4. **One bright thing.** One amber `action` button on a screen. Accents keep their meaning all day: amber *do it*, aqua *you are here*, green *good*, coral *now or never*, ice blue *cold*.
5. **Words are short and kind of funny.** Fredoka for names, numbers and buttons; the system's own face for sentences. Nothing under 13 px at 1280 x 720.

**The hour.** Glass takes its colors from the park's clock: white and aqua at noon, peach in the evening, violet at dusk, deep blue with lit edges at night. Use the CSS variables `--ink --dim --a --b --c --well --rim-b --deep`, never your own grays, and it follows.

**The four totes** (`TOTE`, `toteMark(i)`): 1 amber drop, 2 teal trio, 3 orange pebble, 4 violet moon. Always the mark with the number, never the color alone.

**Motion** (`MOTION` in `tokens.mjs`; the same springs are `var(--open) --close --pop --press --settle` in CSS). Things arrive one after another, 35 ms apart (`dw-arrive`), overshoot once, and leave faster than they came. The focus ring is a drop: its front runs ahead, its back catches up. With reduced motion everything simply appears.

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

`openScreen` brings focus for mouse, keys, touch and pad: it finds every `<button>` and `[data-focus]` by itself, and `screen.focus.act('up' | 'down' | 'left' | 'right' | 'ok' | 'back')` takes a pad's actions. For something that only shows, use `createSurface({cls})` and `el.dw.end()`.

| Piece | Call |
|---|---|
| Glass around anything | `pod(inside, {shape, cls, tag, flat})`, `pane(inside)`, `dress(element, {shape})` |
| Shapes | `pane slab pod bean bud drop dropRight bead` |
| Button | `button({label, icon, key, tone: 'action' 'plain' 'quiet' 'danger', big, press})` |
| Choices | `toggle({label, text, value, change})`, `slider({label, value, min, max, step, show, change})`; `.dw.value`, `.dw.set(v)` |
| Lists | `list([row({icon, art, title, text, end, press, quiet})])` |
| Tiles | `grid([tile({art, name, press})], {cols, named: name => {}})` |
| Values | `meter({value, tone})`, `dial({value, words, label, size, color})`, `numeral('9:40')`; `.dw.set(...)` |
| Marks | `badge(words, tone, icon)`, `landMark('pipe')`, `toteMark(0)`, `toy(key)` for the toy's own picture |
| People | `bubble({from, text, replies, answer})`, `createFace(0..100)` with `.el .set .start('joy' 'hurt') .step(dt)` |
| Pages | `tabs([{id, label, icon}], {change})`, `modal({title, text, inside, choices})` |

Sizes in your CSS: `calc(12*var(--u))` for space, `calc(16*var(--t))` for words (it honors the player's text size). Players can ask for solid glass (`contrast`); `--body` does it for you.

## A place on the screen

While you work, one module owns the screen. Ask it for a place and nothing of yours can meet anything else:

```js
import {place} from '../wrist/kit.mjs'
const leave = place('banner', el) // leave() takes it out again
```

Left: `score lesson offer shelf`. Middle: `sun banner`, then `prompt choice charge` under the crosshair. Right: `task arrivals talk ping`.
Leave `position`, `top` and `left` out of your own styles; width comes from the column. `lab.full()` fills the screen and `lab.meets()` lists what touches: it should be empty.

## The files

- `index.mjs` is the part of a day. `kit.parts.wrist` gives `up`, `raise(page)`, `lower()` and `hide(on)`, which clears the glass for a scene of your own.
- `places.mjs` owns the screen in play.
- `glance.mjs` is what is on glass in play, with one file for each instrument: `sun-arc score tote-pods curb charge-tube palm notes sonar`. At speed the middle stays empty.
- `cuff.mjs` is the device raised, `cuff-body.mjs` its skin (lobes, stem and lean are a table at the top), and `cuff-orders`, `cuff-map` and `cuff-people` its pages.
- `home.mjs` is the cuff outside a day: `front.mjs` with `home/` is the menu, `result.mjs` the end of a day. `settings-screen.mjs` and `catalog.mjs` open above the menu.
