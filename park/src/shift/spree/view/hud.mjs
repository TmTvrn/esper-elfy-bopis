// The run's own screen, built from the device's glass: the clock, what is banked and what is at risk, the list, and
// the way home.
import {CSS} from './hud-style.mjs'
import {fillOf} from './haul.mjs'
import {escapeHtml} from '../../../guest/html.mjs'
import {createSurface, pod, pane, button, meter, numeral, toy, badge, make as piece, addCss} from '../../wrist/kit.mjs'

const make = (tag, cls, parent, html = '') => {
  const e = document.createElement(tag)
  e.className = cls
  e.innerHTML = html
  parent.append(e)
  return e
}
const ARROW = '<svg viewBox="-12 -12 24 24"><path d="M0-11 9 8 0 3.5-9 8Z" fill="#fff6dc" stroke="#142a4a" stroke-width="1.6"/></svg>'

export function createSpreeHud({touch, reach}) {
  addCss('spr-css', CSS)
  const root = createSurface({cls: 'spr' + (touch ? ' touch' : '')})
  const flash = make('div', 'spr-flash', root),
    time = numeral('0:00'),
    clock = pod([piece('small', '', 'CLOSING TIME'), time], {cls: 'spr-clock'}),
    banked = numeral('0'),
    cart = numeral('0'),
    fill = meter({label: 'How full the cart is', tone: 'good'}),
    rim = piece('u'),
    note = piece('div', 'spr-note'),
    bank = pane(
      [
        piece('div', 'line', [piece('span', '', 'Banked'), banked]),
        piece('div', 'line', [piece('span', '', 'On the cart'), cart]),
        fill,
        note,
      ],
      'spr-bank',
    ),
    items = piece('ul'),
    list = pane(items, 'spr-list'),
    away = piece('span'),
    home = pod([piece('i', '', {html: ARROW}), away], {cls: 'spr-home'}),
    hint = pod(piece('p', '', {html: 'Hold <b>E</b> or the mouse to sweep a shelf, tap for one. Drive through the gate to bank.'}), {
      cls: 'spr-hint',
    }),
    grab = button({label: 'Grab', tone: 'action', big: true, press: () => {}, sound: '', cls: 'spr-grab'})
  fill.append(rim)
  root.append(clock, bank, list, home, hint, grab)
  const big = make('div', 'spr-big', root),
    aim = make('div', 'spr-aim', root, '<b></b>'),
    combo = make('div', 'spr-combo', root)
  for (const [name, on] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false], ['pointerleave', false]])
    grab.addEventListener(name, ev => {
      ev.preventDefault()
      reach(on)
    })
  const arrow = home.querySelector('i svg') // the first drawing in a pod is its glass
  const was = {}
  const set = (key, value, write) => {
    if (was[key] !== value) write((was[key] = value))
  }
  const again = (e, cls) => {
    e.classList.remove(cls)
    void e.offsetWidth
    e.classList.add(cls)
  }
  let shown = 0,
    comboUntil = 0,
    noteUntil = 0

  // ---- the list: built once, then ticked; only the nearest unfound line says where it is ----
  let rows = null
  function tickOff(spree) {
    const B = spree.bonus
    if (!rows) {
      const things = [
        ...B.list.map(q => ({name: q.name, key: q.key, where: q.where, at: q, is: it => it.key === q.key})),
        ...[B.golden, B.giant].filter(Boolean).map(p => ({
          name: p.special === 'golden' ? 'Golden pack' : 'Giant thing',
          key: p.key,
          where: p.where,
          at: p,
          gold: p.special === 'golden',
          is: it => it.special === p.special,
        })),
      ]
      rows = things.map(q => {
        const small = piece('small'),
          words = q.gold ? badge(q.name, 'sap') : piece('b', '', q.name),
          li = piece('li', '', [toy(q.key), piece('span', '', [words, small])])
        items.append(li)
        return {...q, li, small, got: false}
      })
    }
    let near = null,
      least = Infinity
    for (const r of rows) {
      const got = spree.banked.some(r.is) || spree.pile.items.some(r.is)
      if (got !== r.got) r.li.classList.toggle('got', (r.got = got))
      const d = r.at.l === spree.me.l ? Math.hypot(r.at.x - spree.me.x, r.at.z - spree.me.z) : 1e4
      if (!got && d < least) [near, least] = [r, d]
    }
    for (const r of rows) {
      const words = r === near ? r.where + (least < 1e4 ? `, ${Math.round(least)} m` : '') : ''
      if (r.words !== words) {
        r.small.textContent = r.words = words
        r.li.classList.toggle('near', !!words)
      }
    }
  }

  return {
    root,
    /** Huge words in the middle. hold: they stay until the next call. */
    shout(words, {red = false, hold = false, small = ''} = {}) {
      big.innerHTML = escapeHtml(words) + (small ? `<small>${escapeHtml(small)}</small>` : '')
      big.className = 'spr-big' + (red ? ' red' : '')
      if (words) again(big, hold ? 'hold' : 'show')
    },
    plus(words, x, y, large) {
      const p = make('div', 'spr-plus' + (large ? ' big' : ''), root)
      p.textContent = words
      p.style.left = x + 'px'
      p.style.top = y + 'px'
      setTimeout(() => p.remove(), 850)
    },
    combo(n, t) {
      if (n < 3) return
      combo.textContent = '×' + n
      again(combo, 'tick')
      combo.classList.add('on')
      comboUntil = t + 1
    },
    say(words, t, seconds = 1.6) {
      note.textContent = words
      noteUntil = t + seconds
    },
    beat: () => again(clock, 'beat'),
    hurt() {
      flash.style.opacity = 1
      setTimeout(() => (flash.style.opacity = 0), 180)
    },
    /** aimed: {x,y,name,value} in pixels, or null. bearing: to the gate, radians from straight ahead. */
    frame(spree, t, dt, {aimed, bearing, distance, showHome}) {
      time.dw.set(spree.clock())
      set('low', spree.left <= 10, v => clock.classList.toggle('low', v))
      shown += (spree.total - shown) * Math.min(1, dt * 7)
      if (Math.abs(spree.total - shown) < 1) shown = spree.total
      banked.dw.set(Math.round(shown))
      cart.dw.set(spree.carried)
      const f = fillOf(spree)
      set('fill', f.at.toFixed(3) + (spree.pile.liters > 250), () => fill.dw.set(f.at, spree.pile.liters > 250 ? 'sap' : 'good'))
      set('rim', f.rim, () => (rim.style.left = f.rim * 100 + '%'))
      if (t > noteUntil) set('note', spree.pile.wobble > 0.55 ? 'Piled high. Easy on the corners.' : '', v => (note.textContent = v))
      else was.note = null
      if (spree.bonus) tickOff(spree)
      aim.classList.toggle('on', !!aimed)
      if (aimed) {
        aim.style.transform = `translate(${aimed.x.toFixed(1)}px,${aimed.y.toFixed(1)}px)`
        set('aim', aimed.name + aimed.value, () => (aim.firstChild.innerHTML = `${escapeHtml(aimed.name)}<em>${aimed.value}</em>`))
      }
      if (t > comboUntil) combo.classList.remove('on')
      home.classList.toggle('on', showHome)
      if (showHome) {
        home.classList.toggle('urgent', spree.left <= 15)
        arrow.style.transform = `rotate(${bearing.toFixed(2)}rad)`
        set('away', `Gate ${Math.round(distance)} m`, v => (away.textContent = v))
      }
      set('hint', spree.state === 'ready' || (spree.options.length - spree.left < 6 && !spree.banks), v => (hint.style.opacity = v ? 1 : 0))
    },
    dispose() {
      root.dw.end()
    },
  }
}
