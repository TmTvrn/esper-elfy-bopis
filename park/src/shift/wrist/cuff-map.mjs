// The Map page: the park's plan drawn as ponds of light. It shows the lands, the bays, the cart, you, and the flags you set yourself.
// It does not show the way, and it does not say which land to go to. That is what you are here for.
import {make, button, icon, landMark} from './kit.mjs'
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
    cartAt = ''
  const buttons = SHOWN.map(l => {
    const b = button({label: LEVEL[l], cls: 'm-floor', sound: 'tick', press: () => show(l)})
    b.dataset.l = l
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
      px = Math.max((x1 - x0) / 760, (z1 - z0) / 400) // meters in one of the kit's pixels, about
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
      shapes += `<path class="land ${a.land}" d="${soft(a.outline)}" style="--l:${tint};--e:${mixHex(tint, '#0b2440', 0.45)}"/>`
      const h = heart(a.outline)
      if (!seen.has(a.land) && h.r > 3) {
        seen.add(a.land)
        const named = free(h.x, -h.z, (LANDS[a.land].name.length * 7.4 + 8) * px)
        marks += `<foreignObject x="${n1(h.x - 60 * px)}" y="${n1(-h.z - 19 * px)}" width="${n1(120 * px)}" height="${n1(52 * px)}" style="overflow:visible"><div xmlns="http://www.w3.org/1999/xhtml" class="m-name${named ? '' : ' mark'}" title="${LANDS[a.land].name}" data-land="${a.land}" style="font-size:${px * 13.5}px"></div></foreignObject>`
      }
    }
    const s = `<svg viewBox="${n1(x0)} ${n1(-z1)} ${n1(x1 - x0)} ${n1(z1 - z0)}" preserveAspectRatio="xMidYMid meet"><g class="slabs">${slabs.map(([x, z, w, d]) => `<rect x="${x}" y="${-z - d}" width="${w}" height="${d}" rx="2.5"/>`).join('')}</g>${shapes}<g class="marks">${near.map((b, i) => `<g transform="translate(${b.x - (i % 2) * 24 * px} ${-b.z}) scale(${px * 0.86})"><path class="baypin" d="M0-13C9-13 13-7 13-1 13 8 5 11 0 11S-13 8-13-1C-13-7-9-13 0-13Z"/><text y="5">${b.tag}</text></g>`).join('')}</g>${marks}<g class="flags"></g><g class="cartpin" style="display:none"><g transform="scale(${px})"><circle r="15"/><g transform="translate(-10 -10) scale(.84)">${icon('cart')}</g></g></g><g class="you" style="display:none"><g transform="scale(${px})"><circle class="pulse" r="20"/><path d="M0-15C5-8 10 0 10 6A10 10 0 0 1-10 6C-10 0-5-8 0-15Z"/><circle r="3" cy="5"/></g></g></svg>`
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
    youAt = cartAt = ''
  }
  return {
    el,
    flags,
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
        cart = [c.held, c.l, n1(c.x), n1(c.z)].join()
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
