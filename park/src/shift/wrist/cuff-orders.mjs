// The Orders page. Everything that wants something from you is a pod on the vine to the left, most urgent first. One of them is open:
// its toys as they look, and in the biggest letters where they stand.
import {
  createFace,
  everyFrame,
  calm,
  make,
  skinOf,
  pod,
  button,
  badge,
  toy,
  landMark,
  icon,
  toteMark,
  numeral,
  nothing,
  showMore,
  escapeHtml,
} from './kit.mjs'
import {mmss} from './tote-pods.mjs'

const TEMP = {chilled: ['cool', 'Cold'], frozen: ['frost', 'Frozen']}
const DONE = {got: 'In the tote', out: 'Left out', swapped: 'Swapped', dropped: 'Fell off the cart'}
const BOX = {S: 'Small box', M: 'Medium box', L: 'Large box'}
const GLOW = 2600 // milliseconds a new order glows
const kindOf = o => (o.car ? 'car' : o.tote >= 0 ? 'cart' : o.near != null ? 'coming' : o.state === 'offered' ? 'offer' : 'rest')
const secondsOf = o => (o.car ? o.car.left : o.near != null && o.tote < 0 ? o.near : o.left)

// Shapes of this page: a row, the row that is open, the cards one after the other, and the piece of the map.
const BUD = {r: [0.5, 0.46, 0.5, 0.48], bow: 0.5},
  OPEN = {r: [0.86, 0.46, 0.5, 0.13], bow: 0.5, tail: 0.24},
  CARD = [{r: [0.22, 0.42, 0.44, 0.32], bow: 1}, {r: [0.15, 0.17, 0.15, 0.17], bow: 1.5}, {r: [0.3, 0.2, 0.26, 0.2], bow: 2}],
  MAP = {r: [0.15, 0.17, 0.16, 0.18], bow: 1.5}
const BENCH = {level: '0', land: 'crew', title: 'The packing bench'}
/** ask: {act(name, value), keyFor(action), light(element)}. Returns {el, read(view), pick(i)}: pick answers the number keys. */
export function createOrdersPage(ask) {
  const vine = make('div', 'o-vine'),
    rail = showMore(make('div', 'o-rail', vine)),
    sheet = showMore(make('div', 'o-open')),
    el = make('div', 'page orders', [rail, sheet])
  const buds = new Map(), // number of an order -> {el, clock, key}
    title = make('div', 'o-new dw-dim', 'New orders')
  let rows = '',
    body = '',
    chosen = null, // the order that is open
    more = null, // the line whose choices are shown
    view = null
  const everything = v => [...v.orders.filter(o => kindOf(o) !== 'rest'), ...v.offers]
  const act = (name, value) => () => {
    more = null
    ask.act(name, value)
  }

  // ---- the vine ----
  function bud(o, i, offer) {
    const kind = kindOf(o),
      clock = numeral('0:00'),
      got = o.lines.filter(l => l.state !== 'open').length,
      e = pod(
        [
          make(
            'span',
            'mark',
            kind === 'car'
              ? make('b', '', o.car.bay)
              : {html: kind === 'cart' ? toteMark(o.tote) : icon(kind === 'offer' ? (o.flash ? 'flash' : 'gift') : 'car')},
          ),
          make('span', 'who', [
            make('b', '', o.guest),
            make(
              'small',
              '',
              kind === 'car'
                ? o.car.who === 'runner'
                  ? 'A runner has it'
                  : o.car.who === 'you'
                    ? 'You have the bags'
                    : 'Waiting at the curb'
                : kind === 'coming'
                  ? 'On the way here'
                  : kind === 'offer'
                    ? `Wants ${o.lines.reduce((n, l) => n + l.qty, 0)}`
                    : o.state === 'packed'
                      ? 'Packed'
                      : `${got} of ${o.lines.length} in the tote`,
            ),
          ]),
          offer != null && offer < 4 && make('span', 'dw-key', String(offer + 1)),
          clock,
        ],
        {tag: 'button', shape: BUD, cls: `o-bud ${kind} ${o.car?.mood > 1 ? 't-alarm' : ''}`},
      )
    clock.classList.add('left')
    e.type = 'button'
    e.dataset.id = 'o' + o.no
    e.style.setProperty('--i', i)
    e.addEventListener('dw:lit', () => choose(o.no))
    // Pressing a pod goes on to what is inside; on an offer that is the button that takes it.
    e.addEventListener('click', () => {
      choose(o.no)
      const first = sheet.querySelector('button')
      if (first) ask.light(first)
    })
    return {el: e, clock}
  }
  /** The pods, in their order. Only what changed is made again; a new one glows for a moment and the others move over. */
  function hang(all, offers) {
    const arrive = !buds.size,
      was = new Map([...buds].map(([no, b]) => [no, b.el.offsetTop])),
      from = all.length - offers
    for (const [no, b] of buds)
      if (!all.some(o => o.no === no)) {
        b.el.remove()
        buds.delete(no)
      }
    let last = null
    const put = e => {
      if ((last ? last.nextSibling : vine.firstChild) !== e) vine.insertBefore(e, last ? last.nextSibling : vine.firstChild)
      last = e
    }
    all.forEach((o, i) => {
      const n = i - from,
        key = JSON.stringify([
          kindOf(o),
          o.state,
          o.tote,
          o.flash,
          o.car?.who,
          o.car?.bay,
          o.car?.mood,
          n >= 0 && n,
          o.lines.map(l => l.state),
        ]),
        old = buds.get(o.no)
      if (old?.key !== key) {
        const b = {...bud(o, i, n >= 0 ? n : null), key}
        old?.el.replaceWith(b.el)
        buds.set(o.no, b)
        if (!old && !arrive) {
          b.el.classList.add('fresh')
          setTimeout(() => b.el.classList.remove('fresh'), GLOW)
        }
      }
      if (n === 0) put(title)
      put(buds.get(o.no).el)
    })
    if (!offers) title.remove()
    vine.classList.toggle('new', arrive)
    if (arrive || calm()) return
    for (const [no, top] of was) {
      const e = buds.get(no)?.el,
        d = e && top - e.offsetTop
      if (d) e.animate([{transform: `translateY(${d}px)`}, {transform: 'none'}], {duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)'})
    }
  }
  function choose(no) {
    if (chosen === no) return
    chosen = no
    more = null
    body = ''
    if (view) page.read(view)
  }

  // ---- what is open ----
  function lineCard(o, l, i, offered) {
    const id = `${o.no}/${l.key}`,
      e = pod(
        [
          toy(l.key),
          make('div', 'spot', [
            make('div', 'at', [landMark(l.land), make('b', '', l.shelf)]),
            make('div', 'land', l.landName),
            make('div', 'thing', l.name + (l.qty > 1 ? ` × ${l.qty}` : '')),
            make('div', 'tags', [
              make('span', 'dw-dim', BOX[l.size]),
              !offered && l.believed > 0 && make('span', 'dw-dim', `${l.believed} there, I think`),
              !offered && !l.believed && badge('None there, I think', 'alarm'),
              TEMP[l.temp] && badge(TEMP[l.temp][1], 'frost', TEMP[l.temp][0]),
            ]),
          ]),
        ],
        {
          tag: offered ? 'div' : 'button',
          shape: CARD[i % 3],
          cls: `o-line ${l.now && !offered ? 'now t-sap' : ''}`,
        },
      )
    e.style.setProperty('--i', i)
    if (offered) return e
    e.type = 'button'
    e.dataset.id = id
    e.addEventListener('click', () => {
      ask.act('line', {no: o.no, key: l.key})
      more = more === id ? null : id
      body = ''
      page.read(view)
    })
    if (more !== id) return e
    const say = (label, i, name) => button({label, icon: i, small: true, press: act(name, {no: o.no, key: l.key})})
    return [
      e,
      make('div', 'o-more', [
        say('Offer a swap', 'swap', 'swap'),
        !l.reserve && say('Get it from stock control', 'shelf', 'reserve'),
        say('Leave it out', 'cross', 'drop'),
      ]),
    ]
  }
  function inside(o, v) {
    const kind = kindOf(o),
      live = o.lines.filter(l => l.state === 'open'),
      past = o.lines.filter(l => l.state !== 'open'),
      offered = kind === 'offer',
      buttons = offered
        ? [
            button({label: 'Take it', tone: 'action', big: true, press: act('offer', o.no)}),
            button({label: 'No, thank you', tone: 'quiet', sound: 'back', press: act('refuse', o.no)}),
            make('span', 'pay', {html: `${icon('spree')}+${escapeHtml(o.pay)} s for the spree`}),
          ]
        : kind === 'car' && !o.car.who
          ? [
              button({label: 'Send a runner', icon: 'runner', tone: 'action', press: act('runner', o.no)}),
              v.sorries > 0 && button({label: `Five more minutes (${v.sorries} left)`, icon: 'hourglass', press: act('sorry', o.no)}),
            ]
          : []
    const words =
      kind === 'car'
        ? o.car.who === 'you'
          ? `Bay ${o.car.bay}. Bring the bags that say ${o.code}`
          : o.car.who
            ? `Bay ${o.car.bay}. It is on its way out`
            : `Bay ${o.car.bay}. The bags say ${o.code}`
        : o.state === 'packed'
          ? 'Packed. Now to the waiting shelves with it'
          : live.length
            ? `Ready by ${o.promised}`
            : `All here. To the packing bench by ${o.promised}`
    return [
      make('div', 'o-head', [
        kind === 'cart' && {html: toteMark(o.tote)},
        make('h2', '', o.guest),
        make('span', 'dw-dim', words),
        o.flash && badge('Flash', 'sap', 'flash'),
        o.melt > 0.38 && badge(o.melt > 0.72 ? 'Dripping' : 'Getting warm', 'frost', 'frost'),
      ]),
      kind !== 'car' &&
        o.state !== 'packed' &&
        make(
          'div',
          'o-lines',
          live.flatMap((l, i) => lineCard(o, l, i, offered)),
        ),
      buttons.length && make('div', 'o-foot', buttons),
      past.length &&
        !offered &&
        make(
          'div',
          'o-past',
          Object.keys(DONE)
            .map(k => [k, past.filter(l => l.state === k)])
            .filter(([, l]) => l.length)
            .map(([k, l]) =>
              make('span', `gone ${k}`, [
                {html: icon(k === 'got' ? 'check' : 'cross')},
                make('small', '', DONE[k]),
                ...l.map(l => toy(l.key)),
              ]),
            ),
        ),
    ].filter(Boolean)
  }

  /** Somebody to look at while nobody wants anything. */
  const idle = () => {
    const f = createFace(100, 'idle')
    let t = 0
    f.look(-0.5, 0.2)
    everyFrame(dt => {
      if (t > 0.1 && !f.el.isConnected) return false
      if (Math.floor((t += dt) / 2.2) !== Math.floor((t - dt) / 2.2)) f.look(Math.sin(t * 7) * 0.9, 0.35)
      f.step(dt)
    })
    return f.el
  }

  const way = ask.slice?.()
  if (way) skinOf(way.el)?.shape(MAP)
  /** The line the slice of the map is about: the one you are on, else the first that is still open. */
  const wayTo = o => {
    const live = o.lines.filter(l => l.state === 'open')
    if (!live.length) return o.state === 'packed' || kindOf(o) !== 'cart' ? null : BENCH
    return live.length < 3 && !more ? live.find(l => l.now) || live[0] : null
  }

  const page = {
    el,
    /** The page is shown: the pods arrive again. */
    opened() {
      rows = body = ''
      buds.clear()
      vine.replaceChildren()
    },
    read(v) {
      view = v
      const all = everything(v),
        lit = el.querySelector('[data-lit]')?.dataset.id,
        had = !!el.querySelector('[data-lit]')
      if (!all.some(o => o.no === chosen)) chosen = (all.find(o => o.lines.some(l => l.now) && o.tote >= 0) || all[0])?.no ?? null
      const list = JSON.stringify([
        all.map(o => [o.no, kindOf(o), o.state, o.car?.who, o.car?.bay, o.car?.mood, o.lines.map(l => l.state)]),
      ])
      const o = all.find(o => o.no === chosen),
        now =
          o &&
          JSON.stringify(
            [o.no, more, kindOf(o), o.state, v.sorries, Math.floor((o.melt || 0) * 3), o.car, o.lines].map((x, i) =>
              i === 6 ? x?.who : x,
            ),
          )
      if (list !== rows || now !== body) {
        if (list !== rows) hang(all, v.offers.length)
        for (const [no, b] of buds) {
          b.el.classList.toggle('open', no === chosen)
          b.el.classList.toggle('dw-chosen', no === chosen)
          skinOf(b.el).morph(no === chosen ? OPEN : BUD, 'pop')
        }
        if (now !== body) {
          sheet.replaceChildren(
            ...(o ? inside(o, v) : [nothing({art: idle(), title: 'Nobody wants anything', line: 'Enjoy it. It never lasts.'})]),
          )
          el.classList.toggle('no-orders', !o)
          const n = o ? o.lines.filter(l => l.state === 'open').length : 0
          sheet.classList.toggle('one', n === 1)
          sheet.classList.toggle('two', n === 2)
          if (way && o && ['cart', 'offer'].includes(kindOf(o)) && wayTo(o)) sheet.append(way.el)
          sheet.classList.toggle('new', !body || !body.startsWith(now?.slice(0, 12)))
        }
        rows = list
        body = now
        const again = lit && el.querySelector(`[data-id="${CSS.escape(lit)}"]`)
        if (again) ask.light(again)
        else if (had) ask.light(el.querySelector('.o-bud.open'))
      }
      const line = way?.el.isConnected && wayTo(all.find(o => o.no === chosen))
      if (line) way.read(line)
      for (const o of all) {
        const n = buds.get(o.no).clock,
          s = secondsOf(o)
        n.dw.set(mmss(s))
        n.classList.toggle('soon', s < 60 && s >= 25)
        n.classList.toggle('late', s < 25)
      }
    },
    pick(i) {
      const o = view?.offers[i]
      if (o) ask.act('offer', o.no)
      return !!o
    },
  }
  return page
}
