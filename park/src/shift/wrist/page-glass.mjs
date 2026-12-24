// The great pane of a page, painted once for its size: a thick wet wall that catches every color, a vine along its top that the tabs grow from,
// and light that has run down and pooled along the bottom. Everything here is drawn; nothing is redrawn while it stands still.
import {mixHex} from './mix.mjs'

// line: the outer edge. hot: its brightest. haze: what soaks into the glass from the wall. pool: the water under the wave of light, gold: its glow.
const LOOKS = {
  noon: {line: '#1fa9cc', hot: '#f2feff', haze: '#8fb4f2', cyan: '#7feaff', pink: '#c3c6ff', lilac: '#9cc0ff', pool: '#63cfe9', gold: '#6ff0ff', core: '#ffffff', vine: '#22a8c9', sap: '#86e4f4'},
  gold: {line: '#ff8a4a', hot: '#fff0d2', haze: '#b98ae0', cyan: '#9fe9ff', pink: '#ff9fce', lilac: '#c9a2f2', pool: '#ea8a66', gold: '#ffc450', core: '#fff8d0', vine: '#e0733c', sap: '#ffb78c'},
  dusk: {line: '#ff8fb4', hot: '#ffe9f4', haze: '#8f6df0', cyan: '#8fd8ff', pink: '#ff94d0', lilac: '#b795ff', pool: '#a84f86', gold: '#ff9c7a', core: '#fff3d6', vine: '#e0679a', sap: '#ffb3cf'},
  night: {line: '#43cfe2', hot: '#e6feff', haze: '#5b6ee6', cyan: '#8ff4ff', pink: '#b79dff', lilac: '#8f9bff', pool: '#1c7f9e', gold: '#4fe9f2', core: '#e9ffff', vine: '#239bb8', sap: '#7fe3ee'},
}
const channel = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
/** The colors between the hours, found from the edge that the hour gives the glass. */
function look(rim, night) {
  const red = channel(rim, 0),
    [p, q, k] = night ? [LOOKS.night, LOOKS.dusk, (red - 0x52) / (0xff - 0x52)] : [LOOKS.noon, LOOKS.gold, (red - 0x25) / (0xe5 - 0x25)],
    f = Math.min(1, Math.max(0, k))
  return Object.fromEntries(Object.keys(p).map(n => [n, mixHex(p[n], q[n], f)]))
}
const fade = (hex, a) =>
  hex +
  Math.round(255 * Math.min(1, Math.max(0, a)))
    .toString(16)
    .padStart(2, '0')
const {sin, cos, PI, min, max, hypot, round} = Math
const TURN = PI * 2

/** Colors that run round the pane, from its upper left corner; an old browser runs them across. */
const conic = (g, w, h) => g.createConicGradient?.(-PI * 0.75, w / 2, h / 2) || g.createLinearGradient(0, 0, w, h)

/** The edge of the pane as points, clockwise from the left end of its top, with the way inward at each. at(side, k) finds the index. */
function edge(w, h, u, vine) {
  const R = min(62 * u, h * 0.2),
    P = [],
    part = {},
    step = 5 * u
  const line = (name, x0, y0, x1, y1) => {
    const n = max(2, round(hypot(x1 - x0, y1 - y0) / step)),
      from = P.length
    for (let i = 0; i < n; i++) P.push([x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n])
    part[name] = [from, P.length]
  }
  const bend = (name, cx, cy, a0) => {
    const from = P.length
    for (let i = 0; i < 18; i++) {
      const a = a0 + (i / 18) * (PI / 2)
      P.push([cx + cos(a) * R, cy + sin(a) * R])
    }
    part[name] = [from, P.length]
  }
  line('top', R, 0, w - R, 0)
  bend('tr', w - R, R, -PI / 2)
  line('right', w, R, w, h - R)
  bend('br', w - R, h - R, 0)
  line('bottom', w - R, h, R, h)
  bend('bl', R, h - R, PI / 2)
  line('left', 0, h - R, 0, R)
  bend('tl', R, R, PI)
  // The rectangle is bent as a whole: a wave along the top, both sides drawn in a little, hardly anything below.
  const sway = u * (vine ? 1 : 0.5)
  const Q = P.map(([x, y]) => {
    const i = x / w,
      j = y / h
    return [
      x + u * 7 * sin(PI * j) ** 2 * (1 - i) - u * 12 * sin(PI * j) ** 2 * i + u * 2.5 * sin(TURN * 1.5 * j) * (1 - 2 * i),
      y - sway * (4 * sin(PI * i) + 3.6 * sin(TURN * 2.3 * i + 0.6)) * (1 - j) + u * 1.8 * sin(TURN * 2.2 * i + 1) * j,
    ]
  })
  const n = Q.length,
    inward = Q.map((_, i) => {
      const a = Q[(i + n - 2) % n],
        b = Q[(i + 2) % n],
        d = hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]
    })
  return {Q, inward, n, at: (side, k) => part[side][0] + (part[side][1] - part[side][0]) * k}
}
/** Through all points, softly. */
function trace(g, P, closed) {
  const n = P.length
  if (closed) {
    const m = [(P[n - 1][0] + P[0][0]) / 2, (P[n - 1][1] + P[0][1]) / 2]
    g.moveTo(...m)
    for (let i = 0; i < n; i++) {
      const b = P[(i + 1) % n]
      g.quadraticCurveTo(...P[i], (P[i][0] + b[0]) / 2, (P[i][1] + b[1]) / 2)
    }
    g.closePath()
  } else {
    g.moveTo(...P[0])
    for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2)
    g.lineTo(...P[n - 1])
  }
}

function paint(g, {w, h, u, ratio, vineY, buds, body, L, night, strong}) {
  const E = edge(w, h, u, buds.length > 0),
    {Q, inward, n, at} = E,
    wall = i => u * (9 + 2.4 * sin((i / n) * TURN * 3 + 1) + 1.4 * sin((i / n) * TURN * 7)),
    inside = d => Q.map(([x, y], i) => [x + inward[i][0] * d(i), y + inward[i][1] * d(i)]),
    path = (P, closed = true) => {
      const p = new Path2D()
      trace(p, P, closed)
      return p
    },
    outer = path(Q),
    inner = path(inside(wall))
  /** Only the soft light around something, not the thing itself: it is drawn far outside and its shadow falls here. */
  const glow = (color, blur, draw, dx = 0, dy = 0) => {
    const far = 6000
    g.save()
    g.shadowColor = color
    g.shadowBlur = blur * u * ratio
    g.shadowOffsetX = (far + dx * u) * ratio
    g.shadowOffsetY = dy * u * ratio
    g.translate(-far, 0)
    g.fillStyle = g.strokeStyle = '#000'
    draw()
    g.restore()
  }
  const spot = (x, y, rx, ry, stops) => {
    g.save()
    g.translate(x, y)
    g.scale(1, ry / rx)
    const s = g.createRadialGradient(0, 0, 0, 0, 0, rx)
    stops.forEach(([k, c]) => s.addColorStop(k, c))
    g.fillStyle = s
    g.fillRect(-rx, -rx, rx * 2, rx * 2)
    g.restore()
  }
  /** A brush of light that follows the wall, from one index to another, thin at both ends. */
  const streak = (a, b, deep, thick, color, soft = 0) => {
    const m = 30,
      one = [],
      two = []
    if (b < a) b += n
    for (let i = 0; i <= m; i++) {
      const f = a + ((b - a) * i) / m,
        j = Math.floor(f) % n,
        k = f % 1,
        q = (j + 1) % n,
        x = Q[j][0] + (Q[q][0] - Q[j][0]) * k,
        y = Q[j][1] + (Q[q][1] - Q[j][1]) * k,
        [nx, ny] = inward[j],
        t = (thick * u * sin((PI * i) / m) ** 0.8) / 2
      one.push([x + nx * (deep * u - t), y + ny * (deep * u - t)])
      two.unshift([x + nx * (deep * u + t), y + ny * (deep * u + t)])
    }
    const p = path([...one, ...two])
    if (soft) glow(color, soft, () => g.fill(p))
    g.fillStyle = color
    g.fill(p)
  }

  // It hangs in front of the evening: a dark shadow, and the light of its own edge.
  glow(fade(body.deep, 0.62), 46, () => g.fill(outer), 4, 16)
  if (!strong) {
    glow(fade(L.line, night ? 0.5 : 0.7), 24, () => g.fill(outer))
    glow(fade(L.sap, 0.6), 7, () => g.fill(outer))
  }
  const down = g.createLinearGradient(0, 0, w * 0.06, h)
  down.addColorStop(0, strong ? body.b : mixHex(body.b, L.lilac, night ? 0.16 : 0.42))
  down.addColorStop(0.13, strong ? body.b : mixHex(mixHex(body.a, body.b, night ? 0.35 : 0.6), L.lilac, 0.12))
  down.addColorStop(0.5, night ? body.b : mixHex(body.b, L.pink, 0.12))
  down.addColorStop(1, mixHex(body.b, body.c, night ? 0.3 : 0.5))
  g.fillStyle = down
  g.fill(outer)
  const vine = () => drawVine(g, {w, h, u, Q, E, L, buds, vineY, glow, path, strong})
  if (strong) {
    g.strokeStyle = body.rim
    g.lineWidth = 3 * u
    g.stroke(outer)
    return vine()
  }

  g.save()
  g.clip(outer)
  // The wall's color soaks inward and the middle stays clean, where people read.
  const soak = (color, thick, blur) =>
    glow(color, blur, () => {
      g.lineWidth = thick * u
      g.stroke(outer)
    })
  soak(fade(L.haze, night ? 0.5 : 0.42), 26, 44)
  soak(fade(L.pink, night ? 0.32 : 0.4), 16, 18)
  // Light gathers at the bottom.
  spot(w * 0.52, h * 1.02, w * 0.42, h * 0.3, [[0, fade(L.gold, night ? 0.3 : 0.5)], [0.45, fade(L.gold, night ? 0.14 : 0.17)], [1, fade(L.gold, 0)]])

  // ---- the pool: two waves of light over warmer water ----
  const wave = (points, drop = 0) =>
      Array.from({length: 60}, (_, i) => {
        const k = i / 59,
          x = points[0][0] + (points.at(-1)[0] - points[0][0]) * k
        let j = 1
        while (j < points.length - 1 && points[j][0] < x) j++
        const [x0, y0] = points[j - 1],
          [x1, y1] = points[j],
          f = (x - x0) / (x1 - x0),
          e = f * f * (3 - 2 * f)
        return [x * w, h - (y0 + (y1 - y0) * e) * u + drop]
      }),
    A = [[0.17, 9], [0.335, 40], [0.475, 15], [0.6, 40], [0.76, 24], [0.9, 38], [0.99, 22]],
    B = [[0.24, 16], [0.4, 60], [0.54, 32], [0.66, 14], [0.82, 38], [0.99, 18]]
  const front = wave(A),
    back = wave(B)
  const water = new Path2D()
  trace(water, front)
  water.lineTo(w + 40, h - 80 * u)
  water.lineTo(w + 40, h + 40)
  water.lineTo(0, h + 40)
  water.lineTo(0, h - 5 * u)
  water.closePath()
  const deep = g.createLinearGradient(0, h - 46 * u, 0, h)
  deep.addColorStop(0, fade(L.pool, night ? 0.5 : 0.56))
  deep.addColorStop(1, fade(L.pool, night ? 0.85 : 0.86))
  g.fillStyle = deep
  g.fill(water)
  const ribbon = (P, thick, strength) => {
    const p = path(P, false),
      s = g.createLinearGradient(P[0][0], 0, P.at(-1)[0], 0)
    ;[[0, 0], [0.12, 0.7], [0.3, 0.95], [0.42, 1], [0.6, 0.7], [0.75, 1], [0.9, 0.6], [1, 0.1]].forEach(([k, v]) => s.addColorStop(k, fade(L.core, v * strength)))
    g.lineCap = 'round'
    for (const [color, blur, t] of [[L.gold, 12, 5], [L.gold, 4, 2.6]])
      glow(fade(color, strength), blur, () => {
        g.lineWidth = t * thick * u
        g.stroke(p)
      })
    g.strokeStyle = s
    g.lineWidth = 2 * thick * u
    g.stroke(p)
  }
  ribbon(back, 0.7, 0.5)
  ribbon(front, 1, 0.95)
  // Where the wave dips it gathers the sun.
  const yAt = (P, k) => P[round((k * w - P[0][0]) / ((P.at(-1)[0] - P[0][0]) / 59))]?.[1] ?? h
  const sun = (x, y, s, up) => {
    const lay = (a, b, stops) => spot(x, y, ...(up ? [b, a] : [a, b]).map(v => v * s * u), stops)
    lay(92, 44, [[0, fade(L.gold, 1)], [0.22, fade(L.gold, 0.66)], [0.55, fade(L.gold, 0.2)], [1, fade(L.gold, 0)]])
    lay(46, 7, [[0, fade(L.core, 1)], [0.3, fade(L.core, 0.75)], [1, fade(L.core, 0)]])
    lay(15, 7.5, [[0, '#ffffff'], [0.45, '#ffffffe0'], [1, '#ffffff00']])
  }
  sun(w * 0.395, h - 9 * u, 1.25)
  sun(w * 0.475, yAt(front, 0.475), 0.55)
  sun(w * 0.235, h - 7 * u, 0.85)
  sun(w * 0.695, yAt(front, 0.7), 0.85)
  sun(w * 0.655, h - 7 * u, 0.7)
  sun(w * 0.565, yAt(back, 0.565), 0.5)

  // ---- the wall itself ----
  const around = conic(g, w, h),
    C = [L.lilac, L.cyan, L.lilac, L.pink, L.sap, L.cyan, L.pink, L.lilac, L.cyan, L.lilac, L.pink, L.sap, L.sap, L.pink, L.cyan, L.lilac, L.pink, L.sap, L.lilac]
  C.forEach((c, i) => around.addColorStop(i / (C.length - 1), fade(c, night ? 0.4 : 0.46)))
  const band = new Path2D()
  band.addPath(outer)
  band.addPath(inner)
  g.fillStyle = around
  g.fill(band, 'evenodd')
  // its inner line: white, now stronger, now gone
  const thread = conic(g, w, h)
  for (let i = 0; i <= 24; i++) thread.addColorStop(i / 24, fade('#ffffff', i % 24 ? 0.5 + 0.42 * sin(i * 1.9) : 0.5))
  glow('#ffffff88', 5, () => {
    g.lineWidth = 2 * u
    g.stroke(inner)
  })
  g.strokeStyle = thread
  g.lineWidth = 1.5 * u
  g.stroke(inner)
  // Reflections lie in the corners and run along the sides.
  const lit = (a, b, d, t, c, s) => streak(a, b, d, t, c, s)
  lit(at('left', 0.93), at('tl', 0.9), 11, 8, fade(L.cyan, 0.5), 5)
  lit(at('tl', 0.05), at('tl', 0.8), 9, 4.5, '#ffffffee', 5)
  lit(at('left', 0.76), at('left', 0.97), 6, 3, fade(L.sap, 0.9), 5)
  lit(at('tr', 0.1), at('right', 0.05), 13, 7, fade(L.pink, 0.75), 5)
  lit(at('tr', 0.25), at('tr', 0.9), 10, 4, '#ffffffee', 5)
  lit(at('right', 0.03), at('right', 0.2), 6, 3, fade(L.sap, 0.9), 5)
  lit(at('br', 0.15), at('br', 1.1), 12, 6, fade(L.cyan, 0.6), 5)
  lit(at('br', 0.35), at('br', 1.0), 11, 5, '#ffffffee', 5)
  lit(at('bottom', 0.97), at('left', 0.03), 12, 6, fade(L.hot, 0.7), 6)
  lit(at('bl', 0.1), at('bl', 0.75), 10, 5, '#ffffffe8', 5)
  lit(at('right', 0.26), at('right', 0.5), 9, 3, fade(L.cyan, 0.5), 4)
  lit(at('right', 0.3), at('right', 0.62), 4, 2.6, '#ffffffc0', 5)
  lit(at('right', 0.55), at('right', 0.88), 7, 4, fade(L.lilac, 0.9), 4)
  lit(at('left', 0.52), at('left', 0.72), 8, 5, fade(L.core, 0.95), 7)
  lit(at('left', 0.18), at('left', 0.44), 7, 4, fade(L.pink, 0.9), 4)
  // a second, thin reflection further in
  lit(at('tr', 0), at('right', 0.02), 27, 2.2, '#ffffffa0', 0)
  lit(at('right', 0.55), at('right', 0.98), 21, 1.6, '#ffffff70', 0)
  lit(at('top', 0.66), at('top', 0.84), 30, 1.8, fade(L.hot, 0.6), 3)
  const [bx, by] = Q[round(at('left', 0.62)) % n]
  sun(bx + 5 * u, by, 0.6, true)
  const [cx, cy] = Q[round(at('left', 0.3)) % n]
  sun(cx + 5 * u, cy, 0.4, true)
  g.restore()

  // ---- the outer edge ----
  const rim = conic(g, w, h),
    D = [L.hot, L.hot, L.sap, L.hot, L.sap, L.hot, L.pink, L.hot, L.hot, L.sap, L.hot, L.gold, L.hot, L.sap, L.hot, L.hot, L.pink, L.hot]
  D.forEach((c, i) => rim.addColorStop(i / (D.length - 1), c))
  g.strokeStyle = L.line
  g.lineWidth = 3.8 * u
  g.stroke(outer)
  g.strokeStyle = rim
  g.lineWidth = 1.4 * u
  g.stroke(outer)
  // where the sun catches the edge it burns
  for (const [side, k, s] of [['left', 0.62, 1], ['left', 0.3, 0.7], ['left', 0.86, 0.6], ['right', 0.14, 0.8], ['right', 0.48, 0.6], ['right', 0.78, 0.8], ['bottom', 0.18, 0.7], ['bottom', 0.4, 0.9], ['bottom', 0.62, 0.8], ['bottom', 0.86, 0.9]]) {
    const i = round(at(side, k)) % n,
      up = side === 'bottom',
      r = 30 * s * u,
      f = 3.6 * s * u
    spot(...Q[i], up ? r : f, up ? f : r, [[0, fade(L.core, 1)], [0.3, fade(L.gold, 0.85)], [1, fade(L.gold, 0)]])
  }
  // and inside it a second line, of the same gold, close to the first
  g.save()
  g.clip(outer)
  g.strokeStyle = fade(L.gold, 0.75)
  g.lineWidth = 1.3 * u
  g.stroke(path(inside(i => u * (3.6 + 1.2 * sin((i / n) * TURN * 5)))))
  g.restore()
  for (const [side, k, d, r] of [['tl', 0.05, 24, 9], ['tr', 0.02, 24, 4], ['tr', 0.55, 20, 4], ['tr', 0.98, 21, 5], ['right', 0.66, 26, 5.5], ['right', 0.86, 13, 5.5], ['left', 0.05, 15, 7], ['bl', 0.62, 24, 3], ['tl', 0.5, 27, 2.4]]) {
    const i = round(at(side, k)) % n
    pearl(g, Q[i][0] + inward[i][0] * d * u, Q[i][1] + inward[i][1] * d * u, r * u)
  }
  vine()
}
/** A bubble that sits in the glass. */
function pearl(g, x, y, r) {
  const s = g.createRadialGradient(x - r * 0.2, y - r * 0.25, r * 0.1, x, y, r)
  s.addColorStop(0, '#ffffff10')
  s.addColorStop(0.7, '#ffffff30')
  s.addColorStop(0.93, '#ffffffd0')
  s.addColorStop(1, '#ffffff70')
  g.fillStyle = s
  g.beginPath()
  g.arc(x, y, r, 0, TURN)
  g.fill()
  g.strokeStyle = '#5a2a6c30'
  g.lineWidth = max(0.5, r * 0.08)
  g.stroke()
  if (r < 3) return
  g.strokeStyle = '#ffffff'
  g.lineCap = 'round'
  g.lineWidth = r * 0.24
  g.beginPath()
  g.arc(x, y, r * 0.62, PI * 1.05, PI * 1.5)
  g.stroke()
}
/** A tube of sap along the top. Its two ends run free, and a drop hangs at each. Where a tab grows, it swells into a bead. */
function drawVine(g, {w, u, Q, E, L, buds, vineY, glow, path, strong}) {
  if (!buds.length) return
  const a = round(E.at('top', 0.01)),
    b = round(E.at('top', 0.985)),
    top = []
  for (let i = a; i <= b; i++) top.push([Q[i][0], Q[i][1] - 2 * u])
  const y0 = top[0][1],
    y1 = top.at(-1)[1],
    P = [[-14 * u, y0 - 1 * u], [-9 * u, y0 + 3 * u], [0, y0 + 4 * u], [16 * u, y0 + 2 * u], [34 * u, y0 - 0.6 * u], ...top.slice(2, -2), [w - 34 * u, y1 + 1 * u], [w - 12 * u, y1 - 1 * u], [w + 4 * u, y1 - 6 * u], [w + 13 * u, y1 - 13 * u]],
    p = path(P, false),
    onVine = x => top.reduce((m, q) => (Math.abs(q[0] - x) < Math.abs(m[0] - x) ? q : m))[1]
  const along = (...stops) => {
    const s = g.createLinearGradient(-14 * u, 0, w + 14 * u, 0)
    stops.forEach(([k, c]) => s.addColorStop(k, c))
    return s
  }
  g.lineCap = 'round'
  // the stems: wide where they leave the bud, thin in the middle
  const stems = new Path2D()
  for (const {x, y, on} of buds) {
    const v = onVine(x),
      s = on ? 1.15 : 1
    stems.moveTo(x - 15 * s * u, y - 1 * u)
    stems.bezierCurveTo(x - 9 * u, y + 1 * u, x - 4.5 * u, y + 3 * u, x - 4.5 * u, (y + v) / 2)
    stems.bezierCurveTo(x - 4.5 * u, v - 5 * u, x - 9 * u, v - 3 * u, x - 19 * u, v - 2 * u)
    stems.lineTo(x + 19 * u, v - 2 * u)
    stems.bezierCurveTo(x + 9 * u, v - 3 * u, x + 4.5 * u, v - 5 * u, x + 4.5 * u, (y + v) / 2)
    stems.bezierCurveTo(x + 4.5 * u, y + 3 * u, x + 9 * u, y + 1 * u, x + 15 * s * u, y - 1 * u)
    stems.closePath()
  }
  if (!strong) {
    glow(fade(L.line, 0.75), 14, () => {
      g.lineWidth = 8 * u
      g.stroke(p)
      g.fill(stems)
    })
  }
  g.strokeStyle = L.vine
  g.lineWidth = 2 * u
  g.stroke(stems)
  g.fillStyle = mixHex(L.sap, L.vine, 0.12)
  g.fill(stems)
  const tube = (thick, color, lift = 0) => {
    g.save()
    g.translate(0, -lift * u)
    g.strokeStyle = color
    g.lineWidth = thick * u
    g.stroke(p)
    g.restore()
  }
  tube(9, along([0, L.vine], [0.6, L.vine], [0.68, fade(L.vine, 0.5)], [0.8, fade(L.vine, 0.6)], [0.88, L.vine], [1, L.vine]))
  tube(6.4, along([0, L.sap], [0.58, L.sap], [0.66, L.cyan], [0.74, L.pink], [0.8, L.lilac], [0.87, L.sap], [1, L.sap]), 0.3)
  if (!strong) {
    tube(3.4, along([0, fade(L.gold, 0.5)], [0.2, fade(L.hot, 0.95)], [0.4, fade(L.hot, 0.5)], [0.6, fade(L.hot, 0.9)], [0.84, fade(L.gold, 0.9)], [1, fade(L.gold, 0.6)]), 1.1)
    tube(1.6, along([0, '#fff'], [0.1, '#ffffff90'], [0.24, '#fff'], [0.36, '#ffffff80'], [0.52, '#fff'], [0.7, '#ffffffd0'], [0.84, '#fff'], [1, '#ffffff90']), 1.9)
    tube(1, along([0, fade(L.hot, 0.9)], [0.3, fade(L.hot, 0.3)], [0.55, fade(L.hot, 0.8)], [1, fade(L.hot, 0.6)]), -2.6)
    const sun = (x, y, s) => {
      const r = 50 * s * u
      g.save()
      g.translate(x, y)
      g.scale(1, 0.24)
      const q = g.createRadialGradient(0, 0, 0, 0, 0, r)
      q.addColorStop(0, '#fff')
      q.addColorStop(0.2, fade(L.core, 0.9))
      q.addColorStop(0.45, fade(L.gold, 0.6))
      q.addColorStop(1, fade(L.gold, 0))
      g.fillStyle = q
      g.fillRect(-r, -r, 2 * r, 2 * r)
      g.restore()
    }
    for (const [k, s] of [[0.17, 0.7], [0.35, 0.8], [0.6, 0.9], [0.86, 1.3]]) sun(w * k, onVine(w * k) + 5 * u, s)
  }
  const drop = (x, y, r) => {
    glow(fade(L.gold, 0.9), 9, () => {
      g.beginPath()
      g.arc(x, y, r * u, 0, TURN)
      g.fill()
    })
    const s = g.createRadialGradient(x - r * 0.35 * u, y - r * 0.4 * u, 0, x, y, r * u)
    s.addColorStop(0, '#ffffff')
    s.addColorStop(0.3, mixHex(L.sap, '#ffffff', 0.6))
    s.addColorStop(0.68, mixHex(L.sap, L.vine, 0.25))
    s.addColorStop(1, L.vine)
    g.fillStyle = s
    g.beginPath()
    g.arc(x, y, r * u, 0, TURN)
    g.fill()
    g.strokeStyle = fade(L.hot, 0.8)
    g.lineWidth = 0.8 * u
    g.beginPath()
    g.arc(x, y, (r - 1.2) * u, PI * 0.1, PI * 0.75)
    g.stroke()
  }
  drop(...P[0], 6)
  drop(...P.at(-1), 6)
  for (const {x, on} of buds) drop(x, onVine(x) + 0.5 * u, on ? 8.4 : 7.6)
}

/**
 * Paints the glass of a page behind `pane` (and the vine under `bar`, its tabs) into `box`, which holds both.
 * It follows the size of the pane, the chosen tab and the colors of the hour by itself. Returns {paint()}.
 */
export function pageGlass(box, pane, bar) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d')
  c.className = 'page-glass'
  c.setAttribute('aria-hidden', 'true')
  box.prepend(c)
  pane.classList.add('painted')
  let was = '',
    asked = 0,
    settled = 0
  const me = {
    paint() {
      const w = pane.offsetWidth,
        h = pane.offsetHeight,
        dew = box.closest('.dew')
      if (!w || !h || !dew || !g) return
      const css = getComputedStyle(dew),
        v = n => css.getPropertyValue(n).trim(),
        u = max(0.62, min(innerWidth / 1280, innerHeight / 720)),
        ratio = min(2, devicePixelRatio || 1),
        x0 = pane.offsetLeft,
        y0 = pane.offsetTop,
        around = 64 * u,
        buds = [...(bar?.querySelectorAll('.dw-tab') || [])].map(b => ({
          x: bar.offsetLeft + b.offsetLeft + b.offsetWidth / 2 - x0,
          y: bar.offsetTop + b.offsetTop + b.offsetHeight - y0 - 2 * u,
          low: b.offsetTop,
          on: b.getAttribute('aria-selected') === 'true',
        })),
        last = max(...buds.map(b => b.low)),
        now = {
          w,
          h,
          u,
          ratio,
          // tabs on an upper row have no stem of their own
          buds: buds.filter(b => b.low > last - 12),
          body: {a: v('--a'), b: v('--b'), c: v('--c'), deep: v('--deep'), rim: v('--rim-b')},
          night: dew.classList.contains('dw-night'),
          strong: dew.classList.contains('dw-strong'),
        },
        key = JSON.stringify([now, x0, y0])
      if (key === was) return
      was = key
      const W = w + around * 2,
        H = h + around * 2
      c.width = round(W * ratio)
      c.height = round(H * ratio)
      c.dataset.x = x0
      Object.assign(c.style, {width: W + 'px', height: H + 'px', left: x0 - around + 'px', top: y0 - around + 'px'})
      g.setTransform(ratio, 0, 0, ratio, around * ratio, around * ratio)
      const L = look(now.body.rim, now.night)
      box.style.setProperty('--gilt', L.line) // tabs and buttons wear the same edge
      box.style.setProperty('--gilt-low', L.gold)
      box.style.setProperty('--gilt-a', L.hot)
      paint(g, {...now, L})
    },
  }
  const soon = () => {
    if (!asked)
      asked = requestAnimationFrame(() => {
        asked = 0
        me.paint()
      })
  }
  if (typeof ResizeObserver !== 'undefined') {
    // While the pane flows to another height the picture is only stretched; it is painted once, when the pane has come to rest.
    const o = new ResizeObserver(() => {
      if (!was) return me.paint()
      const {offsetWidth: w, offsetHeight: h, offsetLeft: x, offsetTop: y} = pane,
        a = round(c.dataset.x - parseFloat(c.style.left))
      Object.assign(c.style, {width: w + a * 2 + 'px', height: h + a * 2 + 'px', left: x - a + 'px', top: y - a + 'px'})
      c.dataset.x = x
      clearTimeout(settled)
      settled = setTimeout(me.paint, 70)
    })
    o.observe(pane)
    if (bar) o.observe(bar)
  }
  requestAnimationFrame(() => {
    const dew = box.closest('.dew')
    if (dew) new MutationObserver(soon).observe(dew, {attributes: true, attributeFilter: ['style', 'class']})
    me.paint()
  })
  bar?.addEventListener('click', soon)
  return me
}
