// The Map page: the park's plan drawn as ponds of light. It shows the lands, the bays, the cart, you, and the flags you set yourself.
// The lands your orders want are lit. It does not show the way there: knowing that is what you are here for.
import {make, icon, landMark, voice} from './kit.mjs'
import {mixHex} from './mix.mjs'
import {LANDS} from '../../core/lands.mjs'
import {createParkPlan, heart} from '../../guest/park-plan.mjs'
import {LEVEL} from '../sim/work-terms.mjs'

const SHOWN = ['2', '1', '0', 'B'],
  n1 = v => Math.round(v * 10) / 10
/** Corners cut round, so that a land looks like something that spread there. */
function soft(P, r = 2.2) {
  let d = ''
  const n = P.length
  for (let i = 0; i < n; i++) {
    const a = P[(i + n - 1) % n],
      b = P[i],
      c = P[(i + 1) % n],
      la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
      lc = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1,
      ka = Math.min(0.5, r / la),
      kc = Math.min(0.5, r / lc),
      p = [b[0] + (a[0] - b[0]) * ka, b[1] + (a[1] - b[1]) * ka],
      q = [b[0] + (c[0] - b[0]) * kc, b[1] + (c[1] - b[1]) * kc]
    d += `${i ? 'L' : 'M'}${n1(p[0])} ${n1(-p[1])}Q${n1(b[0])} ${n1(-b[1])} ${n1(q[0])} ${n1(-q[1])}`
  }
  return d + 'Z'
}
/** ctx: the park's {P, D, groups}. where(): {l, x, z, yaw}. bays: [{tag, l, x, z}]. */
export function createMapPage({ctx, where, bays = []}) {
  let plan = null
  const flags = [],
    stage = make('div', 'm-stage'),
    floors = make('div', 'm-floors'),
    word = make('div', 'm-word'),
    el = make('div', 'page map', [floors, stage, word])
  const drawn = new Map()
  let level = null,
    youAt = '',
    cartAt = '',
    lands = '' // the lands somebody on the cart wants something from
  // The floors as plates on top of each other, the highest first.
  const buttons = SHOWN.map((l, i) => {
    const b = make('button', 'm-floor', {
      html: `<svg viewBox="0 0 120 52" aria-hidden="true"><path class="edge" d="M6 27V32C6 35 50 51 60 51S114 35 114 32V27Z"/><path class="top" d="M60 2C68 2 114 19 114 26S68 49 60 49 6 33 6 26 52 2 60 2Z"/><path class="wet" d="M58 7C46 9 24 18 17 23C30 20 48 14 66 12Z"/></svg><span>${LEVEL[l]}</span><i></i>`,
    })
    b.type = 'button'
    b.dataset.l = l
    b.style.setProperty('--i', i)
    b.addEventListener('click', () => {
      voice('tick', {at: 1 - i / 3})
      show(l)
    })
    b.addEventListener('dw:lit', () => level && show(l))
    return b
  })
  floors.append(...buttons)
  function draw(l) {
    plan ??= createParkPlan(ctx)
    const lands = plan.lands.filter(a => String(a.level) === l),
      slabs = plan.D.floors?.[l] || []
    const xs = slabs.flatMap(([x, , w]) => [x, x + w]).concat(lands.flatMap(a => a.outline.map(p => p[0]))),
      zs = slabs.flatMap(([, z, , d]) => [z, z + d]).concat(lands.flatMap(a => a.outline.map(p => p[1]))),
      near = l === '0' ? bays.filter(b => b.l === '0') : []
    for (const b of near) {
      xs.push(b.x - 8, b.x + 4)
      zs.push(b.z - 3, b.z + 3)
    }
    const x0 = Math.min(...xs) - 4,
      x1 = Math.max(...xs) + 4,
      z0 = Math.min(...zs) - 4,
      z1 = Math.max(...zs) + 4,
      px = Math.max((x1 - x0) / 800, (z1 - z0) / 460) // meters in one of the kit's pixels, about
    const seen = new Set(),
      sorted = [...lands].sort((a, b) => heart(b.outline).r - heart(a.outline).r)
    let shapes = '',
      marks = ''
    // Names must not lie on each other: the smaller land keeps only its mark.
    const taken = [],
      free = (x, y, w) => {
        if (taken.some(t => Math.abs(t.x - x) < (t.w + w) / 2 && Math.abs(t.y - y) < 46 * px)) return false
        taken.push({x, y, w})
        return true
      }
    for (const a of sorted) {
      const c = LANDS[a.land],
        tint = mixHex(a.land === 'crew' ? '#8fa9bd' : mixHex(c.wall[1], c.wall[2], 0.5), '#e9fbff', 0.3)
      shapes += `<path class="land" data-land="${a.land}" d="${soft(a.outline)}" style="--l:${tint};--e:${mixHex(tint, '#0b2440', 0.45)}"/>`
      const h = heart(a.outline)
      if (!seen.has(a.land) && h.r > 3) {
        seen.add(a.land)
        const named = free(h.x, -h.z, (LANDS[a.land].name.length * 7.4 + 8) * px)
        marks += `<foreignObject x="${n1(h.x - 60 * px)}" y="${n1(-h.z - 19 * px)}" width="${n1(120 * px)}" height="${n1(52 * px)}" style="overflow:visible"><div xmlns="http://www.w3.org/1999/xhtml" class="m-name${named ? '' : ' mark'}" title="${LANDS[a.land].name}" data-land="${a.land}" style="font-size:${px * 14.5}px"></div></foreignObject>`
      }
    }
    const s = `<svg viewBox="${n1(x0)} ${n1(-z1)} ${n1(x1 - x0)} ${n1(z1 - z0)}" preserveAspectRatio="xMidYMid meet"><g class="slabs">${slabs.map(([x, z, w, d]) => `<rect x="${x}" y="${-z - d}" width="${w}" height="${d}" rx="2.5"/>`).join('')}</g>${shapes}<g class="marks">${near.map((b, i) => `<g transform="translate(${b.x - (i % 2) * 24 * px} ${-b.z}) scale(${px * 0.86})"><path class="baypin" d="M0-13C9-13 13-7 13-1 13 8 5 11 0 11S-13 8-13-1C-13-7-9-13 0-13Z"/><text y="5">${b.tag}</text></g>`).join('')}</g>${marks}<g class="flags"></g><g class="cartpin" style="display:none"><g transform="scale(${px})"><ellipse cy="3" rx="13" ry="4.5"/><g class="bob"><path d="M0 2C-5-7-25-15-25-34A25 25 0 0 1 25-34C25-15 5-7 0 2Z"/><circle cy="-34" r="18.5"/><g transform="translate(-13.500 -48) scale(1.12)">${icon('cart').replace('<svg', '<svg width="24" height="24"')}</g></g></g></g><g class="you" style="display:none"><g transform="scale(${px})"><circle class="pulse" r="20"/><path d="M0-15C5-8 10 0 10 6A10 10 0 0 1-10 6C-10 0-5-8 0-15Z"/><circle r="3" cy="5"/></g></g></svg>`
    const box = make('div', 'm-sheet', {html: s})
    for (const m of box.querySelectorAll('.m-name')) m.append(landMark(m.dataset.land), make('span', '', LANDS[m.dataset.land].name))
    const view = box.firstChild
    // A press leaves a flag, a press on a flag takes it away. Four are enough.
    box.addEventListener('click', ev => {
      const m = view.getScreenCTM()
      if (!m) return
      const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()),
        old = flags.findIndex(f => f.l === l && Math.hypot(f.x - p.x, f.z + p.y) < 14 * px)
      if (old >= 0) flags.splice(old, 1)
      else {
        flags.push({l, x: p.x, z: -p.y})
        if (flags.length > 4) flags.shift()
      }
      plant()
    })
    return {box, px, q: c => box.querySelector(c)}
  }
  /** A small slice of the map for one line of an order, or any {level, land, title}: its floor, its land lit, you if you are there, and how far up or down it is. */
  function slice() {
    const picture = make('div', 'm-sheet some m-slice'),
      head = make('b'),
      line = make('p', 'dw-dim'),
      box = make('div', 'o-way', [make('div', 'words', [make('small', 'dw-dim', 'Where it is'), head, line]), picture])
    let at = '',
      you = null
    return {
      el: box,
      read(l) {
        const w = where(),
          here = w.l === l.level,
          key = [l.level, l.land, w.l, here && Math.round(w.x / 12), here && Math.round(w.z / 12)].join()
        if (key !== at) {
          at = key
          if (!drawn.has(l.level)) drawn.set(l.level, draw(l.level))
          const map = drawn.get(l.level).box.firstChild.cloneNode(true)
          for (const e of map.querySelectorAll('.want,.next')) e.classList.remove('want', 'next')
          for (const e of map.querySelectorAll('.land')) e.classList.toggle('next', e.dataset.land === l.land)
          for (const e of map.querySelectorAll('.marks,.flags,.cartpin,foreignObject')) e.remove()
          you = map.querySelector('.you')
          you.style.display = here ? '' : 'none'
          // Close in on that land and you, wherever you are.
          const P = plan.lands.filter(a => String(a.level) === l.level && a.land === l.land).flatMap(a => a.outline)
          if (here) P.push([w.x, w.z])
          if (P.length) {
            const [xs, zs] = [P.map(p => p[0]), P.map(p => p[1])],
              [x0, z1] = [Math.min(...xs) - 6, Math.max(...zs) + 6]
            map.setAttribute('viewBox', `${n1(x0)} ${n1(-z1)} ${n1(Math.max(...xs) + 6 - x0)} ${n1(z1 - Math.min(...zs) + 6)}`)
          }
          picture.replaceChildren(map)
          const steps = SHOWN.indexOf(w.l) - SHOWN.indexOf(l.level),
            n = Math.abs(steps)
          head.textContent = l.title || LEVEL[l.level]
          line.textContent = !n
            ? 'You are on this floor'
            : `${['One floor', 'Two floors', 'Three floors'][n - 1]} ${steps > 0 ? 'up' : 'down'} from you`
        }
        if (here) you.setAttribute('transform', `translate(${n1(w.x)} ${n1(-w.z)}) rotate(${Math.round((w.yaw * 180) / Math.PI)})`)
      },
    }
  }
  function plant() {
    for (const [l, d] of drawn)
      d.q('.flags').innerHTML = flags
        .filter(f => f.l === l)
        .map(
          f =>
            `<g transform="translate(${n1(f.x)} ${n1(-f.z)}) scale(${d.px})"><path class="pole" d="M0 4V-24"/><path class="flag" d="M0-24C7-29 11-19 19-23 17-17 17-14 19-9 11-6 7-14 0-9Z"/><ellipse cy="4" rx="4" ry="2"/></g>`,
        )
        .join('')
  }
  function show(l) {
    if (!SHOWN.includes(l)) l = '0'
    level = l
    if (!drawn.has(l)) {
      drawn.set(l, draw(l))
      plant()
    }
    stage.replaceChildren(drawn.get(l).box)
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.l === l)
    youAt = cartAt = lands = ''
  }
  return {
    el,
    flags,
    slice,
    /** The floor you stand on, each time the page opens. */
    opened() {
      show(where().l)
      word.textContent = 'Press the map to set a flag'
    },
    read(v) {
      if (!level) this.opened()
      const w = where(),
        d = drawn.get(level),
        put = (c, on, x, z, turn) => {
          const e = d.q(c)
          e.style.display = on ? '' : 'none'
          if (on) e.setAttribute('transform', `translate(${n1(x)} ${n1(-z)}) rotate(${Math.round(turn)})`)
        },
        me = [w.l, n1(w.x), n1(w.z), Math.round(w.yaw * 20)].join(),
        c = v.cart,
        cart = [c.held, c.l, n1(c.x), n1(c.z)].join(),
        open = v.orders.filter(o => o.tote >= 0).flatMap(o => o.lines.filter(l => l.state === 'open')),
        want = open.map(l => l.land + l.level + l.now).join()
      if (want !== lands) {
        lands = want
        const here = new Set(open.filter(l => l.level === level).map(l => l.land)),
          next = open.find(l => l.now)
        for (const e of d.box.querySelectorAll('[data-land]')) {
          e.classList.toggle('want', here.has(e.dataset.land))
          e.classList.toggle('next', next?.level === level && next.land === e.dataset.land)
        }
        d.box.classList.toggle('some', here.size > 0)
        for (const b of buttons) {
          const n = open.filter(l => l.level === b.dataset.l).length
          b.lastChild.textContent = n || ''
        }
      }
      if (me !== youAt) {
        youAt = me
        put('.you', w.l === level, w.x, w.z, (w.yaw * 180) / Math.PI)
        for (const b of buttons) b.classList.toggle('here', b.dataset.l === w.l)
      }
      if (cart !== cartAt) {
        cartAt = cart
        put('.cartpin', !c.held && c.l === level, c.x, c.z, 0)
      }
    },
  }
}
