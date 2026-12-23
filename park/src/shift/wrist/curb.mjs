// Guests at the curb. A pod slides in at the right edge when somebody is on the way; at the bay it shows the letter, how they feel and who goes.
import {make, dress, createFace, icon} from './kit.mjs'
import {mmss} from './tote-pods.mjs'

const FEEL = [96, 62, 34, 6], // moods 0 to 3 as the face shows them
  PATIENCE = 150 // seconds a guest waits at the most; only the ring needs it
const ROUND = 'M30 4a26 26 0 1 1-.01 0'

function guest(o) {
  const face = createFace(96),
    bay = make('b', 'bay'),
    line = make('div', 'line'),
    name = make('div', 'name', o.guest),
    el = make('div', 'car', [
      make('div', 'pic', [
        {
          html: `<svg viewBox="0 0 60 60"><path class="groove" d="${ROUND}"/><path class="level" d="${ROUND}" pathLength="100" stroke-dasharray="100 200"/></svg>`,
        },
        face.el,
      ]),
      make('div', 'words', [name, line]),
      bay,
    ])
  dress(el, {shape: 'bean'})
  const level = el.querySelector('.level')
  let was = '',
    mood = null
  return {
    el,
    face,
    read(o) {
      const c = o.car,
        left = c ? c.left : o.near,
        words = c
          ? c.who === 'runner'
            ? 'Runner has it'
            : c.who === 'you'
              ? 'You have it'
              : c.mood > 1
                ? 'Go now'
                : 'Waiting'
          : 'On the way',
        key = [c?.bay, words, mmss(left ?? 0), c?.mood].join()
      if (key === was) return
      was = key
      bay.innerHTML = c ? '' : icon('car')
      if (c) bay.textContent = c.bay
      line.textContent = c?.who === 'runner' ? words : `${words} · ${mmss(left ?? 0)}`
      el.className = `car dw-dressed on ${c ? 'here' : 'coming'} ${c?.who === 'runner' ? 'calm' : ''} m${c ? c.mood : 0}`
      level.style.strokeDashoffset = 100 * (1 - Math.min(1, Math.max(0, (left ?? 0) / (c ? PATIENCE : 40))))
      if (c && c.mood !== mood) {
        face.set(FEEL[c.mood])
        if (mood != null) face.start(c.mood > mood ? 'hurt' : 'joy')
        mood = c.mood
      }
    },
  }
}
export function createCurb() {
  const el = make('div', 'curb'),
    here = new Map()
  let half = 0
  return {
    el,
    read(v) {
      const now = v.orders.filter(o => o.car || o.near != null).slice(0, 5)
      for (const o of now) {
        let g = here.get(o.no)
        if (!g) {
          here.set(o.no, (g = guest(o)))
          el.append(g.el)
        }
        g.read(o)
      }
      // Most urgent on top.
      now.forEach((o, i) => {
        const g = here.get(o.no)
        if (g.at !== i) g.el.style.order = g.at = i
      })
      for (const [no, g] of here)
        if (!now.some(o => o.no === no)) {
          here.delete(no)
          g.el.classList.add('off')
          setTimeout(() => g.el.remove(), 420)
        }
    },
    frame(dt) {
      if ((half += dt) < 0.045) return
      for (const g of here.values()) g.face.step(half)
      half = 0
    },
  }
}
