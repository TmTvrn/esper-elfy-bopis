// The front menu: what you see with the cuff on and no work to do yet. Eight pods hang over a morning; one of them is a day at work.
import {
  createSurface,
  createFocus,
  make,
  button,
  bubble,
  badge,
  numeral,
  createFace,
  voice,
  addCss,
  calm,
  everyFrame,
  Spring,
} from '../kit.mjs'
import {homeCss} from './style.mjs'
import {createHomeGlass} from './glass.mjs'

// Where the pods hang: middle and size in a picture of 1280 x 720, corner roundness from the top left clockwise, and the color of their glass.
const PODS = [
  {
    id: 'week',
    name: 'The week',
    text: 'Five days of pickup orders. Then you get the carts to yourself.',
    at: [296, 336, 452, 392],
    r: [0.44, 0.3, 0.42, 0.34],
    tint: '#ffc98a',
  },
  {
    id: 'spree',
    name: 'Spree',
    text: 'Ninety seconds, one cart, an empty park.',
    at: [690, 240, 262, 212],
    r: [0.4, 0.52, 0.38, 0.5],
    tint: '#ff9fb0',
  },
  {
    id: 'practice',
    name: 'Practice',
    text: 'One order, no clock, every step explained.',
    at: [946, 216, 186, 164],
    r: [0.5, 0.42, 0.52, 0.44],
    tint: '#c3f58a',
  },
  {
    id: '4471',
    name: 'Order 4471',
    text: 'One ◆ Flashfold is left. A guest has seen it too.',
    at: [1146, 262, 172, 184],
    r: [0.42, 0.5, 0.46, 0.54],
    tint: '#c0a2ff',
  },
  {
    id: 'shift',
    name: 'The old shift',
    text: 'A whole working day in twelve minutes, with a line to follow.',
    at: [632, 474, 168, 182],
    r: [0.52, 0.44, 0.5, 0.42],
    tint: '#9befff',
  },
  {
    id: 'room',
    name: 'My room',
    text: 'What you kept, and where you put it.',
    at: [838, 452, 186, 202],
    r: [0.46, 0.54, 0.42, 0.5],
    tint: '#ffb4d2',
  },
  {
    id: 'catalog',
    name: 'Catalog',
    text: 'Every toy you have ever picked.',
    at: [1036, 456, 168, 172],
    r: [0.52, 0.44, 0.54, 0.4],
    tint: '#ffe486',
  },
  {
    id: 'settings',
    name: 'Settings',
    text: 'Sound, keys, comfort, and how hard the days are.',
    at: [1192, 456, 124, 142],
    r: [0.5, 0.5, 0.46, 0.54],
    tint: '#c3d8ff',
  },
]
const HELLO = {
  morning: ['Good morning. You are almost on time.', 'The fountain is on. Management is not up yet.', 'New day. Same socks?'],
  day: [
    'There you are. Somebody ordered nine kites.',
    'The park smells of warm sugar today.',
    'I kept a cart for you. It is the good one.',
  ],
  evening: [
    'Late shift? The lamps look better anyway.',
    'The guests are gone. Your cart is not.',
    'One more order? It is always one more order.',
  ],
}
const BOOT = 1.9, // seconds from the drop to the open sky
  LAUNCH = 0.62 // seconds a pod takes to swallow the page
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

/**
 * open(id): a pod was chosen. leave(): back to the tour. week(): {day: 0..4, writeUps, done} for the seeds on the first pod.
 * tags: {id: words}, small notes on pods, for example a best score. off: ids that cannot be chosen yet.
 */
export function createHome({open, leave, week = () => ({day: 0}), tags = () => ({}), off = () => [], hour, boot = true}) {
  addCss('dw-home-css', homeCss)
  const now = new Date(),
    h = hour ?? now.getHours() + now.getMinutes() / 60,
    still = calm(),
    touch = matchMedia('(pointer:coarse)').matches,
    el = createSurface({cls: 'dw-screen dw-home' + (touch ? ' names' : ''), hour: h}),
    canvas = make('canvas'),
    glass = createHomeGlass(canvas, {hour: h}),
    face = createFace(82),
    clock = numeral('0:00'),
    date = make('small'),
    title = make('h2'),
    line = make('p'),
    caption = make('div', 'caption', [title, line]),
    veil = make('div', 'h-veil'),
    word = make('div', 'h-boot', 'Good morning.')
  const part = h < 5 || h >= 18 ? 'evening' : h < 11 ? 'morning' : 'day'
  word.textContent = {morning: 'Good morning.', day: 'Hello again.', evening: 'Good evening.'}[part]
  const hello = bubble({text: HELLO[part][now.getDate() % 3], right: true}),
    inner = make('div', 'h-inner')
  const back = button({label: 'Back to the park', icon: 'back', tone: 'quiet', sound: 'back', press: leave})
  const pods = PODS.map((p, i) => {
    const e = make('button', 'h-pod', make('span', 'name', p.name))
    e.type = 'button'
    e.setAttribute('aria-label', p.name)
    e.addEventListener('click', () => launch(p, e))
    inner.append(e)
    return {...p, e, i, size: new Spring(0, 'pop'), lit: new Spring(0, 'open'), box: null, note: null}
  })
  // The week shows where you are in it.
  const seeds = make(
      'div',
      'h-days',
      DAYS.map(() => make('i')),
    ),
    dayName = make('b')
  pods[0].e.append(make('div', 'h-week', [dayName, seeds]))
  el.append(
    canvas,
    inner,
    make('div', 'h-top', [make('div', 'time', [clock, date]), make('div', 'h-hello', [hello, face.el])]),
    make('div', 'h-foot', [
      caption,
      make('div', 'hint', [
        make('span', '', {html: '<span class="dw-key">Arrows</span> look around'}),
        make('span', '', {html: '<span class="dw-key">Enter</span> open'}),
      ]),
      back,
    ]),
    veil,
    word,
  )
  function refresh() {
    const w = week(),
      t = tags(),
      no = off()
    dayName.textContent = DAYS[w.day] || 'Friday'
    ;[...seeds.children].forEach((s, i) => (s.className = i < w.day ? 'done' : i === w.day ? 'now' : ''))
    for (const p of pods) {
      p.note?.remove()
      p.note = t[p.id] ? make('div', 'h-tag', badge(t[p.id], 'sap')) : null
      if (p.note) p.e.append(p.note)
      p.e.disabled = no.includes(p.id)
    }
  }
  function layout() {
    const W = el.clientWidth || innerWidth,
      H = el.clientHeight || innerHeight,
      s = Math.min(W / 1280, H / 720),
      ox = (W - 1280 * s) / 2,
      // On a low, wide screen the pods spread to the sides.
      wide = Math.min(1.22, W / (1280 * s))
    glass.size(W, H)
    for (const p of pods) {
      const [x, y, w, h] = p.at,
        cx = 640 + (x - 640) * wide
      p.box = {x: ox + cx * s, y: y * s + (H - 720 * s) / 2, w: w * s * (1 + (wide - 1) * 0.7), h: h * s}
      p.radii = p.r.map(r => r * Math.min(p.box.w, p.box.h))
      Object.assign(p.e.style, {
        left: p.box.x - p.box.w / 2 + 'px',
        top: p.box.y - p.box.h / 2 + 'px',
        width: p.box.w + 'px',
        height: p.box.h + 'px',
      })
      p.e.dwShape = {r: p.radii, bow: 3}
    }
  }
  let t = 0,
    waking = boot && !still ? 0 : BOOT,
    going = null,
    frame = 0,
    minute = '',
    closed = false,
    asked = false // somebody opened a page above; the pods step back
  function tell(p) {
    if (title.textContent === p.name) return
    title.textContent = p.name
    line.textContent = p.text
    caption.classList.remove('new')
    void caption.offsetWidth
    caption.classList.add('new')
    const mid = pods[0].box ? p.box : null
    if (mid) face.look(((mid.x / el.clientWidth) * 2 - 1) * 0.9 - 0.6, 0.8)
  }
  function launch(p) {
    if (going || waking < BOOT * 0.8) return
    // Pages that open above the menu do not swallow it.
    if (open(p.id, {peek: true}) === 'above') return
    going = {p, at: 0}
    focus.quiet(true)
    el.classList.add('leaving')
    voice('launch')
  }
  const focus = createFocus(el, {back: () => (leave(), true), shape: null})
  focus.quiet(waking < BOOT)
  el.addEventListener('dw:lit', e => {
    const p = pods.find(p => p.e === e.target)
    for (const q of pods) q.lit.to = q === p && !asked ? 1 : 0
    if (p) tell(p)
  })
  // A press while it wakes: straight to the open sky.
  const skip = e => {
    if (waking < BOOT && !e.repeat) waking = BOOT - 0.001
  }
  addEventListener('keydown', skip, true)
  addEventListener('pointerdown', skip, true)
  let last = performance.now()
  const stop = everyFrame((dt, now) => {
    if (closed) return false
    // Waking and leaving take their own seconds, also where pictures are few.
    const real = Math.min(0.5, Math.max(0, (now - last) / 1000))
    last = now
    t += dt
    frame++
    if (waking < BOOT) {
      waking += real
      if (waking >= BOOT * 0.62 && el.classList.contains('asleep')) {
        el.classList.remove('asleep')
        word.classList.add('off')
      }
      if (waking >= BOOT) {
        focus.quiet(false)
        focus.to(pods[0].e, {silent: true})
      }
    }
    const from = (waking - BOOT * 0.55) / 0.07
    for (const p of pods) {
      p.size.to = from > p.i ? 1 : 0
      p.size.step(dt)
      p.lit.step(dt)
      const b = p.box,
        k = Math.max(0, p.size.at),
        bob = still ? 0 : Math.sin(t * 0.8 + p.i * 1.7) * 2.6,
        grow = 1 + 0.055 * p.lit.at
      let {x, y} = b,
        w = b.w * k * grow,
        h = b.h * k * grow,
        radii = p.radii.map(r => r * k * grow),
        go = 0
      y += bob
      if (going) {
        const f = Math.min(1, going.at / LAUNCH)
        if (going.p === p) {
          const e = f * f * (3 - 2 * f),
            W = el.clientWidth,
            H = el.clientHeight
          x += (W / 2 - x) * e
          y += (H / 2 - y) * e
          w += (W * 1.12 - w) * e
          h += (H * 1.12 - h) * e
          radii = radii.map(r => r * (1 - e * 0.85))
          go = Math.max(0.001, f * 0.7)
        } else {
          const s = 1 - Math.min(1, f * 2.2)
          w *= s
          h *= s
          radii = radii.map(r => r * s)
        }
      }
      if (!still) p.e.style.transform = `translateY(${bob.toFixed(1)}px) scale(${(k * grow).toFixed(3)})`
      glass.place(p.id, {
        x,
        y,
        w,
        h,
        rest: [b.w * 1.05, b.h * 1.05],
        radii,
        lit: Math.max(0, p.lit.at),
        dim: p.e.disabled ? 1 : 0,
        go,
        tint: p.tint,
      })
    }
    if (going) {
      going.at += real
      if (going.at > LAUNCH * 1.35) {
        const id = going.p.id
        stop()
        return (open(id), false)
      }
    }
    if (frame % 2) face.step(dt * 2)
    const d = new Date(),
      m = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0')
    if (m !== minute) {
      clock.dw.set((minute = m))
      date.textContent = d.toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'})
    }
    glass.draw(still ? 4 : t, Math.min(1, Math.max(0, waking / BOOT - 0.1) / 0.9), going ? Math.max(0, going.at / LAUNCH - 0.62) * 1.5 : 0)
  })
  addEventListener('resize', layout)
  layout()
  refresh()
  if (waking < BOOT) {
    el.classList.add('asleep')
    voice('open')
  } else {
    word.remove()
    focus.to(pods[0].e, {silent: true})
  }
  return {
    el,
    focus,
    refresh,
    /** A page opened above the pods, or went away again. */
    above(on) {
      asked = on
      veil.classList.toggle('on', on)
      focus.quiet(on)
      for (const q of pods) q.lit.to = !on && q.e === focus.at ? 1 : 0
      if (!on) refresh()
    },
    close() {
      if (closed) return
      closed = true
      stop()
      removeEventListener('resize', layout)
      removeEventListener('keydown', skip, true)
      removeEventListener('pointerdown', skip, true)
      focus.end()
      glass.free()
      el.dw.end()
    },
  }
}
