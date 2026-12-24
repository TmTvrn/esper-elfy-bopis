// The creature that lives in the score: a glossy bead with a gold rim, a feeler, and two eyes that do not quite match. It is how the park
// feels about you. The same face, smaller, says how a guest feels at the curb.
import {svg} from './skin.mjs'
import {smooth} from './shapes.mjs'
import {mixHex} from './mix.mjs'
import {Spring} from './motion.mjs'

const N = 24
// from furious to delighted: body, where the light falls, rim
const SKIN = [
  [0, '#ee4a3c', '#ffb7a0', '#a11f1b'],
  [0.35, '#fb8c36', '#ffe0a0', '#b9510c'],
  [0.52, '#ffc534', '#fff3b0', '#dd7d0a'],
  [0.68, '#ffd23c', '#fff8c0', '#d98508'],
  [1, '#3fcb8c', '#d8ffd6', '#137f55'],
]
function skinAt(k) {
  const i = Math.max(
      1,
      SKIN.findIndex(s => s[0] >= k),
    ),
    [a, ...p] = SKIN[i - 1],
    [b, ...q] = SKIN[i],
    f = (k - a) / (b - a)
  return p.map((c, j) => mixHex(c, q[j], f))
}
let made = 0

/** {el, set(0..1), look(x, y) from -1 to 1, start(kind: 'joy'|'hurt'), step(dt)}. Call step only while it should be alive. */
export function createFace(value = 70, cls = '') {
  const id = 'face' + ++made,
    el = svg('svg', {viewBox: '0 0 100 100', class: 'dw-face ' + cls, 'aria-hidden': 'true'})
  // From the back: shadow, feeler, bead with a rim of three rings, light from below, cheeks, gloss, eyes, mouth.
  el.innerHTML = `<defs><radialGradient id="${id}" cx=".36" cy=".26" r=".86"><stop offset="0"/><stop offset=".42"/><stop offset=".8"/><stop offset="1"/></radialGradient><radialGradient id="${id}t" cx=".36" cy=".3" r=".8"><stop offset="0"/><stop offset=".5"/><stop offset="1"/></radialGradient><radialGradient id="${id}s"><stop offset=".7" stop-color="#06122e" stop-opacity=".42"/><stop offset="1" stop-color="#06122e" stop-opacity="0"/></radialGradient><linearGradient id="${id}g" x2=".3" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient></defs>
<circle class="cast" cx="51.5" cy="62" r="45" fill="url(#${id}s)"/><path class="feeler" fill="none" stroke-width="6" stroke-linecap="round"/><path class="vein" fill="none" stroke-width="2.4" stroke-linecap="round"/><circle class="tip" r="6.8" fill="url(#${id}t)" stroke-width="1.8"/>
<path class="jelly" fill="url(#${id})" stroke-width="5.4"/><path class="bevel" fill="none" stroke-width="1.7"/><ellipse class="belly" cx="51" cy="80" rx="21" ry="7" fill="#fff" fill-opacity=".2"/><path class="sheen" fill="url(#${id}g)"/>
<g class="cheeks" fill="#ff5a3c" fill-opacity=".2"><ellipse cx="25.5" cy="66" rx="5" ry="3.6"/><ellipse cx="74.5" cy="66" rx="5" ry="3.6"/></g>
<g class="eyes"><ellipse class="e0" fill="#fff"/><ellipse class="e1" fill="#fff"/><circle class="p0" fill="#0b1638"/><circle class="p1" fill="#0b1638"/><circle class="g0" fill="#fff"/><circle class="g1" fill="#fff"/></g>
<path class="lid0" fill="none" stroke-width="2.8" stroke-linecap="round"/><path class="lid1" fill="none" stroke-width="2.8" stroke-linecap="round"/><path class="mouth" stroke="#3b1220" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/>`
  const q = Object.fromEntries(
      'feeler vein tip jelly bevel sheen e0 e1 p0 p1 g0 g1 lid0 lid1 mouth'.split(' ').map(c => [c, el.querySelector('.' + c)]),
    ),
    stops = el.querySelectorAll('stop'),
    mood = new Spring(value / 100, 'settle'),
    squash = new Spring(0, 'pop'),
    gx = new Spring(0, 'open'),
    gy = new Spring(0, 'open')
  let t = made * 1.7,
    blink = 2,
    painted = null
  const put = (e, o) => {
    for (const k in o) e.setAttribute(k, typeof o[k] === 'number' ? o[k].toFixed(1) : o[k])
  }
  function paint() {
    const m = Math.min(1, Math.max(0, mood.at)),
      s = squash.at,
      breath = Math.sin(t * 2.1) * 0.012,
      sag = (0.5 - m) * 0.1, // unhappy jelly slumps
      sx = 1 + s * 0.5 + breath + sag,
      sy = 1 - s * 0.5 - breath - sag * 0.8,
      top = 58 - 33 * sy
    const P = Array.from({length: N}, (_, i) => {
      const a = (i / N) * Math.PI * 2,
        c = Math.cos(a),
        n = Math.sin(a),
        wob = 1 + Math.sin(a * 3 + t * 1.4) * 0.014 + (n > 0 ? 0.05 * n : 0)
      return [50 + c * 37 * sx * wob, 58 + n * (n > 0 ? 31 : 33) * sy * wob]
    })
    const d = smooth(P)
    q.jelly.setAttribute('d', d)
    q.bevel.setAttribute('d', d)
    const [body, light, edge] = skinAt(m)
    if (painted !== body) {
      painted = body
      const deep = mixHex(body, edge, 0.5)
      ;[light, mixHex(body, light, 0.25), body, deep, light, body, edge].forEach((c, i) => stops[i].setAttribute('stop-color', c))
      for (const e of [q.jelly, q.feeler, q.tip]) e.setAttribute('stroke', edge)
      for (const e of [q.bevel, q.vein]) e.setAttribute('stroke', mixHex(body, light, 0.35))
      for (const e of [q.lid0, q.lid1]) e.setAttribute('stroke', mixHex(edge, '#3a1010', 0.35))
    }
    const sway = Math.sin(t * 1.6) * 3 - s * 26,
      fx = 57 + sway + (1 - m) * 9,
      fy = top - 14 + (1 - m) * 9
    const stalk = `M52 ${(top + 2).toFixed(1)}Q53 ${(top - 9).toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)}`
    q.feeler.setAttribute('d', stalk)
    q.vein.setAttribute('d', stalk)
    put(q.tip, {cx: fx + 2, cy: fy - 1})
    q.sheen.setAttribute(
      'd',
      `M20.5 ${top + 25}C21.5 ${top + 12} 32 ${top + 5} 46 ${top + 4.5}C51 ${top + 4.5} 51 ${top + 8} 46 ${top + 8.5}C35 ${top + 10} 28 ${top + 15} 25 ${top + 25}C24 ${top + 29} 20.5 ${top + 29} 20.5 ${top + 25}Z`,
    )
    const shut = blink < 0.11 ? 0.12 : 1,
      wide = 1 + Math.max(0, m - 0.8) * 0.6 + Math.max(0, 0.25 - m) * 0.5,
      ey = 53 + sag * 30 + gy.at * 2
    for (const [i, x, r] of [[0, 37.5, 11.2], [1, 63, 10.2]]) {
      const X = x + gx.at * 3
      put(q['e' + i], {cx: X, cy: ey, rx: r * wide, ry: r * wide * 1.12 * shut})
      put(q['p' + i], {cx: X + gx.at * 3.2, cy: ey + gy.at * 3 + 1, r: shut < 1 ? 0 : r * 0.55})
      put(q['g' + i], {cx: X + gx.at * 3.2 - r * 0.2, cy: ey + gy.at * 3 - r * 0.22, r: shut < 1 ? 0 : r * 0.23})
      // Brows: raised when glad, drawn together when cross.
      const b = (0.42 - m) * 15,
        y = ey - r * 1.12 * wide - 3.5 + Math.max(0, b) * 0.5,
        d = i ? -1 : 1
      q['lid' + i].setAttribute(
        'd',
        `M${(X - r * d).toFixed(1)} ${(y - b * 0.55).toFixed(1)}Q${X.toFixed(1)} ${(y - 3.2 + Math.max(0, b) * 0.4).toFixed(1)} ${(X + r * d).toFixed(1)} ${(y + b * 0.55).toFixed(1)}`,
      )
      q['lid' + i].style.opacity = Math.min(1, Math.abs(m - 0.55) * 5)
    }
    // A glad mouth is easy to see from the middle on; only around 42 is it straight.
    const glad = m - 0.42,
      c = 21 * Math.sign(glad) * Math.abs(glad) ** 0.65,
      w = 12.5 + Math.abs(glad) * 12,
      my = 72 - c * 0.2,
      open = m > 0.48 ? Math.min(4.5, (m - 0.48) * 100) + Math.max(0, m - 0.53) * 24 : m < 0.2 ? (0.2 - m) * 30 : 0
    q.mouth.setAttribute(
      'd',
      `M${(50 - w).toFixed(1)} ${(my - c * 0.3).toFixed(1)}Q50 ${(my + c).toFixed(1)} ${(50 + w).toFixed(1)} ${(my - c * 0.3).toFixed(1)}${open ? `Q50 ${(my + c + (m > 0.5 ? open : -open)).toFixed(1)} ${(50 - w).toFixed(1)} ${(my - c * 0.3).toFixed(1)}Z` : ''}`,
    )
    q.mouth.setAttribute('fill', open ? '#8e1f2c' : 'none')
  }
  const face = {
    el,
    set(v, now) {
      mood.to = v / 100
      if (now) mood.jump(v / 100)
    },
    look(x, y) {
      gx.to = x
      gy.to = y
    },
    start(kind) {
      squash.v += kind === 'hurt' ? 7 : -5
      if (kind === 'hurt') blink = 0.1
    },
    step(dt) {
      t += dt
      blink -= dt
      if (blink < 0) blink = 1.6 + ((t * 7.3) % 3.4)
      for (const v of [mood, squash, gx, gy]) v.step(dt)
      paint()
    },
  }
  paint()
  return face
}
