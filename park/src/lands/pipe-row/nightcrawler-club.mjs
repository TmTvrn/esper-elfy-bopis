// Nightcrawler Club display (products 286-287) outside the Goo Sluice: Mothgoo, a goo creature, on level 0.
// The logo and lettering are cropped runtime images; the creature is rebuilt in code. Pot and pack labels are drawn in code.
import * as T from 'three'
import {V, ctx, cos, sin} from '../../core/scene-context.mjs'
import mgLogo from '../../../assets/logos/mothgoo-logo.png?inline'
import mgWord from '../../../assets/logos/mothgoo-word.png?inline'
import {roundedRectPath} from '../../core/canvas.mjs'
import {F0, E, canvasMat, texture, star, bolt, header} from '../../props/wall-display-kit.mjs'
import {tau} from '../../core/math.mjs'

const PI = Math.PI

// ---- Nightcrawler Club (#286-287, B1 master): the logo and MOTHGOO lettering are cropped runtime PNGs (see build()); the creature is rebuilt
// from the master with the skull and lightning wing marks. The pot and pack labels below stay drawn in code.
// Product labels: a goo pot top and the blister card art.
function ncFace(a, W, H) {
  const g = a.createRadialGradient(W * 0.5, H * 0.46, W * 0.08, W * 0.5, H * 0.5, W * 0.48)
  g.addColorStop(0, '#531ea3')
  g.addColorStop(0.72, '#34156b')
  g.addColorStop(1, '#1e0a42')
  a.fillStyle = g
  a.beginPath()
  a.arc(W / 2, H * 0.5, W * 0.47, 0, tau)
  a.fill()
  a.strokeStyle = '#d4ff3b'
  a.lineWidth = H * 0.022
  a.stroke()
  for (let i = 0; i < 3; i++) {
    star(
      a,
      W * 0.5,
      H * 0.52,
      W * (i === 0 ? 0.41 : i === 1 ? 0.34 : 0.26),
      W * (i === 0 ? 0.29 : i === 1 ? 0.24 : 0.18),
      13,
      PI / 2 + i * 0.11,
    )
    a.fillStyle = i === 0 ? '#591178' : i === 1 ? '#a329cc' : '#df5ff0'
    a.fill()
  }
  a.strokeStyle = '#c2ff2e'
  a.lineWidth = H * 0.028
  a.lineCap = 'round'
  for (const s of [-1, 1]) {
    a.beginPath()
    a.moveTo(W * (0.5 + s * 0.09), H * 0.35)
    a.quadraticCurveTo(W * (0.5 + s * 0.21), H * 0.14, W * (0.5 + s * 0.32), H * 0.14)
    a.stroke()
  }
  a.fillStyle = '#eeff66'
  a.beginPath()
  a.arc(W * 0.8, H * 0.24, H * 0.068, 0, tau)
  a.fill()
  a.fillStyle = '#fffef0'
  a.beginPath()
  a.arc(W * 0.78, H * 0.22, H * 0.022, 0, tau)
  a.fill()
  for (const [dx, dy, r] of [[-0.13, 0.51, 0.076], [0.13, 0.51, 0.076], [0, 0.42, 0.106]]) {
    a.fillStyle = '#1d0730'
    a.beginPath()
    a.arc(W * (0.5 + dx), H * dy, H * (r + 0.016), 0, tau)
    a.fill()
    a.fillStyle = '#e5ff3b'
    a.beginPath()
    a.arc(W * (0.5 + dx), H * dy, H * r, 0, tau)
    a.fill()
    a.fillStyle = '#14101e'
    a.beginPath()
    a.ellipse(W * (0.5 + dx), H * dy, H * r * 0.2, H * r * 0.72, 0, 0, tau)
    a.fill()
    a.fillStyle = '#fffef2'
    a.beginPath()
    a.arc(W * (0.5 + dx) - H * r * 0.34, H * dy - H * r * 0.34, H * r * 0.22, 0, tau)
    a.fill()
  }
  a.fillStyle = '#210838'
  a.fillRect(0, H * 0.76, W, H * 0.24)
  a.strokeStyle = '#9fe81e'
  a.lineWidth = H * 0.014
  a.beginPath()
  a.moveTo(W * 0.08, H * 0.76)
  a.lineTo(W * 0.92, H * 0.76)
  a.stroke()
}

function ncCard(a, W, H) {
  // the master's blister card: plum card, lime keyline, crescent, stars, dripping title, clear moth blister, lime MOTHGOO
  const g = a.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, '#210844')
  g.addColorStop(0.5, '#371066')
  g.addColorStop(1, '#1c0638')
  a.fillStyle = g
  roundedRectPath(a, 0, 0, W, H, H * 0.045)
  a.fill()
  a.strokeStyle = '#c2ff2e'
  a.lineWidth = H * 0.015
  roundedRectPath(a, H * 0.02, H * 0.02, W - H * 0.04, H - H * 0.04, H * 0.035)
  a.stroke()
  a.strokeStyle = 'rgba(232,140,255,.45)'
  a.lineWidth = H * 0.006
  roundedRectPath(a, H * 0.042, H * 0.042, W - H * 0.084, H - H * 0.084, H * 0.024)
  a.stroke()
  a.fillStyle = '#e6ff66'
  for (const [x, y, r] of [
    [0.14, 0.2, 0.02],
    [0.86, 0.18, 0.018],
    [0.82, 0.34, 0.016],
    [0.17, 0.35, 0.015],
    [0.14, 0.83, 0.014],
    [0.86, 0.83, 0.014],
  ])
    (star(a, W * x, H * y, H * r, H * r * 0.32, 4), a.fill())
  // subtle skull dot & lightning micro-emblems at top corners
  a.fillStyle = '#c8ff28'
  a.beginPath()
  a.arc(W * 0.13, H * 0.095, H * 0.018, 0, tau)
  a.fill()
  bolt(a, W * 0.87, H * 0.095, H * 0.046, '#e8ff42', null)
  a.fillStyle = 'rgba(20,6,38,.78)'
  roundedRectPath(a, W * 0.1, H * 0.84, W * 0.8, H * 0.11, H * 0.02)
  a.fill()
  a.strokeStyle = 'rgba(235,215,255,.82)'
  a.lineWidth = H * 0.01
  a.beginPath()
  a.moveTo(W * 0.3, H * 0.3)
  a.bezierCurveTo(W * 0.1, H * 0.3, W * 0.02, H * 0.5, W * 0.06, H * 0.68)
  a.bezierCurveTo(W * 0.1, H * 0.8, W * 0.3, H * 0.82, W * 0.5, H * 0.78)
  a.bezierCurveTo(W * 0.7, H * 0.82, W * 0.9, H * 0.8, W * 0.94, H * 0.68)
  a.bezierCurveTo(W * 0.98, H * 0.5, W * 0.9, H * 0.3, W * 0.7, H * 0.3)
  a.bezierCurveTo(W * 0.6, H * 0.34, W * 0.4, H * 0.34, W * 0.3, H * 0.3)
  a.stroke()
}

// Footprints for the floor trail: crisp paired glowing lime slime rings.
function prints(a, W, H) {
  a.clearRect(0, 0, W, H)
  for (const [x, y, rx, ry] of [[0.3, 0.54, 0.175, 0.31], [0.71, 0.46, 0.155, 0.28]]) {
    a.strokeStyle = 'rgba(162,255,34,.32)'
    a.lineWidth = H * 0.21
    a.beginPath()
    a.ellipse(W * x, H * y, W * rx, H * ry, 0, 0, tau)
    a.stroke()
    a.strokeStyle = '#b8ff1a'
    a.lineWidth = H * 0.115
    a.beginPath()
    a.ellipse(W * x, H * y, W * rx, H * ry, 0, 0, tau)
    a.stroke()
    a.strokeStyle = '#faff96'
    a.lineWidth = H * 0.042
    a.beginPath()
    a.ellipse(W * x, H * y, W * rx, H * ry, 0, 0, tau)
    a.stroke()
  }
}

export function buildNightcrawlerClub(kit) {
  const {box} = ctx
  const {disp, lvl} = kit
  lvl('toys30')
  {
    const G = kit.group
    const d = disp(-28, 34, 'E', F0)
    const ink = '#120820',
      grape = '#5d1c88',
      uv = '#c46aff',
      orchid = '#ef78ff',
      acid = '#c8ff07',
      lemon = '#faff53',
      teal = '#12eab8',
      pearl = '#fffde9',
      gold = '#ff932d'
    const sides = [-1, 1]
    // Local metres (across, up, out). Hand-authored vertex-color gradients and rim highlights
    // batch into 4 shared geometries (+1 draw call for translucent slime glaze).
    const batch = () => ({p: [], c: [], i: []}),
      solid = batch(),
      glass = batch(),
      slime = batch(),
      light = batch(),
      colors = new Map()
    function vertex(b, [x, y, z], c) {
      if (!colors.has(c)) colors.set(c, new T.Color(c))
      const shade = colors.get(c)
      b.c.push(shade.r, shade.g, shade.b)
      return b.p.push(x, y, z) / 3 - 1
    }
    function face(points, c, b = solid) {
      const ids = points.map((p, i) => vertex(b, p, Array.isArray(c) ? c[i] : c))
      for (let i = 2; i < ids.length; i++) b.i.push(ids[0], ids[i - 1], ids[i])
    }
    function join(b, a, r) {
      for (let i = 0; i < a.length; i++) {
        const j = (i + 1) % a.length
        b.i.push(a[i], a[j], r[j], a[i], r[j], r[i])
      }
    }
    const circle = (n, f) => Array.from({length: n}, (_, i) => f(cos((tau * i) / n), sin((tau * i) / n), i))
    const paint = (x, y, z, w, h, c, flat = false, b = light) => {
      const center = vertex(b, [x, y, z], c)
      const ring = circle(12, (u, v) => vertex(b, flat ? [x + w * u, y, z + h * v] : [x + w * u, y + h * v, z], 0))
      for (let i = 0; i < 12; i++) b.i.push(center, ring[i], ring[(i + 1) % 12])
    }
    const flatSpot = (x, y, z, rx, rz, cIn, cOut = cIn, n = 14, b = solid) => {
      const ctr = vertex(b, [x, y, z], cIn)
      const ring = circle(n, (u, v) => vertex(b, [x + rx * u, y, z + rz * v], cOut))
      for (let i = 0; i < n; i++) b.i.push(ctr, ring[i], ring[(i + 1) % n])
    }
    function ring2d(x, y, z, rx, ry, w, cIn, cOut = cIn, flat = false, n = 14, b = solid) {
      const inner = circle(n, (u, v) =>
        vertex(b, flat ? [x + (rx - w) * u, y, z + (ry - w) * v] : [x + (rx - w) * u, y + (ry - w) * v, z], cIn),
      )
      const outer = circle(n, (u, v) => vertex(b, flat ? [x + rx * u, y, z + ry * v] : [x + rx * u, y + ry * v, z], cOut))
      join(b, inner, outer)
    }
    // Rounded faceted cabochons with dark equator, specular band and bright crown.
    function gem(x, y, z, w, h, t, c, edge = ink, n = 7, b = solid) {
      const rim = circle(n, (u, v) => vertex(b, [x + w * u, y + h * v, z], edge))
      const cap = circle(n, (u, v) => vertex(b, [x + w * 0.66 * u, y + h * 0.66 * v, z + t * 0.74], v > 0.65 && u < 0.1 ? pearl : c))
      join(b, rim, cap)
      const top = vertex(b, [x, y, z + t], c),
        back = vertex(b, [x, y, z - t * 0.62], edge)
      for (let i = 0; i < n; i++) b.i.push(cap[i], cap[(i + 1) % n], top, rim[(i + 1) % n], rim[i], back)
    }
    const spot = (x, y, z, w, h, c, n = 7, b = solid) =>
      face(
        circle(n, (u, v) => [x + u * w, y + v * h, z]),
        c,
        b,
      )
    const panel = (x, y, z, w, h, a, bCol = a, b = solid) =>
      face([[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], [a, a, bCol, bCol], b)
    const box = (x, y, z, w, h, t, c) => d.b(x, z, y, w, t, h, c, true)
    const starLamp = (x, y, z, r, c, glowC = '#8c4027') => {
      for (const s of sides)
        face([[x, y + r * s, z], [x - r * 0.19, y, z], [x, y - r * 0.17 * s, z], [x + r * 0.19, y, z]], c)
      face([[x - r, y, z], [x, y + r * 0.19, z], [x + r, y, z], [x, y - r * 0.19, z]], c)
      spot(x, y, z + 0.001, r * 0.14, r * 0.14, pearl, 5)
      paint(x, y, z + 0.002, r * 2.8, r * 2.8, glowC)
    }
    // Swept faceted pipes, ribs, and tensioned slime strands with variable radius.
    function pipe(path, z, r, c, n = 7, b = solid) {
      let prev
      path.forEach(([x, y, m = 1], i) => {
        const p = path[Math.max(0, i - 1)],
          q = path[Math.min(path.length - 1, i + 1)],
          a = Math.atan2(q[1] - p[1], q[0] - p[0])
        const ring = circle(n, (u, v, k) =>
          vertex(b, [x - sin(a) * r * m * u, y + cos(a) * r * m * u, z + r * m * v], Array.isArray(c) ? c[k % c.length] : c),
        )
        if (prev) join(b, prev, ring)
        prev = ring
      })
    }
    const blue = ['#07172f', '#153f65', '#5894bb', '#235474', '#101732', '#3e2852', '#181328', '#161c2b']
    const plum = ['#400d5b', '#9e2dc9', '#ea77d9', '#7e229d', '#351035', '#3c0d47', '#311b3a', '#55265d']
    const brass = ['#5c1b23', '#e8781b', '#fff698', '#f75418', '#972724', '#4b1718', '#451323', '#723528']
    const mag = ['#4a0b68', '#c420e6', '#ff88f6', '#9d1ac9', '#380950', '#6b148f', '#ff5ce6', '#7d18ab']
    function flange(x, y, z, r, ang, col = brass, studs = 6) {
      const dx = cos(ang),
        dy = sin(ang)
      pipe(
        [
          [x - dx * 0.03, y - dy * 0.03, 0.95],
          [x - dx * 0.018, y - dy * 0.018, 1.08],
          [x + dx * 0.018, y + dy * 0.018, 1.08],
          [x + dx * 0.03, y + dy * 0.03, 0.95],
        ],
        z,
        r,
        col,
        10,
      )
      for (let k = 0; k < studs; k++) {
        const a = (tau * k) / studs,
          u = cos(a),
          v = sin(a)
        if (v > -0.22) gem(x - dy * r * 0.96 * u, y + dx * r * 0.96 * u, z + r * 0.96 * v, 0.015, 0.015, 0.013, '#ffd15c', '#5a210c', 5)
      }
    }
    function lathe(x, y, z, profile, n = 9, b = solid) {
      let prev
      for (const [dy, r, c] of profile) {
        const ring = circle(n, (u, v, k) => vertex(b, [x + r * u, y + dy, z + r * v], Array.isArray(c) ? c[k % c.length] : c))
        if (prev) join(b, prev, ring)
        prev = ring
      }
    }
    function petal(x, y, z, X, Y, w, base, mid, tip, lift = 0.84, b = solid) {
      const a = Math.atan2(Y - y, X - x),
        u = w * sin(a),
        v = -w * cos(a)
      const p = [x, y, z],
        q = [X, Y, z + w * 0.22],
        m = [x * 0.49 + X * 0.51, y * 0.49 + Y * 0.51, z + w * lift]
      for (const s of sides) {
        const e = [x * 0.53 + X * 0.47 + s * u, y * 0.53 + Y * 0.47 + s * v, z + w * 0.12]
        face([p, e, m], [base, s < 0 ? base : mid, mid], b)
        face([q, e, m], [tip, s < 0 ? base : mid, mid], b)
        face([p, e, q], [base, base, tip], b)
      }
    }
    function drip(x, y, z, r, h, cTop = '#5b8a04', cMid = acid, cTip = lemon) {
      lathe(
        x,
        y,
        z,
        [
          [0, r * 1.48, cTop],
          [-h * 0.26, r * 0.44, '#93d200'],
          [-h * 0.66, r * 0.52, cMid],
          [-h + r * 0.22, r * 1.04, '#c6ff12'],
          [-h - r * 0.58, r * 0.74, cTip],
          [-h - r * 0.86, 0, cMid],
        ],
        7,
      )
      lathe(
        x,
        y,
        z,
        [[-h * 0.2, r * 0.54, cMid], [-h + r * 0.2, r * 1.16, cTip], [-h - r * 0.62, r * 0.82, pearl], [-h - r * 0.9, 0, cMid]],
        7,
        slime,
      )
      spot(x - r * 0.26, y - h + r * 0.14, z + r * 1.04, r * 0.24, r * 0.38, pearl, 5)
    }
    function bubble(x, y, z, r, c = '#c4ef32', core = '#174f6c') {
      gem(x, y, z, r, r, r * 0.45, core, c, 10, glass)
      const arc = (a, len, radius, thickness, col, b = solid) =>
        pipe(
          Array.from({length: 7}, (_, i) => [
            x + radius * cos(a + (i * len) / 6),
            y + radius * sin(a + (i * len) / 6),
            i === 0 || i === 6 ? 0.16 : 1,
          ]),
          z + 0.27 * r,
          thickness,
          col,
          4,
          b,
        )
      arc(3.15, 2.85, r * 0.95, r * 0.04, c)
      arc(0.32, 2.35, r * 0.95, r * 0.032, '#5ce2f0')
      arc(1.62, 0.92, r * 0.78, r * 0.062, '#e8fffd')
      arc(4.2, 1.3, r * 0.72, r * 0.085, c, slime)
      spot(x + r * 0.41, y - r * 0.52, z + 0.44 * r, r * 0.12, r * 0.075, lemon, 5)
      spot(x - r * 0.58, y + r * 0.28, z + 0.44 * r, r * 0.065, r * 0.085, pearl, 4)
    }

    // ---- Central Display Cabinet, Nightcrawler Club Sign & Glowing Teal/Lime Pedestal ----
    box(0, 0.03, 0.019, 3, 3.02, 0.045, '#260e43')
    panel(0, 0.09, 0.044, 2.98, 2.9, '#110623', '#461360')
    panel(0, 0.7, 0.046, 1.36, 1.32, '#0c041a', '#24083e')
    for (const s of sides) {
      box(1.5 * s, 0.05, 0.052, 0.055, 2.96, 0.08, '#451368')
      panel(1.478 * s, 0.22, 0.094, 0.014, 2.72, '#6b2c99', '#eb66ff')
      for (const y of [0.115, 0.98, 1.98, 3.025]) gem(1.438 * s, y, 0.109, 0.032, 0.032, 0.022, gold, '#512112', 6)
    }
    for (const y of [0.035, 2.99]) box(0, y, 0.06, 3.08, y < 1 ? 0.13 : 0.075, 0.095, '#661580')
    panel(0, 2.965, 0.11, 3.05, 0.044, '#8ed60a', lemon)
    paint(0, 2.99, 0.115, 1.52, 0.11, '#5e8a05')
    for (const x of [-1.2, -0.75, 0.75, 1.2]) gem(x, 0.1, 0.112, 0.022, 0.022, 0.015, gold, ink, 6)
    // Cropped runtime Nightcrawler Club logo (preserved intact) + star lamps
    box(0, 1.965, 0.075, 1.94, 0.97, 0.02, '#2a0b52')
    paint(0, 2.45, 0.052, 1.35, 0.55, '#6a15c4')
    d.pl2(mgLogo, 0, 0.09, 2.45, 1.9, (1.9 * 252) / 512)
    for (const [x, y, r, c] of [
      [-1.16, 2.74, 0.052, '#ffdd9b'],
      [-1.06, 2.31, 0.031, '#ffe4b5'],
      [-1.29, 2.49, 0.028, '#ff9ee6'],
      [1.08, 2.56, 0.048, '#ffdd9b'],
      [1.29, 2.76, 0.03, '#fff2a6'],
      [1.19, 2.24, 0.032, '#ff9ee6'],
      [-1.03, 2.08, 0.025, lemon],
      [1.03, 2.08, 0.025, lemon],
    ])
      starLamp(x, y, 0.106, r, c)
    // Pedestal preserving MOTHGOO wordmark (mgWord) intact + glowing teal/lime slime pool & drips
    box(0, -0.077, 0.233, 1.1, 0.697, 0.483, '#2e104d')
    box(0, 0.62, 0.27, 1.18, 0.072, 0.47, '#571565')
    panel(0, 0.627, 0.507, 1.18, 0.066, '#641672', '#de58f5')
    panel(0, 0.615, 0.505, 1.14, 0.014, '#ff9d3b', '#ffd468')
    panel(0, 0.12, 0.512, 1.04, 0.054, '#8ed606', lemon)
    paint(0, 0.145, 0.516, 0.56, 0.085, '#699a04')
    panel(0, 0.225, 0.486, 1, 0.27, '#852da2', '#d95be0')
    panel(0, 0.235, 0.49, 0.98, 0.25, ink)
    d.pl2(mgWord, 0, 0.495, 0.36, 0.9, (0.9 * 55) / 256)
    for (const s of sides) {
      gem(s * 0.548, 0.665, 0.51, 0.026, 0.026, 0.02, gold, '#61172e', 6)
      gem(s * 0.52, 0.145, 0.515, 0.017, 0.017, 0.012, gold, ink, 6)
    }
    // Glowing teal-to-acid-lime slime puddle atop the pedestal + drips flanking MOTHGOO
    flatSpot(0, 0.695, 0.3, 0.51, 0.175, teal, '#0a6d62', 16)
    flatSpot(0, 0.697, 0.31, 0.38, 0.13, acid, teal, 14)
    flatSpot(0, 0.699, 0.32, 0.22, 0.085, lemon, acid, 12)
    flatSpot(0, 0.701, 0.31, 0.45, 0.155, acid, teal, 14, slime)
    ring2d(0, 0.696, 0.3, 0.52, 0.18, 0.038, acid, '#10a888', true, 16, slime)
    for (const [x, r, h] of [[-0.52, 0.024, 0.18], [-0.45, 0.018, 0.085], [0.45, 0.019, 0.095], [0.52, 0.026, 0.19]])
      drip(x, 0.688, 0.51, r, h)
    for (const s of sides) drip(s * 0.58, 0.685, 0.34, 0.022, 0.16)
    paint(0, 1.37, 0.05, 1.02, 0.76, '#7415f0')
    paint(0, 1.58, 0.051, 0.68, 0.4, '#601ad8')
    paint(0, 0.98, 0.052, 0.64, 0.36, '#1a7a5c')
    paint(0, 0.704, 0.34, 0.56, 0.165, '#19b88e', true)
    paint(0, 0.706, 0.35, 0.32, 0.125, '#b8d818', true)

    // ---- Centerpiece MOTHGOO Hero Sculpt: layered faceted wings, glowing skull & bolt runes,
    //      lush 3-tier violet ruff, 3 neon-yellow eyes, feathery antennae & cascading lime slime ----
    for (const s of sides) {
      const side = pts => pts.map(([x, y, r]) => [s * x, y, r])
      const wing = (outline, ridge, z, cIn, cMid, cRim) => {
        const pts = outline.map(([x, y, c]) => [x * s, y, z, c])
        const r0 = [s * ridge[0], ridge[1], z + 0.068],
          r1 = [s * ridge[2], ridge[3], z + 0.044]
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i],
            b = pts[(i + 1) % pts.length]
          const apex = a[1] + b[1] > 2 * (ridge[1] - 0.06) ? r0 : r1
          face([a, b, apex], [a[3], b[3], cIn])
          face([a, b, [s * ridge[0], ridge[1], z - 0.058]], [grape, grape, ink])
          face(
            [[a[0] + s * 0.03, a[1] - 0.06, 0.052], [b[0] + s * 0.03, b[1] - 0.06, 0.052], [s * ridge[0], ridge[1] - 0.04, 0.052]],
            '#18052b',
          )
        }
        pipe(side([...outline, outline[0]].map(([x, y]) => [x, y])), z + 0.006, 0.012, ['#59156e', uv, orchid, '#551260'], 6)
        pipe(side([[ridge[0], ridge[1]], [ridge[2], ridge[3]]]), z + 0.052, 0.011, [cMid, cRim, uv, grape], 5)
      }
      // Hindwing (lower lush purple fan with neon acid-lime scalloped drip rim)
      wing(
        [
          [0.06, 1.45, grape],
          [0.31, 1.385, grape],
          [0.485, 1.285, uv],
          [0.6, 1.155, orchid],
          [0.64, 1.0, uv],
          [0.618, 0.892, acid],
          [0.562, 0.828, acid],
          [0.502, 0.888, grape],
          [0.436, 0.805, acid],
          [0.335, 0.884, grape],
          [0.262, 0.845, acid],
          [0.178, 0.965, grape],
          [0.078, 1.22, grape],
        ],
        [0.33, 1.14, 0.42, 0.97],
        0.195,
        '#160524',
        '#7d24ad',
        orchid,
      )
      // Forewing (sweeping arched upper wing with crisp beveled violet planes)
      wing(
        [
          [0.075, 1.495, grape],
          [0.255, 1.468, uv],
          [0.425, 1.375, orchid],
          [0.555, 1.245, orchid],
          [0.612, 1.12, uv],
          [0.495, 1.158, grape],
          [0.368, 1.11, grape],
          [0.28, 1.148, grape],
          [0.205, 1.24, grape],
        ],
        [0.32, 1.32, 0.45, 1.22],
        0.258,
        '#1b0628',
        '#9329cc',
        '#ffa8ff',
      )
      // Sculpted curved wing veins + bright upper edge highlight
      for (const path of [
        [[0.085, 1.455], [0.172, 1.275], [0.245, 1.105], [0.405, 0.885]],
        [[0.242, 1.125], [0.352, 1.032], [0.452, 1.05], [0.555, 1.068], [0.622, 0.992]],
        [[0.12, 1.44], [0.27, 1.36], [0.42, 1.255], [0.57, 1.145]],
      ])
        pipe(side(path), 0.258, 0.013, [ink, '#b644e0', uv, '#2b0d48'], 5)
      pipe(side([[0.21, 1.47, 0.14], [0.34, 1.415], [0.45, 1.335], [0.54, 1.24, 0.18]]), 0.28, 0.009, '#ffe0ff', 4)
      // Sweeping crescent fan of 5 luminous lime-to-lemon teardrop wing windows
      for (let k = 0; k < 5; k++) {
        const x = 0.26 + k * 0.074,
          y = 1.125 - 0.035 * Math.abs(k - 2)
        const tx = x + 0.038 + 0.012 * k,
          ty = y - 0.115 + 0.016 * Math.abs(k - 2)
        petal(x * s, y, 0.266, tx * s, ty, 0.032, '#5e8a06', acid, lemon, 0.75)
        petal(x * s, y - 0.012, 0.282, (x * 0.25 + tx * 0.75) * s, y * 0.25 + ty * 0.75, 0.016, acid, lemon, pearl, 0.6, slime)
        paint((s * (x + tx)) / 2, (y + ty) / 2, 0.29, 0.055, 0.075, '#5e8204')
      }
      // Continuous acid-lime slime fringe + 5 varied-length thick dripping goo tendrils cascading toward pedestal
      pipe(
        side([
          [0.615, 0.9, 0.85],
          [0.562, 0.84, 1.15],
          [0.502, 0.885, 0.72],
          [0.436, 0.818, 1.22],
          [0.335, 0.885, 0.78],
          [0.262, 0.855, 1.05],
        ]),
        0.222,
        0.018,
        ['#6d9e04', acid, lemon, '#a2e008'],
        6,
      )
      for (const [x, y, r, h] of [
        [0.6, 0.89, 0.018, 0.085],
        [0.558, 0.845, 0.026, 0.115],
        [0.438, 0.825, 0.033, 0.132],
        [0.338, 0.88, 0.017, 0.075],
        [0.264, 0.865, 0.023, 0.105],
      ])
        drip(x * s, y, 0.222, r, h)
      // Trapped translucent gel bubbles inside wing membrane
      for (const [x, y, r] of [
        [0.46, 1.23, 0.017],
        [0.36, 0.94, 0.015],
        [0.535, 0.95, 0.02],
        [0.305, 1.35, 0.012],
        [0.565, 1.01, 0.011],
        [0.24, 1.04, 0.013],
      ]) {
        gem(s * x, y, 0.305, r, r, 0.008, '#4f147a', acid, 6)
        gem(s * x, y, 0.308, r * 1.15, r * 1.15, 0.01, lemon, pearl, 6, glass)
      }
      // Curled translucent lime-gold gel legs hugging the luminous belly
      for (const [y, x] of [[1.225, 0.11], [1.055, 0.152]]) {
        pipe(
          side([
            [x - 0.042, y + 0.034],
            [x, y + 0.012],
            [x + 0.018, y - 0.028],
            [x - 0.003, y - 0.068],
            [x + 0.034, y - 0.108],
            [x + 0.028, y - 0.146],
          ]),
          0.375,
          0.018,
          ['#8c8210', '#fffca8', '#d8f03e', '#659812'],
          6,
        )
        gem((x + 0.028) * s, y - 0.146, 0.375, 0.024, 0.025, 0.02, acid, '#709412', 7)
      }
    }
    // Dark folds behind the luminous fringe separate the lower wings
    // from the bright belly. Turn each ridge out toward the hem.
    for (const s of sides)
      for (let j = 0; j < 3; j++) {
        const x = 0.26 + 0.146 * j,
          y = j === 1 ? 0.819 : 0.854
        petal(s * 0.23, 1.105, 0.232, s * x, y, 0.056, '#130624', '#3d1268', '#c564f4', 0.83)
        pipe([[s * 0.23, 1.105], [s * (x * 0.66 + 0.078), 0.953], [s * x, y]], 0.246, 0.007, [grape, orchid, uv, grape], 5)
      }
    // Viewer-left forewing: bold faceted glowing acid-lime SKULL rune
    gem(-0.362, 1.268, 0.308, 0.086, 0.086, 0.01, '#18052a', '#531582', 10)
    gem(-0.362, 1.284, 0.317, 0.065, 0.054, 0.017, lemon, acid, 10)
    face([[-0.406, 1.262, 0.325], [-0.318, 1.262, 0.325], [-0.328, 1.218, 0.324], [-0.396, 1.218, 0.324]], [acid, acid, lemon, lemon])
    for (const tx of [-0.386, -0.362, -0.338])
      face(
        [[tx - 0.009, 1.224, 0.326], [tx + 0.009, 1.224, 0.326], [tx + 0.007, 1.194, 0.324], [tx - 0.007, 1.194, 0.324]],
        [acid, acid, lemon, lemon],
      )
    for (const s of sides) spot(-0.362 + s * 0.025, 1.28, 0.336, 0.018, 0.022, ink, 7)
    face([[-0.362, 1.258, 0.336], [-0.372, 1.239, 0.336], [-0.352, 1.239, 0.336]], ink)
    paint(-0.362, 1.268, 0.339, 0.14, 0.14, '#5a8c06')
    // Viewer-right forewing: bold beveled glowing acid-lime LIGHTNING BOLT rune
    gem(0.362, 1.268, 0.308, 0.082, 0.094, 0.01, '#18052a', '#531582', 10)
    face([[0.408, 1.372, 0.32], [0.302, 1.264, 0.32], [0.364, 1.27, 0.336]], [lemon, acid, pearl])
    face([[0.408, 1.372, 0.32], [0.364, 1.27, 0.336], [0.404, 1.286, 0.32]], [lemon, pearl, acid])
    face([[0.416, 1.284, 0.32], [0.356, 1.264, 0.336], [0.316, 1.174, 0.32]], [acid, pearl, lemon])
    face([[0.356, 1.264, 0.336], [0.346, 1.252, 0.32], [0.316, 1.174, 0.32]], [pearl, acid, lemon])
    paint(0.362, 1.272, 0.339, 0.13, 0.15, '#649604')
    // Plump segmented glowing custard-yellow & lime gummy abdomen + trapped bubbles + central drop
    for (const [i, w] of [0.158, 0.168, 0.156, 0.126, 0.086, 0.048].entries()) {
      const y = 1.212 - 0.076 * i
      gem(0, y, 0.294, w, 0.09, 0.082, i < 2 ? '#e2d84a' : lemon, i < 3 ? '#7a6b14' : '#96c800', 12)
      gem(0, y, 0.298, w + 0.011, 0.096, 0.092, lemon, '#fffee0', 10, slime)
      const bx = w * (i % 2 ? 0.36 : -0.34)
      gem(bx, y - 0.018, 0.378, 0.015, 0.014, 0.008, lemon, pearl, 6)
      if (i % 2 === 0) spot(-bx * 0.7, y + 0.012, 0.384, 0.01, 0.014, pearl, 5)
    }
    drip(0, 0.815, 0.302, 0.028, 0.098)
    paint(0, 0.94, 0.41, 0.18, 0.17, '#486005')
    // Lush 3-tier faceted violet/plum/magenta furry petal ruff + feathery comb antennae + lantern
    for (const s of sides) {
      const comb = [[0.076, 1.536], [0.136, 1.662], [0.232, 1.752], [0.328, 1.788], [0.43, 1.772]]
      pipe(
        comb.map(([x, y]) => [s * x, y]),
        0.31,
        0.013,
        ['#6d8806', lemon, '#c8ff28', '#485e0e'],
        6,
      )
      for (let k = 0; k < 12; k++) {
        const t = (k + 0.35) / 12,
          x = 0.112 + 0.308 * t,
          y = 1.622 + 0.325 * t - 0.182 * t * t
        petal(x * s, y, 0.308, (x + 0.03) * s, y + 0.082 - 0.048 * t, 0.015, '#5c3556', '#c4e616', lemon, 0.75)
        petal(x * s, y, 0.309, (x + 0.082 - 0.04 * t) * s, y - 0.045, 0.016, '#462054', '#92c904', acid, 0.75)
      }
      for (const [X, Y, w] of [
        [0.298, 1.538, 0.052],
        [0.348, 1.448, 0.055],
        [0.312, 1.362, 0.064],
        [0.248, 1.304, 0.06],
        [0.152, 1.258, 0.066],
        [0.058, 1.232, 0.062],
      ])
        petal(s * 0.048, 1.474, 0.348, s * X, Y, w, '#320548', '#7e16a3', '#f062e8')
      for (const [X, Y] of [[0.228, 1.585], [0.262, 1.498], [0.228, 1.396], [0.176, 1.326], [0.102, 1.286]])
        petal(0.028 * s, 1.484, 0.394, X * s, Y, 0.052, '#260338', '#b51fd1', '#ff8af0')
      for (const [X, Y] of [[0.17, 1.57], [0.188, 1.47], [0.148, 1.375]])
        petal(0.022 * s, 1.49, 0.422, X * s, Y, 0.034, '#530c7a', '#d846ec', '#ffb5f8')
    }
    petal(0, 1.434, 0.406, 0, 1.216, 0.088, '#450968', '#cc36de', '#ff99f2')
    petal(-0.076, 1.505, 0.388, 0.044, 1.628, 0.068, '#4c086a', '#b62ac4', '#ffa4f2')
    // Curling right-antenna glowing orb lantern
    pipe([[0.422, 1.774], [0.464, 1.746], [0.476, 1.698], [0.462, 1.66]], 0.316, 0.01, acid, 5)
    gem(0.462, 1.608, 0.318, 0.066, 0.07, 0.058, lemon, '#75b300', 10)
    gem(0.462, 1.608, 0.322, 0.075, 0.079, 0.065, acid, pearl, 10, slime)
    spot(0.442, 1.632, 0.384, 0.018, 0.024, pearl, 5)
    drip(0.462, 1.55, 0.32, 0.014, 0.045)
    paint(0.462, 1.61, 0.382, 0.145, 0.155, '#98b800')
    // Three bright neon-yellow eyes with hooded plum bezels, black vertical slits & dual catchlights
    for (const [x, y, r] of [[-0.118, 1.46, 0.054], [0.118, 1.46, 0.054], [0, 1.512, 0.073]]) {
      gem(x, y, 0.414, r * 1.29, r * 1.36, 0.038, '#280638', '#8b22b8', 10)
      gem(x, y, 0.45, r, r * 1.09, 0.036, lemon, '#8ee000', 12)
      spot(x, y, 0.488, r * 0.32, r * 0.76, ink, 8)
      spot(x - r * 0.24, y + r * 0.5, 0.491, r * 0.17, r * 0.22, pearl, 5)
      spot(x + r * 0.22, y - r * 0.36, 0.491, r * 0.09, r * 0.09, pearl, 4)
      paint(x, y, 0.494, r * 1.33, r * 1.42, '#2e3900')
    }

    // ---- GLOW GOO POTS (left shelves) & WING PACKS (right hanging blisters) ----
    function printsOf(mat, count) {
      const marks = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mat, count)
      marks.position.copy(V(-28, F0, 34))
      marks.rotation.y = E
      G.add(marks)
      let index = 0
      return (x, y, z, w, h) => marks.setMatrixAt(index++, new T.Matrix4().makeScale(w, h, 1).setPosition(x, y, z))
    }
    const potFace = printsOf(canvasMat('ncface', 192, 192, ncFace), 6),
      card = printsOf(canvasMat('nccard', 192, 288, ncCard), 6)
    const title = printsOf(new T.MeshBasicMaterial({map: texture(mgLogo)}), 6),
      word = printsOf(new T.MeshBasicMaterial({map: texture(mgWord)}), 12)
    const flavors = ['#a2f218', '#9e2ae8', '#ff8514', '#14f2dc', '#ebd2ff', '#ff2492']
    const lidCols = ['#92e612', '#6e1ca8', '#ff9d1a', '#16c9b8', '#9a36d6', '#d91c86']
    for (const [row, y] of [1.3, 0.85].entries()) {
      box(-1.1, y, 0.2, 0.8, 0.032, 0.3, grape)
      panel(-1.1, y, 0.356, 0.8, 0.038, '#95d60a', lemon)
      box(-1.1, y - 0.028, 0.177, 0.64, 0.022, 0.073, '#ffbe3b')
      paint(-1.1, y - 0.055, 0.062, 0.48, 0.165, '#b84214')
      for (const s of sides) gem(-1.1 + 0.37 * s, y + 0.017, 0.365, 0.015, 0.015, 0.009, gold, ink, 6)
      for (let i = 0; i < 3; i++) {
        const j = row * 3 + i,
          x = -1.35 + i * 0.25,
          h = y + 0.034,
          z = 0.22,
          c = flavors[j],
          cap = lidCols[j]
        paint(x, h + 0.002, z, 0.13, 0.118, c, true)
        // Glowing inner goo cylinder with bright meniscus fill line
        lathe(
          x,
          h,
          z,
          [
            [0, 0.07, ink],
            [0.022, 0.094, grape],
            [0.045, 0.095, c],
            [0.114, 0.095, c],
            [0.14, 0.093, c],
            [0.148, 0.091, pearl],
            [0.152, 0, c],
          ],
          10,
        )
        // Faceted outer glass jar shell + crisp left specular reflection streak
        lathe(x, h, z, [[0.004, 0.086, uv], [0.026, 0.106, pearl], [0.145, 0.106, pearl], [0.174, 0.072, uv]], 10, glass)
        pipe([[x - 0.076, h + 0.03], [x - 0.084, h + 0.085], [x - 0.076, h + 0.138]], z + 0.068, 0.006, pearl, 4, slime)
        // Corrugated screw lid (alternating fluted ribs) + side pull-tab + distinct toppers
        lathe(
          x,
          h,
          z,
          [[0.156, 0.073, ink], [0.174, 0.084, '#2b0d42'], [0.21, 0.084, [cap, '#381054']], [0.219, 0.072, cap], [0.221, 0, cap]],
          16,
        )
        pipe([[x + 0.074, h + 0.165], [x + 0.1, h + 0.153], [x + 0.108, h + 0.12], [x + 0.096, h + 0.111]], z, 0.007, lemon, 5)
        if (j === 1) starLamp(x, h + 0.244, z, 0.034, '#ffd826', '#a65810')
        if (j === 5)
          lathe(x, h, z, [[0.214, 0.056, uv], [0.248, 0.024, '#ff87ec'], [0.262, 0, pearl]])
        if (j === 0 || j === 3) gem(x, h + 0.224, z, 0.028, 0.02, 0.026, j === 0 ? acid : teal, ink, 7)
        if (j === 2 || j === 4) gem(x, h + 0.224, z, 0.032, 0.015, 0.03, j === 2 ? '#ffbe2e' : orchid, grape, 8)
        // Trapped floating bubbles/stars/swirls inside each pot
        for (let k = 0; k < 3; k++) {
          const xp = x - 0.068 + k * 0.066,
            yp = h + 0.112 + 0.014 * (k % 2)
          if (j === 1) starLamp(xp, yp, z + 0.086, 0.012, lemon, '#8a4810')
          else gem(xp, yp, z + 0.091, 0.011, 0.013, 0.008, j === 4 ? ink : c, pearl, 5)
        }
        if (j === 3 || j === 5)
          pipe(
            [[x - 0.082, h + 0.102], [x - 0.018, h + 0.138], [x + 0.045, h + 0.119], [x + 0.082, h + 0.132]],
            z + 0.095,
            0.006,
            j === 3 ? acid : grape,
            4,
          )
        potFace(x, h + 0.069, z + 0.108, 0.138, 0.132)
        word(x, h + 0.019, z + 0.111, 0.123, (0.123 * 55) / 256)
      }
    }
    // WING PACKS: hanging blister cards on metallic peg hooks with faceted wing domes
    for (const [row, y] of [1.45, 0.95].entries()) {
      box(1.1, y + 0.167, 0.066, 0.84, 0.032, 0.028, '#7c428c')
      paint(1.1, y - 0.175, 0.06, 0.45, 0.12, '#9c3a12')
      for (let i = 0; i < 3; i++) {
        const x = 0.83 + i * 0.27,
          h = y + 0.03,
          z = 0.141,
          c = ['#b836f0', '#1fff8a', '#ff9a16', '#ff3ab7', '#1fe2ff', '#ffee0c'][i + row * 3]
        panel(x + 0.012, h - 0.192, 0.056, 0.246, 0.366, '#0c0318')
        box(x, h - 0.18, z - 0.009, 0.238, 0.36, 0.014, '#451662')
        card(x, h, z, 0.24, 0.36)
        title(x, h + 0.101, z + 0.004, 0.166, (0.166 * 252) / 512)
        word(x, h - 0.138, z + 0.004, 0.199, (0.199 * 55) / 256)
        spot(x, h + 0.156, z + 0.002, 0.03, 0.01, ink)
        box(x, h + 0.151, 0.132, 0.016, 0.014, 0.128, '#c89ad6')
        pipe([[x, h + 0.152], [x + 0.01, h + 0.182]], 0.198, 0.009, ['#7a424c', pearl, gold], 5)
        gem(x + 0.01, h + 0.182, 0.198, 0.012, 0.011, 0.011, gold, ink, 5)
        // Folded miniature Mothgoo collectible inside clear faceted wing blister
        for (const s of sides) {
          gem(x + 0.049 * s, h - 0.018, 0.173, 0.054, 0.063, 0.02, c, ink, 8)
          for (let k = 0; k < 3; k++) petal(x + 0.024 * s, h, 0.194, x + (0.044 + 0.022 * k) * s, h - 0.056 + 0.012 * k, 0.01, c, lemon, c)
          spot(x + 0.074 * s, h + 0.015, 0.195, 0.009, 0.01, lemon, 5)
        }
        gem(x, h - 0.02, 0.2, 0.022, 0.058, 0.014, lemon, c, 8)
        gem(x, h + 0.025, 0.207, 0.033, 0.025, 0.015, c, grape, 8)
        for (const s of [-1, 0, 1]) spot(x + s * 0.015, h + (s ? 0.025 : 0.034), 0.222, 0.0055, 0.0075, lemon, 5)
        gem(x, h - 0.018, 0.165, 0.115, 0.096, 0.08, '#bcd4ff', '#e6b8ff', 10, glass)
        pipe(
          [[x - 0.106, h - 0.022, 0.15], [x - 0.098, h + 0.015], [x - 0.08, h + 0.034], [x - 0.048, h + 0.044, 0.16]],
          0.227,
          0.005,
          pearl,
          4,
        )
        pipe([[x + 0.078, h - 0.058, 0.15], [x + 0.096, h - 0.032], [x + 0.098, h + 0.002, 0.15]], 0.22, 0.004, '#e8d4ff', 4, slime)
      }
    }
    // Preserved GLOW GOO POTS and WING PACKS signage bars + backlit rim accent
    for (const [x, y, z, name, key] of [[-1.1, 1.674, 0.33, 'GLOW GOO POTS', 'ncshelfl'], [1.1, 1.9, 0.118, 'WING PACKS', 'ncshelfr']]) {
      box(x, y - 0.067, (0.05 + z) / 2, 0.806, 0.132, z - 0.055, '#38104a')
      panel(x, y - 0.072, z - 0.004, 0.82, 0.142, '#6b1d8c', '#d255e8')
      d.pl(key, 512, 80, (a, w, h) => header(a, w, h, name, acid, ink, '#ad4fbd'), x, z, y, 0.8, 0.12)
      for (const s of sides) gem(x + 0.377 * s, y, z + 0.007, 0.015, 0.017, 0.01, gold, ink, 6)
    }

    // ---- Flanking Hatchery Architecture, Industrial Goo Pipework, Valve Wheel & Worklamps ----
    function wheel(x, y, z, r, col = plum, spokes = 4, glowC = null) {
      const ring = circle(16, (u, v) => [x + r * u, y + r * v])
      pipe([...ring, ring[0]], z, r * 0.145, col, 8)
      for (let i = 0; i < spokes; i++) {
        const a = (tau * i) / spokes + 0.38
        pipe([[x, y], [x + r * cos(a), y + r * sin(a)]], z, 0.03, col, 8)
      }
      gem(x, y, z, r * 0.31, r * 0.31, 0.046, grape, ink, 8)
      gem(x, y, z + 0.044, r * 0.145, r * 0.145, 0.026, gold, '#7b3909', 7)
      if (glowC) paint(x, y, z - 0.02, r * 1.55, r * 1.55, glowC)
    }
    for (const s of sides) {
      const X = x => s * x,
        flip = pts => pts.map(([x, y, r]) => [X(x), y, r])
      for (let i = 0; i < 3; i++) {
        const x = X(2.045 + i * 1.04)
        panel(x, -0.075, 0.012, 1.028, 3.86, '#111734', '#174258')
        panel(x, 2.989, 0.019, 1.017, 0.025, '#081728')
        for (const ry of [0.35, 1.55, 2.75]) gem(x + X(0.47), ry, 0.024, 0.014, 0.014, 0.009, '#4b6c88', ink, 5)
      }
      // Deeply recessed chamfered octagonal specimen bay / burst-pipe alcove frame
      const rim = flip([
        [1.923, 0.129],
        [1.798, 0.629],
        [1.611, 0.819],
        [1.611, 2.096],
        [2.157, 2.655],
        [3.716, 2.81],
        [4.517, 2.187],
        [4.517, 0.13],
        [1.923, 0.129],
      ])
      const inner = flip([
        [2.0, 0.2],
        [1.88, 0.66],
        [1.7, 0.85],
        [1.7, 2.04],
        [2.2, 2.56],
        [3.66, 2.71],
        [4.42, 2.14],
        [4.42, 0.2],
        [2.0, 0.2],
      ])
      for (let i = 1; i < rim.length; i++) {
        const a = rim[i - 1],
          b = rim[i],
          ai = inner[i - 1],
          bi = inner[i]
        // Deep recessed emerald-lime vat backdrop
        face(
          [[ai[0], ai[1], 0.022], [bi[0], bi[1], 0.022], [X(3.07), 1.42, 0.022]],
          [ai[1] < 0.85 ? '#4ea812' : '#0b494e', bi[1] < 0.85 ? '#4ea812' : '#0b494e', '#061028'],
        )
        // Beveled dark-steel inner reveal walls stepping from frame back to vat
        face(
          [[a[0], a[1], 0.105], [b[0], b[1], 0.105], [bi[0], bi[1], 0.024], [ai[0], ai[1], 0.024]],
          ['#1c3f58', '#1c3f58', '#091b2e', '#091b2e'],
        )
      }
      pipe(rim, 0.069, 0.068, blue, 8)
      pipe(rim, 0.11, 0.045, plum, 8)
      for (const [x, y] of rim) gem(x, y, 0.158, 0.025, 0.025, 0.016, gold, '#45203e', 6)
      pipe(flip([[3.86, 0.133], [3.702, 0.873], [3.835, 1.493], [3.683, 2.789]]), 0.072, 0.046, blue, 8)
      // Vertical outer framing industrial pipe down both flanks
      pipe(flip([[4.46, 0.15], [4.46, 1.25], [4.42, 2.3], [4.46, 3.65]]), 0.14, 0.092, s < 0 ? blue : plum, 8)
      for (const fy of [1.15, 2.35]) flange(X(4.45), fy, 0.14, 0.118, PI / 2, brass, 6)
      // Base rail with brass bolts + glowing lower slime wash
      box(X(3.048), -0.068, 0.055, 3.05, 0.196, 0.105, '#3d145e')
      panel(X(3.048), 0.077, 0.116, 3.05, 0.049, '#722692', '#d984f5')
      for (let k = 0; k < 6; k++) gem(X(1.73 + k * 0.51), 0.03, 0.134, 0.031, 0.03, 0.016, gold, ink, 6)
      paint(X(2.914), 0.32, 0.04, 1.22, 0.62, '#6ea810')
      paint(X(3.05), 1.28, 0.038, 0.95, 1.02, '#0d5e48')
      // Thick neon-lime slime curtains dripping inside upper bay rims
      for (const [x, y, r, h] of [
        [2.22, 2.6, 0.028, 0.18],
        [2.39, 2.64, 0.036, 0.26],
        [2.58, 2.665, 0.026, 0.14],
        [3.18, 2.73, 0.03, 0.21],
        [3.51, 2.755, 0.038, 0.36],
        [3.98, 2.54, 0.028, 0.19],
        [4.22, 2.36, 0.035, 0.25],
      ])
        drip(X(x), y, 0.094, r, h)
      // Suspended caged amber worklamp + warm golden radial throw
      const x = X(1.931),
        y = s < 0 ? 2.811 : 2.981
      box(x, y, 0.115, 0.046, 0.396, 0.068, '#182037')
      lathe(
        x,
        y,
        0.196,
        [
          [-0.118, 0.14, ink],
          [-0.1, 0.175, gold],
          [-0.065, 0.178, '#ffd44d'],
          [0.048, 0.176, '#fff1b5'],
          [0.078, 0.208, '#923e22'],
          [0.124, 0.14, '#20223d'],
        ],
        10,
      )
      for (const dx of [-0.14, -0.07, 0, 0.07, 0.14])
        pipe([[x + dx * 0.82, y - 0.105], [x + dx, y - 0.032], [x + dx * 0.88, y + 0.074]], 0.378, 0.009, '#631a0d', 5)
      box(x, y - 0.034, 0.382, 0.348, 0.016, 0.016, '#692128')
      paint(x, y, 0.39, 0.44, 0.34, '#ab530f')
      paint(x, y - 0.14, 0.042, 0.66, 0.82, '#88420e')
      // Chunky double-layered overhead industrial pipes (midnight-blue & neon-purple) + riveted brass flanges
      pipe(
        flip([
          [0.041, 3.722],
          [0.315, 3.403],
          [0.576, 3.356],
          [0.991, 3.56],
          [1.487, 3.517],
          [1.976, 3.311],
          [2.489, 3.261],
          [2.956, 3.398],
          [3.642, 3.286],
          [4.532, 3.614],
        ]),
        0.155,
        0.124,
        s === 1 ? plum : blue,
        8,
      )
      pipe(flip([[0.68, 3.76], [1.22, 3.62], [1.78, 3.68], [2.42, 3.58], [3.18, 3.68], [4.1, 3.54]]), 0.08, 0.098, s === 1 ? blue : plum, 8)
      for (const [fx, fy, fa] of [[0.44, 3.39, 0.05], [1.38, 3.53, -0.06], [2.25, 3.28, -0.08], [3.69, 3.31, 0.25]])
        flange(X(fx), fy, 0.155, 0.156, s < 0 ? PI - fa : fa, brass, 6)
    }

    // ---- Left Glowing Specimen Porthole Bay: pressure nozzle, churning vat, bubbles & grinning orange-gold critter ----
    pipe([[-4.553, 3.084], [-3.75, 3.22], [-3.43, 3.16], [-3.18, 3.01], [-3.06, 2.76]], 0.245, 0.186, plum, 8)
    flange(-3.65, 3.2, 0.245, 0.22, -0.1, brass, 6)
    lathe(
      -3.06,
      2.675,
      0.23,
      [[0, 0.168, ink], [0.048, 0.238, brass], [0.105, 0.222, blue], [0.168, 0.208, blue], [0.202, 0.245, brass], [0.255, 0.2, blue]],
      12,
    )
    // Oversized stretching neon-lime drop emerging from pressure nozzle
    drip(-3.06, 2.685, 0.23, 0.094, 0.41)
    paint(-3.06, 2.34, 0.25, 0.24, 0.32, '#6e9e06')
    // Churning bottom emerald-lime slime pool & submerged bronze agitator wheel
    wheel(-2.667, 0.485, 0.142, 0.335, brass, 6, '#52880a')
    for (const [bx, by, br] of [
      [-2.95, 0.22, 0.14],
      [-2.68, 0.24, 0.17],
      [-2.38, 0.21, 0.15],
      [-2.14, 0.18, 0.11],
      [-3.26, 0.19, 0.12],
      [-3.62, 0.2, 0.14],
    ]) {
      gem(bx, by, 0.16, br, br * 0.62, 0.05, acid, '#427a06', 8)
      gem(bx, by + 0.02, 0.18, br * 0.7, br * 0.42, 0.04, lemon, acid, 7, slime)
    }
    paint(-2.85, 0.32, 0.19, 0.88, 0.34, '#78b808')
    // Rising chain of glowing translucent bubbles + giant specimen bubble
    for (const [x, y, r] of [
      [-2.474, 0.5, 0.122],
      [-2.291, 0.738, 0.168],
      [-2.098, 1.063, 0.21],
      [-1.955, 1.369, 0.09],
      [-2.237, 1.567, 0.085],
      [-3.095, 0.647, 0.082],
      [-3.252, 0.882, 0.172],
      [-3.516, 1.199, 0.248],
      [-3.32, 1.622, 0.118],
      [-3.647, 1.963, 0.295],
      [-4.073, 0.34, 0.122],
      [-4.12, 1.48, 0.16],
      [-3.92, 2.18, 0.095],
      [-2.12, 1.88, 0.11],
      [-2.743, 1.694, 0.47],
    ])
      bubble(x, y, 0.15, r)
    // Subtle diagonal glass specular reflection stripes across the left specimen glazing
    for (const ox of [-3.9, -2.55])
      face(
        [[ox, 0.4, 0.21], [ox + 0.22, 0.4, 0.21], [ox + 0.95, 2.42, 0.21], [ox + 0.73, 2.42, 0.21]],
        ['#6cf2ff', '#6cf2ff', '#d8fffe', '#d8fffe'],
        glass,
      )

    // ---- Right Burst-Pipe Alcove: clear goo return pipe, glowing magenta valve wheel, hazard trough & ruptured flange ----
    const ret = [
      [2.145, 3.668],
      [2.343, 3.288],
      [2.392, 2.93],
      [2.413, 2.666],
      [2.527, 2.432],
      [2.723, 2.286],
      [3.089, 2.192],
      [3.436, 1.994],
      [3.963, 1.635],
      [4.517, 1.555],
    ]
    pipe(ret, 0.196, 0.162, ['#beeccc', '#43a8da', '#abdeba', '#76daba'], 8, glass)
    pipe(
      ret.map(([x, y]) => [x + 0.014, y - 0.058]),
      0.202,
      0.072,
      ['#4e8810', '#9ae204', '#c4ff1c', '#3e8a26'],
      7,
    )
    pipe(
      ret.map(([x, y]) => [x + 0.012, y - 0.048]),
      0.21,
      0.086,
      [acid, lemon, teal, acid],
      7,
      slime,
    )
    for (const o of [-1, 1])
      pipe(
        ret.map(([x, y], i) => [x + o * Math.max(0, 0.148 - i * 0.022), y + o * Math.min(0.148, i * 0.024)]),
        0.214,
        0.013,
        '#92d4de',
        4,
      )
    for (const [x, y, r] of [
      [2.4, 2.764, 0.08],
      [2.461, 2.548, 0.052],
      [2.745, 2.289, 0.1],
      [2.933, 2.218, 0.06],
      [3.328, 0.348, 0.135],
      [2.643, 0.327, 0.082],
      [3.032, 0.636, 0.1],
      [3.82, 0.42, 0.11],
      [2.26, 0.54, 0.075],
    ])
      bubble(x, y, 0.258, r)
    for (const [fx, fy, fa] of [[2.38, 3.04, -1.45], [2.41, 2.82, -1.35], [4.24, 1.6, -0.2]])
      flange(fx, fy, 0.2, 0.202, fa, brass, 6)
    // Glowing magenta industrial valve wheel on the right return pipe
    wheel(3.33, 2.052, 0.372, 0.308, mag, 4, '#9a14c8')
    drip(2.723, 2.191, 0.22, 0.034, 0.24)
    drip(3.05, 2.15, 0.22, 0.024, 0.15)
    // Hazard-striped catch trough + overflowing slime skirt & drips
    box(3.006, 0.909, 0.147, 2.187, 0.22, 0.231, '#251a3c')
    box(3.006, 1.115, 0.149, 2.27, 0.064, 0.252, '#9b2498')
    for (let j = 0; j < 7; j++) {
      const x = 1.976 + j * 0.292
      face(
        [[x, 0.925, 0.268], [x + 0.128, 0.925, 0.268], [x + 0.252, 1.107, 0.268], [x + 0.124, 1.107, 0.268]],
        ['#b8481c', '#b8481c', '#ffbe2e', '#ffbe2e'],
      )
    }
    // Glossy slime puddle cresting over the trough lip
    pipe(
      [[2.14, 1.18, 1], [2.45, 1.185, 1.25], [2.85, 1.175, 0.85], [3.28, 1.185, 1.1], [3.66, 1.18, 1]],
      0.275,
      0.024,
      ['#6a9e04', acid, lemon, '#a6e610'],
      6,
    )
    for (const [x, r, h] of [[2.22, 0.024, 0.19], [2.52, 0.034, 0.35], [2.68, 0.022, 0.14], [3.26, 0.024, 0.17], [3.57, 0.032, 0.21]])
      drip(x, 1.178, 0.285, r, h)
    // Ruptured steel & brass pipe flange bursting out of the right alcove wall behind the tiny purple pal
    pipe([[4.46, 1.44], [4.02, 1.4], [3.82, 1.38]], 0.175, 0.148, blue, 8)
    flange(3.88, 1.385, 0.175, 0.186, 0.08, brass, 6)
    spot(3.8, 1.38, 0.182, 0.135, 0.135, '#1e062c', 8)
    for (let k = 0; k < 6; k++) {
      const a = (tau * k) / 6 + 0.25
      petal(
        3.82 + 0.1 * cos(a),
        1.38 + 0.1 * sin(a),
        0.19,
        3.82 + 0.22 * cos(a),
        1.38 + 0.22 * sin(a),
        0.032,
        '#264c72',
        '#6ea4c8',
        gold,
        0.6,
      )
    }
    paint(3.78, 1.36, 0.22, 0.34, 0.34, '#a82096')
    // Bubbling lower emerald-lime slime mounds in right alcove vat
    for (const [bx, by, br] of [[2.45, 0.2, 0.14], [2.88, 0.22, 0.18], [3.38, 0.2, 0.16], [3.88, 0.22, 0.14]]) {
      gem(bx, by, 0.16, br, br * 0.62, 0.05, acid, '#3c7a08', 8)
      gem(bx, by + 0.02, 0.18, br * 0.72, br * 0.42, 0.04, lemon, acid, 7, slime)
    }

    // ---- Sculpted Playful Slime Critters (Left orange-gold bubble critter + Right acid-green monster & tiny purple pal) ----
    function glop(x, y, r, c, edge, hi, twoEye = true, gaze = 0) {
      const z = 0.236
      spot(x, y - 0.022, 0.096, r * 1.2, r * 0.95, '#08142b')
      gem(x, y, z, r, r * 0.88, 0.09, c, edge, 10)
      gem(x, y + 0.02 * r, z + 0.012, r * 1.04, r * 0.92, 0.096, hi, c, 10, slime)
      // Specular gel dome highlight
      spot(x - r * 0.34, y + r * 0.36, z + 0.094, r * 0.18, r * 0.12, pearl, 5)
      // Knobby waving arms, horn-legs & stubby slime feet
      const limbs = twoEye
        ? [[-0.96, -0.25], [0.94, -0.25], [-0.76, 0.36], [0.72, 0.44], [-0.34, 0.84], [0.2, 0.86]]
        : [[-0.98, 0.12], [0.98, 0.12], [-0.7, -0.48], [0.7, -0.48], [-0.38, 0.86], [0, 0.98], [0.38, 0.86]]
      for (const [u, v] of limbs) {
        const X = x + u * r * 1.24,
          Y = y + v * r * 1.24
        pipe([[x + u * r * 0.64, y + v * r * 0.6], [X, Y]], z + 0.018, r * 0.122, [edge, c, hi, edge], 5)
        gem(X, Y, z + 0.024, r * 0.18, r * 0.18, 0.032, hi, edge, 6)
      }
      // Expressive wide pop-out eyes
      for (const s of twoEye ? sides : [0]) {
        const X = x + s * r * 0.42,
          Y = y + (twoEye ? 0.64 : 0.1) * r
        gem(X, Y, z + 0.072, r * (twoEye ? 0.31 : 0.35), r * (twoEye ? 0.32 : 0.35), 0.044, '#f2ffcf', edge, 9)
        spot(X + gaze * r * 0.07 - s * r * 0.04, Y, z + 0.118, r * 0.14, r * 0.17, ink, 8)
        spot(X + gaze * r * 0.07 - s * r * 0.04 - r * 0.05, Y + r * 0.075, z + 0.12, r * 0.052, r * 0.052, pearl, 4)
      }
      // Wide cheeky toothy grin (cleanly below eyes, upper & lower white teeth)
      const my = y - (twoEye ? 0.15 : 0.36) * r
      spot(x, my, z + 0.088, 0.62 * r, 0.32 * r, ink, 10)
      for (const u of [-0.4, -0.13, 0.13, 0.4]) {
        const X = x + r * u,
          Y = my + r * (0.26 - u * u * 0.85)
        face([[X - r * 0.078, Y, z + 0.095], [X + r * 0.078, Y, z + 0.095], [X, Y - r * 0.16, z + 0.095]], pearl)
      }
      for (const u of [-0.24, 0, 0.24]) {
        const X = x + r * u,
          Y = my - r * (0.25 - u * u * 0.6)
        face([[X - r * 0.064, Y, z + 0.095], [X + r * 0.064, Y, z + 0.095], [X, Y + r * 0.12, z + 0.095]], pearl)
      }
    }
    // Left bay: grinning bubbling orange-and-gold slime critter + dangling neon-pink star charm
    glop(-2.743, 1.69, 0.235, '#ff8518', '#a8360e', '#ffd44a', false, 0)
    pipe([[-2.68, 1.34], [-2.665, 1.22]], 0.245, 0.006, '#ffb8ff', 4)
    starLamp(-2.665, 1.155, 0.258, 0.132, '#ff66f4', '#a620b8')
    // Right alcove: cheeky grinning acid-green slime monster + tiny purple/magenta slime pal + stretchy slime tug-of-war
    glop(2.365, 1.368, 0.22, '#1ee896', '#04744e', '#baff36', true, 1)
    glop(3.485, 1.308, 0.168, '#f238c4', '#7d0f94', '#ffa4f4', true, -1)
    pipe(
      [[2.46, 1.322, 1.85], [2.74, 1.245, 0.92], [2.98, 1.222, 0.72], [3.18, 1.248, 0.96], [3.39, 1.288, 1.55]],
      0.334,
      0.026,
      ['#649802', acid, lemon, '#88bc08'],
      6,
    )
    pipe([[2.46, 1.325, 1.95], [2.74, 1.248, 1.02], [2.98, 1.226, 0.82], [3.39, 1.292, 1.62]], 0.342, 0.022, [lemon, pearl, acid], 5, slime)
    drip(2.96, 1.225, 0.338, 0.018, 0.11)

    // ---- Dry Guest Slate Floor, Orange Entry Mat (preserved) & Glowing Lime Slime-Ring Decals ----
    const tile = (x, z, w, h, y, c) =>
      face([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], c)
    for (let i = -4; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        const x = 1.14 * i,
          z = j * 0.857
        tile(x, z, 1.14, 0.857, 0.001, '#130f29')
        tile(x + 0.007, z + 0.011, 1.126, 0.835, 0.003, ['#282643', '#302e57', '#494266', '#333157'])
        tile(x + 0.013, z + 0.821, 1.113, 0.009, 0.004, '#7c759e')
        tile(x + 0.035, z + 0.037, 0.041, 0.036, 0.005, '#9781a5')
      }
    tile(-4.56, 0.856, 9.12, 0.056, 0.006, '#0e1527')
    tile(-4.56, 0.865, 9.12, 0.013, 0.007, '#8387ac')
    for (const [x, c] of [[-3.141, '#427a18'], [-1.12, '#8822ab'], [0, '#6e8c08'], [1.063, '#8822ab'], [2.686, '#427a18']])
      paint(x, 0.009, 0.514, 0.72, 0.52, c, true)
    // Preserved 2.4 x 1.8 m orange entry mat + corner brass rivets
    tile(-2, 1.2, 1.8, 2.4, 0.038, '#693235')
    tile(-1.966, 1.234, 1.732, 2.332, 0.04, '#ffc322')
    tile(-1.942, 1.258, 1.684, 2.284, 0.041, '#fb751d')
    for (const rx of [-1.954, -0.246]) for (const rz of [1.246, 2.4, 3.554]) flatSpot(rx, 0.043, rz, 0.018, 0.018, pearl, '#b86e14', 6)
    for (let i = 0; i < 8; i++) {
      const x = -1.906 + i * 0.187
      for (let j = 0; j < 3; j++) {
        const z = 1.308 + j * 0.748
        face(
          [[x, 0.043, z], [x + 0.052, 0.043, z], [x + 0.306, 0.043, z + 0.624], [x + 0.254, 0.043, z + 0.624]],
          ['#b44518', '#ff9733', '#ffc263', '#af3d11'],
        )
      }
    }
    // Crisp glowing paired lime slime-ring decals + flush neon floor glow halos
    for (const [a, dd, sp] of [
      [0.9, 2.2, 0.5],
      [0.55, 1.95, -0.3],
      [0.5, 1.7, 0.4],
      [0.2, 1.5, -0.4],
      [0.25, 1.25, 0.3],
      [0, 1.05, -0.2],
    ]) {
      paint(a, 0.01, dd, 0.26, 0.19, '#4b8006', true)
      d.fl('ncprints', 256, 128, prints, a, dd, 0.012, 0.4, 0.22, sp + PI / 2)
    }

    for (const [b, name, opts] of [
      [solid, 'Hatchery', {}],
      [glass, 'Gel shells', {transparent: true, opacity: 0.22, depthWrite: false}],
      [slime, 'Slime glaze', {transparent: true, opacity: 0.42, depthWrite: false}],
      [light, 'Blacklight', {transparent: true, blending: T.AdditiveBlending, depthWrite: false}],
    ]) {
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute(b.p, 3))
      geo.setAttribute('color', new T.Float32BufferAttribute(b.c, 3))
      geo.setIndex(b.i)
      const mat = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, ...opts})
      mat.forceSinglePass = true
      const mesh = new T.Mesh(geo, mat)
      mesh.name = 'Mothgoo · ' + name
      mesh.position.copy(V(-28, F0, 34))
      mesh.rotation.y = E
      G.add(mesh)
    }
  }
}
