// The one owner of the screen while you work. Every part asks here for a place, and things in different places never meet.
// Three columns stand side by side; inside a column things stack, so one that grows pushes and never covers.
//   left:   score, lesson ... offer, shelf (the next shelf over the totes)
//   middle: sun, banner ... crosshair ... prompt ... choice, charge
//   right:  task, arrivals ... talk, ping
// On a touch screen the thumbs own the lower corners: the shelf moves up, the lesson and the talk go under the sun.
import {addCss, createSurface, make} from './kit.mjs'

const COLUMNS = {
    left: ['score', 'lesson', 'offer', 'shelf'],
    over: ['sun', 'banner'],
    under: ['prompt', 'choice', 'charge'],
    right: ['task', 'arrivals', 'talk', 'ping'],
  },
  TOUCH = {lesson: 'over', talk: 'over'}

/* Left and right are as wide as each other, so the middle column stands exactly under the crosshair. */
const css = `
.dw-glance{position:fixed;inset:0;pointer-events:none;z-index:var(--l-glance);contain:layout style;overflow:hidden;--wide:calc(.48 + .52*var(--size,1));--column:max(226px*var(--wide),356*var(--u))} /* larger words get wider columns on a phone */
.dw-places{position:absolute;inset:0;display:grid;grid-template:"left over right" 50% "left under right" 50%/var(--column) minmax(0,1fr) var(--column);padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)}
.dw-places>div{display:flex;flex-direction:column;min-width:0;min-height:0}
.dw-places .in-left{grid-area:left;padding:var(--s-16) 0 var(--s-24) var(--s-24);gap:var(--s-12);align-items:flex-start}
.dw-places .in-over{grid-area:over;align-items:center;gap:var(--s-12)}
.dw-places .in-under{grid-area:under;align-items:center;padding:var(--s-32) 0 var(--s-24)}
.dw-places .in-right{grid-area:right;align-items:flex-end;padding:var(--s-24) var(--s-24) var(--s-24) 0;gap:var(--s-12)}
.dw-places .at{display:contents}
.dw-places .in-left>.offer-at>*{margin-top:auto;margin-bottom:var(--s-12)}
.dw-places .in-under>.choice-at>*{margin-top:auto}
.dw-glance.touch .in-left{padding-top:var(--s-8);padding-bottom:0;gap:var(--s-4)}
.dw-glance.touch .in-left>.offer-at>*{margin:0;order:9}.dw-glance.touch .ping-at{display:none}
.dw-glance.touch .in-right{padding-top:var(--s-8);gap:var(--s-8);padding-bottom:calc(302px + env(safe-area-inset-bottom)) /* own: the thumbs' buttons reach this high */}
@media(max-aspect-ratio:4/5){.dw-places{grid-template:"over over" auto "left right" minmax(0,1fr) "under under" 36%/1fr 1fr}.dw-places .in-over{padding-bottom:var(--s-8)}.dw-places .in-right{padding-right:var(--s-12)}.dw-places .in-left{padding-left:var(--s-12)}}
`
let now = null

function build(hour) {
  addCss('dw-places-css', css)
  const root = createSurface({cls: 'dw-glance', hour}),
    grid = make('div', 'dw-places'),
    columns = {},
    spots = {}
  for (const c in COLUMNS) {
    grid.append((columns[c] = make('div', 'in-' + c)))
    for (const name of COLUMNS[c]) columns[c].append((spots[name] = make('div', `at ${name}-at`)))
  }
  root.append(grid)
  return {root, columns, spots, users: 0, touch: false}
}

/** Puts an element in a place and returns what takes it out again. The first one in opens the surface, the last one out closes it. */
export function place(name, el, {hour} = {}) {
  now ??= build(hour)
  const mine = now
  mine.users++
  mine.spots[name].append(el)
  let here = true
  return () => {
    if (!here) return
    here = false
    el.remove()
    if (--mine.users) return
    mine.root.dw.end()
    if (now === mine) now = null
  }
}

/** The surface all places lie on, while there is one: hide it, dim it, put free floating things over the park. */
export const placesRoot = () => now?.root

/** Thumbs on glass, or not. */
export function touchPlaces(on) {
  if (!now || now.touch === on) return
  now.touch = on
  now.root.classList.toggle('touch', on)
  for (const [name, column] of Object.entries(TOUCH)) {
    const home = Object.keys(COLUMNS).find(c => COLUMNS[c].includes(name)),
      next = COLUMNS[home][COLUMNS[home].indexOf(name) + 1]
    if (on) now.columns[column].append(now.spots[name])
    else now.columns[home].insertBefore(now.spots[name], now.spots[next])
  }
}

/** Where glass can be seen right now: {left, top, right, bottom, side}, side being left, right, over or under. For whatever floats over the park and must not cover it. */
export function taken() {
  if (!now) return []
  const all = [],
    add = (el, side) => {
      const {left, top, right, bottom} = el.getBoundingClientRect()
      // A prompt or a tube that is away keeps its size, but there is nothing to cover.
      if (right > left && bottom > top && +getComputedStyle(el).opacity > 0.05) all.push({left, top, right, bottom, side})
    }
  // The thumbs' buttons lie over speech, so words must not run under them.
  if (now.touch) for (const b of document.querySelectorAll('.tr-thumbs .th')) add(b, 'right')
  for (const [name, spot] of Object.entries(now.spots)) {
    const side = Object.keys(COLUMNS).find(c => COLUMNS[c].includes(name))
    for (const el of spot.children) add(el, (now.touch && TOUCH[name]) || side)
  }
  return all
}
