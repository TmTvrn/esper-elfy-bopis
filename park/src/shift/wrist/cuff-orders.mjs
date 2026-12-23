// The Orders page: who waits at the curb, what is on the cart line by line, and what is offered.
import {make, pod, button, badge, toy, landMark, icon, toteMark, numeral, escapeHtml} from './kit.mjs'
import {mmss} from './tote-pods.mjs'

const TEMP = {chilled: ['cool', 'Cold'], frozen: ['frost', 'Frozen']}
const DONE = {got: 'In the tote', out: 'Left out', swapped: 'Swapped', dropped: 'Fell off the cart'}

/** ask: {act(name, value), keyFor(action)}. Returns {el, read(view), pick(i)}: pick answers the number keys. */
export function createOrdersPage(ask) {
  const curb = make('div', 'o-curb'),
    mine = make('div', 'o-mine'),
    offers = make('div', 'o-offers'),
    head = make('h3', '', 'On the cart'),
    askHead = make('h3', '', 'Who wants what'),
    el = make('div', 'page orders', [make('div', 'dw-scroll left', [curb, head, mine]), make('div', 'dw-scroll right', [askHead, offers])])
  const clocks = new Map() // node -> how to read its seconds from the view
  let was = '',
    open = null, // the line whose choices are shown: 'no/key'
    view = null
  const tick = (o, kind) => {
    const n = numeral('0:00')
    n.classList.add('left')
    clocks.set(n, [o.no, kind])
    return n
  }
  const lineRow = (o, l) => {
    const id = o.no + '/' + l.key,
      live = l.state === 'open',
      b = pod(
        [
          toy(l.key),
          make('div', 'what', [
            make('b', '', l.name + (l.qty > 1 ? ` × ${l.qty}` : '')),
            make('div', 'tags', [
              make('span', 'size', l.size),
              TEMP[l.temp] && {html: `<span class="temp ${l.temp}">${icon(TEMP[l.temp][0])}${TEMP[l.temp][1]}</span>`},
              live
                ? make('span', l.believed ? 'dw-dim' : 'none', l.believed ? `${l.believed} there, I think` : 'None there, I think')
                : make('span', 'dw-dim', DONE[l.state] || ''),
            ]),
          ]),
          live
            ? make('div', 'spot', [landMark(l.land), make('div', '', [make('b', '', l.shelf), make('small', '', l.landName)])])
            : {html: icon(l.state === 'got' ? 'check' : 'cross')},
        ],
        {tag: 'button', shape: 'slab', cls: `o-line ${l.now ? 'now' : ''} ${live ? '' : 'past'}`, flat: !l.now},
      )
    b.type = 'button'
    b.dataset.id = id
    b.addEventListener('click', () => {
      ask.act('line', {no: o.no, key: l.key})
      open = open === id ? null : id
      was = ''
      page.read(view, id)
    })
    if (open !== id || !live) return b
    const say = (label, i, act) =>
      button({
        label,
        icon: i,
        press: () => {
          ask.act(act, {no: o.no, key: l.key})
          open = null
          was = ''
        },
      })
    return [
      b,
      make('div', 'o-more', [
        say('Offer a swap', 'swap', 'swap'),
        !l.reserve && say('Look in stock control', 'shelf', 'reserve'),
        say('Leave it out', 'cross', 'drop'),
      ]),
    ]
  }
  const orderCard = o =>
    make('div', 'o-order', [
      make('div', 'o-head', [
        {html: toteMark(o.tote)},
        make('b', '', o.guest),
        o.flash && badge('Flash', 'sap', 'flash'),
        o.melt > 0.38 && badge(o.melt > 0.72 ? 'Dripping' : 'Getting warm', 'frost', 'frost'),
        make('span', 'dw-dim', o.state === 'packed' ? 'Packed. To the shelves with it' : `by ${o.promised}`),
        tick(o, 'left'),
      ]),
      ...(o.state === 'packed' ? [] : o.lines.flatMap(l => lineRow(o, l))),
    ])
  const curbRow = (o, v) => {
    const c = o.car
    return pod(
      [
        make('b', 'bay', c ? c.bay : ''),
        !c && {html: icon('car')},
        make('div', 'what', [
          make('b', '', o.guest),
          make(
            'div',
            'dw-dim',
            c
              ? c.who === 'runner'
                ? 'A runner has it'
                : c.who === 'you'
                  ? 'You have the bags'
                  : `In bay ${c.bay}. The code is ${o.code}`
              : 'On the way',
          ),
        ]),
        tick(o, c ? 'car' : 'near'),
        c &&
          !c.who &&
          make('div', 'acts', [
            button({label: 'Send a runner', icon: 'runner', press: () => ask.act('runner', o.no)}),
            v.sorries > 0 && button({label: `Five more minutes (${v.sorries})`, icon: 'hourglass', press: () => ask.act('sorry', o.no)}),
          ]),
      ],
      {shape: 'slab', cls: `o-car m${c?.mood ?? 0}`},
    )
  }
  const offerCard = (o, i) =>
    pod(
      [
        make('div', 'o-head', [
          make('b', '', o.guest),
          o.flash && badge('Flash', 'sap', 'flash'),
          make('span', 'dw-dim', `ready by ${o.promised}`),
        ]),
        make(
          'div',
          'o-toys',
          o.lines.map(l => {
            const t = make('div', 'o-toy', [
              toy(l.key),
              landMark(l.land),
              l.size === 'L' && make('span', 'size', 'L'),
              l.qty > 1 && make('span', 'many', '×' + l.qty),
            ])
            t.title = `${l.name}, ${l.landName} ${l.shelf}`
            return t
          }),
        ),
        make('div', 'o-foot', [
          button({label: 'Take it', key: i < 4 ? String(i + 1) : null, tone: i ? 'plain' : 'action', press: () => ask.act('offer', o.no)}),
          button({label: 'No', tone: 'quiet', sound: 'back', press: () => ask.act('refuse', o.no)}),
          make('span', 'pay', {html: `${icon('spree')}+${escapeHtml(o.pay)} s`}),
          tick(o, 'left'),
        ]),
      ],
      {shape: 'pane', cls: `o-offer ${o.flash ? 'hot' : ''}`},
    )
  const page = {
    el,
    /** keep: the data-id of the button that should stay lit after the page was laid out again. */
    read(v, keep) {
      view = v
      const at = v.orders.filter(o => o.car || o.near != null),
        cart = v.orders.filter(o => o.tote >= 0),
        shape = JSON.stringify([
          open,
          v.sorries,
          at.map(o => [o.no, o.car?.bay, o.car?.who, o.car?.mood]),
          cart.map(o => [
            o.no,
            o.state,
            o.flash,
            Math.floor((o.melt || 0) * 3),
            o.lines.map(l => [l.key, l.got, l.state, l.now, l.believed, l.shelf]),
          ]),
          v.offers.map(o => o.no),
        ])
      if (shape !== was) {
        const lit = keep || el.querySelector('[data-lit]')?.dataset.id,
          first = !was
        was = shape
        clocks.clear()
        curb.replaceChildren(...at.map(o => curbRow(o, v)))
        head.textContent = cart.length ? 'On the cart' : 'The cart is empty'
        mine.replaceChildren(...cart.map(orderCard))
        if (!cart.length) mine.append(make('p', 'dw-dim', 'Take an order from the right, and its things show up here.'))
        askHead.textContent = v.offers.length ? 'Who wants what' : 'Nobody wants anything'
        offers.replaceChildren(...v.offers.map(offerCard))
        if (!v.offers.length) offers.append(make('p', 'dw-dim', 'Enjoy it. It never lasts.'))
        const again = lit && el.querySelector(`[data-id="${CSS.escape(lit)}"]`)
        if (again) ask.light?.(again)
        else if (!first) ask.light?.(null)
      }
      for (const [n, [no, kind]] of clocks) {
        const o = v.orders.find(o => o.no === no) || v.offers.find(o => o.no === no)
        if (!o) continue
        const s = kind === 'left' ? o.left : kind === 'car' ? (o.car?.left ?? 0) : (o.near ?? 0)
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
