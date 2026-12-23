// Each land's own arch, post, cornice, crown and trim.
import {sin, PI, cos, mix, tau, shade} from '../../core/prop-kit.mjs'
import {star8, cup, gear, moon, leaf, crystal, star5} from './ornaments.mjs'
import * as T from 'three'

// ------------------------------------------------------------------ arch outlines
// Each returns the head of an opening from [-hw,s] to [hw,s] with its crown near t.
const curve = (hw, s, t, f, n = 12) =>
  Array.from({length: n + 1}, (_, i) => {
    const x = -hw + (2 * hw * i) / n
    return [x, s + (t - s) * f(Math.abs(x) / hw, x / hw)]
  })
const unit = (hw, s, t, pts) => pts.map(([u, v]) => [u * hw, s + (t - s) * v])
const half = pts => [
  ...pts,
  ...pts.slice().reverse()
    .filter(([x]) => x !== 0)
    .map(([x, y]) => [-x, y]),
]
const ARCH = {
  // water drop: round shoulders running up into a flicked point
  tide: (w, s, t) =>
    unit(w, s, t, half([[-1, 0], [-1, 0.26], [-0.9, 0.48], [-0.7, 0.64], [-0.44, 0.73], [-0.2, 0.8], [-0.07, 0.89], [0, 1]])),
  // deco steps
  star: (w, s, t) =>
    unit(w, s, t, half([[-1, 0], [-1, 0.34], [-0.76, 0.34], [-0.76, 0.68], [-0.46, 0.68], [-0.46, 1]])),
  // flat segmental head for a bent pipe
  pipe: (w, s, t) =>
    unit(w, s, t, [[-1, 0], [-0.96, 0.45], [-0.78, 0.68], [-0.4, 0.78], [0, 0.82], [0.4, 0.78], [0.78, 0.68], [0.96, 0.45], [1, 0]]),
  // timber set: two raking braces and a cap beam
  dig: (w, s, t) =>
    unit(w, s, t, [[-1, 0], [-0.62, 0.88], [0.62, 0.88], [1, 0]]),
  // uneven canyon arch
  yard: (w, s, t) =>
    unit(w, s, t, [
      [-1, 0],
      [-0.93, 0.34],
      [-0.7, 0.52],
      [-0.62, 0.82],
      [-0.22, 1],
      [0.16, 0.88],
      [0.5, 0.92],
      [0.72, 0.6],
      [0.95, 0.42],
      [1, 0],
    ]),
  // three awning scallops
  market: (w, s, t) =>
    curve(w, s, t, (u, x) => 0.42 * Math.sqrt(Math.max(0, 1 - x * x * 0.8)) + 0.55 * Math.pow(Math.abs(sin((x + 1) * 1.5 * PI)), 0.6), 24),
  // moon gate: more than half a circle
  clock: (w, s, t) => {
    const R = w,
      cy = t - R
    return Array.from({length: 17}, (_, i) => {
      const a = PI * 1.17 - (PI * 1.34 * i) / 16
      return [R * cos(a), cy + R * sin(a)]
    })
  },
  // oval vitrine
  collect: (w, s, t) => curve(w, s, t, u => Math.sqrt(Math.max(0, 1 - u * u)), 16),
  // music-hall fan: two shoulders and a raised crest
  midway: (w, s, t) =>
    unit(w, s, t, half([[-1, 0], [-0.92, 0.4], [-0.7, 0.62], [-0.46, 0.55], [-0.36, 0.82], [-0.2, 0.95], [0, 1]])),
  // folded paper gable
  paper: (w, s, t) =>
    unit(w, s, t, half([[-1, 0], [-0.7, 0.62], [-0.48, 0.46], [0, 1]])),
  // three puffs
  cloud: (w, s, t) =>
    unit(w, s, t, half([[-1, 0], [-0.98, 0.3], [-0.86, 0.48], [-0.66, 0.52], [-0.54, 0.42], [-0.46, 0.66], [-0.3, 0.88], [0, 1]])),
  // greenhouse rib: pointed
  orchard: (w, s, t) => curve(w, s, t, u => Math.sqrt(Math.max(0, 4 - (u + 1) ** 2)) / 1.732, 14),
  // soft rounded block
  crew: (w, s, t) =>
    unit(w, s, t, [
      [-1, 0],
      [-0.98, 0.55],
      [-0.9, 0.82],
      [-0.74, 0.95],
      [-0.5, 1],
      [0.5, 1],
      [0.74, 0.95],
      [0.9, 0.82],
      [0.98, 0.55],
      [1, 0],
    ]),
  // faceted vault
  under: (w, s, t) => curve(w, s, t, u => Math.sqrt(Math.max(0, 1 - u * u)), 6),
}
// How much of the opening's height the head takes.
const RISE = {
  tide: 0.95,
  star: 0.62,
  pipe: 0.34,
  dig: 0.55,
  yard: 0.8,
  market: 0.5,
  clock: 1,
  collect: 0.62,
  midway: 0.75,
  paper: 0.85,
  cloud: 0.75,
  orchard: 1,
  crew: 0.34,
  under: 0.9,
}

// ------------------------------------------------------------------ posts (centred on x=0, against the wall, 0..h)
export function post(b, c, h, D = 0.36) {
  const z = -D / 2,
    cyl = (r, hh, y, col, o = {}) => b.cyl(r, hh, 0, y, z, {c: col, n: o.n || 6, ...o})
  const foot = (w, col = c.body) => b.box(w, 0.3, D, 0, 0.15, z, {c: col, bevel: 0.03})
  switch (c.k) {
    case 'tide':
      foot(0.3, c.deep)
      cyl(0.1, h - 0.5, 0.3 + (h - 0.5) / 2, [c.bronze, c.metal], {r2: 0.065})
      for (const s of [-1, 1])
        b.bar(
          [
            [0, h - 1.1, z - 0.06],
            [s * 0.14, h - 0.82, z - 0.09],
            [s * 0.19, h - 0.52, z - 0.09],
            [s * 0.11, h - 0.4, z - 0.09],
            [s * 0.07, h - 0.54, z - 0.09],
          ],
          t => 0.04 - 0.025 * t,
          {c: c.metal, n: 4, seg: 10},
        )
      b.ball(0.13, 0, h - 0.12, z, {c: c.pop, gem: true, s: [1, 1.35, 1]})
      cyl(0.15, 0.07, h - 0.3, c.metal)
      break
    case 'star':
      foot(0.34, c.deep)
      b.box(0.24, h - 0.55, D - 0.08, 0, 0.3 + (h - 0.55) / 2, z + 0.04, {c: c.mid, bevel: 0.04})
      b.box(0.06, h - 0.9, 0.04, 0, h / 2, z - D / 2 + 0.08, {c: c.metal})
      for (const [w, y] of [[0.34, h - 0.28], [0.28, h - 0.2], [0.2, h - 0.12]])
        b.box(w, 0.08, D, 0, y, z, {c: c.metal})
      b.slab(star8(0.17, 0.07), 0.06, 0, h - 0.55, z - D / 2 + 0.04, {c: c.pop})
      break
    case 'pipe':
      foot(0.3, c.deep)
      cyl(0.09, h - 0.3, 0.3 + (h - 0.3) / 2, [c.bronze, c.metal], {n: 8})
      for (const y of [0.36, h * 0.5, h - 0.42]) {
        cyl(0.14, 0.09, y, c.bronze, {n: 8})
        b.box(0.3, 0.05, 0.12, 0, y, -0.06, {c: c.deep})
      }
      b.bar([[0, h - 0.24, z], [0, h - 0.1, z - 0.06], [0, h - 0.12, z - 0.2]], 0.035, {c: c.metal, n: 5})
      cup(b, c, 0, h - 0.24, z - 0.2, 0.14, [c.metal, c.deep])
      break
    case 'dig':
      b.box(0.34, 0.14, D, 0, 0.07, z, {c: c.deep})
      b.box(0.22, h - 0.34, 0.24, 0, 0.14 + (h - 0.34) / 2, z + 0.02, {c: [c.seatsh || '#6d4226', '#a3653a'], bevel: 0.035})
      b.box(0.42, 0.2, D, 0, h - 0.1, z, {c: '#a3653a', bevel: 0.04})
      for (const s of [-1, 1])
        b.slab(
          [[0, 0], [s * 0.19, 0], [s * 0.19, 0.06], [0, 0.26]].map(p => p),
          0.2,
          s * 0.02,
          h - 0.46,
          z,
          {c: '#6d4226'},
        )
      for (const y of [0.6, h - 0.75]) b.box(0.26, 0.07, 0.27, 0, y, z + 0.02, {c: c.bronze})
      b.bar([[0, 2.5, z - 0.1], [0, 2.62, z - 0.2], [0, 2.52, z - 0.26]], 0.012, {c: c.deep, n: 4})
      cup(b, c, 0, 2.42, z - 0.26, 0.14, ['#6d4226', c.bronze])
      break
    case 'yard':
      foot(0.34, c.dark)
      b.box(0.1, h - 0.3, 0.14, 0, 0.3 + (h - 0.3) / 2, z + 0.04, {c: c.metal})
      for (const s of [-1, 1]) b.box(0.05, h - 0.3, 0.2, s * 0.085, 0.3 + (h - 0.3) / 2, z + 0.04, {c: c.bronze})
      for (const s of [-1, 1]) b.cyl(0.09, 0.14, s * 0.06, 0.62, z - D / 2 + 0.09, {c: c.deep, rx: PI / 2, n: 8})
      b.box(0.26, 0.5, 0.16, 0, h - 0.4, z - 0.06, {c: c.deep, bevel: 0.04})
      for (const [y, col] of [[h - 0.29, c.glow], [h - 0.51, c.pop]]) {
        b.cyl(0.075, 0.05, 0, y, z - 0.15, {c: mix(col, c.deep, 0.6), glow: true, rx: PI / 2, n: 8})
        b.box(0.19, 0.03, 0.1, 0, y + 0.09, z - 0.17, {c: c.dark})
      }
      break
    case 'market':
      foot(0.32, c.deep)
      b.lathe([[0.14, 0], [0.09, 0.12], [0.07, h * 0.5], [0.09, h - 0.7], [0.14, h - 0.62]], 0, 0.3, z, {c: [c.bronze, c.metal], n: 8})
      for (const [r, y] of [[0.17, h - 0.3], [0.13, h - 0.2], [0.09, h - 0.11]])
        cyl(r, 0.07, y, r === 0.13 ? c.seat : c.metal, {n: 10})
      b.ball(0.09, 0, h - 0.03, z, {c: c.pop, detail: 0})
      for (const y of [1, h * 0.55]) cyl(0.11, 0.08, y, c.seat, {n: 8})
      break
    case 'clock':
      foot(0.32, c.deep)
      cyl(0.05, h - 0.6, 0.3 + (h - 0.6) / 2, c.bronze)
      b.bar(
        Array.from({length: 31}, (_, i) => {
          const a = (i * tau) / 5
          return [0.1 * cos(a), 0.45 + ((h - 1.1) * i) / 30, z + 0.1 * sin(a)]
        }),
        0.024,
        {c: c.metal, smooth: false},
      )
      gear(b, 0, h - 0.36, z - 0.04, 0.2, 8, 0.08, c.metal, c.deep)
      break
    case 'collect':
      foot(0.3, c.deep)
      b.lathe(
        [
          [0.13, 0],
          [0.07, 0.1],
          [0.11, 0.42],
          [0.06, 0.55],
          [0.07, h * 0.55],
          [0.11, h * 0.55 + 0.08],
          [0.06, h * 0.55 + 0.16],
          [0.07, h - 0.95],
          [0.12, h - 0.8],
          [0.07, h - 0.68],
        ],
        0,
        0.3,
        z,
        {c: [c.bronze, c.metal], n: 8},
      )
      b.lathe([[0.04, 0], [0.13, 0.1], [0.15, 0.22], [0.09, 0.34], [0.02, 0.38]], 0, h - 0.4, z, {c: [c.seatd, c.seat], n: 8})
      cup(b, c, 0, h - 0.62, z - 0.17, 0.11, c.metal)
      cyl(0.11, 0.05, h - 0.02, c.bronze)
      cyl(0.12, 0.05, h - 0.4, c.bronze)
      break
    case 'midway':
      foot(0.32, c.deep)
      for (let i = 0, n = Math.round((h - 0.6) / 0.3); i < n; i++)
        cyl(0.1, (h - 0.6) / n, 0.3 + ((h - 0.6) / n) * (i + 0.5), i % 2 ? c.seat : '#e9d3a6', {n: 8})
      b.cyl(0.15, 0.16, 0, h - 0.22, z, {c: c.metal, n: 8, r2: 0.11})
      b.ball(0.11, 0, h - 0.04, z, {c: c.glow, glow: true, detail: 0})
      break
    case 'paper':
      foot(0.28, c.deep)
      b.box(0.16, h - 0.3, 0.2, 0, 0.3 + (h - 0.3) / 2, z + 0.06, {c: c.bronze, bevel: 0.02})
      for (const y of [1.1, h - 0.55]) b.box(0.3, 0.09, D - 0.06, 0, y, z + 0.02, {c: c.metal, bevel: 0.015})
      shade(
        b,
        0,
        h - 1,
        z - 0.1,
        [[0.21, -0.14], [0.13, 0.02], [0.16, 0.05], [0.05, 0.26]],
        [c.seatd, c.light],
        c.glow,
        {n: 8, up: 0.08, r: 0.06},
      )
      b.lathe([[0.215, -0.15], [0.215, -0.11]], 0, h - 1, z - 0.1, {c: '#e8482f', n: 8})
      b.box(0.04, 0.04, 0.18, 0, h - 0.72, z - 0.03, {c: c.deep})
      break
    case 'cloud':
      foot(0.3, c.deep)
      for (let i = 0, n = Math.round((h - 0.7) / 0.5); i < n; i++)
        b.ball(0.13, 0, 0.3 + ((h - 0.7) / n) * (i + 0.5), z + 0.02, {
          c: i % 2 ? c.frame : c.light,
          detail: 1,
          s: [1, (h - 0.7) / n / 0.22, 1],
        })
      for (let i = 1, n = Math.round((h - 0.7) / 0.5); i < n; i++) cyl(0.1, 0.05, 0.3 + ((h - 0.7) / n) * i, c.metal, {n: 8})
      b.slab(moon(0.19), 0.09, 0, h - 0.2, z - 0.06, {c: c.metal, rz: 0.3})
      cup(b, c, 0.06, h - 0.27, z - 0.08, 0.09, c.light)
      cyl(0.09, 0.14, h - 0.42, c.metal)
      break
    case 'orchard':
      foot(0.38, '#41505a')
      b.bar(
        [[0, 0.25, z], [0.04, h * 0.3, z - 0.03], [-0.04, h * 0.6, z], [0.02, h - 0.05, z + 0.02]],
        t => 0.13 - 0.07 * t,
        {c: ['#62412f', '#9a6a48'], n: 6, seg: 10},
      )
      for (const s of [-1, 1])
        b.bar(
          [[s * 0.04, 0.7, z], [s * 0.14, 0.25, z - 0.04], [s * 0.2, 0.02, z - 0.08]],
          t => 0.07 - 0.04 * t,
          {c: '#62412f', n: 5, seg: 6},
        )
      for (const [x, y, col] of [[0.13, h - 0.5, c.bloom], [-0.13, h - 0.95, c.glow]]) {
        b.bar([[0, y + 0.24, z - 0.05], [x, y + 0.18, z - 0.1], [x, y + 0.08, z - 0.1]], 0.012, {c: c.leaf2, n: 4})
        if (col === c.glow) cup(b, c, x, y, z - 0.1, 0.13, [c.bloom, c.leaf2])
        else b.ball(0.09, x, y - 0.02, z - 0.1, {c: col, detail: 0, s: [1, 1.4, 1]})
      }
      for (const s of [-1, 1]) leaf(b, s * 0.03, h - 0.25, z - 0.08, 0.3, s * 1.1, c.leaf2, 0.1)
      break
    case 'crew':
      b.box(0.32, h, D - 0.1, 0, h / 2, z + 0.05, {c: c.body, bevel: 0.06})
      b.box(0.36, 0.9, D, 0, 0.45, z, {c: c.deep, bevel: 0.08})
      for (const y of [0.95, 1.12]) b.box(0.34, 0.08, D - 0.06, 0, y, z + 0.02, {c: c.metal})
      b.box(0.24, 0.09, 0.12, 0, h - 0.5, z - D / 2 + 0.06, {c: c.metal})
      cup(b, c, 0, h - 0.62, z - D / 2 + 0.02, 0.14, c.metal)
      break
    default:
      b.box(0.36, 0.5, D, 0, 0.25, z, {c: c.deep, bevel: 0.03})
      b.box(0.28, h - 0.5, D - 0.08, 0, 0.5 + (h - 0.5) / 2, z + 0.04, {c: c.frame, bevel: 0.03})
      for (const [y, col] of [[1.25, '#ffb845'], [1.42, c.deep]])
        b.box(0.3, 0.15, D - 0.06, 0, y, z + 0.02, {c: col})
      b.box(0.34, 0.2, D, 0, h - 0.3, z, {c: c.body, bevel: 0.04})
  }
}

// ------------------------------------------------------------------ cornices (x from -W/2..W/2, top at h, at most .45 out)
export function cornice(b, c, W, h, open = 1) {
  const bar = (hh, d, y, col, o = {}) => b.box(W, hh, d, 0, y, -d / 2, {c: col, ...o})
  const row = (sp, fn) => {
    const n = Math.max(2, Math.round(W / sp / open))
    for (let i = 0; i < n; i++) fn(-W / 2 + (W * (i + 0.5)) / n, W / n, i)
  }
  switch (c.k) {
    case 'tide':
      bar(0.12, 0.4, h - 0.06, c.metal, {bevel: 0.03})
      bar(0.18, 0.26, h - 0.21, c.frame)
      row(0.5, (x, p, i) =>
        b.slab(
          [[-p / 2, 0], [p / 2, 0], [p * 0.3, -0.1], [0.03, -0.15], [0, -0.22], [-0.03, -0.15], [-p * 0.3, -0.1]],
          0.07,
          x,
          h - 0.3,
          -0.29,
          {c: i % 2 ? c.seat : mix(c.seat, '#8ff0e8', 0.35)},
        ),
      )
      break
    case 'star':
      bar(0.1, 0.44, h - 0.05, c.metal)
      bar(0.1, 0.36, h - 0.15, c.body)
      bar(0.12, 0.28, h - 0.26, c.frame)
      row(0.34, (x, p) => b.box(0.07, 0.17, 0.05, x, h - 0.4, -0.24, {c: c.metal}))
      break
    case 'pipe':
      bar(0.14, 0.34, h - 0.07, c.dark, {bevel: 0.03})
      b.cyl(0.09, W, 0, h - 0.28, -0.3, {c: c.metal, rz: PI / 2, n: 8})
      b.cyl(0.04, W, 0, h - 0.45, -0.22, {c: c.pop, rz: PI / 2, n: 6})
      for (const x of [-W * 0.3, W * 0.3]) {
        b.cyl(0.125, 0.08, x, h - 0.28, -0.3, {c: c.bronze, rz: PI / 2, n: 8})
        b.box(0.07, 0.34, 0.24, x + 0.14, h - 0.27, -0.12, {c: c.deep})
      }
      break
    case 'dig':
      bar(0.22, 0.34, h - 0.11, '#a3653a', {bevel: 0.04})
      row(0.66, (x, p, i) => {
        b.box(0.14, 0.14, 0.14, x, h - 0.29, -0.24, {c: '#6d4226'})
        if (i % 2 === 0)
          for (const [dx, l, a] of [[-0.08, 0.2, 2.7], [0.03, 0.3, PI], [0.12, 0.16, 3.6]])
            crystal(b, x + dx + p * 0.4, h - 0.2, -0.22, 0.05, l, c.light, a)
      })
      break
    case 'yard':
      bar(0.1, 0.34, h - 0.05, c.frame, {bevel: 0.03})
      for (const y of [h - 0.17, h - 0.34]) bar(0.05, 0.3, y, c.metal)
      row(0.4, x => b.box(0.11, 0.3, 0.14, x, h - 0.26, -0.1, {c: c.deep}))
      row(0.55, (x, p, i) =>
        b.tri([x - p / 2, h - 0.38, -0.2], [x, h - 0.62, -0.2], [x + p / 2, h - 0.38, -0.2], {c: i % 2 ? '#e9d3a6' : c.seat}),
      )
      break
    case 'market':
      bar(0.12, 0.3, h - 0.06, c.metal, {bevel: 0.03})
      row(0.36, (x, p, i) => {
        const col = i % 2 ? '#f6e0b0' : c.seat
        b.slab(
          [[-p / 2, 0.14], [p / 2, 0.14], [p / 2, -0.05], [p * 0.3, -0.12], [0, -0.15], [-p * 0.3, -0.12], [-p / 2, -0.05]],
          0.04,
          x,
          h - 0.34,
          -0.4,
          {c: col},
        )
        b.box(p, 0.04, 0.34, x, h - 0.17, -0.26, {c: col, rx: -0.42})
      })
      break
    case 'clock':
      bar(0.1, 0.4, h - 0.05, c.metal)
      bar(0.14, 0.24, h - 0.17, c.frame)
      row(0.95, (x, p, i) => gear(b, x, h - 0.36, -0.27, i % 2 ? 0.13 : 0.18, 8, 0.04, i % 2 ? c.bronze : c.metal, c.deep, 0.05))
      break
    case 'collect':
      bar(0.11, 0.42, h - 0.055, c.metal, {bevel: 0.03})
      bar(0.1, 0.2, h - 0.42, c.metal)
      bar(0.28, 0.08, h - 0.24, c.deep)
      row(0.3, (x, p) => {
        for (const s of [-1, 1]) b.box(0.03, 0.4, 0.03, x, h - 0.24, -0.12, {c: c.bronze, rz: s * Math.atan2(p, 0.28)})
      })
      break
    case 'midway':
      bar(0.16, 0.3, h - 0.08, c.seat, {bevel: 0.04})
      bar(0.04, 0.34, h - 0.19, c.metal)
      b.bar(
        Array.from({length: 9}, (_, i) => [-W / 2 + (W * i) / 8, h - 0.27 - 0.1 * sin(PI * (((i / 8) * 2) % 1)), -0.36]),
        0.012,
        {c: c.deep, n: 4, smooth: false},
      )
      for (let i = 0; i < 6; i++) {
        const u = (i + 0.5) / 6
        b.ball(0.055, -W / 2 + W * u, h - 0.32 - 0.1 * Math.abs(sin(tau * u)), -0.36, {c: i % 2 ? c.glow : c.pop, glow: true, detail: 0})
      }
      break
    case 'paper':
      bar(0.08, 0.4, h - 0.04, c.bronze, {bevel: 0.02})
      row(0.42, (x, p) => {
        const y = h - 0.08,
          z0 = -0.2,
          z1 = -0.38
        for (const s of [-1, 1]) {
          const col = s < 0 ? '#f3e2bd' : '#c9ae84',
            q = [[x + (s * p) / 2, y, z0], [x, y, z1], [x, y - 0.3, z1], [x + (s * p) / 2, y - 0.22, z0]]
          const o = s < 0 ? [0, 1, 2, 3] : [0, 3, 2, 1]
          b.tri(q[o[0]], q[o[1]], q[o[2]], {c: col})
          b.tri(q[o[0]], q[o[2]], q[o[3]], {c: col})
        }
      })
      bar(0.05, 0.3, h - 0.36, '#e8482f')
      break
    case 'cloud':
      bar(0.1, 0.34, h - 0.05, c.metal, {bevel: 0.03})
      row(0.42 / open, (x, p, i) => {
        b.ball(p * 0.6, x, h - 0.22 - (i % 2) * 0.04, -0.2, {c: i % 2 ? c.frame : c.light, detail: 1, s: [1, 0.72, 0.6]})
      })
      break
    case 'orchard':
      bar(0.13, 0.3, h - 0.065, '#8a6a45', {bevel: 0.04})
      b.bar(
        Array.from({length: 7}, (_, i) => [-W / 2 + (W * i) / 6, h - 0.2 - (i % 2) * 0.1, -0.3]),
        0.035,
        {c: c.leaf, n: 5, seg: 14},
      )
      row(0.3, (x, p, i) =>
        leaf(b, x, h - 0.2 - (i % 3) * 0.04, -0.33, 0.24 + (i % 3) * 0.06, PI + ((i % 3) - 1) * 0.55, i % 2 ? c.leaf2 : c.leaf, 0.16),
      )
      row(1.3, x => b.ball(0.07, x + 0.1, h - 0.4, -0.34, {c: c.bloom, detail: 0}))
      break
    case 'crew':
      bar(0.16, 0.3, h - 0.08, c.metal, {bevel: 0.07})
      bar(0.2, 0.2, h - 0.27, c.light)
      row(0.6, (x, p) => b.box(p * 0.5, 0.07, 0.03, x, h - 0.27, -0.215, {c: c.body}))
      break
    default:
      bar(0.14, 0.3, h - 0.07, c.light, {bevel: 0.04})
      b.cyl(0.075, W, 0, h - 0.27, -0.22, {c: '#ff7583', rz: PI / 2, n: 8})
      b.cyl(0.05, W, 0, h - 0.43, -0.16, {c: '#4cb6b0', rz: PI / 2, n: 6})
      row(1.2, x => {
        b.box(0.08, 0.4, 0.07, x, h - 0.34, -0.035, {c: c.deep})
        b.box(0.08, 0.06, 0.3, x, h - 0.37, -0.16, {c: c.deep})
      })
  }
}

// A small crest that sits on an arch crown or a parapet. Radius r.
export function crest(b, c, x, y, z, r) {
  const d = 0.07
  switch (c.k) {
    case 'tide':
      b.ball(r * 0.55, x, y, z, {c: c.pop, gem: true, s: [1, 1.4, 0.6]})
      for (const s of [-1, 1]) {
        leaf(b, x + s * r * 0.3, y - r * 0.4, z, r * 1.3, s * 1.05, c.metal, 0.14)
        leaf(b, x + s * r * 0.2, y - r * 0.5, z + 0.01, r * 1.2, s * 1.9, c.bronze, 0.14)
      }
      break
    case 'star':
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++)
          b.box(r * (1.5 - i * 0.35), r * 0.2, d * 0.6, x + s * r * (1.5 - i * 0.17), y + r * (0.35 - i * 0.3), z, {
            c: c.metal,
            rz: s * 0.12,
          })
      b.slab(star8(r, r * 0.42), d, x, y, z, {c: c.pop, bevel: 0.012})
      break
    case 'pipe':
      b.ring(r * 0.75, r * 0.13, x, y, z, {c: c.pop, n: 12, m: 4})
      for (let i = 0; i < 3; i++) b.box(r * 0.13, r * 1.5, d * 0.7, x, y, z, {c: c.pop, rz: (i * PI) / 3})
      b.cyl(r * 0.24, d + 0.05, x, y, z, {c: c.metal, rx: PI / 2, n: 8})
      break
    case 'dig':
      for (const [dx, l, a, col] of [[0, 1.5, 0, c.pop], [-0.4, 1.05, 0.6, c.light], [0.4, 1.1, -0.6, c.light]])
        crystal(b, x + dx * r, y - r * 0.5, z, r * 0.28, l * r, col, a)
      b.box(r * 1.6, r * 0.3, d * 2, x, y - r * 0.55, z, {c: c.bronze})
      break
    case 'yard':
      b.cyl(r * 0.75, d, x, y, z, {c: c.metal, rx: PI / 2, n: 10})
      b.cyl(r * 0.45, d + 0.03, x, y, z, {c: c.glow, glow: true, rx: PI / 2, n: 10})
      for (const s of [-1, 1]) b.box(r * 1.3, r * 0.22, d, x + s * r * 1.3, y, z, {c: c.seat, rz: s * 0.18})
      break
    case 'market':
      for (const [R, col, k] of [[r, c.metal, 0], [r * 0.72, c.seat, 1], [r * 0.42, c.pop, 2]])
        b.cyl(R, d, x, y, z - 0.02 * k, {c: col, rx: PI / 2, n: 12})
      for (const s of [-1, 1]) leaf(b, x, y + r * 0.8, z - 0.02, r * 0.9, s * 0.9, c.leaf2, 0.18)
      break
    case 'clock':
      gear(b, x, y, z, r, 10, 0.04, c.metal, c.deep, d)
      b.slab(moon(r * 0.55), 0.03, x, y, z - d / 2 - 0.04, {c: c.glow, glow: true, rz: -0.35})
      break
    case 'collect':
      b.cyl(r * 0.8, d, x, y, z, {c: c.metal, rx: PI / 2, n: 12, s: [1, 1, 1.25]})
      b.cyl(r * 0.55, d + 0.03, x, y, z, {c: c.seat, rx: PI / 2, n: 12, s: [1, 1, 1.3]})
      b.ball(r * 0.25, x, y, z - d, {c: c.glow, glow: true, detail: 0})
      for (const s of [-1, 1]) b.ball(r * 0.2, x, y + s * r * 1.15, z, {c: c.metal, detail: 0})
      break
    case 'midway':
      for (let i = 0; i < 7; i++) {
        const a = -1.35 + i * 0.45
        b.slab(
          [[0, 0], [-r * 0.22, r * 1.25], [r * 0.22, r * 1.25]],
          d * 0.6,
          x,
          y - r * 0.5,
          z + (i % 2) * 0.012,
          {c: i % 2 ? c.seat : c.metal, rz: a},
        )
      }
      b.ball(r * 0.3, x, y - r * 0.45, z - 0.04, {c: c.glow, glow: true, detail: 0})
      break
    case 'paper':
      b.slab(star5(r, r * 0.45), d, x, y, z, {c: '#e8482f', bevel: 0.012})
      b.slab(star5(r * 0.5, r * 0.22), 0.02, x, y, z - d / 2 - 0.02, {c: '#f3e2bd'})
      break
    case 'cloud':
      b.slab(moon(r), d, x, y, z, {c: c.glow, glow: true, rz: -0.3})
      for (const [dx, R] of [[0.55, 0.5], [1, 0.34]])
        b.ball(R * r, x + dx * r, y - r * 0.6, z, {c: c.light, detail: 1, s: [1, 0.7, 0.45]})
      break
    case 'orchard':
      b.ball(r * 0.55, x, y + r * 0.1, z, {c: c.bloom, detail: 1, s: [0.85, 1.25, 0.6]})
      for (const s of [-1, 1]) {
        leaf(b, x, y - r * 0.6, z - 0.02, r * 1.6, s * 1.15, c.leaf2, 0.18)
        leaf(b, x, y - r * 0.5, z, r * 1.2, s * 0.5, c.leaf, 0.18)
      }
      break
    case 'crew':
      b.box(r * 1.8, r * 1.8, d, x, y, z, {c: c.metal, bevel: 0.04})
      b.cyl(r * 0.55, d, x, y, z - 0.03, {c: c.light, rx: PI / 2, n: 10})
      break
    default:
      b.box(r * 2.4, r * 0.9, d, x, y, z, {c: '#ffb845', bevel: 0.02})
      for (const s of [-1, 1]) b.box(r * 0.25, r * 1.05, 0.02, x + s * r * 0.5, y, z - d / 2 - 0.02, {c: c.deep, rz: -0.5})
  }
}

// Trim line round an opening, following the arch and dropping down both jambs.
export function trim(b, c, pts, y0, z, r = 0.038, col = c.metal, glow = false) {
  let P = [[pts[0][0], y0], ...pts, [pts.at(-1)[0], y0]].map(([x, y]) => new T.Vector2(x, y))
  P = P.filter((p, i) => !i || p.distanceTo(P[i - 1]) > 0.012)
  const n = P.length,
    dir = i => P[i + 1].clone().sub(P[i]).normalize(),
    L = [],
    R = []
  for (let i = 0; i < n; i++) {
    const e = dir(Math.max(0, i - 1)),
      f = dir(Math.min(n - 2, i)),
      m = new T.Vector2(-e.y - f.y, e.x + f.x).normalize(),
      k = r / Math.max(0.55, m.dot(new T.Vector2(-f.y, f.x)))
    L.push(P[i].clone().addScaledVector(m, k))
    R.push(P[i].clone().addScaledVector(m, -k))
  }
  // local z is north, so the face we see is the lower z
  const f = z - r,
    k = z + r,
    at = (v, zz) => [v.x, v.y, zz],
    out = []
  for (let i = 0; i < n - 1; i++) {
    const a = L[i],
      bb = L[i + 1],
      cc = R[i + 1],
      d = R[i]
    out.push(at(d, f), at(cc, f), at(bb, f), at(d, f), at(bb, f), at(a, f))
    out.push(at(a, f), at(bb, f), at(bb, k), at(a, f), at(bb, k), at(a, k))
    out.push(at(cc, f), at(d, f), at(d, k), at(cc, f), at(d, k), at(cc, k))
  }
  b.tri(...out, {c: col, glow})
}

// Wall face with an arched hole: from y0 up to yt, spanning +-bw.
export function spandrel(b, pts, bw, y0, yt, depth, z, col) {
  const l = pts[0][0],
    r = pts.at(-1)[0]
  b.slab([[-bw, y0], [l, y0], ...pts, [r, y0], [bw, y0], [bw, yt], [-bw, yt]], depth, 0, 0, z, {c: col})
}
export const head = (c, hw, top, sill) => {
  const s = top - Math.min(RISE[c.k] * hw, (top - sill) * 0.55)
  return {s, pts: ARCH[c.k](hw, s, top)}
}
