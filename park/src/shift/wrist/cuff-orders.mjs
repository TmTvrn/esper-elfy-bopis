// The Orders page. Everything that wants something from you is a pod on the vine to the left, most urgent first. One of them is open:
// its toys as they look, and in the biggest letters where they stand.
import {createFace, everyFrame, make, pod, button, badge, toy, landMark, icon, toteMark, numeral, escapeHtml} from './kit.mjs'
import {STAGGER} from './tokens.mjs'
import {mmss} from './tote-pods.mjs'

const TEMP = {chilled: ['cool', 'Cold'], frozen: ['frost', 'Frozen']}
const DONE = {got: 'In the tote', out: 'Left out', swapped: 'Swapped', dropped: 'Fell off the cart'}
const kindOf = o => (o.car ? 'car' : o.tote >= 0 ? 'cart' : o.near != null ? 'coming' : o.state === 'offered' ? 'offer' : 'rest')
const secondsOf = o => (o.car ? o.car.left : o.near != null && o.tote < 0 ? o.near : o.left)

const BENCH = {level: '0', land: 'crew', title: 'The packing bench'}
/** ask: {act(name, value), keyFor(action), light(element)}. Returns {el, read(view), pick(i)}: pick answers the number keys. */
export function createOrdersPage(ask) {
  const vine = make('div', 'o-vine'),
    rail = make('div', 'o-rail dw-scroll', vine),
    sheet = make('div', 'o-open dw-scroll'),
    el = make('div', 'page orders', [rail, sheet])
  const clocks = new Map() // numeral -> number of the order it counts for
  let rows = '',
    body = '',
    chosen = null, // the order that is open
    more = null, // the line whose choices are shown
    view = null
  const everything = v => [...v.orders.filter(o => kindOf(o) !== 'rest'), ...v.offers]
  const tick = o => {
    const n = numeral('0:00')
    n.classList.add('left')
    clocks.set(n, o.no)
    return n
  }
  const act = (name, value) => () => {
    more = null
    ask.act(name, value)
  }

  // ---- the vine ----
  function bud(o, i, offer) {
    const kind = kindOf(o),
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
          tick(o),
        ],
        {tag: 'button', shape: i % 2 ? 'bean' : 'pod', cls: `o-bud ${kind} ${o.flash ? 'hot' : ''} m${o.car?.mood ?? 0}`},
      )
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
    return e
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
              make('span', 'size', l.size),
              TEMP[l.temp] && {html: `<span class="temp ${l.temp}">${icon(TEMP[l.temp][0])}${TEMP[l.temp][1]}</span>`},
              !offered && make('span', l.believed ? 'dw-dim' : 'none', l.believed ? `${l.believed} there, I think` : 'None there, I think'),
            ]),
          ]),
        ],
        {
          tag: offered ? 'div' : 'button',
          shape: ['drop', 'pane', 'pod'][i % 3],
          cls: `o-line ${l.now && !offered ? 'now' : ''}`,
          flat: !l.now,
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
    const say = (label, i, name) => button({label, icon: i, press: act(name, {no: o.no, key: l.key})})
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
          past.map(l =>
            make('span', `gone ${l.state}`, [
              toy(l.key),
              {html: icon(l.state === 'got' ? 'check' : 'cross')},
              make('small', '', DONE[l.state]),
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
      vine.style.setProperty('--gap', STAGGER + 's')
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
        if (list !== rows) {
          const nOffer = all.length - v.offers.length
          clocks.clear()
          vine.classList.toggle('new', !rows)
          vine.replaceChildren(...all.map((o, i) => bud(o, i, i >= nOffer ? i - nOffer : null)))
        }
        for (const b of vine.children) b.classList.toggle('open', b.dataset.id === 'o' + chosen)
        if (now !== body) {
          sheet.replaceChildren(
            ...(o
              ? inside(o, v)
              : [
                  make('div', 'o-none', [
                    idle(),
                    make('h2', '', 'Nobody wants anything'),
                    make('p', 'dw-dim', 'Enjoy it. It never lasts.'),
                  ]),
                ]),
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
      for (const [n, no] of clocks) {
        const o = all.find(o => o.no === no)
        if (!o) continue
        const s = secondsOf(o)
        n.dw.set(mmss(s))
        n.classList.toggle('soon', s < 60)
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
