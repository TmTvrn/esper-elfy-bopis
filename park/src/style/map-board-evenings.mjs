// What a guest sees who walks past a map board from behind: one evening for every land, cut from flat shapes and drawn into the
// board itself. u runs to the right and v up for somebody standing behind it; the picture is 1.32 by 1.1 m. The Orchard Trail
// has its picture in hung-figures.mjs.
import * as T from 'three'
import {LANDS} from '../core/lands.mjs'
const {PI, sin, cos, min, max} = Math,
  tau = PI * 2,
  W = 0.66,
  H = 0.55

function brush(b, mid, z0, lamp) {
  let z = z0
  const p = {}
  const cut = ([u, v]) => new T.Vector2(max(-W, min(W, u)), max(-H, min(H, v)))
  p.poly = (pts, c, glow = false) => {
    let q = pts.map(cut).filter((a, i, l) => a.distanceTo(l[(i + 1) % l.length]) > 1e-4)
    if (q.length < 3) return
    if (T.ShapeUtils.area(q) < 0) q.reverse()
    const out = []
    for (const t of T.ShapeUtils.triangulateShape(q, [])) for (const i of t) out.push([-q[i].x, mid + q[i].y, z])
    z += 0.0016
    if (out.length) b.tri(...out, {c, glow: glow || lamp})
  }
  p.rect = (u, v, w, h, c, glow) =>
    p.poly([[u - w / 2, v - h / 2], [u + w / 2, v - h / 2], [u + w / 2, v + h / 2], [u - w / 2, v + h / 2]], c, glow)
  p.disc = (u, v, r, c, n = 10, glow = false, ry = r) =>
    p.poly(
      Array.from({length: n}, (_, i) => [u + r * cos(((i + 0.5) * tau) / n), v + ry * sin(((i + 0.5) * tau) / n)]),
      c,
      glow,
    )
  p.line = (pts, w, c, glow) => {
    const L = [],
      R = []
    pts.forEach((a, i) => {
      const e = pts[max(0, i - 1)],
        f = pts[min(pts.length - 1, i + 1)],
        d = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1,
        x = ((-(f[1] - e[1]) / d) * w) / 2,
        y = (((f[0] - e[0]) / d) * w) / 2
      L.push([a[0] + x, a[1] + y])
      R.unshift([a[0] - x, a[1] - y])
    })
    p.poly([...L, ...R], c, glow)
  }
  p.hill = (v, a, f, ph, c, n = 8) =>
    p.poly([[-W, -H], [W, -H], ...Array.from({length: n + 1}, (_, i) => [W - (2 * W * i) / n, v + a * sin((1 - i / n) * f + ph)])], c)
  p.stars = (l, c = '#fff4d0', r = 0.012) => {
    for (const [u, v, k = 1] of l)
      p.poly([[u - r * k * 0.7, v], [u, v - r * k], [u + r * k * 0.7, v], [u, v + r * k]], c, true)
  }
  p.moon = (u, v, r, c, a = 0, k = 0.55) =>
    p.poly(
      [
        ...Array.from({length: 10}, (_, i) => {
          const t = a + 0.7 + ((tau - 1.4) * i) / 9
          return [u + r * cos(t), v + r * sin(t)]
        }),
        ...Array.from({length: 7}, (_, i) => {
          const t = a + tau - 0.95 - ((tau - 1.9) * i) / 6
          return [u + r * 0.42 * cos(a) + r * 0.76 * cos(t), v + r * 0.42 * sin(a) + r * 0.76 * sin(t)]
        }),
      ],
      c,
      true,
    )
  return p
}
const gear = (u, v, r, n, a = 0) =>
  Array.from({length: n * 4}, (_, i) => {
    const t = a + ((i + 0.5) * tau) / n / 4,
      q = i % 4 < 2 ? r : r * 0.8
    return [u + q * cos(t), v + q * sin(t)]
  })
const leaf = (u, v, l, a, w = 0.3) =>
  [[0, 0], [0.35, w * 0.7], [0.7, w * 0.55], [1, 0], [0.7, -w * 0.45], [0.35, -w * 0.7]].map(([x, y]) => [u + l * (x * cos(a) - y * sin(a)), v + l * (x * sin(a) + y * cos(a))])
const EVENING = {
  // the spring under two moons
  tide(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#b98ad0', '#241a45'])
    p.stars([[-0.52, 0.42], [0.1, 0.46], [0.3, 0.3], [0.52, 0.44], [-0.5, 0.14], [0.56, 0.16]])
    p.disc(-0.3, 0.3, 0.13, '#fff0c4', 12, true)
    p.disc(0.42, 0.36, 0.055, L.pop, 8, true)
    p.hill(-0.02, 0.06, 5, 0.5, '#59438c')
    p.hill(-0.12, 0.05, 7, 2, L.seat[1])
    p.disc(0, -0.32, 0.56, L.metal[0], 16, false, 0.2)
    p.disc(0, -0.3, 0.5, L.leaf[0], 16, false, 0.16)
    p.disc(0, -0.29, 0.32, L.leaf[1], 12, false, 0.09)
    for (const s of [-1, 1]) {
      p.line([[0, 0.2], [s * 0.12, 0.24], [s * 0.22, 0.1], [s * 0.27, -0.26]], 0.035, '#9fe8ee')
      p.line([[0, 0.1], [s * 0.07, 0.12], [s * 0.12, -0.02], [s * 0.14, -0.27]], 0.028, '#d8fbff')
    }
    p.poly([[-0.04, -0.28], [0.04, -0.28], [0.02, 0.3], [-0.02, 0.3]], ['#7fdde6', '#f2ffff'])
    p.stars([[-0.1, 0.33, 1.6], [0.09, 0.36, 1.4], [0, 0.4, 1.8], [-0.3, -0.02, 1.3], [0.31, 0.02, 1.3]], '#c9fbff')
  },
  // the Sky Train crossing the stars
  star(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#157a80', '#0a1a33'])
    p.stars([
      [-0.56, 0.44],
      [-0.36, 0.3],
      [-0.14, 0.46, 1.6],
      [0.1, 0.38],
      [0.3, 0.47],
      [0.56, 0.3, 1.5],
      [-0.5, 0.08],
      [0.05, 0.22],
      [0.42, 0.12],
      [-0.24, 0.16],
    ])
    p.disc(0.34, 0.3, 0.13, ['#e79a6a', L.pop], 12)
    p.poly([[0.12, 0.22], [0.56, 0.34], [0.57, 0.38], [0.1, 0.25]], '#fff0c4')
    p.hill(-0.3, 0.05, 5, 1, '#0c4d56')
    p.hill(-0.4, 0.04, 8, 2, '#0a343c')
    for (const u of [-0.46, -0.08, 0.3])
      p.poly([[u - 0.03, -H], [u + 0.03, -H], [u + 0.014, -0.17 + u * 0.1], [u - 0.014, -0.17 + u * 0.1]], L.metal[1])
    p.line([[-W, -0.2], [W, -0.07]], 0.035, L.metal[0])
    for (let i = 0; i < 3; i++) {
      const u = -0.42 + i * 0.3,
        v = -0.08 + u * 0.1
      p.poly(
        [[u - 0.135, v - 0.075], [u + 0.13, v - 0.05], [u + (i > 1 ? 0.2 : 0.13), v + 0.01], [u + 0.1, v + 0.1], [u - 0.135, v + 0.08]],
        i & 1 ? L.metal : ['#c9483e', '#ff8f5a'],
      )
      for (const d of [-0.075, 0.03]) p.rect(u + d, v + 0.03 + d * 0.1, 0.075, 0.055, L.glow, true)
    }
    p.poly([[0.38, -0.05], [W, -0.2], [W, 0.08]], ['#2c8f8c', '#7fc9b4'])
  },
  // a tap that drips light into a pool
  pipe(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#3f5a4e', '#191d22'])
    for (const [u, v] of [[-0.45, 0.02], [-0.2, -0.12], [0.48, 0.06], [0.34, -0.1], [-0.5, -0.2]])
      p.rect(u, v, 0.17, 0.07, '#4f6a5d')
    p.poly([[0.0, 0.1], [0.12, 0.1], [0.36, -0.36], [-0.24, -0.36]], ['#a8c84a', '#5d7a3a'])
    p.disc(0.06, -0.38, 0.52, L.metal[1], 16, false, 0.13)
    p.disc(0.06, -0.37, 0.44, L.leaf[1], 14, true, 0.095)
    p.disc(0.06, -0.36, 0.2, '#efffb0', 10, true, 0.045)
    p.line([[-W, 0.36], [-0.3, 0.36], [-0.02, 0.36]], 0.13, L.metal)
    p.rect(-0.42, 0.36, 0.05, 0.19, L.metal[1])
    p.rect(-0.05, 0.36, 0.06, 0.2, L.metal[1])
    p.poly([[-0.02, 0.43], [0.05, 0.42], [0.12, 0.34], [0.12, 0.2], [0, 0.2], [0, 0.29], [-0.02, 0.29]], L.metal)
    p.rect(0.06, 0.19, 0.17, 0.04, L.metal[1])
    p.rect(-0.2, 0.46, 0.03, 0.1, L.seat[0])
    p.rect(-0.2, 0.5, 0.2, 0.035, L.glow)
    for (const [v, r] of [[0.1, 0.028], [-0.04, 0.034], [-0.2, 0.04]])
      p.poly([[0.06, v + r * 2], [0.06 + r, v], [0.06 + r * 0.6, v - r * 0.8], [0.06 - r * 0.6, v - r * 0.8], [0.06 - r, v]], L.pop, true)
  },
  // a lantern in an amber cave
  dig(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#a3653a', '#4a2350'])
    p.disc(0.02, 0.06, 0.4, '#d9803a', 14)
    p.disc(0.02, 0.06, 0.27, '#ffb65a', 12, true)
    p.poly(
      [
        [-W, H],
        [-W, -H],
        [-0.34, -H],
        [-0.47, -0.2],
        [-0.36, 0.05],
        [-0.46, 0.26],
        [-0.24, 0.4],
        [0.06, 0.47],
        [0.28, 0.39],
        [0.4, 0.2],
        [0.36, -0.06],
        [0.5, -0.22],
        [0.36, -H],
        [W, -H],
        [W, H],
      ],
      [L.seat[1], '#2a1740'],
    )
    p.hill(-0.4, 0.03, 7, 0, '#5a3524')
    for (const [u, v, l, a, c] of [
      [-0.42, -0.4, 0.4, 1.75, L.leaf[1]],
      [-0.34, -0.42, 0.28, 1.3, L.wall[2]],
      [-0.5, -0.4, 0.26, 2.1, L.leaf[0]],
      [0.42, -0.42, 0.36, 1.35, L.pop],
      [0.5, -0.4, 0.26, 1.0, '#2f9a98'],
      [0.33, -0.42, 0.2, 1.8, L.wall[2]],
    ])
      p.poly(leaf(u, v, l, a, 0.3), c)
    p.line([[0.02, 0.46], [0.02, 0.24]], 0.012, L.metal[1])
    p.poly([[-0.1, 0.17], [0.14, 0.17], [0.06, 0.26], [-0.02, 0.26]], L.metal)
    p.poly([[-0.08, -0.08], [0.12, -0.08], [0.14, 0.17], [-0.1, 0.17]], ['#ffd27a', '#fff4c8'], true)
    p.rect(0.02, -0.1, 0.26, 0.05, L.metal[1])
    p.line([[0.02, -0.08], [0.02, 0.17]], 0.018, L.metal[1])
  },
  // a signal and the rails at sunset
  yard(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#ffb066', '#6a2f4e'])
    p.disc(-0.12, 0.04, 0.2, '#fff0b0', 14, true)
    p.poly(
      [
        [-W, -0.04],
        [-0.5, 0.14],
        [-0.34, 0.14],
        [-0.28, 0.0],
        [-0.12, -0.04],
        [0.12, -0.03],
        [0.24, 0.12],
        [0.46, 0.12],
        [0.54, 0.22],
        [W, 0.2],
        [W, -H],
        [-W, -H],
      ],
      ['#7a2f3a', '#b4533c'],
    )
    p.hill(-0.12, 0.02, 6, 1, '#4f2740')
    for (let i = 0; i < 5; i++) {
      const t = i / 5,
        v = -0.5 + 0.36 * (1 - (1 - t) * (1 - t)),
        w = 0.62 * (1 - t) + 0.09
      p.rect(-0.1, v, w, 0.036 * (1 - t * 0.75), '#8a5b3a')
    }
    for (const s of [-1, 1])
      p.poly([[-0.1 + s * 0.25, -H], [-0.1 + s * 0.215, -H], [-0.1 + s * 0.018, -0.11], [-0.1 + s * 0.026, -0.11]], L.metal[0])
    p.rect(0.42, -0.12, 0.04, 0.84, L.metal[1])
    p.poly([[0.3, 0.12], [0.54, 0.12], [0.54, 0.42], [0.48, 0.47], [0.36, 0.47], [0.3, 0.42]], '#2b2233')
    p.disc(0.42, 0.36, 0.062, L.pop, 10, true)
    p.disc(0.42, 0.21, 0.062, '#8f3a34', 10)
    p.poly([[0.44, 0.0], [0.62, 0.05], [0.62, -0.04], [0.44, -0.06]], L.seat[0])
  },
  // a hill of fruit under the awnings
  market(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#f7a35c', '#5b2440'])
    p.disc(0.4, 0.12, 0.08, '#fff0c4', 10, true)
    const C = [L.leaf[2], '#ffd05a', L.pop, '#ff8a4a', L.leaf[1], '#b58af0']
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 5 - r; i++) {
        const u = (i - (4 - r) / 2) * 0.2,
          v = -0.25 + r * 0.145
        p.disc(u, v, 0.102, C[(i * 2 + r * 3) % 6], 8)
        p.poly([[u - 0.05, v + 0.03], [u - 0.01, v + 0.065], [u - 0.03, v + 0.02]], '#fff2d8')
      }
    p.poly([[-0.6, -0.33], [0.6, -0.33], [0.5, -0.52], [-0.5, -0.52]], L.metal)
    p.rect(0, -0.33, 1.24, 0.04, L.seat[0])
    for (let i = 0; i < 6; i++) {
      const a = -W + i * 0.22,
        c = i & 1 ? L.metal[0] : L.seat[0]
      p.poly([[a, H], [a + 0.22, H], [a + 0.22, 0.36], [a + 0.165, 0.31], [a + 0.055, 0.31], [a, 0.36]], c)
    }
    p.stars([[-0.56, 0.2, 2], [-0.36, 0.24, 2], [0.12, 0.26, 2], [0.56, 0.24, 2]], L.glow)
  },
  // a crescent among gears and leaves
  clock(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#5fb88c', '#123a3a'])
    p.stars([[-0.5, 0.42], [0.5, 0.44], [0.56, 0.18], [-0.56, 0.12], [0.2, 0.48]])
    p.poly(gear(-0.36, -0.28, 0.27, 8), L.metal)
    p.disc(-0.36, -0.28, 0.13, L.metal[1], 10)
    p.poly(gear(0.38, -0.34, 0.21, 7, 0.2), L.leaf[2])
    p.disc(0.38, -0.34, 0.09, L.metal[1], 8)
    p.poly(gear(0.03, -0.42, 0.13, 6), L.metal[0])
    p.moon(0.02, 0.16, 0.27, L.glow, 0.35)
    for (const [u, v, l, a, c] of [
      [-0.64, -0.5, 0.5, 1.15, L.leaf[0]],
      [-0.6, -0.52, 0.4, 0.5, L.leaf[1]],
      [0.64, -0.5, 0.52, 2.0, L.leaf[0]],
      [0.62, -0.54, 0.38, 2.65, L.leaf[1]],
      [-0.66, 0.5, 0.34, -0.5, L.seat[0]],
      [0.66, 0.5, 0.32, -2.6, L.seat[0]],
    ])
      p.poly(leaf(u, v, l, a), c)
    p.line([[0.02, -0.1], [0.02, -0.22]], 0.01, L.metal[0])
    p.disc(0.02, -0.25, 0.04, L.pop, 8, true)
  },
  // the shelf at night, and one box is awake
  collect(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, [L.wall[0], '#12281f'])
    for (const v of [-0.46, 0.02]) p.rect(0, v, 2 * W, 0.045, L.metal)
    const C = [L.seat[0], '#3b7d57', '#5a5f8a', '#a9803f']
    for (const [u, v, w, h, c] of [
      [-0.48, -0.24, 0.26, 0.36, 0],
      [0.13, -0.27, 0.24, 0.3, 2],
      [0.46, -0.22, 0.27, 0.4, 3],
      [-0.42, 0.21, 0.24, 0.33, 2],
      [-0.08, 0.19, 0.3, 0.29, 1],
      [0.42, 0.2, 0.25, 0.31, 0],
    ]) {
      p.rect(u, v, w, h, C[c])
      p.disc(u, v, min(w, h) * 0.36, '#1c2b28', 8)
      for (const s of [-1, 1])
        p.line([[u + s * 0.045 - 0.022, v + 0.005], [u + s * 0.045, v - 0.012], [u + s * 0.045 + 0.022, v + 0.005]], 0.009, '#7fa08c')
    }
    p.disc(-0.17, -0.22, 0.24, '#4f8a4a', 12)
    p.rect(-0.17, -0.24, 0.27, 0.37, [L.pop, '#ff9a78'])
    p.disc(-0.17, -0.22, 0.115, L.glow, 10, true)
    for (const s of [-1, 1]) {
      p.disc(-0.17 + s * 0.045, -0.2, 0.03, '#2a1230', 6)
    }
    p.line([[-0.215, -0.262], [-0.17, -0.28], [-0.125, -0.262]], 0.014, '#8f2742')
  },
  // tents, and fireworks over them
  midway(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#6c1f7d', '#140822'])
    for (const [u, v, r, c, n] of [[-0.34, 0.26, 0.21, L.pop, 9], [0.3, 0.34, 0.17, L.leaf[2], 8], [0.02, 0.16, 0.13, L.wall[2], 7]])
      for (let i = 0; i < n; i++) {
        const a = (i * tau) / n + 0.2,
          e = a + 0.09
        p.poly(
          [
            [u + r * 0.28 * cos(a), v + r * 0.28 * sin(a)],
            [u + r * cos(a), v + r * sin(a)],
            [u + r * 0.92 * cos(e), v + r * 0.92 * sin(e)],
          ],
          c,
          true,
        )
      }
    p.hill(-0.38, 0.03, 5, 0.5, '#241233')
    for (const [u, w, top, c] of [[-0.32, 0.52, 0.02, L.seat[0]], [0.34, 0.44, -0.06, L.leaf[0]]]) {
      const e = -0.24
      for (let i = 0; i < 5; i++) {
        const a = u - w / 2 + (i * w) / 5,
          q = a + w / 5,
          t = x => u + (x - u) * 0.86,
          k = i & 1 ? '#fff0d8' : c
        p.poly([[u, top], [a, e], [q, e]], k)
        p.poly([[t(a), e], [t(q), e], [t(q), -0.5], [t(a), -0.5]], k)
      }
      p.poly([[u - 0.05, -0.5], [u + 0.05, -0.5], [u, -0.29]], L.glow, true)
      p.poly([[u, top], [u, top + 0.1], [u + 0.09, top + 0.06]], L.glow)
    }
  },
  // mountains folded from paper
  paper(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#f0b878', '#28274f'])
    p.disc(0.24, 0.2, 0.15, L.pop, 14, true)
    for (const [u, v, w, c, d] of [
      [-0.36, 0.2, 0.5, '#7a78b8', '#5a58a0'],
      [0.12, 0.06, 0.46, '#9a7fae', '#6d5a90'],
      [0.5, 0.14, 0.44, '#7a78b8', '#5a58a0'],
      [-0.14, -0.04, 0.44, L.seat[0], L.seat[1]],
      [-0.52, -0.1, 0.4, '#e8c57c', '#b28c5a'],
      [0.4, -0.12, 0.48, L.wall[2], '#c9ab7c'],
    ]) {
      p.poly([[u, v], [u - w / 2, -H], [u + w * 0.08, -H]], c)
      p.poly([[u, v], [u + w * 0.08, -H], [u + w / 2, -H]], d)
      p.poly([[u, v], [u - w * 0.09, v - 0.12], [u + w * 0.02, v - 0.17]], '#fffaf0')
    }
    for (const [u, v, s] of [[-0.12, 0.38, 1], [-0.42, 0.42, 0.7], [0.52, 0.44, 0.6]]) {
      p.poly([[u - 0.09 * s, v], [u, v - 0.05 * s], [u, v + 0.06 * s]], '#fffaf0')
      p.poly([[u, v - 0.05 * s], [u + 0.09 * s, v], [u, v + 0.06 * s]], L.seat[0])
    }
    p.poly([[-W, -0.42], [-0.2, -0.5], [0.2, -0.44], [W, -0.5], [W, -H], [-W, -H]], L.metal[0])
  },
  // the moon asleep on its cloud
  cloud(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#c79ad8', '#33214a'])
    p.stars([[-0.54, 0.4, 1.5], [-0.3, 0.47], [0.5, 0.42, 1.6], [0.56, 0.1], [-0.58, 0.06]])
    p.moon(0.0, 0.12, 0.32, L.glow, 0.5)
    p.line([[-0.19, 0.13], [-0.15, 0.1], [-0.1, 0.12]], 0.016, '#7a4a6a')
    p.disc(-0.2, 0.02, 0.03, L.leaf[2], 6)
    for (const [u, v, r, c] of [
      [-0.5, -0.4, 0.2, L.leaf[1]],
      [0.52, -0.38, 0.22, L.leaf[1]],
      [-0.28, -0.26, 0.18, L.seat[1]],
      [0.3, -0.26, 0.17, L.seat[1]],
      [0.0, -0.24, 0.2, L.seat[0]],
      [-0.2, -0.34, 0.18, L.seat[0]],
      [0.2, -0.35, 0.19, L.seat[0]],
    ])
      p.disc(u, v, r, c, 10)
    p.rect(0, -0.47, 2 * W, 0.16, L.leaf[1])
    p.disc(-0.36, -0.5, 0.2, L.leaf[2], 8)
    p.disc(0.36, -0.5, 0.22, L.leaf[2], 8)
    for (const [u, v] of [[-0.42, 0.24], [0.4, 0.2]]) {
      p.line([[u, H], [u, v]], 0.006, L.metal[0])
      p.stars([[u, v, 3.2]], L.metal[0])
    }
  },
  // a warm mug and a thank-you on the staff room table
  crew(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, [L.wall[1], L.wall[0]])
    p.rect(-0.36, 0.22, 0.44, 0.42, L.wall[2])
    p.rect(-0.36, 0.22, 0.38, 0.36, ['#7a5a9a', '#1f2a52'])
    p.disc(-0.3, 0.28, 0.06, '#fff0c4', 8, true)
    p.stars([[-0.46, 0.34], [-0.44, 0.18]])
    p.rect(-0.36, 0.22, 0.02, 0.36, L.wall[2])
    p.rect(0, -0.42, 2 * W, 0.26, ['#8a5b3a', '#c4935c'])
    p.disc(-0.12, -0.32, 0.24, '#8a5b3a', 12, false, 0.05)
    p.poly(
      [
        ...Array.from({length: 7}, (_, i) => {
          const t = PI / 2 - (i * PI) / 6
          return [0.06 + 0.13 * cos(t), -0.14 + 0.12 * sin(t)]
        }),
        ...Array.from({length: 7}, (_, i) => {
          const t = -PI / 2 + (i * PI) / 6
          return [0.06 + 0.075 * cos(t), -0.14 + 0.068 * sin(t)]
        }),
      ],
      L.seat[1],
    )
    p.poly([[-0.32, 0.02], [0.08, 0.02], [0.06, -0.3], [0.02, -0.33], [-0.26, -0.33], [-0.3, -0.3]], [L.seat[1], L.seat[0]])
    p.disc(-0.12, 0.02, 0.2, '#6a3a24', 12, false, 0.035)
    p.poly(gear(-0.12, -0.15, 0.085, 5, 0.3), L.pop)
    for (const u of [-0.2, -0.05])
      p.line([[u, 0.07], [u + 0.03, 0.14], [u - 0.02, 0.21], [u + 0.02, 0.29]], 0.018, '#dff0f2')
    p.poly([[0.24, -0.34], [0.54, -0.3], [0.5, 0.08], [0.2, 0.04]], '#fff4da')
    p.poly(
      [[0.37, -0.23], [0.46, -0.1], [0.44, -0.05], [0.4, -0.045], [0.37, -0.08], [0.33, -0.055], [0.29, -0.07], [0.28, -0.12]],
      '#e4596a',
    )
  },
  // the last tugger of the evening, one lamp on
  under(p, L) {
    p.rect(0, 0, 2 * W, 2 * H, ['#3a4570', '#141a30'])
    p.poly(
      [...Array.from({length: 9}, (_, i) => [0.6 * cos((i * PI) / 8), -0.2 + 0.66 * sin((i * PI) / 8)]), [-0.6, -H], [0.6, -H]],
      '#2b3558',
    )
    p.poly(
      [...Array.from({length: 9}, (_, i) => [0.46 * cos((i * PI) / 8), -0.2 + 0.5 * sin((i * PI) / 8)]), [-0.46, -H], [0.46, -H]],
      '#1d2544',
    )
    p.rect(0, -0.45, 2 * W, 0.2, L.metal[1])
    p.rect(0, -0.47, 2 * W, 0.02, L.metal[0])
    for (const u of [-0.3, 0, 0.3]) p.rect(u, 0.2, 0.14, 0.022, L.wall[1])
    p.poly([[0.22, -0.2], [W, -0.42], [W, 0.02]], ['#8a7a52', '#c9b06a'])
    p.rect(-0.44, -0.3, 0.36, 0.05, L.wall[1])
    p.rect(-0.52, -0.19, 0.17, 0.17, L.leaf[2])
    p.rect(-0.35, -0.21, 0.15, 0.13, '#c79a66')
    p.rect(-0.45, -0.05, 0.16, 0.1, L.pop)
    p.poly(
      [[-0.22, -0.32], [0.22, -0.32], [0.22, -0.16], [0.12, -0.12], [0.02, -0.12], [-0.02, 0.06], [-0.2, 0.06], [-0.22, -0.1]],
      [L.seat[1], L.seat[0]],
    )
    p.poly([[-0.16, -0.08], [-0.03, -0.08], [-0.05, 0.02], [-0.16, 0.02]], '#bfe6e2')
    p.rect(-0.11, 0.08, 0.26, 0.03, L.metal[0])
    for (const [u, r] of [[-0.56, 0.045], [-0.36, 0.045], [-0.12, 0.07], [0.13, 0.07]]) {
      p.disc(u, -0.35, r, '#17131f', 8)
      p.disc(u, -0.35, r * 0.45, L.metal[0], 6)
    }
    p.disc(0.22, -0.2, 0.042, L.glow, 8, true)
  },
}
// these stand where little light falls on the back, so the whole picture is lit from inside like the maps in front
const DIM = /^(yard|clock|paper|star|dig|crew|under)$/

/** Paints the back of map_<land>: mid is the height of its middle, z the face it lies on. True when the land has a picture. */
export function mapBack(b, k, mid, z) {
  const f = EVENING[k]
  if (!f) return k === 'orchard'
  const L = LANDS[k],
    p = brush(b, mid, z + 0.002, DIM.test(k))
  f(p, L)
  for (const s of [-1, 1]) {
    p.rect(0, s * (H - 0.011), 2 * W, 0.022, L.metal[0])
    p.rect(s * (W - 0.011), 0, 0.022, 2 * H, L.metal[0])
  }
  return true
}
