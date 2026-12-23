// The creature that lives in the score: a bead of jelly with two eyes that do not match. It is how the park feels about you.
// The same face, smaller, says how a guest feels at the curb.
import {svg} from './skin.mjs'
import {smooth} from './shapes.mjs'
import {mixHex} from './mix.mjs'
import {Spring} from './motion.mjs'

const N = 24
// from furious to delighted: body, belly
const SKIN = [[0, '#f2503f', '#ffb199'], [0.35, '#ff9447', '#ffe0a8'], [0.62, '#ffd24a', '#fffbd0'], [1, '#4fdc9d', '#e6ffd9']]
function skinAt(k) {
  const i = Math.max(
      1,
      SKIN.findIndex(s => s[0] >= k),
    ),
    [a, p, q] = SKIN[i - 1],
    [b, r, s] = SKIN[i],
    f = (k - a) / (b - a)
  return [mixHex(p, r, f), mixHex(q, s, f)]
}
let made = 0

/** {el, set(0..1), look(x, y) from -1 to 1, start(kind: 'joy'|'hurt'), step(dt)}. Call step only while it should be alive. */
export function createFace(value = 70, cls = '') {
  const id = 'face' + ++made,
    el = svg('svg', {viewBox: '0 0 100 100', class: 'dw-face ' + cls, 'aria-hidden': 'true'})
  el.innerHTML = `<defs><radialGradient id="${id}" cx=".42" cy=".95" r=".95"><stop offset="0"/><stop offset=".48"/><stop offset="1"/></radialGradient></defs>
<path class="feeler" fill="none" stroke-width="4.5" stroke-linecap="round"/><circle class="tip" r="5.5"/><path class="jelly" fill="url(#${id})" stroke-width="2.6"/><path class="sheen" fill="#fff" fill-opacity=".72"/>
<g class="eyes"><ellipse class="e0" fill="#fff"/><ellipse class="e1" fill="#fff"/><circle class="p0" fill="#1c1430"/><circle class="p1" fill="#1c1430"/><circle class="g0" fill="#fff"/><circle class="g1" fill="#fff"/></g>
<path class="lid0" fill="none" stroke-width="3.4" stroke-linecap="round"/><path class="lid1" fill="none" stroke-width="3.4" stroke-linecap="round"/><path class="mouth" fill="#4a1030" stroke="#1c1430" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`
  const q = Object.fromEntries(
      ['feeler', 'tip', 'jelly', 'sheen', 'e0', 'e1', 'p0', 'p1', 'g0', 'g1', 'lid0', 'lid1', 'mouth'].map(c => [
        c,
        el.querySelector('.' + c),
      ]),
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
    q.jelly.setAttribute('d', smooth(P))
    const [body, belly] = skinAt(m),
      edge = mixHex(body, '#3a1030', 0.42)
    if (painted !== body) {
      painted = body
      stops[0].setAttribute('stop-color', belly)
      stops[1].setAttribute('stop-color', body)
      stops[2].setAttribute('stop-color', mixHex(body, '#ffffff', 0.28))
      q.jelly.setAttribute('stroke', edge)
      for (const e of [q.feeler, q.lid0, q.lid1]) e.setAttribute('stroke', edge)
      put(q.tip, {fill: mixHex(body, '#ffffff', 0.45), stroke: edge, 'stroke-width': 2.2})
    }
    const sway = Math.sin(t * 1.6) * 3 - s * 26,
      fx = 57 + sway + (1 - m) * 9,
      fy = top - 14 + (1 - m) * 9
    q.feeler.setAttribute('d', `M52 ${(top + 2).toFixed(1)}Q53 ${(top - 9).toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)}`)
    put(q.tip, {cx: fx + 2, cy: fy - 1})
    q.sheen.setAttribute(
      'd',
      `M24 ${top + 24}C25 ${top + 11} 34 ${top + 5} 45 ${top + 5}C37 ${top + 9} 30 ${top + 14} 28 ${top + 25}C27 ${top + 29} 24 ${top + 29} 24 ${top + 24}Z`,
    )
    const shut = blink < 0.11 ? 0.12 : 1,
      wide = 1 + Math.max(0, m - 0.8) * 0.6 + Math.max(0, 0.25 - m) * 0.5,
      ey = 53 + sag * 30 + gy.at * 2
    for (const [i, x, r] of [[0, 37, 10.5], [1, 63, 8.2]]) {
      const X = x + gx.at * 3
      put(q['e' + i], {cx: X, cy: ey, rx: r * wide, ry: r * wide * 1.12 * shut})
      put(q['p' + i], {cx: X + gx.at * 3.2, cy: ey + gy.at * 3 + 1, r: shut < 1 ? 0 : r * 0.56})
      put(q['g' + i], {cx: X + gx.at * 3.2 - r * 0.2, cy: ey + gy.at * 3 - r * 0.2, r: shut < 1 ? 0 : r * 0.2})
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
    const c = (m - 0.45) * 21,
      w = 11 + Math.abs(m - 0.45) * 13,
      my = 74 - c * 0.2,
      open = m > 0.72 ? (m - 0.72) * 34 : m < 0.2 ? (0.2 - m) * 30 : 0
    q.mouth.setAttribute(
      'd',
      `M${(50 - w).toFixed(1)} ${(my - c * 0.3).toFixed(1)}Q50 ${(my + c).toFixed(1)} ${(50 + w).toFixed(1)} ${(my - c * 0.3).toFixed(1)}${open ? `Q50 ${(my + c + (m > 0.5 ? open : -open)).toFixed(1)} ${(50 - w).toFixed(1)} ${(my - c * 0.3).toFixed(1)}Z` : ''}`,
    )
    q.mouth.setAttribute('fill', open ? '#5a1238' : 'none')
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
