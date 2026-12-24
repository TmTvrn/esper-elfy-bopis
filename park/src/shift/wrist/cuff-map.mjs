// The Map page: the park as a small relief. It shows the lands, the bays, the cart, you, and the flags you set yourself.
// The relief is a picture, painted once (cuff-map-relief.mjs); names, bays and pins lie over it and move.
// The land of the next shelf is amber, the lands your orders want have a bright rim. It does not show the way there: knowing that is what you are here for.
import {make, icon, dress, landMark, voice} from './kit.mjs'
import {LANDS} from '../../core/lands.mjs'
import {createParkPlan, heart} from '../../guest/park-plan.mjs'
import {insidePolygon} from '../../core/polygon.mjs'
import {AIR, paintRelief, reliefOf} from './cuff-map-relief.mjs'
import {EMBLEM} from './cuff-map-landmarks.mjs'
import {floorModel} from './cuff-map-floors.mjs'
import {mixHex} from './mix.mjs'
import {LEVEL} from '../sim/work-terms.mjs'

const SHOWN = ['2', '1', '0', 'B'],
  EDGE = 6, // meters around the piece of the map beside an order
  SMALL = 520, // pixels of height: here only the lands that matter now have their names
  // You: the ground pulses, a wedge shows which way you look, and the pin stands on the spot.
  YOU = `<circle class="pulse" r="17"/><path class="look" d="M0 0L-24-41Q0-54 24-41Z"/><circle class="spot" r="5"/><path class="drop" d="M0 2C-4-9-17-17-17-31A17 17 0 0 1 17-31C17-17 4-9 0 2Z"/><path class="lit" d="M-11.5-33A12 12 0 0 1-2-42.5"/><circle class="eye" cy="-31" r="6"/>`,
  n1 = v => Math.round(v * 10) / 10,
  turn = (e, yaw) => e.querySelector('.look').setAttribute('transform', `rotate(${Math.round((yaw * 180) / Math.PI)})`)
/** Where a point of a drawing lies in its box: {k: pixels for a meter, left, top: of the drawing's corner, u, to(x, y)}. The size of a pin follows. */
function frameOf(view, box) {
  const [x, y, w, h] = view.getAttribute('viewBox').split(' ').map(Number),
    [W, H] = [view.clientWidth || box.clientWidth, view.clientHeight || box.clientHeight]
  if (!W || !H) return null
  const k = Math.min(W / w, H / h),
    left = view.clientWidth ? box.clientWidth - W : 0,
    u = Math.max(0.62, Math.min(innerWidth / 1280, innerHeight / 720)) // as --u in the styles
  view.style.setProperty('--pin', u / k)
  const side = view.getAttribute('preserveAspectRatio').startsWith('xMax') ? 1 : 0.5
  const at = [left + (W - w * k) * side - x * k, (H - h * k) / 2 - y * k]
  return {k, u, at, to: (px, py) => [at[0] + px * k, at[1] + py * k]}
}
/** The hour as the relief wants to know it: what color lies over the paint, and whether lamps shine. */
function hourOf(from) {
  const css = getComputedStyle(from),
    [a, b] = ['--a', '--b'].map(n => css.getPropertyValue(n).trim()),
    night = !!from.closest('.dw-night'),
    strong = !!from.closest('.dw-strong')
  if (!/^#[0-9a-f]{6}$/i.test(a + '') || !/^#[0-9a-f]{6}$/i.test(b)) return {night, strong}
  // By day the glass is pale and hardly colors anything; at night the colors stay, but step back.
  const warm = parseInt(a.slice(1, 3), 16) > parseInt(a.slice(5, 7), 16)
  const tint = night ? mixHex(b, '#cbc8f8', 0.68) : warm ? mixHex(b, '#fff6ee', 0.5) : null
  // In steps: while the evening falls the glass changes all the time, a picture should not.
  return {
    night,
    strong,
    tint:
      tint && '#' + [1, 3, 5].map(i => (Math.round(parseInt(tint.slice(i, i + 2), 16) / 15) * 15).toString(16).padStart(2, '0')).join(''),
  }
}
/** Where the emblem of a land stands: its table first, else the widest of these pieces. None where all are narrow. */
function placeOf(level, land, pieces) {
  const [x, z] = EMBLEM[level]?.[land] || []
  if (x != null) return {x, z}
  const best = pieces.map(a => heart(a.outline)).sort((a, b) => b.r - a.r)[0]
  return best?.r > 3 ? best : null
}
/** Paints into a canvas that lies a little beyond its box, unless it shows just this already. */
function paintAt(art, relief, f, w, h, look) {
  const air = Math.ceil(AIR * f.u),
    key = [
      relief.level,
      w,
      h,
      f.k,
      ...f.at,
      window.devicePixelRatio,
      look.next,
      [...(look.want || [])],
      look.night,
      look.tint,
      look.strong,
    ].join()
  if (art.dataset.key === key) return false
  art.dataset.key = key
  art.style.cssText = `left:${-air}px;top:${-air}px;width:${w + 2 * air}px;height:${h + 2 * air}px`
  paintRelief(art, relief, {k: f.k, u: f.u, x: -(f.at[0] + air) / f.k, y: -(f.at[1] + air) / f.k, w: w + 2 * air, h: h + 2 * air}, look)
  return true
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
      html: `${floorModel(l)}<span>${LEVEL[l]}</span><i></i>`,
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
    for (const a of sorted) {
      if (names.some(n => n.land === a.land)) continue
      const h = placeOf(l, a.land, [a])
      if (!h) continue
      names.push({land: a.land, x: h.x, y: -h.z, mark: landMark(a.land), word: make('b', 'm-name', LANDS[a.land].name)})
    }
    const pin = (cls, inside) => `<g class="${cls}" style="display:none"><g class="pin">${inside}</g></g>`,
      s = `<svg viewBox="${n1(x0)} ${n1(-z1)} ${n1(x1 - x0)} ${n1(z1 - z0)}" preserveAspectRatio="xMaxYMid meet"><path class="glow"/><g class="flags"></g>${pin('cartpin', `<ellipse cy="3" rx="13" ry="4.5"/><g class="bob"><path d="M0 2C-5-7-25-15-25-34A25 25 0 0 1 25-34C25-15 5-7 0 2Z"/><circle cy="-34" r="18.5"/><g transform="translate(-13.500 -48) scale(1.12)">${icon('cart').replace('<svg', '<svg width="24" height="24"')}</g></g>`)}${pin('you', YOU)}</svg>`
    const art = make('canvas', 'm-art'),
      box = make('div', 'm-sheet', {html: s}),
      over = make('div', 'm-over'),
      gates = near.map(b => ({b, el: make('span', 'm-bay', b.tag)})),
      you = make('b', 'm-name m-you', 'You')
    over.append(...names.map(n => n.word), ...gates.map(g => g.el), you)
    const view = box.firstChild,
      relief = reliefOf(
        plan,
        l,
        [...new Set(sorted.map(a => a.land))],
        names.map(n => ({x: n.x, z: -n.y})),
      ),
      map = {box, view, k: 1, names, relief, look: {}, q: c => box.querySelector(c)}
    box.prepend(
      art,
      make(
        'div',
        'm-over',
        names.map(n => n.mark),
      ),
    ) // the pins stand in front of the emblems, names lie over all
    box.append(over)
    /** Paints the relief again when its size, the hour or what is wanted has changed. */
    map.paint = f => {
      if (!map.look.hour) return
      const {next, want = new Set(), hour} = map.look
      if (paintAt(art, relief, f, box.clientWidth, box.clientHeight, {...hour, next, want}))
        map.q('.glow').setAttribute('d', relief.lands.find(a => a.land === next)?.d || '')
    }
    /** Marks, names and bays lie over the plan in the size of the screen, so they can be read on a phone too. */
    map.lay = () => {
      const f = frameOf(view, box)
      if (!f) return
      map.k = f.k
      map.paint(f)
      const small = innerHeight < SMALL,
        R = names[0]?.mark.offsetWidth / 2 || 12,
        gap = R * 0.35,
        taken = [],
        hits = (t, of) => taken.some(o => o.of !== of && Math.abs(o.x - t.x) < (o.w + t.w) / 2 && Math.abs(o.y - t.y) < (o.h + t.h) / 2),
        w = where(),
        mine = w.l === l ? lands.find(a => insidePolygon(a.outline, w.x, w.z))?.land : null,
        rank = n => (n.word.classList.contains('next') ? 0 : n.word.classList.contains('want') ? 1 : n.land === mine ? 2 : 3),
        spot = (e, x, y) => (e.style.transform = `translate(-50%,-50%) translate(${n1(x)}px,${n1(y)}px)`)
      for (const n of names) {
        ;[n.px, n.py] = f.to(n.x, n.y)
        spot(n.mark, n.px, n.py)
        taken.push({x: n.px, y: n.py, w: 2 * R, h: 2 * R, of: n})
      }
      // The bays stand in one row where they fit, else in two.
      const size = gates[0]?.el.offsetWidth || 0,
        ys = gates.map(g => f.to(g.b.x, -g.b.z)),
        tight = ys.length > 1 && Math.abs(ys[1][1] - ys[0][1]) < size + 1
      gates.forEach((g, i) => spot(g.el, ys[i][0] - (tight && i % 2 ? size + 3 : 0), ys[i][1]))
      const place = (e, x, y, r, must, of) => {
        const [bw, bh] = [e.offsetWidth, e.offsetHeight],
          to = [
            [Math.min(x, box.clientWidth + 10 * f.u - bw / 2), y + r * (of ? 0.84 : 1.1) + bh / 2], // the plate holds the emblem
            ...(of ? [-0.28, 0.28, -0.42, 0.42].map(k => [x + k * bw, y + r * 0.84 + bh / 2]) : []),
            ...(of ? [[x, y - r * 1.02 - bh / 2]] : []),
            [x + r + gap + bw / 2, y],
            [x - r - gap - bw / 2, y],
            [x, y - r - gap - bh / 2],
          ].map(([x, y]) => ({x, y, w: bw, h: bh})),
          wide = box.clientWidth + 24 * f.u,
          t = to.find(t => t.x - bw / 2 > 0 && t.x + bw / 2 < wide && t.y + bh / 2 < box.clientHeight && !hits(t, of)) || (must && to[0])
        e.classList.toggle('off', !t)
        if (!t) return
        spot(e, t.x, t.y)
        taken.push(t)
      }
      const list = names.map(n => ({r: rank(n), put: must => place(n.word, n.px, n.py, R, must, n), word: n.word}))
      you.classList.toggle('off', w.l !== l)
      if (w.l === l) {
        const [x, y] = f.to(w.x, -w.z)
        taken.push({x, y: y - 22 * f.u, w: 36 * f.u, h: 52 * f.u}) // the pin
        list.push({r: 0.5, put: () => place(you, x, y, 6 * f.u, true)})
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
    const art = make('canvas', 'm-art')
    let at = '',
      relief = null,
      land = '',
      laid = '',
      was = '',
      you = null,
      mark = null, // the emblem of the land, the same as on the card
      spot = null,
      seen = null // [x0, x1, z0, z1] of what is shown; the map moves on only when you are about to leave it
    dress(box, {shape: 'pane', flat: true})
    const lay = () => {
      const f = relief && frameOf(picture.querySelector('svg'), picture)
      if (!f) return
      paintAt(art, relief, f, picture.clientWidth, picture.clientHeight, {...hourOf(box), next: land, plain: true})
      if (!mark) return
      const [x, y] = f.to(spot.x, -spot.z)
      mark.style.transform = `translate(-50%,-50%) translate(${n1(x)}px,${n1(y)}px)`
    }
    if (typeof ResizeObserver !== 'undefined') new ResizeObserver(lay).observe(picture)
    return {
      el: box,
      read(l) {
        const w = where(),
          here = w.l === l.level,
          key = [l.level, l.land, w.l].join(),
          left = here && seen && (w.x < seen[0] + 3 || w.x > seen[1] - 3 || w.z < seen[2] + 3 || w.z > seen[3] - 3)
        if (key !== at || left) {
          laid = ''
          at = key
          if (!drawn.has(l.level)) drawn.set(l.level, draw(l.level))
          const map = drawn.get(l.level).view.cloneNode(true)
          map.setAttribute('preserveAspectRatio', 'xMidYMid meet')
          relief = drawn.get(l.level).relief
          land = l.land
          for (const e of map.querySelectorAll('.flags,.cartpin,.glow')) e.remove()
          you = map.querySelector('.you')
          you.style.display = here ? '' : 'none'
          // Close in on that land and you, wherever you are.
          const P = plan.lands.filter(a => String(a.level) === l.level && a.land === l.land).flatMap(a => a.outline)
          if (here) P.push([w.x, w.z])
          if (P.length) {
            const [xs, zs] = [P.map(p => p[0]), P.map(p => p[1])],
              [x0, x1, z0, z1] = [Math.min(...xs) - EDGE, Math.max(...xs) + EDGE, Math.min(...zs) - EDGE, Math.max(...zs) + EDGE]
            seen = [x0, x1, z0, z1]
            map.setAttribute('viewBox', `${n1(x0)} ${n1(-z1)} ${n1(x1 - x0)} ${n1(z1 - z0)}`)
          }
          spot = placeOf(
            l.level,
            l.land,
            plan.lands.filter(a => String(a.level) === l.level && a.land === l.land),
          )
          mark = spot && landMark(l.land)
          picture.replaceChildren(art, ...(mark ? [mark] : []), map)
          const steps = SHOWN.indexOf(w.l) - SHOWN.indexOf(l.level),
            n = Math.abs(steps)
          head.textContent = l.title || LEVEL[l.level]
          line.textContent = !n
            ? 'You are on this floor'
            : `${['One floor', 'Two floors', 'Three floors'][n - 1]} ${steps > 0 ? 'up' : 'down'} from you`
        }
        const hour = getComputedStyle(box).getPropertyValue('--b')
        if (at !== laid || hour !== was) {
          laid = at
          was = hour
          lay()
        }
        if (!here) return
        you.setAttribute('transform', `translate(${n1(w.x)} ${n1(-w.z)})`)
        turn(you, w.yaw)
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
    youAt = cartAt = ''
    lands = null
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
        put = (c, on, x, z) => {
          const e = d.q(c)
          e.style.display = on ? '' : 'none'
          if (on) e.setAttribute('transform', `translate(${n1(x)} ${n1(-z)})`)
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
      const hour = getComputedStyle(stage).getPropertyValue('--b') + stage.closest('.dew')?.className
      if (hour !== d.hour) {
        d.hour = hour
        d.look.hour = hourOf(stage)
        moved = true
      }
      for (const e of d.box.querySelectorAll('.m-bay')) e.classList.toggle('waits', waits.includes(e.textContent))
      if (want !== lands) {
        lands = want
        const here = new Set(open.filter(l => l.level === level).map(l => l.land)),
          next = open.find(l => l.now)
        const light = (e, land) => {
          e.classList.toggle('want', here.has(land))
          e.classList.toggle('next', next?.level === level && next.land === land)
        }
        d.look.want = here
        d.look.next = next?.level === level ? next.land : null
        for (const n of d.names) for (const e of [n.word, n.mark]) light(e, n.land)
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
        put('.you', w.l === level, w.x, w.z)
        turn(d.q('.you'), w.yaw)
        for (const b of buttons) b.classList.toggle('here', b.dataset.l === w.l)
      }
      if (cart !== cartAt) {
        cartAt = cart
        put('.cartpin', !c.held && c.l === level, c.x, c.z)
      }
      if (moved) d.lay()
    },
  }
}
