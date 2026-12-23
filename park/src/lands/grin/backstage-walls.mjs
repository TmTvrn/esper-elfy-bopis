// What the show remembers, on the three bare walls backstage of Grin: a hundred nights of bills pasted over each other at
// the street end, the cast's height chart opposite the costumes, and the back of the great moon flat at the north end.
import {mix, sunlit, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {gatherStillModel, BR, setLandMetal} from '../../motion/merged-models.mjs'
import {board} from '../../style/signage.mjs'
const G = 1.52,
  INK = '#22103a',
  WOOD = '#c98f56',
  WOOD2 = '#7d5232',
  WARM = '#ffdf9c'
const rnd = n => {
  const s = Math.sin(n * 91.7 + 13.1) * 43758.5453
  return s - Math.floor(s)
}
// ---- painted bills. Each one is a small poster of its own, then all are pasted at a slant, oldest at the bottom.
const grin = (g, x, y, r, c) => {
  g.fillStyle = c
  g.beginPath()
  g.moveTo(x - r, y - r * 0.25)
  g.quadraticCurveTo(x, y + r * 0.35, x + r, y - r * 0.25)
  g.quadraticCurveTo(x, y + r * 1.35, x - r, y - r * 0.25)
  g.fill()
  g.fillStyle = '#fff6e0'
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7,
      u = x - r * 0.86 + t * r * 1.72,
      k = 1 - Math.abs(t - 0.5) * 1.5
    g.beginPath()
    g.moveTo(u - r * 0.11, y - r * 0.14 + r * 0.22 * k)
    g.lineTo(u + r * 0.11, y - r * 0.14 + r * 0.22 * k)
    g.lineTo(u, y - r * 0.1 + r * 0.62 * k)
    g.fill()
  }
}
const rays = (g, x, y, R, c) => {
  g.fillStyle = c
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14
    g.beginPath()
    g.moveTo(x, y)
    g.arc(x, y, R, a, a + tau / 28)
    g.fill()
  }
}
const eyes = (g, x, y, r, c) => {
  for (const s of [-1, 1]) {
    g.fillStyle = '#fff6e0'
    g.beginPath()
    g.arc(x + s * r * 1.15, y, r, 0, tau)
    g.fill()
    g.fillStyle = c
    g.beginPath()
    g.arc(x + s * r * 1.0, y + r * 0.15, r * 0.48, 0, tau)
    g.fill()
  }
}
const ART = [
  (g, w, h) => {
    rays(g, w / 2, h * 0.45, w, '#ffb13d')
    eyes(g, w / 2, h * 0.33, w * 0.11, INK)
    grin(g, w / 2, h * 0.52, w * 0.36, '#b3203f')
  },
  (g, w, h) => {
    g.fillStyle = '#ffe9a8'
    g.beginPath()
    g.arc(w * 0.5, h * 0.42, w * 0.33, 0, tau)
    g.fill()
    g.fillStyle = '#3a2478'
    g.beginPath()
    g.arc(w * 0.64, h * 0.36, w * 0.28, 0, tau)
    g.fill()
    for (let i = 0; i < 12; i++) {
      g.fillStyle = '#ffe9a8'
      g.fillRect(w * rnd(i), h * 0.72 * rnd(i + 40), w * 0.03, w * 0.03)
    }
  },
  (g, w, h) => {
    for (let i = 0; i < 7; i++) {
      g.fillStyle = i % 2 ? '#c42a48' : '#fff0d0'
      g.fillRect((i * w) / 7, 0, w / 7 + 1, h * 0.7)
    }
    g.fillStyle = '#ffcf52'
    g.beginPath()
    g.moveTo(w * 0.12, h * 0.7)
    g.lineTo(w * 0.5, h * 0.14)
    g.lineTo(w * 0.88, h * 0.7)
    g.fill()
    eyes(g, w / 2, h * 0.5, w * 0.08, INK)
  },
  (g, w, h) => {
    g.fillStyle = '#ff7fb0'
    g.beginPath()
    g.ellipse(w / 2, h * 0.48, w * 0.24, h * 0.26, 0, 0, tau)
    g.fill()
    for (const s of [-1, 1]) {
      g.strokeStyle = '#ff7fb0'
      g.lineWidth = w * 0.05
      g.beginPath()
      g.moveTo(w / 2 + s * w * 0.1, h * 0.3)
      g.quadraticCurveTo(w / 2 + s * w * 0.3, h * 0.2, w / 2 + s * w * 0.22, h * 0.08)
      g.stroke()
    }
    eyes(g, w / 2, h * 0.42, w * 0.09, INK)
    grin(g, w / 2, h * 0.56, w * 0.17, '#6b1450')
  },
  (g, w, h) => {
    for (let r = 6; r > 0; r--) {
      g.fillStyle = r % 2 ? '#0f6b70' : '#5ff0d8'
      g.beginPath()
      g.arc(w / 2, h * 0.42, w * 0.08 * r, 0, tau)
      g.fill()
    }
    g.fillStyle = '#ffd54a'
    g.beginPath()
    g.arc(w / 2, h * 0.42, w * 0.09, 0, tau)
    g.fill()
  },
  (g, w, h) => {
    g.fillStyle = '#fff6e0'
    g.beginPath()
    g.moveTo(w * 0.24, h * 0.2)
    g.quadraticCurveTo(w * 0.5, h * 0.08, w * 0.76, h * 0.2)
    g.quadraticCurveTo(w * 0.86, h * 0.5, w * 0.68, h * 0.72)
    g.lineTo(w * 0.5, h * 0.52)
    g.lineTo(w * 0.32, h * 0.72)
    g.quadraticCurveTo(w * 0.14, h * 0.5, w * 0.24, h * 0.2)
    g.fill()
    eyes(g, w / 2, h * 0.33, w * 0.08, '#c42a48')
  },
]
const BILLS = [
  ['#e8622f', 'GRIN'],
  ['#3a2478', 'MOON NIGHT'],
  ['#ffe2a8', 'OPENING'],
  ['#4fc4b8', 'THE GULP'],
  ['#ffd54a', 'ENCORE'],
  ['#c42a48', 'TOOTH DANCE'],
]
const bill = (g, L, W, H, x, y, w, h, a, k, n) => {
  const [bg, name] = BILLS[k],
    dark = k === 1 || k === 5 || k === 0
  g.save()
  g.translate(x * W, y * H)
  g.rotate(a)
  w *= W
  h *= W
  g.fillStyle = 'rgba(10,4,20,.45)'
  g.fillRect(-w / 2 + 3, -h / 2 + 4, w, h)
  g.translate(-w / 2, -h / 2)
  g.beginPath()
  g.moveTo(0, 0)
  for (let i = 1; i <= 6; i++) g.lineTo((w * i) / 6, h * 0.012 * (rnd(n + i) - 0.5))
  if (n % 3 === 0) {
    g.lineTo(w, h * 0.72)
    g.lineTo(w * 0.86, h * 0.8)
    g.lineTo(w * 0.9, h * 0.9)
    g.lineTo(w * 0.7, h)
  } else g.lineTo(w, h)
  if (n % 4 === 1) {
    g.lineTo(w * 0.3, h)
    g.lineTo(w * 0.2, h * 0.9)
    g.lineTo(w * 0.06, h * 0.86)
    g.lineTo(0, h * 0.74)
  } else g.lineTo(0, h)
  g.closePath()
  g.clip()
  g.fillStyle = bg
  g.fillRect(0, 0, w, h)
  ART[k](g, w, h)
  g.fillStyle = dark ? '#24102c' : '#8f1a36'
  g.fillRect(0, h * 0.76, w, h * 0.24)
  L(g, name, w / 2, h * 0.855, h * 0.12, w * 0.9, '#fff0c8', dark ? '#24102c' : '#8f1a36', bg)
  g.strokeStyle = dark ? '#ffcf82' : '#8f1a36'
  g.lineWidth = w * 0.02
  g.strokeRect(w * 0.04, h * 0.03, w * 0.92, h * 0.94)
  g.fillStyle = 'rgba(60,30,40,.16)'
  for (let i = 0; i < 4; i++) g.fillRect(w * rnd(n + i * 7), 0, w * 0.02, h)
  g.restore()
}
const PASTE = [
  [0.1, 0.2, 0.24, 0.36, -0.05, 2],
  [0.34, 0.17, 0.24, 0.36, 0.04, 4],
  [0.6, 0.2, 0.25, 0.37, -0.03, 0],
  [0.88, 0.18, 0.25, 0.37, 0.05, 3],
  [0.12, 0.52, 0.25, 0.37, 0.06, 5],
  [0.9, 0.53, 0.25, 0.37, -0.05, 1],
  [0.1, 0.85, 0.25, 0.37, -0.04, 3],
  [0.36, 0.84, 0.25, 0.37, 0.05, 1],
  [0.64, 0.86, 0.25, 0.37, -0.06, 5],
  [0.89, 0.86, 0.25, 0.37, 0.04, 4],
  [0.33, 0.48, 0.24, 0.35, -0.07, 4],
  [0.68, 0.47, 0.24, 0.35, 0.06, 2],
  [0.5, 0.5, 0.42, 0.62, 0.025, 0],
]

// ---- the cast, cut out of board, feet on the rail: [name, height, body colour, shape]
const CAST = [
  ['Nib', 0.62, '#ffd04a', 0],
  ['Bramble', 1.35, '#58b85a', 1],
  ['The Gulp', 1.02, '#ff7a5a', 2],
  ['Mab', 1.72, '#ff8fc4', 3],
  ['Lady Crescent', 2.12, '#ffe6a4', 4],
  ['Devoura', 2.42, '#a45ce0', 5],
]

function person(b, h, c, k) {
  const dk = mix(c, INK, 0.4),
    w = [0.2, 0.24, 0.36, 0.2, 0.22, 0.27][k],
    hr = [0.17, 0.19, 0.0, 0.19, 0.22, 0.2][k],
    hy = h - hr - (k === 3 ? 0.28 : k === 5 ? 0.36 : k === 4 ? 0.05 : 0.08),
    pair = (x, y, r, z = -0.05) => {
      for (const s of [-1, 1]) {
        b.cyl(r, 0.02, x + s * r * 1.1, y, z, {c: '#fff8e4', rx: PI / 2, n: 10})
        b.cyl(r * 0.5, 0.02, x + s * r * 0.95, y - r * 0.1, z - 0.014, {c: INK, rx: PI / 2, n: 8})
      }
    }
  if (k === 2) {
    b.slab(
      [[-0.36, 0], [0.36, 0], [0.42, 0.35], [0.36, 0.75], [0.18, 0.98], [-0.18, 0.98], [-0.36, 0.75], [-0.42, 0.35]],
      0.05,
      0,
      0,
      0,
      {c: [dk, c]},
    )
    b.slab([[-0.3, 0.5], [0, 0.4], [0.3, 0.5], [0.22, 0.18], [-0.22, 0.18]], 0.03, 0, 0, -0.03, {c: '#6b1430'})
    for (let i = 0; i < 5; i++)
      b.slab([[-0.05, 0], [0.05, 0], [0, -0.1]], 0.02, -0.22 + i * 0.11, 0.47 - 0.02 * (2 - Math.abs(i - 2)), -0.05, {c: '#fff6e0'})
    pair(0, 0.72, 0.1)
    return
  }
  b.slab(
    [[-w, 0], [w, 0], [w * 0.8, hy * 0.45], [w * 0.45, hy - hr * 0.7], [-w * 0.45, hy - hr * 0.7], [-w * 0.8, hy * 0.45]],
    0.05,
    0,
    0,
    0,
    {c: [dk, c]},
  )
  b.slab([[-w * 0.78, hy * 0.42], [w * 0.78, hy * 0.42], [w * 0.74, hy * 0.5], [-w * 0.74, hy * 0.5]], 0.02, 0, 0, -0.03, {c: BR})
  for (const s of [-1, 1])
    b.slab(
      [[0, 0], [0.06, 0.02], [w * 0.7 + 0.08, -hy * 0.3], [w * 0.7, -hy * 0.34]].map(([x, y]) => [s * x, y]),
      0.04,
      s * w * 0.4,
      hy * 0.8,
      -0.01,
      {c: dk},
    )
  const q = []
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    q.push([hr * cos(a) * (k === 1 ? 1.25 : 1), hr * sin(a)])
  }
  b.slab(q, 0.055, 0, hy, -0.005, {c: [c, sunlit(c, 0.3)]})
  pair(0, hy + 0.02, hr * 0.28)
  b.bar(
    [[-hr * 0.45, hy - hr * 0.38, -0.045], [0, hy - hr * 0.62, -0.045], [hr * 0.45, hy - hr * 0.38, -0.045]],
    0.012,
    {c: '#8f1a36', n: 4, seg: 4},
  )
  if (k === 0 || k === 1)
    for (const s of [-1, 1])
      b.slab(
        [[0, 0], [0.06, 0], [0.05, 0.16]].map(([x, y]) => [s * x, y]),
        0.03,
        s * hr * 0.5,
        hy + hr * 0.75,
        0,
        {c: dk},
      )
  if (k === 3)
    b.slab(
      [[-0.24, 0], [0.24, 0], [0.12, 0.08], [0.1, 0.3], [-0.1, 0.3], [-0.12, 0.08]],
      0.05,
      0,
      hy + hr * 0.7,
      -0.01,
      {c: ['#8f1a36', '#d23a52']},
    )
  if (k === 4) {
    b.slab(
      [[-0.3, -0.12], [-0.1, 0.02], [0.1, 0.02], [0.3, -0.12], [0.26, 0.12], [0.1, 0.24], [-0.1, 0.24], [-0.26, 0.12]],
      0.04,
      0,
      hy + 0.02,
      0.02,
      {c: ['#e88a3a', '#ffd27a']},
    )
  }
  if (k === 5)
    for (const s of [-1, 1])
      b.slab(
        [[0, 0], [0.1, 0], [0.24, 0.2], [0.2, 0.4], [0.12, 0.2]].map(([x, y]) => [s * x, y]),
        0.04,
        s * 0.06,
        hy + hr * 0.8,
        0,
        {c: ['#b3203f', BR]},
      )
}

export function buildBackstageWalls() {
  setLandMetal('midway')
  // the street end
  board({
    key: 'bills',
    level: 'G',
    x: -41.93,
    y: G,
    z: 55.93,
    ang: PI,
    p: {x: 0, y: 1.5, w: 3.16, h: 2.72, z: -0.05},
    bg: '#2b1838',
    px: 230,
    draw: (g, W, H, L) => {
      g.fillStyle = '#3a2246'
      g.fillRect(0, 0, W, H)
      for (let i = 0; i < 60; i++) {
        g.fillStyle = ['#e8d9b8', '#c4633f', '#8a6fb0'][i % 3]
        g.globalAlpha = 0.5
        g.fillRect(W * rnd(i), H * rnd(i + 90), W * 0.05 * rnd(i + 30), H * 0.03)
      }
      g.globalAlpha = 1
      PASTE.forEach(([x, y, w, h, a, k], n) => bill(g, L, W, H, x, y, w, h, a, k, n))
    },
  })
  // the long wall
  board({
    key: 'heights',
    level: 'G',
    x: -43.92,
    y: G,
    z: 67.5,
    ang: PI / 2,
    p: {x: 0, y: 2.77, w: 3.0, h: 3.0, z: -0.12},
    bg: '#1d5f66',
    px: 170,
    draw: (g, W, H, L) => {
      g.fillStyle = '#1d5f66'
      g.fillRect(0, 0, W, H)
      for (let i = 0; i < 6; i++) {
        g.fillStyle = i % 2 ? '#236f74' : '#1d5f66'
        g.fillRect((i * W) / 6, 0, W / 6, H)
      }
      for (let i = 0; i <= 30; i++) {
        const y = H - (i * H) / 30
        g.fillStyle = '#ffe9b8'
        g.fillRect(0, y - 1, i % 5 ? W * 0.035 : W * 0.08, i % 5 ? 1.5 : 3)
        g.fillRect(W - (i % 5 ? W * 0.035 : W * 0.08), y - 1, W * 0.08, i % 5 ? 1.5 : 3)
        if (i % 5 === 0 && i && i < 30) {
          g.globalAlpha = 0.35
          g.fillRect(0, y - 1, W, 1.5)
          g.globalAlpha = 1
          L(g, String(i / 10), W * 0.12, y - H * 0.02, H * 0.04, W * 0.08, '#ffe9b8', '#1d5f66', '#1d5f66')
        }
      }
      CAST.forEach(([n, h], i) => {
        const x = (W * (i + 0.62)) / 6.25,
          y = H - (h * H) / 3
        g.fillStyle = '#ffd54a'
        g.fillRect(x - W * 0.055, y - 2, W * 0.11, 3)
        L(g, n, x, y - H * 0.028, H * 0.034, W * 0.15, '#fff6dc', '#1d5f66', '#1d5f66')
        for (let k = 1; k < 4; k++) {
          g.fillStyle = 'rgba(255,246,220,.5)'
          g.fillRect(x - W * 0.03, y + k * H * 0.018 * (1 + rnd(i + k)), W * 0.045, 1.5)
        }
      })
    },
  })
  // the north end: canvas from behind, the moon showing through it, and the stencil for the crew
  board({
    key: 'moonflat',
    level: 'G',
    x: -42.2,
    y: G,
    z: 84.0,
    ang: 0,
    p: {x: 0, y: 1.62, w: 2.9, h: 3.5, z: -0.06},
    bg: '#d9c8a6',
    px: 170,
    draw: (g, W, H, L) => {
      g.fillStyle = '#d9c8a6'
      g.fillRect(0, 0, W, H)
      for (let i = 0; i < 40; i++) {
        g.fillStyle = i % 2 ? 'rgba(150,110,80,.13)' : 'rgba(255,248,225,.2)'
        g.fillRect(W * rnd(i), 0, W * 0.05 * rnd(i + 9), H)
      }
      g.globalAlpha = 0.38
      g.fillStyle = '#5b3f98'
      g.fillRect(0, 0, W, H * 0.8)
      g.fillStyle = '#ffdf8a'
      g.beginPath()
      g.arc(W * 0.5, H * 0.4, W * 0.37, 0, tau)
      g.fill()
      g.fillStyle = '#5b3f98'
      g.beginPath()
      g.arc(W * 0.64, H * 0.35, W * 0.29, 0, tau)
      g.fill()
      g.fillStyle = '#2a8a86'
      g.beginPath()
      g.moveTo(0, H * 0.82)
      g.quadraticCurveTo(W * 0.3, H * 0.66, W * 0.55, H * 0.8)
      g.quadraticCurveTo(W * 0.8, H * 0.9, W, H * 0.72)
      g.lineTo(W, H)
      g.lineTo(0, H)
      g.fill()
      g.globalAlpha = 1
      L(g, '7', W * 0.29, H * 0.46, H * 0.34, W * 0.4, '#3a1a2c', '#a08f94', '#a08f94')
      L(g, 'GRIN · MOON', W * 0.5, H * 0.735, H * 0.075, W * 0.8, '#3a1a2c', '#b7a69c', '#b7a69c')
      L(g, 'THIS SIDE BACK', W * 0.5, H * 0.93, H * 0.05, W * 0.6, '#fff0c8', '#5f7f74', '#5f7f74')
    },
  })
  gatherStillModel('Grin · what the show remembers', 'propsG', b => {
    b.at(-41.93, G, 55.93, PI, () => {
      // a batten above and below, a lamp on two arms, the paste pot on its hook
      for (const h of [0.12, 2.88]) b.box(3.26, 0.09, 0.09, 0, h, -0.05, {c: [WOOD2, WOOD], bevel: 0.012})
      for (const s of [-1, 1]) b.box(0.09, 2.85, 0.09, s * 1.6, 1.5, -0.05, {c: [WOOD2, WOOD], bevel: 0.012})
      for (const s of [-1, 1]) {
        b.bar([[s * 0.9, 2.9, -0.06], [s * 0.9, 3.1, -0.22], [s * 0.9, 2.98, -0.42]], 0.018, {c: BR, n: 5, seg: 5})
        b.lathe([[0.16, 0], [0.12, 0.09], [0.03, 0.15]], s * 0.9, 2.88, -0.44, {n: 10, c: ['#8f1a36', BR]})
        b.ball(0.075, s * 0.9, 2.87, -0.44, {c: WARM, glow: true, detail: 1})
      }
      b.bar([[1.2, 0.5, -0.08], [1.2, 0.52, -0.2], [1.2, 0.44, -0.22]], 0.014, {c: BR, n: 4})
      b.lathe([[0.1, 0], [0.13, 0.22], [0.12, 0.22]], 1.2, 0.18, -0.22, {n: 10, c: ['#5c6672', '#b7bfc7']})
      b.cyl(0.115, 0.02, 1.2, 0.38, -0.22, {c: '#f4ead0', n: 10})
      b.bar([[1.2, 0.36, -0.22], [1.27, 0.66, -0.16]], 0.017, {c: WOOD, n: 5})
      b.box(0.12, 0.1, 0.05, 1.28, 0.7, -0.155, {c: '#f4ead0', rz: -0.2})
    })
    b.at(-43.92, G, 67.5, PI / 2, () => {
      b.box(3.06, 3.06, 0.05, 0, 2.77, -0.08, {c: '#123f46'})
      for (const s of [-1, 1]) b.box(0.07, 3.12, 0.09, s * 1.54, 2.77, -0.1, {c: [WOOD2, BR], bevel: 0.012})
      b.box(3.2, 0.12, 0.2, 0, 4.36, -0.12, {c: ['#8d5a2b', BR], bevel: 0.02})
      b.box(3.16, 0.07, 0.26, 0, 1.25, -0.14, {c: ['#8d5a2b', BR], bevel: 0.012})
      CAST.forEach(([, h, c, k], i) => b.at(3 * ((i + 0.62) / 6.25 - 0.5), 1.285, -0.19, 0, () => person(b, h - 0.02, c, k)))
      for (const s of [-1, 0, 1]) {
        b.bar([[s * 1.05, 4.4, -0.16], [s * 1.05, 4.5, -0.38]], 0.016, {c: BR, n: 4})
        b.lathe([[0.13, 0], [0.1, 0.08], [0.03, 0.13]], s * 1.05, 4.38, -0.42, {n: 9, c: ['#8f1a36', BR]})
        b.ball(0.06, s * 1.05, 4.37, -0.42, {c: WARM, glow: true, detail: 1})
      }
      b.box(0.05, 0.02, 0.36, 1.38, 1.285 + 0.62 + 0.9, -0.3, {c: WOOD})
      b.box(0.05, 0.3, 0.03, 1.38, 1.285 + 0.62 + 0.76, -0.14, {c: WOOD}) // the sliding stick
    })
    b.at(-42.2, G, 84, 0, () => {
      const pine = (x, y, w, h, rz = 0, z = -0.1, c = [WOOD2, WOOD]) => b.box(w, h, 0.08, x, y, z, {c, rz, bevel: 0.01})
      for (const s of [-1, 1]) pine(s * 1.42, 1.62, 0.13, 3.56)
      for (const y of [-0.1, 1.12, 3.34]) pine(0, y, 2.96, 0.13)
      pine(-0.92, 0.52, 0.09, 1.35, -0.9, -0.11)
      pine(0.92, 0.52, 0.09, 1.35, 0.9, -0.11)
      pine(1.02, 2.3, 0.09, 2.2, 0.42, -0.11)
      for (const x of [-1.42, 1.42])
        for (const y of [-0.1, 1.12, 3.34]) {
          b.slab(
            [[-0.2, -0.05], [0.2, -0.05], [0.05, 0.2], [-0.05, 0.2]],
            0.03,
            x * 0.97,
            y + (y > 3 ? -0.1 : 0.02),
            -0.16,
            {c: '#e6b57a', rz: y > 3 ? PI : 0},
          )
          for (const q of [-0.07, 0.07]) b.ball(0.018, x * 0.97 + q, y + (y > 3 ? -0.1 : 0.02), -0.185, {c: INK, detail: 0})
        }
      // a line made fast, a sandbag, and a lamp someone forgot to unclip
      b.box(0.3, 0.05, 0.06, 0.62, 1.12, -0.18, {c: BR})
      b.box(0.06, 0.08, 0.08, 0.62, 1.12, -0.15, {c: BR})
      for (let k = 0; k < 3; k++)
        b.ring(0.1 + 0.02 * k, 0.018, 0.62, 0.93 - 0.04 * k, -0.2 - 0.01 * k, {c: '#e8d9b8', n: 12, m: 4, s: [1, 1.4, 1]})
      b.bar([[0.62, 1.15, -0.2], [0.66, 2.2, -0.18], [0.6, 3.4, -0.14]], 0.016, {c: '#e8d9b8', n: 4})
      b.bar([[-1.2, 3.34, -0.16], [-1.2, 3.2, -0.36]], 0.018, {c: INK, n: 4})
      b.lathe([[0.15, 0], [0.12, 0.12], [0.04, 0.18]], -1.2, 3.04, -0.42, {n: 10, c: [INK, '#c42a48'], rx: -0.35})
      b.ball(0.08, -1.2, 3.04, -0.43, {c: WARM, glow: true, detail: 1})
      for (const x of [0.98, 1.24])
        b.lathe([[0.001, 0], [0.17, 0.05], [0.15, 0.24], [0.05, 0.3], [0.09, 0.36]], x, 1.19, -0.2, {n: 8, c: ['#8a4a2f', '#c4793f']})
    })
  })
}
