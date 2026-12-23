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
  dress,
  everyFrame,
  Spring,
} from '../kit.mjs'
import {homeCss} from './style.mjs'
import {createHomeGlass} from './glass.mjs'
import {css, skyAt} from './sky.mjs'

// Where the pods hang: middle and size in a picture of 1280 x 720, corner roundness from the top left clockwise, and the color of their glass.
// hang: where the name hangs under it, as a part of its width from the middle, and how crooked, in degrees.
const PODS = [
  {
    id: 'week',
    name: 'The week',
    text: 'Five days of pickup orders. Then you get the carts to yourself.',
    at: [274, 322, 452, 380],
    hang: [0.02, -1.6],
    r: [0.44, 0.3, 0.42, 0.34],
    tint: '#ffc98a',
  },
  {
    id: 'spree',
    name: 'Spree',
    text: 'Ninety seconds, one cart, an empty park.',
    at: [668, 238, 262, 208],
    hang: [-0.12, 2.4],
    r: [0.4, 0.52, 0.38, 0.5],
    tint: '#ff9fb0',
  },
  {
    id: 'practice',
    name: 'Practice',
    text: 'One order, no clock, every step explained.',
    at: [928, 214, 186, 162],
    hang: [0.1, -2.8],
    r: [0.5, 0.42, 0.52, 0.44],
    tint: '#c3f58a',
  },
  {
    id: '4471',
    name: 'Order 4471',
    text: 'One ◆ Flashfold is left. A guest has seen it too.',
    at: [1146, 254, 172, 178],
    hang: [-0.06, 1.8],
    r: [0.42, 0.5, 0.46, 0.54],
    tint: '#c0a2ff',
  },
  {
    id: 'shift',
    name: 'The old shift',
    text: 'A whole working day in twelve minutes, with a line to follow.',
    at: [618, 466, 168, 178],
    hang: [0.05, -2.2],
    r: [0.52, 0.44, 0.5, 0.42],
    tint: '#9befff',
  },
  {
    id: 'room',
    name: 'My room',
    text: 'What you kept, and where you put it.',
    at: [810, 450, 186, 198],
    hang: [-0.08, 1.6],
    r: [0.46, 0.54, 0.42, 0.5],
    tint: '#ffb4d2',
  },
  {
    id: 'catalog',
    name: 'Catalog',
    text: 'Every toy you have ever picked.',
    at: [1002, 456, 168, 170],
    hang: [0.07, 2.6],
    r: [0.52, 0.44, 0.54, 0.4],
    tint: '#ffe486',
  },
  {
    id: 'settings',
    name: 'Settings',
    text: 'Sound, keys, comfort, and how hard the days are.',
    at: [1168, 458, 128, 142],
    hang: [-0.04, -2],
    r: [0.5, 0.5, 0.46, 0.54],
    tint: '#c3d8ff',
  },
]
const WAIT = 'The shelves are still being stocked. The shifts unwrap in a moment.'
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
const LONG = 1.9, // seconds from the first word to the open sky, the first time
  SHORT = 0.9, // and later
  LAUNCH = 0.62 // seconds a pod takes to swallow the page
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

/**
 * open(id): a pod was chosen. leave(): back to the tour. week(): {day: 0..4, writeUps, done} for the seeds on the first pod.
 * boot: 'long' the first time, 'short' on a later visit, false when the cuff is already awake. Nobody has to wait for either.
 * tags: {id: words}, small notes on pods, for example a best score. off: ids that cannot be chosen yet.
 */
export function createHome({open, leave, week = () => ({day: 0}), tags = () => ({}), off = () => [], hour, boot = 'long'}) {
  const BOOT = boot === 'short' ? SHORT : LONG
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
    sky = skyAt(h),
    line = make('p', 'joke'),
    wait = make('p', 'wait', WAIT),
    caption = make('div', 'caption', [line, wait]),
    veil = make('div', 'h-veil'),
    word = make('div', 'h-boot', 'Good morning.')
  const part = h < 5 || h >= 18 ? 'evening' : h < 11 ? 'morning' : 'day'
  word.textContent = {morning: 'Good morning.', day: 'Hello again.', evening: 'Good evening.'}[part]
  const hello = bubble({text: HELLO[part][now.getDate() % 3], right: true}),
    inner = make('div', 'h-inner'),
    // The names hang above the ring, so that it runs behind them and never through a word.
    names = make('div', 'h-names')
  let lowest
  const back = button({label: 'Back to the park', icon: 'back', sound: 'back', press: leave})
  el.style.setProperty('--sky-ink', css(sky.words))
  el.style.setProperty('--sky-ground', css(sky.grounds[2]))
  el.style.setProperty('--foot', css(sky.deep))
  const pods = PODS.map((p, i) => {
    const e = make('button', 'h-pod'),
      name = make('div', 'h-name', make('span', '', p.name))
    e.type = 'button'
    e.setAttribute('aria-label', p.name)
    dress(name, {shape: p.id === 'week' ? 'slab' : 'pod', lift: 2})
    inner.append(e)
    names.append(name)
    const q = {
      ...p,
      e,
      name,
      i,
      size: new Spring(0, 'pop'), // it arrives
      lit: new Spring(0, 'open'), // it is looked at
      open: new Spring(0, 'settle'), // 0 is wrapped, 1 is clear
      push: new Spring(0, 'jelly'), // it is squeezed
      swing: new Spring(p.hang[1], 'open'), // its name on the string
      look: [0, 0],
      touch: [0, 0, 9],
      box: null,
      note: null,
    }
    const press = (on, at = [0, 0]) => {
      if (on && !e.disabled) {
        q.touch = [...at, 0]
        q.swing.v += (at[0] <= 0 ? 1 : -1) * 90
      }
      q.push.to = on && !e.disabled ? 1 : 0
    }
    e.dwPress = press // Enter and the pad squeeze it as well
    e.addEventListener('pointerdown', ev => {
      const r = e.getBoundingClientRect()
      press(true, [ev.clientX - r.x - r.width / 2, r.y + r.height / 2 - ev.clientY])
    })
    for (const n of ['pointerup', 'pointerleave', 'pointercancel']) e.addEventListener(n, () => press(false))
    e.addEventListener('click', () => launch(q))
    return q
  })
  // The week shows where you are in it.
  const seeds = make(
      'div',
      'h-days',
      DAYS.map(() => make('i')),
    ),
    dayName = make('b')
  pods[0].name.append(dayName, seeds)
  el.append(
    canvas,
    inner,
    names,
    make('div', 'h-top', [make('div', 'time', [clock, date]), make('div', 'h-hello', [hello, face.el])]),
    (lowest = make('div', 'h-foot', [
      back,
      caption,
      make('div', 'hint', [
        make('span', '', {html: '<span class="dw-key">Arrows</span> look around'}),
        make('span', '', {html: '<span class="dw-key">Enter</span> open'}),
      ]),
    ])),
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
      p.note = t[p.id] ? make('div', 'h-tag', badge(t[p.id], 'frost')) : null
      if (p.note) names.append(p.note)
      p.e.disabled = no.includes(p.id)
      p.name.classList.toggle('off', p.e.disabled)
    }
    if (pods[0].box) hang()
    const waits = no.length > 0
    if (waits === caption.classList.contains('waits')) return
    caption.classList.toggle('waits', waits)
    // They can all be opened now. Whoever has not chosen yet starts with the week.
    if (!waits && !chose && focus) focus.to(pods[0].e, {silent: true})
  }
  const firstOpen = () => (pods.find(p => !p.e.disabled) || pods[0]).e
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
    hang()
  }
  /** The names under the glass, but never on the lowest lines, however large the words are. */
  function hang() {
    const foot = lowest.offsetTop
    glass.foot((el.clientHeight - foot) / el.clientHeight)
    for (const p of pods) {
      p.name.style.left = p.box.x + p.box.w * p.hang[0] + 'px'
      // A score hangs at the upper right corner, where the glass turns.
      if (p.note) Object.assign(p.note.style, {left: p.box.x + p.box.w * 0.36 + 'px', top: p.box.y - p.box.h * 0.45 + 'px'})
      p.name.style.top = Math.min(p.box.y + p.box.h / 2, foot - (p.i ? 10 : 18) - p.name.offsetHeight / 2) + 'px'
    }
  }
  let t = 0,
    waking = boot && !still ? 0 : BOOT,
    going = null,
    frame = 0,
    minute = '',
    closed = false,
    asked = false, // somebody opened a page above; the pods step back
    chose = false, // somebody has looked around on their own
    pointer = null,
    focus = null
  function tell(p) {
    if (line.textContent === p.text) return
    line.textContent = p.text
    caption.classList.remove('new')
    void caption.offsetWidth
    caption.classList.add('new')
    const mid = pods[0].box ? p.box : null
    if (mid) face.look(((mid.x / el.clientWidth) * 2 - 1) * 0.9 - 0.6, 0.8)
  }
  function launch(p) {
    if (going) return
    // Pages that open above the menu do not swallow it.
    if (open(p.id, {peek: true}) === 'above') return
    going = {p, at: 0}
    focus.quiet(true)
    el.classList.add('leaving')
    voice('launch')
  }
  focus = createFocus(el, {back: () => (leave(), true), shape: null})
  el.addEventListener('dw:lit', e => {
    const p = pods.find(p => p.e === e.target)
    for (const q of pods) q.lit.to = q === p && !asked ? 1 : 0
    for (const q of pods) q.name.classList.toggle('lit', q === p)
    if (!p) return
    tell(p)
    if (!still) p.swing.v += p.hang[1] > 0 ? -60 : 60
  })
  // A press while it wakes: straight to the open sky.
  let awake = waking >= BOOT // what wakes it is not yet a choice
  const skip = e => {
    awake = waking >= BOOT
    if (waking < BOOT && !e.repeat) waking = BOOT - 0.001
  }
  const looks = e => {
    if (e.type === 'keydown' || e.type === 'pointerdown') {
      chose = chose || awake
      caption.classList.toggle('chose', chose)
    }
    if (e.clientX != null) pointer = e.pointerType === 'touch' ? null : [e.clientX, e.clientY]
  }
  const HEARD = {keydown: [skip, looks], pointerdown: [skip, looks], pointermove: [looks]}
  for (const n in HEARD) for (const f of HEARD[n]) addEventListener(n, f, true)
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
      if (waking >= BOOT * 0.3) word.classList.add('off')
      if (waking >= BOOT * 0.62 && el.classList.contains('asleep')) {
        el.classList.remove('asleep')
      }
    }
    const from = (waking - BOOT * 0.55) / 0.07
    for (const p of pods) {
      p.size.to = from > p.i ? 1 : 0
      p.size.step(dt)
      p.lit.step(dt)
      p.push.step(dt)
      // A present: it arrives in milky glass and clears from the middle. What cannot be opened yet stays wrapped.
      p.open.to = p.size.at > 0.6 && !p.e.disabled ? 1 : 0
      still ? p.open.jump(p.open.to) : p.open.step(dt * (boot === 'long' ? 0.8 : 1.8))
      p.swing.to = p.hang[1]
      still ? p.swing.jump(p.hang[1]) : p.swing.step(dt)
      if ((p.touch[2] += dt / 0.7) > 9) p.touch[2] = 9
      const b = p.box,
        k = Math.max(0, p.size.at),
        bob = still ? 0 : Math.sin(t * 0.8 + p.i * 1.7) * 2.6,
        grow = 1 + Math.min(0.055, 11 / b.w) * p.lit.at, // the large one swells no further than the small ones
        push = still ? 0 : p.push.at
      let {x, y} = b,
        w = b.w * k * grow * (1 + 0.025 * push),
        h = b.h * k * grow * (1 - 0.055 * push),
        radii = p.radii.map(r => r * k * grow * (1 - 0.3 * push)),
        go = 0
      y += bob
      const gaze = pointer && !still && !touch ? [(pointer[0] - x) / el.clientWidth, (y - pointer[1]) / el.clientHeight] : [0, 0]
      p.look = p.look.map((v, j) => v + (Math.max(-1, Math.min(1, gaze[j] * 2)) - v) * Math.min(1, dt * 6))
      if (going && !still) {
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
          // The others make room: they drift off, away from it.
          const s = 1 - Math.min(1, f * 1.8),
            g = going.p.box
          x += (b.x - g.x) * f * 0.7
          y += (b.y - g.y) * f * 0.7
          w *= s
          h *= s
          radii = radii.map(r => r * s)
        }
      }
      if (!still) p.e.style.transform = `translateY(${bob.toFixed(1)}px) scale(${(k * grow).toFixed(3)})`
      const at = Math.min(1, k),
        drop = ((grow - 1) * b.h) / 2 - 0.0275 * push * b.h
      p.name.style.transform = `translate(-50%,-50%) translateY(${(bob + drop).toFixed(1)}px) rotate(${p.swing.at.toFixed(2)}deg) scale(${(at * (1 + 0.06 * p.lit.at)).toFixed(3)})`
      if (p.note) p.note.style.transform = `translate(-50%,-50%) translateY(${(bob - drop).toFixed(1)}px) scale(${at.toFixed(3)})`
      glass.place(p.id, {
        x,
        y,
        w,
        h,
        rest: [b.w * 1.05, b.h * 1.05],
        radii,
        lit: Math.max(0, p.lit.at),
        go,
        open: Math.max(0, p.open.at),
        look: p.look,
        touch: p.touch,
        tint: p.tint,
      })
    }
    if (going) {
      going.at += real
      if (going.at > LAUNCH * 1.35) {
        const id = going.p.id
        if (open(id) !== 'above') return false
        // It could not be entered: the pods come back.
        going = null
        el.classList.remove('leaving')
        for (const p of pods) p.size.jump(0)
      }
    }
    if (frame % 2) face.step(dt * 2)
    const d = new Date(),
      m = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0')
    if (m !== minute) {
      clock.dw.set((minute = m))
      date.textContent = d.toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'})
    }
    glass.draw(still ? 4 : t, Math.min(1, Math.max(0, waking / BOOT - 0.32) / 0.68), going ? Math.max(0, going.at / LAUNCH - 0.62) * 1.5 : 0)
  })
  addEventListener('resize', layout)
  refresh()
  layout()
  const measures = new ResizeObserver(hang)
  for (const e of [lowest, pods[0].name]) measures.observe(e)
  if (waking < BOOT) {
    el.classList.add('asleep')
    voice('open')
  } else word.remove()
  // The keys work from the first moment, also before the sky is open.
  focus.to(firstOpen(), {silent: true})
  return {
    el,
    /** The hour it shows, for what opens above it. */
    hour: h,
    focus,
    refresh,
    /** A page opened above the pods, or went away again. */
    above(on) {
      asked = on
      el.classList.toggle('under', on)
      veil.classList.toggle('on', on)
      focus.quiet(on)
      for (const q of pods) q.lit.to = !on && q.e === focus.at ? 1 : 0
      if (!on) refresh()
    },
    close() {
      if (closed) return
      closed = true
      stop()
      measures.disconnect()
      removeEventListener('resize', layout)
      for (const n in HEARD) for (const f of HEARD[n]) removeEventListener(n, f, true)
      focus.end()
      glass.free()
      el.dw.end()
    },
  }
}
