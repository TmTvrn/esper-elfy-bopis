// The body of the raised cuff: one skin of water, grown out of the dome on the wrist. Lobes hold the tabs and the clock, the rest
// hangs from the stem. It leans out toward whatever has the focus, and it carries a little water of its own along the bottom.
import {svg} from './skin.mjs'
import {smooth} from './shapes.mjs'
import {Spring, calm, everyFrame} from './motion.mjs'

// Corner roundness from the top left clockwise, as a part of the height.
const CORNERS = [0.13, 0.115, 0.18, 0.16],
  // Lobes: where along the outline (0 to 1 on a side: top, right, bottom, left), how wide in pixels of the kit, how far out.
  // The first and the third stand over the tabs and the clock, so that no word ever comes near the rim.
  LOBES = [
    ['top', 0.25, 260, 17],
    ['top', 0.545, 60, -7],
    ['top', 0.83, 210, 13],
    ['right', 0.3, 120, -7],
    ['right', 0.7, 130, 13],
    ['bottom', 0.24, 150, 12],
    ['bottom', 0.58, 130, -8],
    ['left', 0.32, 130, 9],
  ],
  STEM_AT = 0.8, // where the stem leaves the left side
  STEM_WIDE = 84, // how much of that side turns into stem
  LEAN = 20, // how far the skin leans out to the focus
  REACH = 120, // how much of it does
  STEP = 30 // pixels between two points of the outline
const SIDES = ['top', 'right', 'bottom', 'left'],
  bell = (d, w) => Math.exp((-d * d) / (w * w * 0.36)),
  mix = (a, b, k) => a + (b - a) * k
let made = 0

/** box: {x, y, w, h}, the glass without its lobes; dome: [x, y]; u: size of one pixel of the kit. */
function outlineOf(box, dome, u) {
  const {x, y, w, h} = box,
    r = CORNERS.map(c => c * h),
    P = [] // {x, y, nx, ny, side, k}
  const side = (i, from, to, nx, ny) => {
    const long = Math.hypot(to[0] - from[0], to[1] - from[1]),
      n = Math.max(3, Math.round(long / (STEP * u)))
    for (let j = 0; j < n; j++) P.push({x: mix(from[0], to[0], j / n), y: mix(from[1], to[1], j / n), nx, ny, side: SIDES[i], long})
  }
  const corner = (cx, cy, R, a0) => {
    for (let j = 0; j < 7; j++) {
      const a = a0 + (j / 7) * (Math.PI / 2)
      P.push({x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, nx: Math.cos(a), ny: Math.sin(a)})
    }
  }
  corner(x + r[0], y + r[0], r[0], Math.PI)
  side(0, [x + r[0], y], [x + w - r[1], y], 0, -1)
  corner(x + w - r[1], y + r[1], r[1], -Math.PI / 2)
  side(1, [x + w, y + r[1]], [x + w, y + h - r[2]], 1, 0)
  corner(x + w - r[2], y + h - r[2], r[2], 0)
  side(2, [x + w - r[2], y + h], [x + r[3], y + h], 0, 1)
  corner(x + r[3], y + h - r[3], r[3], Math.PI / 2)
  side(3, [x, y + h - r[3]], [x, y + r[0]], -1, 0)
  const at = {top: k => [x + w * k, y], right: k => [x + w, y + h * k], bottom: k => [x + w * k, y + h], left: k => [x, y + h * k]}
  for (const [s, k, wide, out] of LOBES) {
    const [cx, cy] = at[s](k)
    for (const p of P) {
      const d = Math.hypot(p.x - cx, p.y - cy)
      if (d < wide * u * 2) {
        const f = bell(d, wide * u) * out * u
        p.dx = (p.dx || 0) + p.nx * f
        p.dy = (p.dy || 0) + p.ny * f
      }
    }
  }
  for (const p of P) {
    p.x += p.dx || 0
    p.y += p.dy || 0
  }
  // The stem takes the place of a piece of the left side: down one bank to the dome, around it, and back up the other.
  const root = [x, y + h * STEM_AT],
    half = (STEM_WIDE * u) / 2,
    keep = P.filter(p => !(p.x < x + r[3] * 0.75 && Math.abs(p.y - root[1]) < half * 1.25 && p.nx < 0)),
    cut = keep.findIndex((p, i) => p.x < x + w * 0.3 && p.y > root[1] && keep[(i + 1) % keep.length].y <= root[1]),
    vx = dome[0] - root[0],
    vy = dome[1] - root[1],
    long = Math.hypot(vx, vy) || 1,
    [ux, uy] = [vx / long, vy / long],
    bank = s =>
      [0.1, 0.24, 0.42, 0.62, 0.8, 0.95].map(k => {
        const wide = half * (1 - k) ** 2.6 + mix(9, 22, k ** 3) * u,
          sag = Math.sin(Math.PI * k) * 15 * u
        return {x: root[0] + vx * k + -uy * wide * s, y: root[1] + vy * k + ux * wide * s + sag, nx: 0, ny: 0, still: true}
      })
  // Clockwise on screen: the lower bank first on the way out.
  const down = bank(-1),
    up = bank(1).reverse(),
    tip = {x: dome[0] + ux * 26 * u, y: dome[1] + uy * 26 * u, nx: 0, ny: 0, still: true}
  if (down[0].y < up.at(-1).y) return [...keep.slice(0, cut + 1), ...bank(1), tip, ...bank(-1).reverse(), ...keep.slice(cut + 1)]
  return [...keep.slice(0, cut + 1), ...down, tip, ...up, ...keep.slice(cut + 1)]
}

export function createCuffBody() {
  const id = 'dwcb' + made++,
    el = svg('svg', {class: 'c-skin', 'aria-hidden': 'true'})
  el.innerHTML = `<defs><linearGradient id="${id}b" x1=".1" y1="0" x2=".3" y2="1"><stop offset="0" class="ga"/><stop offset=".55" class="gb"/><stop offset="1" class="gc"/></linearGradient><radialGradient id="${id}s" cx=".8" cy=".04" r=".75"><stop offset="0" class="sun"/><stop offset="1" class="sun0"/></radialGradient><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="wa"/><stop offset="1" class="wb"/></linearGradient><linearGradient id="${id}r" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" class="ra"/><stop offset=".5" class="rm"/><stop offset="1" class="rb"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" class="ha"/><stop offset="1" class="hb"/></linearGradient><clipPath id="${id}c"><path class="o"/></clipPath></defs>
<path class="o shade2"/><path class="o shade"/><path class="o glass" fill="url(#${id}b)"/><g clip-path="url(#${id}c)"><path class="o" fill="url(#${id}s)"/><path class="rays"/><g class="sea"><g class="water back"><path/></g><g class="water"><path fill="url(#${id}w)"/><path class="line"/></g></g><g class="air"></g><path class="o thick2"/><path class="o thick"/><path class="lip" fill="url(#${id}g)"/></g><path class="o rim" stroke="url(#${id}r)"/><path class="glint"/>`
  const skins = [...el.querySelectorAll('.o')],
    [rays, lip, glint, air, sea] = ['.rays', '.lip', '.glint', '.air', '.sea'].map(c => el.querySelector(c)),
    [back, front, line] = el.querySelectorAll('.water path'),
    lean = new Spring(0, 'focus'),
    lx = new Spring(0, 'focus'),
    ly = new Spring(0, 'focus')
  let P = null,
    unit = 1,
    stop = null
  function paint() {
    const reach = REACH * unit,
      q = P.map(p => {
        if (p.still) return [p.x, p.y]
        const f = bell(Math.hypot(p.x - lx.at, p.y - ly.at), reach) * lean.at * unit
        return [p.x + p.nx * f, p.y + p.ny * f]
      }),
      d = smooth(q)
    for (const s of skins) s.setAttribute('d', d)
  }
  const wake = () => {
    stop ??= everyFrame(dt => {
      const moving = lx.step(dt) | ly.step(dt) | lean.step(dt)
      paint()
      if (moving) return
      stop = null
      return false
    })
  }
  return {
    el,
    /** box and dome as for outlineOf, both in pixels of the svg. */
    fit(box, dome, u) {
      unit = u
      P = outlineOf(box, dome, u)
      const {x, y, w, h} = box,
        top = y + h - 74 * u,
        wave = (rise, long, lift) => {
          let d = `M${x - long * 2} ${top + lift}`
          for (let a = x - long * 2; a < x + w + long * 2; a += long) d += `q${long / 4} ${-rise} ${long / 2} 0t${long / 2} 0`
          return d
        },
        shut = `V${y + h + 60 * u}H${x - 600 * u}Z`
      back.setAttribute('d', wave(9 * u, 300 * u, -8 * u) + shut)
      front.setAttribute('d', wave(7 * u, 240 * u, 4 * u) + shut)
      line.setAttribute('d', wave(7 * u, 240 * u, 4 * u))
      el.style.setProperty('--wave', 240 * u + 'px')
      el.style.setProperty('--wave2', 300 * u + 'px')
      const s = (a, b, c) => `M${x + w * a} ${y - 40 * u}L${x + w * b} ${y - 40 * u}L${x + w * c} ${y + h}L${x + w * (c - 0.16)} ${y + h}Z`
      rays.setAttribute('d', s(0.7, 0.78, 0.5) + s(0.84, 0.88, 0.7) + s(0.5, 0.53, 0.22))
      // The bright lip along the top, as on wet glass.
      const a = x + CORNERS[0] * h * 0.42,
        b = x + w * 0.97
      lip.setAttribute(
        'd',
        `M${a} ${y + h * 0.13}C${a + 12 * u} ${y + 4 * u} ${x + w * 0.12} ${y - 22 * u} ${x + w * 0.27} ${y - 20 * u}S${x + w * 0.52} ${y + 12 * u} ${x + w * 0.63} ${y + 16 * u}S${x + w * 0.88} ${y - 14 * u} ${b} ${y + 34 * u}C${x + w * 0.86} ${y + 12 * u} ${x + w * 0.74} ${y + 36 * u} ${x + w * 0.62} ${y + 40 * u}S${x + w * 0.4} ${y + 8 * u} ${x + w * 0.26} ${y + 6 * u}S${a + 16 * u} ${y + 30 * u} ${a} ${y + h * 0.13}Z`,
      )
      const gx = dome[0] + (x - dome[0]) * 0.42,
        gy = dome[1] + (y + h * STEM_AT - dome[1]) * 0.42
      glint.setAttribute('d', `M${gx - 14 * u} ${gy + 4 * u}Q${gx + 16 * u} ${gy - 2 * u} ${gx + 44 * u} ${gy - 18 * u}`)
      air.innerHTML = [0.14, 0.34, 0.52, 0.7, 0.88]
        .map(
          (k, i) =>
            `<circle cx="${x + w * k}" cy="${y + h - 26 * u}" r="${(3 + ((i * 7) % 5)) * u}" style="--d:${1.7 + ((i * 3) % 4) * 0.35}s;--w:${i * 0.09}s;--up:${-(120 + ((i * 67) % 150)) * u}px"/>`,
        )
        .join('')
      paint()
    },
    /** A page turns: the water runs after it, and a few bubbles come loose. way: 1 to the right, -1 to the left. */
    turn(way) {
      if (calm()) return
      sea.animate(
        [0, 34, -13, 5, 0].map((x, i) => ({transform: `translate(${-way * x * unit}px,${(i % 2 ? -4 : 2) * (i && i < 4) * unit}px)`})),
        {duration: 900, easing: 'ease-out'},
      )
      air.classList.remove('up')
      void el.clientWidth // so that it starts again
      air.classList.add('up')
    },
    /** Lean toward a rectangle on the page, or stand straight without one. */
    lean(r) {
      if (!P) return
      const o = el.getBoundingClientRect(),
        k = el.clientWidth / (o.width || 1) || 1
      if (!r || !o.width) lean.to = 0
      else {
        const cx = (r.x + r.width / 2 - o.x) * k,
          cy = (r.y + r.height / 2 - o.y) * k
        let near = null,
          low = Infinity
        for (const p of P) {
          if (p.still) continue
          // from the edge of the thing, not from its middle
          const gx = Math.max(0, Math.abs(p.x - cx) - (r.width * k) / 2),
            gy = Math.max(0, Math.abs(p.y - cy) - (r.height * k) / 2),
            d = Math.hypot(gx, gy) + Math.hypot(p.x - cx, p.y - cy) * 0.06
          if (d < low) [near, low] = [p, d]
        }
        const first = !lean.to && lean.at < 0.5
        if (first || calm()) {
          lx.jump(near.x)
          ly.jump(near.y)
        } else {
          lx.to = near.x
          ly.to = near.y
        }
        lean.to = LEAN * Math.max(0.25, 1 - low / (260 * unit))
      }
      if (calm()) {
        lean.jump(lean.to)
        return paint()
      }
      wake()
    },
    end() {
      stop?.()
      el.remove()
    },
  }
}
