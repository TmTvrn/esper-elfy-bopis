// The cuff, raised. The wrist comes up from below, the glass unfolds from it on a stem of water, and the world goes on behind.
// Tab opens and shuts it. The key that pings in play goes to the next page here, 1 to 4 take an offer, arrows and E do the rest.
// Pages turn both ways: step(-1 | 1), also as the actions 'prev' and 'next', and with Page Up and Page Down.
import {createSurface, createFocus, button, make, tabs, icon, dial, numeral, addCss, voice, calm} from './kit.mjs'
import {cuffCss} from './cuff-style.mjs'
import {createOrdersPage} from './cuff-orders.mjs'
import {createMessagesPage, createCrewPage} from './cuff-people.mjs'
import {createMapPage} from './cuff-map.mjs'
import {createCuffBody} from './cuff-body.mjs'

const PAGES = [
    {id: 'orders', label: 'Orders', icon: 'orders'},
    {id: 'map', label: 'Map', icon: 'map'},
    {id: 'messages', label: 'Messages', icon: 'message'},
    {id: 'crew', label: 'Crew', icon: 'crew'},
  ],
  READ_EVERY = 0.12, // seconds
  ROOM = 4, // steps in which the header gets shorter
  MOUSE_STEP = 70 // how far the held mouse moves before the focus takes a step

/** ask: {act, keyFor, portrait}. map: what createMapPage takes. arm: {raise(on)}, the wrist in the scene, if there is one. */
export function createCuff({ask, map, arm, hour, changed}) {
  addCss('dw-cuff-css', cuffCss)
  const heard = new Map() // message -> what the clock said when it came
  let el = null,
    focus = null,
    pages = null,
    bar = null,
    wait = 0,
    view = null,
    last = 'orders',
    seen = -Infinity, // when the newest message came that was read
    way = 0, // which way a page turns: 1 to the right, -1 to the left
    fits = '',
    dx = 0,
    dy = 0,
    parts = {}
  function build() {
    el = createSurface({cls: 'dw-cuff', hour})
    ask.light = e => {
      const f = focus
      if (f) requestAnimationFrame(() => f === focus && f.to(e || first(), {silent: true}))
    }
    const plan = createMapPage(map)
    pages = {
      orders: createOrdersPage({...ask, slice: plan.slice, light: e => ask.light(e)}),
      messages: createMessagesPage({...ask, when: m => heard.get(idOf(m)), fresh: m => m.t > seen}),
      crew: createCrewPage(ask),
      map: plan,
    }
    bar = tabs(PAGES, {value: last, change: show})
    parts = {clock: numeral('0:00'), spree: make('b'), late: make('b'), ping: dial({size: 54})}
    const pinger = make('button', 'c-ping', [parts.ping, {html: icon('ping')}, make('span', '', 'Ping')])
    pinger.type = 'button'
    pinger.addEventListener('click', () => ask.act('ping'))
    const facts = make('div', 'c-facts', [
        make('span', 'fact', [{html: icon('spree')}, parts.spree, make('small', '', 'for the spree')]),
        make('span', 'fact', [{html: icon('hourglass')}, parts.late, make('small', '', 'sorries left')]),
        parts.clock,
      ]),
      page = make('div', 'c-body')
    parts.body = page
    parts.skin = createCuffBody()
    parts.sheet = make('div', 'c-sheet', [
      (parts.top = make('div', 'c-top', [bar, facts])),
      page,
      make('div', 'c-foot', [pinger, (parts.hints = make('div', 'c-hints dw-dim'))]),
    ])
    const wrist = make('div', 'c-wrist', {
      html: `<svg viewBox="0 0 260 220"><defs><linearGradient id="dwarm" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#b9cbff"/><stop offset=".5" stop-color="#7f9ff0"/><stop offset="1" stop-color="#4a63b8"/></linearGradient><linearGradient id="dwband" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#ffe0a0"/><stop offset="1" stop-color="#c97a1e"/></linearGradient><radialGradient id="dwdome" cx=".38" cy=".28" r=".9"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#b8f4ff"/><stop offset=".75" stop-color="#19b3d2"/><stop offset="1" stop-color="#075c78"/></radialGradient></defs>
<path d="M-34 240C-26 196 0 158 40 124C58 108 82 100 106 108C130 118 140 142 126 164C104 200 82 220 66 250Z" fill="url(#dwarm)" stroke="#2c3f86" stroke-width="3"/>
<path d="M104 112C108 78 136 52 172 48C196 46 216 58 220 78C226 104 208 130 178 142C158 150 138 152 122 160Z" fill="url(#dwarm)" stroke="#2c3f86" stroke-width="3" stroke-linejoin="round"/><path d="M170 50C186 58 192 72 188 88M194 54C208 64 212 78 206 96M146 58C162 62 172 76 168 94" fill="none" stroke="#2c3f86" stroke-width="2.6" stroke-linecap="round"/><path d="M122 92C132 74 152 66 164 74C174 82 164 96 150 98C140 100 134 106 130 112" fill="#a9bdfb" stroke="#2c3f86" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M38 122C62 98 96 92 118 104C140 116 144 142 128 166L104 196C112 168 104 146 84 138C66 130 44 134 22 150Z" fill="url(#dwband)" stroke="#7a4510" stroke-width="3" stroke-linejoin="round"/>
<path class="glow" d="M82 176C44 170 30 138 48 112C66 86 106 86 120 112C132 136 118 182 82 176Z" fill="#7ef0ff" opacity=".35"/>
<ellipse cx="82" cy="132" rx="33" ry="31" fill="url(#dwdome)" stroke="#063b4e" stroke-width="3" transform="rotate(-32 82 132)"/><path d="M60 124C62 108 78 102 92 106C78 110 70 118 68 130C66 138 59 134 60 124Z" fill="#fff" opacity=".9"/><circle cx="98" cy="146" r="3.5" fill="#fff" opacity=".9"/></svg>`,
    })
    parts.open = make('div', 'c-open', [parts.skin.el, parts.sheet])
    parts.wrist = wrist
    el.append(parts.open, wrist)
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(() => focus && fit()).observe(parts.sheet)
    // The skin leans toward what has the focus, once that has come to rest.
    el.addEventListener('dw:lit', e => requestAnimationFrame(() => focus && parts.skin.lean(e.target.getBoundingClientRect())))
    parts.pinger = pinger
    // A thumb beside the glass puts it away.
    el.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && !e.target.closest('.c-sheet')) me.lower()
    })
  }
  const away = () => button({label: 'Put away', icon: 'cross', sound: 'back', cls: 'c-away', press: () => me.lower()})
  const both = () => ask.keyFor('prev') && ask.keyFor('next')
  const hints = () => [
    both()
      ? make('span', '', [make('span', 'dw-key', ask.keyFor('prev')), make('span', 'dw-key', ask.keyFor('next')), 'pages'])
      : make('span', '', [make('span', 'dw-key', ask.keyFor('ping')), 'next page']),
    make('span', '', [make('span', 'dw-key', ask.keyFor('use')), 'choose']),
    make('span', '', [make('span', 'dw-key', ask.keyFor('cuff')), 'put away']),
  ]
  /** The header gives up its least important words when it is full: first those beside the numbers, then the icons, then the names of the pages that are shut. */
  function headroom() {
    const {top} = parts,
      key = [top.clientWidth, el.style.getPropertyValue('--size'), last, bar.textContent, view?.spree, view?.sorries].join()
    if (key === fits || !top.clientWidth) return
    fits = key
    for (let i = 0; i < ROOM; i++) {
      top.dataset.room = i
      if (top.scrollWidth <= top.clientWidth + 1) break
    }
  }
  /** The skin fits the room there is, and starts from where the dome is. */
  function fit() {
    const {sheet, wrist, open} = parts,
      u = Math.max(0.62, Math.min(innerWidth / 1280, innerHeight / 720)), // as --u in the styles
      dome = [wrist.offsetLeft + (82 / 260) * wrist.offsetWidth, wrist.offsetTop + (132 / 220) * wrist.offsetHeight]
    open.style.transformOrigin = `${dome[0]}px ${dome[1]}px`
    parts.skin.fit({x: sheet.offsetLeft, y: sheet.offsetTop, w: sheet.offsetWidth, h: sheet.offsetHeight}, dome, u)
  }
  const first = () =>
    parts.body.querySelector('.open,.now,.action,.m-floor[aria-pressed=true]') ||
    parts.body.querySelector('button,[data-focus]') ||
    parts.pinger
  function show(id) {
    way ||= Math.sign(PAGES.findIndex(p => p.id === id) - PAGES.findIndex(p => p.id === last))
    parts.body.style.setProperty('--way', way)
    if (way) parts.skin.turn(way)
    way = 0
    last = el.dataset.page = id
    parts.body.replaceChildren(pages[id].el)
    pages[id].opened?.()
    update()
    ask.light?.(null)
  }
  /** Only the newest twelve are kept, so they are told apart by when they came, not counted. */
  const unread = v => v.messages.filter(m => m.t > seen).length
  const idOf = m => `${m.t} ${m.text}`
  /** Remembers what the clock said when each message came. */
  function listen(v) {
    for (const m of v.messages) if (!heard.has(idOf(m))) heard.set(idOf(m), m.clock || v.clock)
  }
  function update() {
    if (!view) return
    el.dw.light()
    pages[last].read(view)
    parts.clock.dw.set(view.clock)
    const spree = view.spree + ' s',
      late = String(view.sorries)
    if (parts.spree.textContent !== spree) parts.spree.textContent = spree
    if (parts.late.textContent !== late) parts.late.textContent = late
    parts.ping.dw.set(view.ping.ready)
    parts.pinger.classList.toggle('full', view.ping.ready >= 1)
    if (last === 'messages') seen = view.messages[0]?.t ?? seen
    bar.dw.count('messages', unread(view))
    bar.dw.count('orders', view.offers.length)
    headroom()
  }
  const mouse = e => {
    if (!document.pointerLockElement || !focus) return
    e.stopImmediatePropagation() // the head holds still
    dx += e.movementX
    dy += e.movementY
    if (Math.hypot(dx, dy) < MOUSE_STEP) return
    focus.act(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
    dx = dy = 0
  }
  const press = e => {
    if (!document.pointerLockElement || !focus || e.button) return
    e.preventDefault()
    e.stopImmediatePropagation()
    focus.act('ok')
  }
  const turned = e => {
    const d = {PageUp: -1, PageDown: 1}[e.code]
    if (!d) return
    e.preventDefault()
    e.stopImmediatePropagation()
    me.step(d)
  }
  const me = {
    get up() {
      return !!focus
    },
    raise(v, page) {
      if (focus) return
      view = v
      listen(v)
      if (!el) build()
      document.body.append(el)
      el.classList.remove('down')
      parts.hints.replaceChildren(...(ask.touch?.() ? [away()] : hints()))
      fit()
      addEventListener('resize', fit)
      focus = createFocus(el, {back: () => (me.lower(), true), first: bar.children[1]})
      if (page) last = page
      bar.dw.set(last)
      show(last)
      arm?.raise(true)
      addEventListener('mousemove', mouse, true)
      addEventListener('keydown', turned, true)
      addEventListener('mousedown', press, true)
      voice('open')
      changed?.(true)
    },
    lower() {
      if (!focus) return
      focus.end()
      focus = null
      el.classList.add('down')
      setTimeout(e => !focus && e.remove(), calm() ? 0 : 230, el)
      arm?.raise(false)
      removeEventListener('resize', fit)
      parts.skin.lean(null)
      removeEventListener('mousemove', mouse, true)
      removeEventListener('keydown', turned, true)
      removeEventListener('mousedown', press, true)
      voice('close')
      changed?.(false)
    },
    /** To the next page (1) or the one before (-1), round and round. */
    step(d) {
      if (!focus) return
      way = Math.sign(d)
      bar.dw.step(way)
    },
    /** An action from the keys or the pad; true when the cuff took it. */
    act(a) {
      if (!focus) return false
      if (a === 'next' || a === 'ping' || a === 'prev') return (me.step(a === 'prev' ? -1 : 1), true)
      const n = /^choice(\d)$/.exec(a)
      if (n) return (last === 'orders' && pages.orders.pick(+n[1] - 1), true)
      return focus.act(a === 'use' ? 'ok' : a)
    },
    frame(dt, latest) {
      if ((wait -= dt) > 0) return
      wait = READ_EVERY
      if (latest) listen(latest)
      if (!focus) return
      view = latest
      update()
    },
    unread,
    end() {
      me.lower()
      el?.dw.end()
      el = null
    },
  }
  return me
}
