// The run's own screen, built from the device's glass: the clock, what is banked and what is at risk, the list, and
// the way home.
import {CSS} from './hud-style.mjs'
import {fillOf} from './haul.mjs'
import {SPREE} from '../plan.mjs'
import {createSurface, pod, button, meter, numeral, toy, icon, make, addCss} from '../../wrist/kit.mjs'

const ARROW = '<svg viewBox="-12 -12 24 24"><path d="M0-11 9 8 0 3.5-9 8Z"/></svg>'

export function createSpreeHud({touch, reach}) {
  const root = createSurface({cls: 'spr' + (touch ? ' touch' : '')})
  addCss('spr-css', CSS) // after the kit's own rules, which it adds to
  const time = numeral('0.0'),
    clock = pod([make('small', '', 'Closing time'), make('div', 'big', [time, 's'])], {cls: 'spr-plate spr-clock', lift: 2}),
    full = numeral('0'),
    banked = numeral('0'),
    cart = numeral('0'),
    fill = meter({label: 'How full the cart is', tone: 'good'}),
    rim = make('u'),
    line = (words, number) => make('div', 'line', [make('span', '', words), number]),
    bank = pod(
      [make('small', '', 'Cart full'), make('div', 'big', [full, '%']), fill, line('On the cart', cart), line('Banked', banked)],
      {shape: 'pane', cls: 'spr-plate spr-cart', lift: 2},
    ),
    said = make('span'),
    note = pod(said, {cls: 'dw-pod spr-note t-sap', lift: 2}),
    items = make('ul'),
    list = pod(items, {shape: 'pane', cls: 'spr-list', lift: 2}),
    away = make('span'),
    home = pod([make('i', '', {html: ARROW}), away], {cls: 'dw-pod spr-home', lift: 2}),
    hint = pod(
      make('p', '', {
        html: 'Hold <span class="dw-key">E</span> or the mouse to sweep a shelf, tap for one. Drive through the gate to bank.',
      }),
      {cls: 'dw-pod spr-hint', lift: 2},
    ),
    grab = button({label: 'Grab', tone: 'action', big: true, press: () => {}, sound: '', cls: 'spr-grab'}),
    flash = make('div', 'spr-flash'),
    big = make('div', 'spr-big'),
    aimName = make('span'),
    aimWorth = make('b'),
    aim = make('div', 'spr-aim', pod([aimName, aimWorth], {cls: 'tag', lift: 2})),
    row = make('span'),
    combo = pod(row, {cls: 'dw-pod spr-combo t-good bold', lift: 2})
  fill.append(rim)
  root.append(
    flash,
    make('div', 'spr-left', [bank, note]),
    make('div', 'spr-over', [clock, home]),
    make('div', 'spr-right', list),
    aim,
    combo,
    hint,
    grab,
    big,
  )
  for (const [name, on] of [['pointerdown', true], ['pointerup', false], ['pointercancel', false], ['pointerleave', false]])
    grab.addEventListener(name, ev => {
      ev.preventDefault()
      reach(on)
    })
  const arrow = home.querySelector('i svg')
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
    noteUntil = 0,
    pictures = 0
  /** The cart answers: glad when something lands in it, shaken when something falls out. */
  const answer = cls => {
    bank.classList.remove('caught', 'shaken')
    again(bank, cls)
  }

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
        const small = make('small'),
          tick = pod({html: icon('check')}, {shape: 'bead', cls: 'tick t-good bold', tag: 'span'}),
          picture = [toy(q.key), tick],
          li = make('li', '', [
            // the golden one lies on gold
            q.gold ? pod(picture, {shape: 'bead', cls: 'art t-sap bold', tag: 'span'}) : make('span', 'art', picture),
            make('span', '', [make('b', '', q.name), small]),
          ])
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
      if (r.words !== words) r.small.textContent = r.words = words
    }
  }

  return {
    root,
    /** Huge words in the middle. hold: they stay until the next call. */
    shout(words, {red = false, hold = false, small = ''} = {}) {
      big.replaceChildren(...[words, small && make('span', '', small)].filter(Boolean))
      big.className = 'spr-big' + (red ? ' red' : '')
      if (words) again(big, hold ? 'hold' : 'show')
      if (words && !hold) again(aim, 'hush')
    },
    plus(words, x, y, large) {
      const p = make('div', 'spr-plus' + (large ? ' big' : ''), words)
      root.append(p)
      p.style.left = x + 'px'
      p.style.top = y + 'px'
      setTimeout(() => p.remove(), 850)
    },
    combo(n, t) {
      answer('caught') // every thing that is taken is counted here
      if (n < 3) return
      row.textContent = '×' + n
      again(combo, 'tick')
      combo.classList.add('on')
      comboUntil = t + 1
    },
    say(words, t, seconds = 1.6) {
      said.textContent = words
      note.classList.add('on')
      noteUntil = t + seconds
    },
    beat: () => again(clock, 'beat'),
    hurt() {
      answer('shaken')
      flash.style.opacity = 1
      setTimeout(() => (flash.style.opacity = 0), 180)
    },
    /** aimed: {x,y,name,value} in pixels, or null. bearing: to the gate, radians from straight ahead. */
    frame(spree, t, dt, {aimed, bearing, distance, showHome}) {
      if (pictures++ % 120 === 0) root.dw.light() // the park's hour moves on
      time.dw.set(Math.max(0, spree.left).toFixed(1))
      set('low', spree.left <= 10, v => ['t-alarm', 'bold'].forEach(c => clock.classList.toggle(c, v)))
      shown += (spree.total - shown) * Math.min(1, dt * 7)
      if (Math.abs(spree.total - shown) < 1) shown = spree.total
      banked.dw.set(Math.round(shown))
      cart.dw.set(spree.carried)
      const f = fillOf(spree),
        high = spree.pile.liters > SPREE.cart.rim
      full.dw.set(Math.round(f.at * 100))
      set('fill', f.at.toFixed(3) + high, () => fill.dw.set(f.at, high ? 'sap' : 'good'))
      set('rim', f.rim, () => (rim.style.left = f.rim * 100 + '%'))
      set('high', high, v => bank.classList.toggle('t-sap', v))
      if (t > noteUntil) {
        const words = spree.pile.wobble > 0.55 ? 'Piled high. Easy on the corners.' : ''
        if (words) said.textContent = words
        note.classList.toggle('on', !!words)
      }
      if (spree.bonus) tickOff(spree)
      aim.classList.toggle('on', !!aimed)
      if (aimed) {
        aim.style.transform = `translate(${aimed.x.toFixed(1)}px,${aimed.y.toFixed(1)}px)`
        set('aim', aimed.name + aimed.value, () => {
          aimName.textContent = aimed.name
          aimWorth.textContent = aimed.value
        })
      }
      if (t > comboUntil) combo.classList.remove('on')
      home.classList.toggle('on', showHome)
      if (showHome) {
        set('urgent', spree.left <= 15, v => ['t-sap', 'bold'].forEach(c => home.classList.toggle(c, v)))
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
