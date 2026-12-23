// The Map page: the park's plan drawn as ponds of light. It shows the lands, the bays, the cart, you, and the flags you set yourself.
// The lands your orders want are lit. It does not show the way there: knowing that is what you are here for.
import {make, icon, dress, landMark, voice} from './kit.mjs'
import {LANDS} from '../../core/lands.mjs'
import {createParkPlan, heart} from '../../guest/park-plan.mjs'
import {insidePolygon} from '../../core/polygon.mjs'
import {tenAtNight, tenSteps} from '../../core/ten-steps.mjs'
import {LEVEL} from '../sim/work-terms.mjs'

const SHOWN = ['2', '1', '0', 'B'],
  EDGE = 8, // meters around the piece of the map beside an order
  SMALL = 520, // pixels of height: here only the lands that matter now have their names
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
/** Where a point of a drawing lies in its box: {k: pixels for a meter, to(x, y)}. The size of a pin follows. */
function frameOf(view, box) {
  const [x, y, w, h] = view.getAttribute('viewBox').split(' ').map(Number),
    [W, H] = [view.clientWidth || box.clientWidth, view.clientHeight || box.clientHeight]
  if (!W || !H) return null
  const k = Math.min(W / w, H / h),
    left = view.clientWidth ? box.clientWidth - W : 0,
    u = Math.max(0.62, Math.min(innerWidth / 1280, innerHeight / 720)) // as --u in the styles
  view.style.setProperty('--pin', u / k)
  const side = view.getAttribute('preserveAspectRatio').startsWith('xMax') ? 1 : 0.5
  return {k, to: (px, py) => [left + (W - w * k) * side + (px - x) * k, (H - h * k) / 2 + (py - y) * k]}
}
/** Every land in ten steps of its own color, on the glass it lies on: 2 or 3 calm, 5 wanted, the edge two further, 10 for its name. */
const calmStep = (id, night) => (id === 'tide' || (night && id !== 'paper' && id !== 'crew') ? 3 : 2) // Tide Court and Paper Lane have nearly the same hue
function paint(box, from) {
  const css = getComputedStyle(from),
    ground = css.getPropertyValue('--b').trim(),
    night = !!from.closest('.dw-night'),
    key = ground + night
  if (!from.isConnected || box.dataset.ground === key) return
  box.dataset.ground = key
  const of = new Map()
  for (const e of box.querySelectorAll('[data-land]')) {
    const id = e.dataset.land
    if (!of.has(id)) of.set(id, night ? tenAtNight(LANDS[id].wall[1], ground) : tenSteps(LANDS[id].wall[1]))
    const ten = of.get(id),
      calm = calmStep(id, night)
    for (const [name, step] of [['--calm', calm], ['--shore', calm + 2], ['--lit', 5], ['--edge', 7], ['--word', 10]])
      e.style.setProperty(name, ten[step - 1])
  }
}
/** ctx: the park's {P, D, groups}. where(): {l, x, z, yaw}. bays: [{tag, l, x, z}]. */
export function createMapPage({ctx, where, bays = []}) {
  let plan = null
  const flags = [],
    stage = make('div', 'm-stage'),
    floors = make('div', 'm-floors'),
    word = make('div', 'm-word'),
    el = make('div', 'page map', [make('div', 'm-left', [floors, word]), stage])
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
      xs.push(b.x - 5, b.x + 4)
      zs.push(b.z - 3, b.z + 3)
    }
    const x0 = Math.min(...xs) - 1,
      x1 = Math.max(...xs) + 1,
      z0 = Math.min(...zs) - 1,
      z1 = Math.max(...zs) + 1
    const names = [], // {land, x, y, mark, word}: the largest lands first
      sorted = [...lands].sort((a, b) => heart(b.outline).r - heart(a.outline).r)
    let shapes = ''
    for (const a of sorted) {
      shapes += `<path class="land" data-land="${a.land}" d="${soft(a.outline)}"/>`
      const h = heart(a.outline)
      if (names.some(n => n.land === a.land) || h.r <= 3) continue
      names.push({land: a.land, x: h.x, y: -h.z, mark: landMark(a.land), word: make('b', 'm-name', LANDS[a.land].name)})
      names.at(-1).word.dataset.land = a.land
    }
    const pin = (cls, inside) => `<g class="${cls}" style="display:none"><g class="pin">${inside}</g></g>`,
      s = `<svg viewBox="${n1(x0)} ${n1(-z1)} ${n1(x1 - x0)} ${n1(z1 - z0)}" preserveAspectRatio="xMaxYMid meet"><g class="slabs">${slabs.map(([x, z, w, d]) => `<rect x="${x}" y="${-z - d}" width="${w}" height="${d}" rx="2.5"/>`).join('')}</g>${shapes}<g class="flags"></g>${pin('cartpin', `<ellipse cy="3" rx="13" ry="4.5"/><g class="bob"><path d="M0 2C-5-7-25-15-25-34A25 25 0 0 1 25-34C25-15 5-7 0 2Z"/><circle cy="-34" r="18.5"/><g transform="translate(-13.500 -48) scale(1.12)">${icon('cart').replace('<svg', '<svg width="24" height="24"')}</g></g>`)}${pin('you', '<circle class="pulse" r="20"/><path d="M0-15C5-8 10 0 10 6A10 10 0 0 1-10 6C-10 0-5-8 0-15Z"/><circle r="3" cy="5"/>')}</svg>`
    const box = make('div', 'm-sheet', {html: s}),
      over = make('div', 'm-over'),
      gates = near.map(b => ({b, el: make('span', 'm-bay', b.tag)})),
      you = make('b', 'm-name m-you', 'You')
    over.append(...names.flatMap(n => [n.mark, n.word]), ...gates.map(g => g.el), you)
    box.append(over)
    const view = box.firstChild,
      map = {box, view, k: 1, names, q: c => box.querySelector(c)}
    /** Marks, names and bays lie over the plan in the size of the screen, so they can be read on a phone too. */
    map.lay = () => {
      const f = frameOf(view, box)
      if (!f) return
      map.k = f.k
      const small = innerHeight < SMALL,
        R = names[0]?.mark.offsetWidth / 2 || 12,
        gap = R * 0.35,
        taken = [],
        hits = t => taken.some(o => Math.abs(o.x - t.x) < (o.w + t.w) / 2 && Math.abs(o.y - t.y) < (o.h + t.h) / 2),
        w = where(),
        mine = w.l === l ? lands.find(a => insidePolygon(a.outline, w.x, w.z))?.land : null,
        rank = n => (n.word.classList.contains('next') ? 0 : n.word.classList.contains('want') ? 1 : n.land === mine ? 2 : 3),
        spot = (e, x, y) => (e.style.transform = `translate(-50%,-50%) translate(${n1(x)}px,${n1(y)}px)`)
      for (const n of names) {
        ;[n.px, n.py] = f.to(n.x, n.y)
        spot(n.mark, n.px, n.py)
        taken.push({x: n.px, y: n.py, w: 2 * R, h: 2 * R})
      }
      // The bays stand in one row where they fit, else in two.
      const size = gates[0]?.el.offsetWidth || 0,
        ys = gates.map(g => f.to(g.b.x, -g.b.z)),
        tight = ys.length > 1 && Math.abs(ys[1][1] - ys[0][1]) < size + 1
      gates.forEach((g, i) => spot(g.el, ys[i][0] - (tight && i % 2 ? size + 3 : 0), ys[i][1]))
      const place = (e, x, y, r, must) => {
        const [bw, bh] = [e.offsetWidth, e.offsetHeight],
          to = [
            [x, y + r + gap + bh / 2],
            [x + r + gap + bw / 2, y],
            [x - r - gap - bw / 2, y],
            [x, y - r - gap - bh / 2],
          ].map(([x, y]) => ({x, y, w: bw, h: bh})),
          t =
            to.find(t => t.x - bw / 2 > 0 && t.x + bw / 2 < box.clientWidth && t.y + bh / 2 < box.clientHeight && !hits(t)) ||
            (must && to[0])
        e.classList.toggle('off', !t)
        if (!t) return
        spot(e, t.x, t.y)
        taken.push(t)
      }
      const list = names.map(n => ({r: rank(n), put: must => place(n.word, n.px, n.py, R, must), word: n.word}))
      you.classList.toggle('off', w.l !== l)
      if (w.l === l) {
        const [x, y] = f.to(w.x, -w.z)
        taken.push({x, y, w: R * 1.8, h: R * 1.8})
        list.push({r: 1.5, put: () => place(you, x, y, R * 0.9)})
      }
      // The names that matter find their place first; one that finds none stays away, its mark is enough.
      for (const n of list.sort((a, b) => a.r - b.r))
        if (small && n.r > 2) n.word.classList.add('off')
        else n.put(n.r < 1.5)
    }
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(map.lay).observe(box)
    // A press leaves a flag, a press on a flag takes it away. Four are enough.
    box.addEventListener('click', ev => {
      const m = view.getScreenCTM()
      if (!m) return
      const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()),
        old = flags.findIndex(f => f.l === l && Math.hypot(f.x - p.x, f.z + p.y) < 14 / map.k)
      if (old >= 0) flags.splice(old, 1)
      else {
        flags.push({l, x: p.x, z: -p.y})
        if (flags.length > 4) flags.shift()
      }
      plant()
    })
    return map
  }
  /** A small slice of the map for one line of an order, or any {level, land, title}: its floor, its land lit, you if you are there, and how far up or down it is. */
  function slice() {
    const picture = make('div', 'm-sheet m-slice'),
      head = make('b'),
      line = make('p', 'dw-dim'),
      box = make('div', 'o-way', [picture, make('div', 'words', [head, line])])
    let at = '',
      you = null,
      mark = null, // the emblem of the land, the same as on the card
      spot = null
    dress(box, {shape: 'pane', flat: true})
    const lay = () => {
      const f = picture.firstChild && frameOf(picture.firstChild, picture)
      if (!f || !mark) return
      const [x, y] = f.to(spot.x, -spot.z)
      mark.style.transform = `translate(-50%,-50%) translate(${n1(x)}px,${n1(y)}px)`
    }
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(lay).observe(picture)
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
          map.setAttribute('preserveAspectRatio', 'xMidYMid meet')
          for (const e of map.querySelectorAll('.want,.next')) e.classList.remove('want', 'next')
          for (const e of map.querySelectorAll('.land'))
            if (e.classList.toggle('next', e.dataset.land === l.land)) map.querySelector('.flags').before(e)
          for (const e of map.querySelectorAll('.flags,.cartpin')) e.remove()
          you = map.querySelector('.you')
          you.style.display = here ? '' : 'none'
          // Close in on that land and you, wherever you are.
          const P = plan.lands.filter(a => String(a.level) === l.level && a.land === l.land).flatMap(a => a.outline)
          if (here) P.push([w.x, w.z])
          if (P.length) {
            const [xs, zs] = [P.map(p => p[0]), P.map(p => p[1])],
              [x0, z1] = [Math.min(...xs) - EDGE, Math.max(...zs) + EDGE]
            map.setAttribute('viewBox', `${n1(x0)} ${n1(-z1)} ${n1(Math.max(...xs) + EDGE - x0)} ${n1(z1 - Math.min(...zs) + EDGE)}`)
          }
          const parts = plan.lands.filter(a => String(a.level) === l.level && a.land === l.land).map(a => heart(a.outline))
          spot = parts.sort((a, b) => b.r - a.r)[0]
          mark = spot && landMark(l.land)
          delete picture.dataset.ground
          picture.replaceChildren(map, ...(mark ? [mark] : []))
          lay()
          const steps = SHOWN.indexOf(w.l) - SHOWN.indexOf(l.level),
            n = Math.abs(steps)
          head.textContent = l.title || LEVEL[l.level]
          line.textContent = !n
            ? 'You are on this floor'
            : `${['One floor', 'Two floors', 'Three floors'][n - 1]} ${steps > 0 ? 'up' : 'down'} from you`
        }
        paint(picture, box)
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
            `<g transform="translate(${n1(f.x)} ${n1(-f.z)})"><g class="pin"><path class="pole" d="M0 4V-24"/><path class="flag" d="M0-24C7-29 11-19 19-23 17-17 17-14 19-9 11-6 7-14 0-9Z"/><ellipse cy="4" rx="4" ry="2"/></g></g>`,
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
    drawn.get(l).lay()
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
      word.textContent = document.pointerLockElement ? '' : 'Press the map to set a flag'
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
        waits = v.orders
          .filter(o => o.car && !o.car.who)
          .map(o => o.car.bay)
          .join(),
        want = open.map(l => l.land + l.level + l.now).join()
      let moved = false
      paint(d.box, stage)
      for (const e of d.box.querySelectorAll('.m-bay')) e.classList.toggle('waits', waits.includes(e.textContent))
      if (want !== lands) {
        lands = want
        const here = new Set(open.filter(l => l.level === level).map(l => l.land)),
          next = open.find(l => l.now)
        const light = (e, land) => {
          e.classList.toggle('want', here.has(land))
          e.classList.toggle('next', next?.level === level && next.land === land)
        }
        const ponds = [...d.box.querySelectorAll('path.land')]
        for (const e of ponds) light(e, e.dataset.land)
        // What is wanted lies on top, so that its shore is whole.
        for (const c of ['want', 'next']) d.q('.flags').before(...ponds.filter(e => e.classList.contains(c)))
        for (const n of d.names) for (const e of [n.word, n.mark]) light(e, n.land)
        d.box.classList.toggle('some', here.size > 0)
        moved = true
        for (const b of buttons) {
          const n = open.filter(l => l.level === b.dataset.l).length
          b.lastChild.textContent = n || ''
          b.lastChild.classList.toggle('next', next?.level === b.dataset.l)
        }
      }
      if (me !== youAt) {
        youAt = me
        moved = true
        put('.you', w.l === level, w.x, w.z, (w.yaw * 180) / Math.PI)
        for (const b of buttons) b.classList.toggle('here', b.dataset.l === w.l)
      }
      if (cart !== cartAt) {
        cartAt = cart
        put('.cartpin', !c.held && c.l === level, c.x, c.z, 0)
      }
      if (moved) d.lay()
    },
  }
}
