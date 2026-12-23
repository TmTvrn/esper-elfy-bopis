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

const css = `
.dw-glance{position:fixed;inset:0;pointer-events:none;z-index:20;contain:layout style;overflow:hidden}
.dw-places{position:absolute;inset:0;display:grid;grid-template:"left over right" 50% "left under right" 50%/calc(330*var(--u)) minmax(0,1fr) calc(340*var(--u));padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)}
.dw-places>div{display:flex;flex-direction:column;min-width:0;min-height:0}
.dw-places .in-left{grid-area:left;padding:calc(8*var(--u)) 0 calc(27*var(--u)) calc(22*var(--u));gap:calc(10*var(--u));align-items:flex-start}
.dw-places .in-over{grid-area:over;align-items:center;gap:calc(8*var(--u))}
.dw-places .in-under{grid-area:under;align-items:center;padding:calc(34*var(--u)) 0 calc(18*var(--u))}
.dw-places .in-right{grid-area:right;align-items:flex-end;padding:calc(16*var(--u)) 0 calc(24*var(--u));gap:calc(9*var(--u))}
.dw-places .at{display:contents}
.dw-places .in-left>.offer-at>*{margin-top:auto}
.dw-places .in-under>.choice-at>*{margin-top:auto}
.dw-glance.touch .in-left>.offer-at>*{margin-top:calc(12*var(--u));order:9}.dw-glance.touch .ping-at{display:none}
.dw-glance.touch .in-left{padding-bottom:0;gap:calc(4*var(--u))}.dw-glance.touch .in-right{padding-bottom:calc(276px + env(safe-area-inset-bottom))}
.dw-glance.touch .in-over:has(.lesson.on) .note:not(.dot,.flash){display:none}
@media(max-aspect-ratio:4/5){.dw-places{grid-template:"over over" auto "left right" minmax(0,1fr) "under under" 36%/1fr 1fr}.dw-places .in-over{padding-bottom:calc(8*var(--u))}}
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
