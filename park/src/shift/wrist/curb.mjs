// Guests at the curb. A pod slides in at the right when somebody is on the way; at the bay it shows the letter, who it is, how long they
// will wait and how they feel. The two most urgent are written out. The rest is one small pod that wears the worst mood it hides.
import {make, dress, createFace, icon} from './kit.mjs'
import {duePill} from './tote-pods.mjs'
import {PILL} from './glance-glass.mjs'

const FEEL = [96, 62, 34, 6], // moods 0 to 3 as the face shows them
  PATIENCE = 150, // seconds a guest waits at the most; only the ring needs it
  COMING = 40, // seconds from the gate to the bay
  WHOLE = 2 // guests written out; one more than this and the rest is folded
const ROUND = 'M30 4a26 26 0 1 1-.01 0'
const TONES = ['', '', 't-alarm', 't-alarm bold']
/** How soon it is over, as a tone: the guest's mood, unless a runner is already on the way to them. */
const toneOf = o => (o.car && o.car.who !== 'runner' ? TONES[o.car.mood] : '')
const leftOf = o => (o.car ? o.car.left : o.near)

/** Bay, words, time and face: the same four columns for a guest and for the folded rest. */
function row(cls) {
  const face = createFace(96),
    bay = make('b', 'bay'),
    name = make('div', 'name'),
    line = make('div', 'line'),
    due = duePill(),
    ring = make('div', 'pic', [
      {
        html: `<svg viewBox="0 0 60 60"><circle class="bed" cx="30" cy="30" r="26"/><path class="groove" d="${ROUND}"/><path class="level" d="${ROUND}" pathLength="100" stroke-dasharray="100 200"/></svg>`,
      },
      face.el,
    ]),
    el = make('div', cls, [bay, make('div', 'words', [name, line]), due.el, ring]),
    level = ring.querySelector('.level')
  dress(el, {shape: PILL, lift: 2})
  let mood = null
  return {
    el,
    face,
    bay,
    name,
    line,
    due,
    /** What is left of the time, from 1 to 0. */
    level: k => (level.style.strokeDashoffset = 100 * (1 - Math.min(1, Math.max(0, k)))),
    feel(m) {
      if (m === mood) return
      face.set(FEEL[m])
      if (mood != null) face.start(m > mood ? 'hurt' : 'joy')
      mood = m
    },
    dress: (cls, tone) => (el.className = `${cls} dw-dressed on ${tone}`),
  }
}
function guest(o) {
  const r = row('car')
  r.name.textContent = o.guest
  let was = ''
  return {
    ...r,
    read(o, first) {
      const c = o.car,
        left = leftOf(o) ?? 0,
        runner = c?.who === 'runner',
        words = !c ? 'On the way' : runner ? 'Runner has it' : c.who === 'you' ? 'You have it' : c.mood > 1 ? 'Go now' : 'Waiting',
        key = [c?.bay, words, Math.ceil(left), c?.mood, first].join()
      if (key === was) return
      was = key
      if (c) r.bay.textContent = c.bay
      else if (!r.bay.firstElementChild) r.bay.innerHTML = icon('car')
      r.line.textContent = words
      // A runner's guest is waited for by the runner, not by you.
      r.due.set(runner ? null : left, toneOf(o))
      r.dress(`car ${c ? 'here' : 'coming'} ${runner ? 'calm' : ''} ${first ? 'first' : ''} m${c && !runner ? c.mood : 0}`, toneOf(o))
      r.level(left / (c ? PATIENCE : COMING))
      if (c) r.feel(c.mood)
    },
  }
}
/** Cars at a bay first, then those on the way; what a runner has can wait. */
const urgency = o => (o.car ? (o.car.who === 'runner' ? 1000 : 0) + o.car.left : 500 + o.near)

export function createCurb() {
  const more = row('car more'),
    el = make('div', 'curb', more.el),
    here = new Map()
  more.el.hidden = true
  let half = 0,
    room = WHOLE, // how many fit whole
    now = [],
    folded = ''
  function fit() {
    const one = el.querySelector('.car:not([hidden],.more)'),
      gap = parseFloat(getComputedStyle(el).rowGap) || 0,
      each = (one?.offsetHeight || 60) + gap,
      whole = Math.floor((el.clientHeight + gap) / each)
    // The folded rest needs about two thirds of a place itself.
    room = Math.max(1, Math.min(WHOLE, now.length <= whole ? whole : Math.floor((el.clientHeight + gap - each * 0.7) / each)))
    fold()
  }
  function fold() {
    for (const g of here.values()) g.el.hidden = g.at >= room
    const rest = now.slice(room),
      worst = rest.reduce((a, o) => ((o.car?.mood ?? 0) > (a?.car?.mood ?? -1) ? o : a), null),
      // A runner's guest needs nothing from you, so their time is not the one to watch.
      next = rest.filter(o => o.car?.who !== 'runner').sort((a, b) => leftOf(a) - leftOf(b))[0],
      left = next ? leftOf(next) : null,
      key = [rest.length, worst?.car?.mood, left == null ? '' : Math.ceil(left)].join()
    if (key === folded) return
    folded = key
    more.el.hidden = !rest.length
    if (!rest.length) return
    const tone = worst && toneOf(worst)
    more.bay.textContent = '+' + rest.length
    more.name.textContent = 'more'
    more.line.hidden = true
    more.due.set(left, tone)
    more.dress(`car more m${worst?.car?.mood ?? 0}`, tone)
    more.level(1)
    more.feel(worst?.car?.mood ?? 0)
  }
  new ResizeObserver(() => requestAnimationFrame(fit)).observe(el)
  return {
    el,
    read(v) {
      const before = now.length + '/' + here.size
      now = v.orders.filter(o => o.car || o.near != null).sort((a, b) => urgency(a) - urgency(b))
      // Most urgent on top.
      now.forEach((o, i) => {
        let g = here.get(o.no)
        if (!g) {
          here.set(o.no, (g = guest(o)))
          el.append(g.el)
        }
        g.read(o, !i)
        if (g.at !== i) g.el.style.order = g.at = i
      })
      for (const [no, g] of here)
        if (!now.some(o => o.no === no)) {
          here.delete(no)
          g.el.classList.add('off')
          setTimeout(() => g.el.remove(), 420)
        }
      before === now.length + '/' + here.size ? fold() : fit()
    },
    /** Seconds until the first guest drives off, if one is about to. */
    get late() {
      return now[0]?.car?.mood > 2 && now[0].car.who !== 'runner' ? now[0].car.left : null
    },
    frame(dt) {
      if ((half += dt) < 0.045) return
      for (const g of here.values()) if (!g.el.hidden) g.face.step(half)
      if (!more.el.hidden) more.face.step(half)
      half = 0
    },
  }
}
