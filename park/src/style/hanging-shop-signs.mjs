// Second signs: where a shop's own sign is hidden from the street by a stall, a figure or a track, what the place is hangs over the
// street: a skiff, a cup of cloud, a fruit, an oven, a moon with its hoop. Each carries the name on both sides, 2.4 m clear below.
// Also three plain backs that guests walk past: the fly of the Ravine Club tent, the end of the Paper Lane gate and the back of
// Pantry Row. Local frame as for every sign: x along the board, front towards -z.
import {ctx} from '../core/scene-context.mjs'
import {mix, PI, tau, sin, cos} from '../core/prop-kit.mjs'
import {fit} from './walls.mjs'
import {board} from './signage.mjs'
import {voice} from './land-letters.mjs'
import {LANDS} from '../core/lands.mjs'

const arc = (cx, cy, rx, ry, a, b, n) =>
  Array.from({length: Math.abs(b - a) > tau - 0.01 ? n : n + 1}, (_, i) => {
    const t = a + ((b - a) * i) / n
    return [cx + rx * cos(t), cy + ry * sin(t)]
  })
const star = (R, r, n = 5) =>
  Array.from({length: n * 2}, (_, i) => {
    const a = PI / 2 + (i * PI) / n,
      q = i & 1 ? r : R
    return [q * cos(a), q * sin(a)]
  })
const rods = (b, xs, y, up, c) => {
  for (const x of xs) {
    b.bar([[x, y, 0], [x, up, 0]], 0.016, {c, n: 5, smooth: false})
    b.cyl(0.06, 0.04, x, up - 0.02, 0, {c, n: 8})
  }
}
// wall parts leave out the side nobody sees; these hang in the open, so every outline gets its back as well
const both = b => ({
  ...b,
  slab: (p, d, x, y, z, o = {}) => {
    b.slab(p, d, x, y, z, o)
    return b.slab(
      p.map(([u, v]) => [-u, v]),
      d,
      x,
      y,
      z,
      {...o, ry: PI + (o.ry || 0), rz: -(o.rz || 0)},
    )
  },
})
const YARD = LANDS.yard,
  MARKET = LANDS.market,
  WOOD = LANDS.orchard,
  NIGHT = LANDS.midway,
  PAPER = LANDS.paper

const HULL = '#1f3140',
  CUP = '#14605e',
  PEEL = '#5c1f46',
  HEARTH = '#4d1c2b',
  DUSK = '#2a0f3d'
const DRAW = {
  // a racing skiff: hull, fin, two glowing pods, a short sail
  skiff(b, up) {
    b.slab(
      [[-0.98, 0.34], [-0.9, -0.16], [-0.66, -0.34], [0.7, -0.34], [1.02, -0.08], [1.36, 0.4], [0.86, 0.27]],
      0.24,
      0,
      0,
      0,
      {c: [mix(HULL, '#000000', 0.25), HULL]},
    )
    for (const s of [-1, 1])
      b.bar([[-1.0, 0.36, s * 0.13], [0.86, 0.29, s * 0.13], [1.38, 0.43, s * 0.05]], 0.035, {c: YARD.seat[0], n: 5, seg: 6})
    b.slab([[-1.0, 0.3], [-0.5, 0.3], [-0.92, 0.98], [-1.2, 1.02]], 0.07, 0, 0, 0, {c: [YARD.seat[1], YARD.seat[0]]})
    b.bar([[-0.1, 0.3, 0], [-0.02, 1.12, 0]], 0.03, {c: YARD.metal[0], n: 5, smooth: false})
    b.slab([[0.03, 0.42], [0.92, 0.5], [0.42, 0.78], [0.05, 1.1]], 0.035, 0, 0, 0, {c: ['#fff1d0', YARD.wall[2]]})
    b.slab([[0.04, 0.56], [0.8, 0.6], [0.6, 0.68], [0.04, 0.7]], 0.045, 0, 0, 0, {c: YARD.pop})
    for (const s of [-1, 1]) {
      b.cyl(0.13, 0.3, -1.06, -0.0, s * 0.2, {c: YARD.metal, rz: PI / 2, n: 8})
      b.cyl(0.1, 0.05, -1.23, 0, s * 0.2, {c: YARD.glow, rz: PI / 2, n: 8, glow: true})
    }
    b.ball(0.07, 1.36, 0.42, 0, {c: YARD.glow, gem: true, glow: true})
    rods(b, [-0.6, 0.62], 0.32, up, YARD.metal[1])
  },
  // a wide cup of cloud, with somebody looking over the rim
  cup(b, up) {
    b.slab(
      [[-0.92, 0.32], [-0.82, -0.1], [-0.56, -0.36], [0.56, -0.36], [0.82, -0.1], [0.92, 0.32]],
      0.3,
      0,
      0,
      0,
      {c: [mix(CUP, '#000000', 0.2), CUP]},
    )
    b.box(1.94, 0.07, 0.4, 0, 0.35, 0, {c: MARKET.metal[0]})
    b.box(1.0, 0.06, 0.34, 0, -0.43, 0, {c: MARKET.metal[1]})
    b.slab(arc(0, 0, 0.86, 0.09, 0, tau, 12), 0.5, 0, -0.52, 0, {c: MARKET.metal})
    b.ring(0.24, 0.05, 1.02, 0.04, 0, {c: MARKET.seat[0], n: 12, m: 5, s: [0.8, 1, 1]})
    for (const [x, y, r] of [
      [-0.66, 0.46, 0.2],
      [-0.36, 0.6, 0.26],
      [0, 0.52, 0.24],
      [0.34, 0.66, 0.28],
      [0.68, 0.47, 0.2],
      [-0.04, 0.8, 0.2],
    ])
      b.ball(r, x, y, 0, {c: ['#cfe6f2', '#ffffff'], s: [1.15, 0.85, 0.8], detail: 1})
    for (const s of [-1, 1])
      for (const x of [-0.2, 0.1]) {
        b.ball(0.085, x, 0.62, s * 0.2, {c: '#fff6e2', detail: 1, s: [1, 1.1, 0.6]})
        b.ball(0.045, x + 0.01, 0.62, s * 0.25, {c: '#2a1230', detail: 0, s: [1, 1.2, 0.5]})
      }
    b.bar([[0.58, 0.4, 0], [0.74, 0.98, 0], [0.94, 1.04, 0]], 0.032, {c: MARKET.leaf[2], n: 5, smooth: false})
    rods(b, [-0.74, 0.7], 0.38, up, MARKET.metal[1])
  },
  // a ripe fruit on the hook of a bent sapling that grows beside the walk
  fruit(b, up, low) {
    b.ball(0.6, 0, -0.02, 0, {c: [mix(WOOD.pop, PEEL, 0.55), WOOD.pop], n: 14, s: [1.45, 0.95, 0.5]})
    b.box(1.5, 0.44, 0.62, 0, 0, 0, {c: PEEL})
    for (const y of [-0.24, 0.24]) b.box(1.54, 0.04, 0.66, 0, y, 0, {c: WOOD.metal[0]})
    for (let i = 0; i < 5; i++)
      for (const s of [-1, 1])
        b.ball(0.045, (i - 2) * 0.2, -0.38 - 0.03 * cos((i - 2) * 0.8), s * 0.2, {c: WOOD.glow, gem: true, glow: true, s: [1, 1.4, 0.6]})
    b.lathe([[0.001, -0.7], [0.06, -0.62], [0.12, -0.52]], 0, 0, 0, {c: WOOD.leaf[1], n: 6})
    const leaf = (x, y, z, a, l, c, t = 0) =>
      b.slab([[0, 0], [l * 0.4, l * 0.2], [l, 0], [l * 0.4, -l * 0.2]], 0.03, x, y, z, {c, rz: a, ry: t})
    for (const [a, l, c] of [[0.35, 0.62, 1], [2.8, 0.62, 1], [1.0, 0.46, 0], [2.15, 0.46, 0], [-0.1, 0.5, 0], [3.25, 0.5, 0]])
      leaf(0, 0.52, 0, a, l, WOOD.leaf[c])
    b.bar(
      [[1.05, low, 0], [1.13, low + 1.4, 0.03], [1.02, low + 2.8, -0.03], [0.96, 0.55, 0], [0.62, 1.02, 0], [0.16, 1.0, 0], [0, 0.5, 0]],
      t => 0.085 - 0.05 * t,
      {c: [WOOD.seat[1], WOOD.seat[0]], n: 6, seg: 22},
    )
    for (const [x, y, z] of [[-0.09, 0, 0.05], [0.1, 0, 0.02], [0, 0, -0.12]])
      b.bar([[1.05, low + 0.3, 0], [1.05 + x * 1.4, low + 0.02, z * 1.4]], 0.045, {c: WOOD.seat[1], n: 5, smooth: false})
    for (const [x, y, a, c, t] of [
      [1.1, -1.3, 0.5, 1, 0.4],
      [1.06, -0.7, 2.6, 0, -0.5],
      [1.0, -0.1, 0.3, 1, 0.9],
      [0.95, 0.6, 0.6, 0, 0],
      [0.6, 1.03, 1.4, 1, 0.3],
      [0.3, 1.06, 2.2, 0, -0.3],
    ])
      leaf(x, y, 0, a, 0.34, WOOD.leaf[c], t)
  },
  // an oven with its door open: embers, a loaf, a hot arch; it hangs by its own chimney
  oven(b, up) {
    const out = [...arc(0, 0.22, 0.84, 0.86, 0, PI, 12)],
      inn = arc(0, 0.22, 0.56, 0.56, PI, 0, 10)
    b.box(1.72, 0.46, 0.44, 0, 0, 0, {c: [mix(HEARTH, '#000000', 0.2), HEARTH]})
    for (const y of [-0.24, 0.24]) b.box(1.78, 0.05, 0.5, 0, y, 0, {c: MARKET.metal[1]})
    b.slab([...out, ...inn], 0.36, 0, 0, 0, {c: [MARKET.wall[1], MARKET.wall[2]]})
    for (let i = 1; i < 8; i++) {
      const a = (i * PI) / 8
      for (const s of [-1, 1]) b.box(0.03, 0.24, 0.02, 0.7 * cos(a), 0.22 + 0.71 * sin(a), s * 0.19, {c: MARKET.wall[0], rz: a - PI / 2})
    }
    b.slab(arc(0, 0.24, 0.57, 0.55, 0, PI, 10), 0.06, 0, 0, 0, {c: ['#ff9a3a', '#5b1430']})
    for (const s of [-1, 1]) {
      for (const [x, h, c] of [[-0.34, 0.3, '#ffb347'], [-0.12, 0.4, '#ffd98a'], [0.12, 0.32, '#ffb347'], [0.33, 0.36, '#ffd98a']])
        b.slab([[-0.11, 0], [0.11, 0], [0.03, h]], 0.02, x, 0.25, s * 0.045, {c, glow: true})
      b.ball(0.21, 0.02, 0.36, s * 0.11, {c: ['#a4552a', '#e9a85a'], n: 10, s: [1.5, 0.75, 0.45]})
      for (const x of [-0.12, 0.02, 0.16]) b.box(0.025, 0.12, 0.02, x, 0.43, s * 0.2, {c: '#ffe7b8', rz: -0.5})
    }
    b.cyl(0.13, 0.24, 0, 1.14, 0, {c: MARKET.metal, n: 8, r2: 0.1})
    b.cyl(0.07, up - 1.2, 0, (up + 1.2) / 2, 0, {c: MARKET.metal[1], n: 8})
    b.cyl(0.14, 0.05, 0, up - 0.03, 0, {c: MARKET.metal[1], n: 8})
    rods(b, [-0.8, 0.8], 0.22, up, MARKET.metal[1])
  },
  // a crescent holding a hoop, and the ball on its way in
  moon(b, up) {
    b.box(1.6, 0.44, 0.12, 0, 0, 0, {c: [mix(DUSK, '#000000', 0.2), DUSK]})
    for (const y of [-0.23, 0.23]) b.box(1.66, 0.04, 0.16, 0, y, 0, {c: NIGHT.pop, glow: true})
    const a0 = 0.75,
      P = arc(-0.18, 0.82, 0.58, 0.58, a0, tau - a0, 18),
      Q = arc(-0.18 + 0.24, 0.82, 0.44, 0.44, tau - a0 - 0.1, a0 + 0.1, 16)
    b.slab([...P, ...Q], 0.16, 0, 0, 0, {c: ['#e9a93e', '#ffe39a']})
    for (const s of [-1, 1]) {
      b.ball(0.05, -0.5, 0.92, s * 0.11, {c: '#2a1230', detail: 0, s: [1, 1.3, 0.5]})
      b.ring(0.1, 0.018, -0.42, 0.7, s * 0.11, {c: '#8a4a2c', n: 8, m: 3, arc: PI * 0.8, rz: PI * 1.1})
    }
    b.ring(0.25, 0.03, 0.42, 0.72, 0, {c: NIGHT.wall[2], n: 14, m: 5, rx: PI / 2})
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8,
        c = ((i + 0.5) * tau) / 8
      b.bar(
        [[0.42 + 0.25 * cos(a), 0.72, 0.25 * sin(a)], [0.42 + 0.15 * cos(c), 0.4, 0.15 * sin(c)]],
        0.009,
        {c: '#fff0cf', n: 3, smooth: false},
      )
    }
    b.ball(0.17, 0.46, 1.1, 0, {c: [NIGHT.seat[0], '#ff9ad0'], detail: 1})
    b.ring(0.171, 0.014, 0.46, 1.1, 0, {c: '#fff0cf', n: 12, m: 3, ry: 0.5})
    for (const [x, y] of [[0.72, 1.36], [0.78, 0.9]])
      b.slab(star(0.08, 0.035), 0.03, x, y, 0, {c: NIGHT.glow, glow: true})
    rods(b, [-0.7, 0.7], 0.22, up, NIGHT.metal[1])
  },
}
// kind, land, level, x, height, z, angle, name, color, name board w x h and its distance from the middle, ceiling above the floor
const FIGURE_SIGNS = [
  ['skiff', 'yard', '0', 31.75, 3.1, 46.5, -PI / 4, 'Skiff Works', HULL, 1.42, 0.36, -0.155, 5.6],
  ['cup', 'market', '1', -26.7, 3.1, 20.2, -PI / 4, 'Sky Canteen', CUP, 1.36, 0.4, -0.19, 5.3],
  ['oven', 'market', '1', -15.4, 3.1, 18.8, PI / 4, 'Open Oven', HEARTH, 1.56, 0.36, -0.26, 5.3],
  ['moon', 'midway', '1', 35.6, 3.1, 29.3, PI / 2, 'Moon Hoops', DUSK, 1.5, 0.36, -0.1, 5.3],
  ['fruit', 'orchard', '2', 33.1, 3.6, 28.9, -PI / 4, 'High Orchard', PEEL, 1.42, 0.38, -0.35, 0],
]

// the west side of the tent: evening over the ravine, sewn on in cloth
function fly(b) {
  const T = 0.517,
    at = (pts, n, c, o = {}) => b.slab(pts, 0.012, 0, n * sin(T), -n * cos(T), {c, rx: -T, ...o}),
    W = 0.74
  at([[-W, 0.12], [W, 0.12], [W, 1.72], [-W, 1.72]], 0.05, ['#ffcf86', '#e2683c'])
  at(arc(0.3, 1.18, 0.2, 0.2, 0, tau, 14), 0.06, '#fff0c0')
  const ridge = (ys, n, c) => at([[-W, 0.12], ...ys.map((y, i) => [-W + (2 * W * i) / (ys.length - 1), y]), [W, 0.12]], n, c)
  ridge([1.02, 1.02, 1.3, 1.3, 1.08, 0.96, 1.12, 1.12, 0.9], 0.066, '#a8456a')
  ridge([0.8, 0.98, 0.98, 0.74, 0.7, 0.86, 1.0, 1.0, 0.8], 0.074, '#7a2f5c')
  ridge([0.62, 0.6, 0.44, 0.4, 0.5, 0.66, 0.72, 0.7, 0.62], 0.082, '#4a2350')
  at([[-0.05, 0.12], [0.3, 0.12], [0.16, 0.26], [0.2, 0.38], [0.02, 0.5], [-0.03, 0.5], [0.08, 0.37], [0, 0.26]], 0.09, '#3f9bff')
  for (const x of [-W, W])
    at([[x - 0.02, 0.1], [x + 0.02, 0.1], [x + 0.02, 1.74], [x - 0.02, 1.74]], 0.06, '#ffe6a6')
  for (const y of [0.11, 1.73])
    at([[-W, y - 0.02], [W, y - 0.02], [W, y + 0.02], [-W, y + 0.02]], 0.06, '#ffe6a6')
}
const jar = (g, x, y, w, h, c, lid) => {
  g.fillStyle = c
  g.beginPath()
  g.roundRect(x - w / 2, y - h, w, h, w * 0.22)
  g.fill()
  g.fillStyle = lid
  g.fillRect(x - w * 0.42, y - h - w * 0.16, w * 0.84, w * 0.2)
  g.fillStyle = 'rgba(255,255,255,.28)'
  g.fillRect(x - w * 0.34, y - h * 0.85, w * 0.12, h * 0.6)
}

function orchardDusk(g, X, H) {
  const sky = g.createLinearGradient(0, 0, 0, H * 0.7)
  sky.addColorStop(0, '#3a2a63')
  sky.addColorStop(0.55, '#b0578c')
  sky.addColorStop(1, '#ffb98a')
  g.fillStyle = sky
  g.fillRect(0, 0, X, H)
  const dot = (x, y, r, c) => {
    g.fillStyle = c
    g.beginPath()
    g.arc(X * x, H * y, X * r, 0, tau)
    g.fill()
  }
  dot(0.24, 0.24, 0.085, '#fff0c4')
  dot(0.37, 0.14, 0.035, '#ffd7e6')
  for (const [x, y] of [[0.08, 0.12], [0.5, 0.09], [0.62, 0.2], [0.9, 0.1], [0.76, 0.07], [0.12, 0.36]])
    dot(x, y, 0.005, '#fff6dc')
  const hill = (y, a, f, p, c) => {
    g.fillStyle = c
    g.beginPath()
    g.moveTo(0, H)
    for (let i = 0; i <= 24; i++) g.lineTo((X * i) / 24, H * (y - a * sin((i / 24) * f + p)))
    g.lineTo(X, H)
    g.fill()
  }
  hill(0.6, 0.07, 5, 0.4, '#6b4a86')
  hill(0.68, 0.05, 6, 2, '#3f5f74')
  hill(0.77, 0.06, 4, 0.2, '#2f7565')
  g.fillStyle = '#f0c98a'
  g.beginPath()
  g.moveTo(X * 0.36, H)
  g.quadraticCurveTo(X * 0.66, H * 0.88, X * 0.5, H * 0.8)
  g.quadraticCurveTo(X * 0.42, H * 0.75, X * 0.5, H * 0.715)
  g.lineTo(X * 0.515, H * 0.715)
  g.quadraticCurveTo(X * 0.47, H * 0.75, X * 0.58, H * 0.8)
  g.quadraticCurveTo(X * 0.78, H * 0.88, X * 0.62, H)
  g.fill()
  for (const [x, y, s, c] of [[0.33, 0.76, 0.45, 0], [0.7, 0.75, 0.5, 1], [0.14, 0.9, 1, 1], [0.86, 0.92, 1.1, 0]]) {
    const u = X * s
    g.strokeStyle = '#4a2c3a'
    g.lineCap = 'round'
    g.lineWidth = u * 0.035
    g.beginPath()
    g.moveTo(X * x, H * y)
    g.quadraticCurveTo(X * x + u * 0.05, H * y - u * 0.12, X * x, H * y - u * 0.24)
    g.stroke()
    for (const [a, b, r] of [[-0.08, 0.25, 0.085], [0.085, 0.26, 0.08], [0, 0.33, 0.1]]) {
      g.fillStyle = c ? '#4f9f6a' : '#2f8574'
      g.beginPath()
      g.arc(X * x + u * a, H * y - u * b, u * r, 0, tau)
      g.fill()
      g.fillStyle = c ? '#7fc58a' : '#5fb88c'
      g.beginPath()
      g.arc(X * x + u * (a - 0.02), H * y - u * (b + 0.025), u * r * 0.6, 0, tau)
      g.fill()
    }
    for (const [a, b] of [[-0.11, 0.2], [-0.02, 0.23], [0.09, 0.19], [0.04, 0.33], [-0.06, 0.32], [0.12, 0.28]]) {
      g.fillStyle = '#ff84b3'
      g.beginPath()
      g.ellipse(X * x + u * a, H * y - u * b, u * 0.02, u * 0.028, 0, 0, tau)
      g.fill()
      g.fillStyle = '#fff0b4'
      g.beginPath()
      g.arc(X * x + u * a, H * y - u * b, u * 0.009, 0, tau)
      g.fill()
    }
  }
  g.strokeStyle = '#a3c088'
  g.lineWidth = X * 0.022
  g.strokeRect(X * 0.011, X * 0.011, X * 0.978, H - X * 0.022)
}

export function hungFigures() {
  const Y = ctx.P.levels
  for (const [k, land, l, x, h, z, ang, name, bg, w, bh, off, up] of FIGURE_SIGNS) {
    const y = Y[l] + h,
      v = voice(land, name),
      L = LANDS[land]
    fit('figure|' + k, b => DRAW[k](both(b), up - h, 0.08 - h), land, l, x, y, z, ang, false)
    for (const back of [0, PI])
      board({
        key: 'figure|' + name,
        level: l,
        x,
        y,
        z,
        ang: ang + back,
        p: {x: 0, y: 0, z: off, w, h: bh},
        bg,
        px: 300,
        draw: (g, X, H, letters) =>
          letters(
            g,
            v ? v.say(name) : name,
            X / 2,
            H / 2,
            H * (v && !v.up ? 0.56 : 0.5),
            X * 0.94,
            '#fff4da',
            mix(L.glow, bg, 0.45),
            bg,
            'center',
            v,
          ),
      })
  }
  fit('fly|ravine', fly, 'orchard', '2', 37.35, Y[2] + 0.02, 29.3, -PI / 2, false)
  // the end of the gate: a hanging scroll with the lane at night
  fit(
    'gate|scroll',
    b => {
      for (const y of [-1.2, 1.2]) {
        b.cyl(0.05, 0.94, 0, y, -0.06, {c: PAPER.metal[0], rz: PI / 2, n: 8})
        for (const s of [-1, 1]) b.ball(0.065, s * 0.48, y, -0.06, {c: PAPER.leaf[1], detail: 0})
      }
      b.bar([[-0.3, 1.24, -0.06], [0, 1.5, -0.03], [0.3, 1.24, -0.06]], 0.012, {c: PAPER.seat[1], n: 4, smooth: false})
    },
    'paper',
    '2',
    -9.3,
    Y[2] + 1.75,
    12.5,
    PI,
    false,
  )
  board({
    key: 'gate scroll',
    level: '2',
    x: -9.3,
    y: Y[2] + 1.75,
    z: 12.5,
    ang: PI,
    p: {x: 0, y: 0, z: -0.03, w: 0.8, h: 2.36},
    bg: '#f3e2bd',
    px: 300,
    draw: (g, X, H) => {
      g.fillStyle = '#28274f'
      g.fillRect(X * 0.07, H * 0.04, X * 0.86, H * 0.92)
      g.fillStyle = '#ffe2a6'
      g.beginPath()
      g.arc(X * 0.62, H * 0.17, X * 0.17, 0, tau)
      g.fill()
      g.fillStyle = '#28274f'
      g.beginPath()
      g.arc(X * 0.54, H * 0.155, X * 0.15, 0, tau)
      g.fill()
      g.fillStyle = '#f3e2bd'
      for (const [x, y, r] of [[0.22, 0.1, 5], [0.3, 0.24, 4], [0.82, 0.3, 5], [0.17, 0.36, 4], [0.6, 0.34, 3]]) {
        g.beginPath()
        star(r * 1.8, r * 0.7).forEach(([a, c], i) => (i ? g.lineTo(X * x + a, H * y - c) : g.moveTo(X * x + a, H * y - c)))
        g.fill()
      }
      // paper houses climb the lane, each with a lit window
      ;[
        [0.3, 0.96, 0.42, 0.2, '#e4593c'],
        [0.72, 0.96, 0.4, 0.27, '#e9d3a6'],
        [0.36, 0.78, 0.34, 0.16, '#7fb8a8'],
        [0.68, 0.7, 0.32, 0.13, '#e8c57c'],
        [0.42, 0.63, 0.26, 0.1, '#c9668a'],
      ]
        .reverse()
        .forEach(([x, y, w, h, c]) => {
          const a = X * x,
            d = H * y,
            q = (X * w) / 2,
            e = H * h
          g.fillStyle = c
          g.fillRect(a - q, d - e * 0.62, q * 2, e * 0.62)
          g.fillStyle = '#8a3140'
          g.beginPath()
          g.moveTo(a - q * 1.15, d - e * 0.6)
          g.lineTo(a, d - e)
          g.lineTo(a + q * 1.15, d - e * 0.6)
          g.fill()
          g.fillStyle = '#fff0b4'
          g.beginPath()
          g.arc(a, d - e * 0.32, q * 0.3, 0, tau)
          g.fill()
        })
      g.fillStyle = '#28274f'
      g.fillRect(X * 0.07, H * 0.945, X * 0.86, H * 0.015)
    },
  })
  // the maps of the Orchard Trail from behind: the trees at dusk, their fruit lit, and the path that leads up to them
  for (const [n, l, x, z, ang, y = 0] of ctx.P.props)
    if (n === 'map_orchard')
      board({
        key: 'orchard map back',
        level: l,
        x,
        y: Y[l] + 0.08 + y,
        z,
        ang: ang + PI,
        p: {x: 0, y: 1.56, z: -0.046, w: 1.32, h: 1.1},
        bg: '#2b4a3a',
        px: 330,
        draw: orchardDusk,
      })
  // Pantry Row from behind: two painted shelves
  const v = voice('market', 'Pantry Row')
  for (const [i, x, w] of [[0, -24, 1.9], [1, -21.2, 2.1]])
    board({
      key: 'pantry back|' + i,
      level: '1',
      x,
      y: Y[1] + 1.68,
      z: 22.02,
      ang: PI,
      p: {x: 0, y: 0, z: -0.02, w, h: 1.1},
      bg: '#6e2838',
      px: 240,
      draw: (g, X, H, letters) => {
        g.fillStyle = '#f7a35c'
        g.fillRect(X * 0.02, H * 0.035, X * 0.96, H * 0.93)
        g.fillStyle = '#8c3347'
        g.fillRect(X * 0.035, H * 0.065, X * 0.93, H * 0.87)
        const C = ['#56d6b4', '#ffd27f', '#ff86a8', '#86c95d', '#9a7fe0', '#ff9a52'],
          rows = i ? [0.5, 0.88] : [0.88]
        for (const [r, q] of rows.entries()) {
          g.fillStyle = '#f4e2bf'
          g.fillRect(X * 0.06, H * q, X * 0.88, H * 0.035)
          for (let n = 0; n < 9; n++) {
            const a = (n * 5 + r * 3 + i * 2) % 7
            jar(
              g,
              X * (0.12 + n * 0.095),
              H * q,
              X * (0.055 + 0.004 * a),
              H * (0.17 + 0.022 * a),
              C[(n * 2 + r + i) % 6],
              n & 1 ? '#f4e2bf' : '#ab7048',
            )
          }
        }
        if (!i)
          letters(
            g,
            v ? v.say('Pantry Row') : 'Pantry Row',
            X / 2,
            H * 0.32,
            H * 0.2,
            X * 0.8,
            '#fff4da',
            '#d2573a',
            '#8c3347',
            'center',
            v,
          )
      },
    })
}
