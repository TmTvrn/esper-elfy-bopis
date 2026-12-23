// The handheld and everything else on glass. Reads the shift, never changes it: taps go back through `on`.
import {LEVEL} from './sim/work-terms.mjs'
import {escapeHtml} from '../guest/html.mjs'
import {CSS} from './hud-styles.mjs'
import {mmss, introScreen, pauseScreen, summaryScreen} from './hud-screens.mjs'
import {createSmallPlay} from './hud-small-play.mjs'
import {createFront} from './wrist/front.mjs'

const el = (tag, cls, html = '') => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  e.innerHTML = html
  return e
}
// Said the first two times a job comes up, then never again on this device. Only what the screen does not already show.
const TIPS = {
  'Take the order': 'The cart can stay.',
  'Check the code': 'Do the two codes match?',
  'Scan the carton': 'Set crushed or wet boxes aside.',
  'Change the bag': 'Then take it to the compactor.',
}
export class Hud {
  constructor(on, touch) {
    this.on = on
    this.touch = touch
    if (!document.getElementById('shift-css')) {
      const s = el('style')
      s.id = 'shift-css'
      s.textContent = CSS
      document.head.append(s)
    }
    const r = (this.root = el('div'))
    r.id = 'shift'
    r.classList.toggle('touch', touch)
    r.hidden = true
    const add = (name, cls, html) => {
      const e = (this[name] = el('div', cls, html))
      r.append(e)
      return e
    }
    add('rideCard', 'ride', '<div><span class="cap"></span><i></i><b></b></div>')
    add('dot', 'dot')
    add('hand', 'hand card')
    add('toasts', 'toasts')
    this.toasts.setAttribute('role', 'status')
    add(
      'side',
      'side',
      '<button data-do="toggleView"><kbd>Tab</kbd>Map</button><button data-do="releaseMouse"><kbd>Esc</kbd>Pause</button>',
    )
    add('pad', 'pad', '<div class="stick"><i></i></div><button class="cartb" data-do="cart">Cart</button>')
    add(
      'box',
      'do card',
      '<div class="row"><div class="arrow" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 2 20 21 12 16.5 4 21Z" fill="#141e36"/></svg></div><div class="main"><div class="cap"></div><h2></h2><p class="tip" hidden></p></div><button class="act" data-do="scan"></button></div><div class="codes" hidden></div><div class="opts"></div><div class="bar" hidden><div></div></div>',
    )
    // The parts of the box and of the ride card that change from frame to frame.
    this.parts = Object.fromEntries(
      ['cap', 'h2', 'opts', 'codes', 'act', 'tip', 'bar', 'arrow'].map(n => [n, this.box.querySelector(n === 'h2' ? n : '.' + n)]),
    )
    this.rideParts = {
      cap: this.rideCard.querySelector('.cap'),
      floor: this.rideCard.querySelector('i'),
      name: this.rideCard.querySelector('b'),
    }
    this.smallPlay = createSmallPlay({box: this.box, touch})
    add('line', 'line')
    this.line.hidden = true
    add('panel', 'panel')
    this.panel.hidden = true
    r.addEventListener('click', e => {
      const b = e.target.closest('button')
      if (!b) return
      b.blur()
      if (b.dataset.do) on.action(b.dataset.do)
      if (b.dataset.pick != null) on.choose(+b.dataset.pick)
      if (b.dataset.job) on.pin(b.dataset.job)
    })
    this.memo = {}
    try {
      this.seen = JSON.parse(localStorage.getItem('park.shift.tips')) || {}
    } catch {
      this.seen = {}
    }
    document.body.append(r)
    if (touch) this.stick()
  }
  stick() {
    const s = this.pad.querySelector('.stick'),
      k = s.querySelector('i')
    let id = null
    const move = e => {
      const b = s.getBoundingClientRect()
      let x = ((e.clientX - b.x) / b.width) * 2 - 1,
        z = ((e.clientY - b.y) / b.height) * 2 - 1
      const n = Math.max(1, Math.hypot(x, z))
      x /= n
      z /= n
      k.style.transform = `translate(${x * 36}px,${z * 36}px)`
      this.on.stick(x, z)
    }
    const end = () => {
      id = null
      k.style.transform = ''
      this.on.stick(0, 0)
    }
    s.onpointerdown = e => {
      id = e.pointerId
      s.setPointerCapture(id)
      move(e)
    }
    s.onpointermove = e => {
      if (e.pointerId === id) move(e)
    }
    s.onpointerup = s.onpointercancel = end
  }
  set(node, key, html) {
    if (this.memo[key] !== html) {
      this.memo[key] = html
      node.innerHTML = html
      return true
    }
  }
  show(v) {
    this.root.hidden = !v
    document.body.classList.toggle('working', v)
  }
  /** A day at work has the cuff on the wrist; the old handheld stays in the drawer. */
  day(on) {
    this.onWrist = on
    this.root.classList.toggle('on-the-wrist', on)
  }
  screen(html) {
    this.front?.hide()
    this.panel.hidden = !html
    document.body.classList.toggle('paused', !!html)
    this.panel.innerHTML = html ? `<div class="card">${html}</div>` : ''
    if (html) this.panel.querySelector('.first')?.focus({preventScroll: true})
  }
  /** The way into the game: the cuff's own menu, or the plain card if the menu cannot be drawn. */
  intro(ready, best) {
    try {
      this.front ??= createFront({action: this.on.action})
      if (!this.front.open) this.screen('')
      this.front.show({ready, best})
      document.body.classList.add('paused')
    } catch (error) {
      console.error('The front menu stopped:', error)
      this.front = {hide() {}}
      this.screen(introScreen({touch: this.touch, ready, best}))
    }
  }
  stroll(on) {
    this.rideCard.classList.remove('lift')
    this.root.classList.toggle('stroll', on)
    document.body.classList.toggle('strolling', on)
    this.line.hidden = !on
    this.memo = {}
  }
  /** The one line of a plain walk. */
  wander(s, {prompt, map, free}) {
    const C = s.choice,
      b = (k, t, a, c = '') => `<button ${a} class="${c}"><kbd>${k}</kbd>${escapeHtml(t)}</button>`,
      said = s.events.length
        ? ((this.saidAt = performance.now()),
          (this.said =
            s.events.splice(0)
              .filter(e => e.tone === 'info')
              .at(-1)?.text || ''))
        : performance.now() - (this.saidAt || 0) < 2600
          ? this.said
          : ''
    const R = s.ride
    this.set(
      this.line,
      'line',
      C
        ? `<b>${escapeHtml(C.title)}</b>` + C.options.map((o, i) => b(i + 1, o.label, `data-pick="${i}"`, 'go')).join('')
        : `<b>${escapeHtml(said || (s.aboard ? 'On the train' : s.outside ? 'Outdoors' : LEVEL[s.me.l]))}</b>` +
            (prompt && !R ? b('E', prompt, 'data-do="scan"', 'go') : '') +
            (map ? b('M', 'Map', 'data-do="mute"') : '') +
            b('P', 'Passport', 'data-do="passport"') +
            b('Esc', 'Stop walking', 'data-do="releaseMouse"'),
    )
    this.dot.hidden = !free || !!R
    this.dot.classList.toggle('on', !!prompt)
    this.riding(R, s)
  }
  /** Lift doors close, the floor counts, they open. Stairs and trains get a plain card. */
  riding(R, s) {
    const C = this.rideCard,
      P = this.rideParts,
      lift = R ? !R.train && R.link.kind === 'lift' : C.classList.contains('lift')
    if (R) C.classList.toggle('lift', lift)
    C.classList.toggle('on', !!R)
    if (!R) return
    this.set(P.cap, 'rc', R.train ? 'Train' : lift ? 'Lift' : 'Stairs')
    if (!lift) return this.set(P.name, 'rb', R.train ? 'Next stop' : `${LEVEL[R.from]} to ${LEVEL[R.to]}`)
    const y = s.world.levels,
      at = R.at ?? R.until - 2.6,
      f = Math.min(1, Math.max(0, ((s.t ?? 0) - at - 0.6) / Math.max(0.2, R.until - at - 1.1))),
      h = y[R.from] + (y[R.to] - y[R.from]) * f,
      l = ['B', '0', '1', '2'].concat(R.from === 'G' || R.to === 'G' ? ['G'] : [])
        .sort((a, b) => Math.abs(y[a] - h) - Math.abs(y[b] - h))[0]
    this.set(P.floor, 'ri', l)
    this.set(P.name, 'rb', LEVEL[l])
  }
  stamp(text, calm) {
    const d = el('div', 'stamp' + (calm ? ' calm' : ''), escapeHtml(text))
    this.root.append(d)
    setTimeout(() => d.remove(), 1500)
  }
  pause() {
    this.screen(pauseScreen)
  }
  summary(s, best) {
    this.root.querySelectorAll('.stamp').forEach(e => e.remove())
    this.screen(summaryScreen(s, best))
  }
  toast(text, tone) {
    const d = el('div', 't-' + tone, escapeHtml(text))
    this.toasts.append(d)
    while (this.toasts.children.length > 3) this.toasts.firstChild.remove()
    setTimeout(() => d.remove(), tone === 'bad' || tone === 'warn' ? 5200 : 3600)
  }
  /** Called every frame; writes to the page only when words change. */
  frame(s, g, near) {
    if (this.onWrist) return this.riding(s.ride, s)
    const by = k => s.by.get(k).name,
      now = g.line?.order || s.hand?.order,
      C = s.choice,
      B = s.busy
    const live = s.orders
        .filter(o => !['done', 'missed', 'returned'].includes(o.state))
        .sort((a, b) => (b.state === 'carted') - (a.state === 'carted') || a.due - b.due),
      show = live.slice(0, 3)
    const line = l => {
      const n = l.qty - l.got
      return `<li class="${l.got >= l.qty ? 'got' : g.line?.line === l ? 'now' : ''}">${l.dropped ? '– ' : l.got >= l.qty ? '✓ ' : ''}${escapeHtml(by(l.key))}${l.qty > 1 ? ` × ${l.qty}` : ''}${l.dropped ? ' (refunded)' : l.from === 'reserve' && l.got < l.qty && s.by.get(l.key).lane ? `<s>${s.by.get(l.key).lane.label}</s>` : ''}</li>`
    }
    this.hand.hidden = !s.clocked
    const what = {waiting: 'New', carted: 'Picking', packed: 'Packed', staged: 'Staged', walking: 'Walking out'}
    this.set(
      this.hand,
      'hand',
      `<div class="top"><b>${s.clock()}</b><span class="cap">${s.phase}</span></div>${show
        .map(o => {
          const wait = o.bay ? s.options.late - (s.t - o.car.at) : o.due - s.t,
            free = s.options.mode === 'practice',
            due = o.bay
              ? `${o.counter ? 'Counter' : 'Bay ' + o.bay.tag}${free ? '' : ' ' + (wait > 0 ? mmss(wait) : 'late')}`
              : wait < Infinity && !free
                ? mmss(wait)
                : ''
          return `<div class="order${o === now ? ' now' : ''}"><i>${o.tote >= 0 ? o.tote + 1 : '·'}</i><strong>${escapeHtml(o.guest)}</strong><span class="due ${wait < 45 && !free ? 'soon' : ''}">${due}</span><ul>${o.state === 'waiting' || o.state === 'carted' ? o.lines.map(line).join('') : `<li>${what[o.state]}, ${escapeHtml((o.parts.length ? o.parts.map(p => p.temp) : [o.temp]).join(' and '))}</li>`}</ul></div>`
        })
        .join(
          '',
        )}${live.length > 3 ? `<div class="more">${live.length - 3} more waiting</div>` : ''}${live.length ? '' : '<div class="more">No orders waiting</div>'}`,
    )
    const opts = C
      ? C.options
          .map((o, i) => `<button data-pick="${i}" class="${o.off ? 'off' : ''}"><kbd>${i + 1}</kbd>${escapeHtml(o.label)}</button>`)
          .join('')
      : ''
    const {cap, h2, opts: ob, codes: cd, act, tip: te, bar, arrow: ar} = this.parts
    const lift = g.link && g.at && g.link.stops[s.me.l] && !C
    const place = C
      ? 'Choose'
      : B || s.toy
        ? 'Working'
        : lift
          ? `${g.link.kind === 'lift' ? 'Lift' : 'Stairs'} to ${LEVEL[g.link.out]}`
          : g.idle
            ? LEVEL[s.me.l]
            : g.where || LEVEL[g.at?.l] || ''
    const far = !C && !B && !s.toy && g.dist > 1.5 && g.dist < 900 ? ` · ${Math.round(g.dist)} m` : ''
    this.set(cap, 'cap', escapeHtml(place + far))
    this.set(h2, 'h2', escapeHtml(C ? C.title : B ? B.label : s.toy ? s.toy.label : g.text || ''))
    if (this.set(ob, 'opts', opts)) ob.className = 'opts' + (C?.options.length === 4 ? ' four' : '')
    cd.hidden = !C?.code
    if (C?.code) this.set(cd, 'codes', `<div><small>Guest shows</small>${C.code[0]}</div><div><small>Your label</small>${C.code[1]}</div>`)
    this.smallPlay(s)
    const verb = s.toy ? '' : C || B || !near ? '' : lift && near === 'link' ? 'Ride' : g.verb || ''
    this.set(act, 'act', verb ? `<kbd>E</kbd>${escapeHtml(verb)}` : '')
    const tip = !near && g.verb !== 'Take the order' ? '' : lift ? 'Ride' : g.verb,
      key = C || B ? '' : g.tip || (tip && TIPS[tip]) || ''
    if (tip !== this.tipFor) {
      if (this.tipOn)
        try {
          localStorage.setItem('park.shift.tips', JSON.stringify(this.seen))
        } catch {}
      this.tipFor = tip
      this.tipOn = !!key && (s.options.mode === 'practice' || (this.seen[tip] || 0) < 2)
      if (this.tipOn) this.seen[tip] = (this.seen[tip] || 0) + 1
    }
    const words = (this.tipOn && key) || (C || B ? '' : g.why) || ''
    te.hidden = !!s.toy || !words
    if (words) this.set(te, 'tip', escapeHtml(words))
    bar.hidden = !B
    if (B) bar.firstChild.style.width = (100 * (s.t - B.from)) / (B.until - B.from) + '%'
    ar.hidden = !!(C || B || s.toy || g.idle || near || g.bearing == null)
    if (g.bearing != null) ar.firstChild.style.transform = `rotate(${Math.round(g.bearing * 57.3)}deg)`
    this.dot.classList.toggle('on', !!near)
    this.dot.hidden = !!C
    this.riding(s.ride, s)
  }
}
