// The relief pictures of each land.
import {PI, tau, cos, sin} from '../../core/prop-kit.mjs'
import {star8, crystal, leaf, moon, gear, star5} from './ornaments.mjs'

// One big faceted picture, different in every land.
export function picture(b, c, w, y0, y1) {
  const cy = (y0 + y1) / 2,
    H = y1 - y0,
    r = Math.min(w / 2, H / 2) * 0.86,
    z = -0.13
  const S = (pts, x, y, col, d = 0.07, dz = 0, o = {}) => b.slab(pts, d, x, y, z + dz, {c: col, bevel: 0.018, ...o})
  const disc = (x, y, R, col, dz = 0, n = 10, o = {}) => b.cyl(R, 0.05, x, y, z + dz, {c: col, rx: PI / 2, n, ...o})
  const hill = (pts, col, dz) =>
    S(
      pts.map(([u, v]) => [(u * w) / 2, v * H]),
      0,
      y0,
      col,
      0.05,
      dz,
    )
  switch (c.k) {
    case 'tide':
      for (const [k, col, v] of [[0, c.seatd, 0.34], [1, c.seat, 0.23], [2, '#39b8c6', 0.12]])
        S(
          [[-w / 2, 0], [w / 2, 0], ...Array.from({length: 9}, (_, i) => [w / 2 - (w * i) / 8, H * v + (i % 2 ? 0.11 : 0)])],
          0,
          y0,
          col,
          0.05,
          0.06 - k * 0.04,
        )
      S(
        [
          [0, r],
          [r * 0.34, r * 0.45],
          [r * 0.55, 0],
          [r * 0.48, -r * 0.34],
          [0, -r * 0.56],
          [-r * 0.48, -r * 0.34],
          [-r * 0.55, 0],
          [-r * 0.34, r * 0.45],
        ],
        0,
        cy + 0.08,
        c.pop,
        0.08,
        -0.03,
      )
      b.ball(r * 0.24, -r * 0.16, cy + 0.02, z - 0.1, {c: '#ffe3ee', gem: true, s: [1, 1.5, 0.4]})
      for (const k of [-1, 1]) {
        b.ring(r * 0.75, 0.028, 0, cy - 0.05, z - 0.02, {c: c.metal, arc: PI * 0.55, rz: k > 0 ? -PI * 0.28 : PI * 0.72, n: 10, m: 4})
        for (let i = 0; i < 3; i++)
          b.ball(0.09 - i * 0.02, k * (r * 0.85 + i * 0.07), cy + 0.3 + i * 0.24, z, {c: '#8ff0e8', gem: true, s: [1, 1.4, 0.5]})
      }
      break
    case 'star':
      for (let i = 0; i < 16; i++) {
        const a = (i * tau) / 16
        S([[0, 0], [r * 1.02, -r * 0.09], [r * 1.02, r * 0.09]], 0, cy, i % 2 ? c.seatd : c.mid, 0.03, 0.08, {rz: a, bevel: 0})
      }
      S(star8(r * 0.82, r * 0.3), 0, cy, c.metal, 0.07, 0)
      S(star8(r * 0.5, r * 0.2), 0, cy, c.pop, 0.07, -0.06, {rz: PI / 8})
      disc(0, cy, r * 0.14, '#fff1c4', -0.11, 8)
      for (const k of [-1, 1])
        for (let i = 0; i < 3; i++)
          b.box(r * (0.6 - i * 0.12), r * 0.09, 0.05, k * (r * 0.98 - i * 0.06), cy + r * (0.2 - i * 0.17), z - 0.02, {
            c: '#fff1c4',
            rz: k * 0.14,
          })
      break
    case 'pipe':
      disc(0, cy, r * 0.9, c.bronze, 0.04, 12)
      disc(0, cy, r * 0.72, c.deep, 0.01, 12)
      b.ring(r * 0.62, r * 0.11, 0, cy, z - 0.04, {c: c.pop, n: 18, m: 5})
      for (let i = 0; i < 3; i++) b.box(r * 0.1, r * 1.24, 0.05, 0, cy, z - 0.05, {c: c.pop, rz: (i * PI) / 3 + 0.3})
      disc(0, cy, r * 0.19, c.metal, -0.08, 8)
      for (let i = 0; i < 10; i++) {
        const a = (i * tau) / 10
        b.ball(r * 0.055, r * 0.81 * cos(a), cy + r * 0.81 * sin(a), z, {c: c.metal, detail: 0})
      }
      for (const [u, v, s] of [[0.93, -0.55, 1], [1.0, -0.8, 0.7], [-0.95, 0.62, 0.8]])
        b.ball(r * 0.09 * s, u * r, cy + v * r, z - 0.02, {c: c.pop, glow: true, gem: true, s: [1, 1.6, 0.6]})
      break
    case 'dig':
      for (const [k, col, v] of [[0, '#4a2a50', 0.95], [1, '#7a4a68', 0.6], [2, '#a8683a', 0.34], [3, '#d08a43', 0.18]])
        hill([[-1, 0], [1, 0], [1, v * 0.7], [0.45, v], [0, v * 0.78], [-0.5, v * 0.92], [-1, v * 0.66]], col, 0.09 - k * 0.025)
      for (const [u, l, a, col] of [
        [0, 1.55, 0, c.light],
        [-0.3, 1.05, 0.5, c.mid],
        [0.32, 1.15, -0.45, c.pop],
        [-0.55, 0.6, 0.95, c.light],
        [0.6, 0.65, -1, c.mid],
        [0.1, 0.7, -0.15, '#ffe3ff'],
      ])
        crystal(b, u * r, y0 + H * 0.22, z - 0.03, r * 0.17 * Math.min(1, l), r * l, col, a)
      break
    case 'yard':
      disc(w * 0.14, cy + H * 0.14, r * 0.4, '#ffcf6e', 0.08, 14)
      for (let i = 0; i < 9; i++)
        b.box(0.045, r * 0.2, 0.02, w * 0.14 + r * 0.56 * cos((i * PI) / 8), cy + H * 0.14 + r * 0.56 * sin((i * PI) / 8), z + 0.09, {
          c: '#ffcf6e',
          rz: (i * PI) / 8 - PI / 2,
        })
      hill(
        [
          [-1, 0],
          [1, 0],
          [1, 0.62],
          [0.7, 0.62],
          [0.62, 0.4],
          [0.3, 0.4],
          [0.2, 0.24],
          [-0.2, 0.24],
          [-0.32, 0.5],
          [-0.42, 0.72],
          [-0.78, 0.72],
          [-0.84, 0.46],
          [-1, 0.46],
        ],
        c.seatd,
        0.04,
      )
      hill([[-1, 0], [1, 0], [1, 0.34], [0.55, 0.34], [0.45, 0.2], [-0.45, 0.18], [-0.6, 0.36], [-1, 0.36]], c.light, 0)
      for (const k of [-1, 1])
        b.bar([[k * w * 0.36, y0 + 0.04, z - 0.07], [k * w * 0.05, y0 + H * 0.26, z - 0.07]], 0.03, {c: c.metal, n: 4})
      for (let i = 1; i < 6; i++) {
        const t = i / 7
        b.box(w * 0.72 * (1 - t * 0.86), 0.035, 0.03, 0, y0 + 0.04 + (H * 0.26 - 0.04) * t, z - 0.06, {c: c.deep})
      }
      b.box(0.5, 0.3, 0.07, 0, y0 + H * 0.34, z - 0.06, {c: c.pop, bevel: 0.05})
      for (const k of [-1, 1]) disc(k * 0.16, y0 + H * 0.22, 0.08, c.deep, -0.09, 8)
      break
    case 'market':
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12
        disc(r * 0.74 * cos(a), cy + r * 0.74 * sin(a), r * 0.24, i % 2 ? '#f6c766' : c.seat, 0.07, 8)
      }
      disc(0, cy, r * 0.74, c.metal, 0.04, 14)
      for (const [u, v, R, col] of [[-0.3, -0.05, 0.34, '#ff7583'], [0.32, 0, 0.32, '#ffb845'], [0, 0.3, 0.3, c.pop]])
        b.ball(R * r, u * r, cy + v * r, z - 0.02, {c: col, detail: 1, s: [1, 1, 0.45]})
      S([[-r * 0.62, 0], [r * 0.62, 0], [r * 0.34, -r * 0.34], [-r * 0.34, -r * 0.34]], 0, cy - r * 0.2, c.seatd, 0.1, -0.1)
      for (const k of [-1, 1]) leaf(b, k * r * 0.06, cy + r * 0.45, z - 0.13, r * 0.5, k * 0.9, '#86c95d', 0.18)
      break
    case 'clock':
      S(moon(r * 0.95), -r * 0.1, cy, '#f6e7bd', 0.08, 0.02, {rz: -0.25})
      gear(b, r * 0.3, cy - r * 0.18, z - 0.02, r * 0.5, 12, 0.05, c.metal, c.deep)
      gear(b, r * 0.5, cy + r * 0.48, z, r * 0.28, 8, 0.04, c.bronze, c.deep)
      for (const k of [-1, 1])
        for (let i = 0; i < 4; i++)
          leaf(b, k * w * 0.44, y0 + 0.1 + i * H * 0.2, z - 0.03, r * 0.55, -k * (0.5 + (i % 2) * 0.5), i % 2 ? c.leaf2 : c.leaf, 0.1)
      for (const [u, v] of [[-0.15, 0.55], [0.05, 0.75], [-0.7, 0.62]])
        S(star8(r * 0.1, r * 0.04), u * r, cy + v * r, '#f2d6ff', 0.03, 0)
      break
    case 'collect':
      disc(0, cy, r * 0.82, c.metal, 0.05, 14, {s: [1, 1, 1.12]})
      disc(0, cy, r * 0.72, '#e9d3a6', 0.02, 14, {s: [1, 1, 1.12]})
      b.lathe(
        [[0.0, 0], [0.3, 0.04], [0.12, 0.16], [0.2, 0.24], [0.0, 0.26]],
        0,
        cy - r * 0.66,
        z - 0.02,
        {c: c.metal, n: 8, s: [r * 1.1, r * 1.1, r * 0.3]},
      )
      S([[-r * 0.3, -r * 0.34], [r * 0.3, -r * 0.34], [r * 0.12, r * 0.14], [-r * 0.12, r * 0.14]], 0, cy, c.seat, 0.06, -0.04)
      b.ball(r * 0.27, 0, cy + r * 0.34, z - 0.05, {c: c.seat, detail: 1, s: [1.35, 0.85, 0.4]})
      for (const [u, h, a] of [[-0.3, 0.2, 0.6], [0, 0.28, 0], [0.3, 0.2, -0.6]]) {
        b.box(0.022, r * h, 0.022, u * r, cy + r * (0.54 + h * 0.35), z - 0.05, {c: c.seatd, rz: a})
        disc(u * r * 1.25, cy + r * (0.54 + h * 0.85), r * 0.055, c.seat, -0.05, 6)
        disc(u * r * 0.55, cy + r * 0.34, r * 0.045, '#fff0b8', -0.17, 6)
      }
      for (const k of [-1, 1])
        for (let i = 0; i < 5; i++)
          leaf(b, k * r * (0.86 + 0.07 * sin(i * 0.8)), cy - r * 0.7 + i * r * 0.3, z, r * 0.34, k * (0.35 - i * 0.12), c.leaf2, 0.2)
      break
    case 'midway':
      S([[-w * 0.4, 0], [w * 0.4, 0], [w * 0.32, H * 0.46], [-w * 0.32, H * 0.46]], 0, y0 + 0.06, '#e9d3a6', 0.05, 0.05)
      for (const u of [-0.3, -0.1, 0.1, 0.3])
        S([[-w * 0.05, 0], [w * 0.05, 0], [w * 0.035, H * 0.45], [-w * 0.035, H * 0.45]], u * w, y0 + 0.065, c.seat, 0.05, 0.02)
      for (let i = 0; i < 6; i++) {
        const a = -w * 0.44 + (i * w * 0.88) / 6,
          q = a + (w * 0.88) / 6
        S([[0, H * 0.43], [a, 0], [q, 0]], 0, y0 + H * 0.48, i % 2 ? c.seat : '#e9d3a6', 0.07, 0.01)
      }
      S([[-w * 0.1, 0], [w * 0.1, 0], [0, H * 0.34]], 0, y0 + 0.07, c.deep, 0.05, -0.02)
      b.box(0.03, H * 0.12, 0.03, 0, y0 + H * 0.94, z, {c: c.metal})
      b.tri([0, y0 + H, z - 0.02], [0, y0 + H * 0.93, z - 0.02], [w * 0.14, y0 + H * 0.965, z - 0.02], {c: c.pop})
      for (let i = 0; i < 9; i++)
        b.ball(0.04, -w * 0.44 + i * w * 0.11, y0 + H * 0.48, z - 0.08, {c: i % 2 ? c.glow : c.pop, glow: true, detail: 0})
      break
    case 'paper':
      for (let i = 0; i < 5; i++) {
        const u = -w / 2 + (i * w) / 5
        S(
          [[0, 0], [w / 5, 0], [w / 5, H * (i % 2 ? 0.3 : 0.24)], [w / 10, H * (i % 2 ? 0.44 : 0.36)], [0, H * (i % 2 ? 0.24 : 0.3)]],
          u,
          y0,
          i % 2 ? c.mid : '#2f8a8a',
          0.04,
          0.07,
        )
      }
      S(star5(r * 0.8, r * 0.36), 0, cy + r * 0.1, '#f3e2bd', 0.06, 0.01)
      S(star5(r * 0.6, r * 0.27), 0, cy + r * 0.1, '#e8482f', 0.07, -0.04)
      S(star5(r * 0.24, r * 0.11), 0, cy + r * 0.1, '#ffd24a', 0.05, -0.1)
      for (const [u, v, s] of [[-0.95, 0.6, 0.16], [0.9, 0.7, 0.2], [0.8, -0.1, 0.11]])
        S(star5(r * s, r * s * 0.45), u * r, cy + v * r, '#f3e2bd', 0.03, 0)
      break
    case 'cloud':
      S(moon(r * 0.8), -r * 0.05, cy + r * 0.18, '#ffe8b5', 0.08, 0.02, {rz: -0.35})
      for (const [u, v, R] of [[-0.62, -0.55, 0.3], [-0.25, -0.46, 0.42], [0.2, -0.52, 0.38], [0.6, -0.6, 0.28]])
        b.ball(R * r, u * r, cy + v * r, z - 0.02, {c: '#f2dfd0', detail: 1, s: [1, 0.82, 0.35]})
      for (const [u, v, s] of [[0.45, 0.5, 0.2], [0.72, 0.1, 0.12], [-0.8, 0.45, 0.14], [-0.55, 0.75, 0.09]]) {
        S(star5(r * s, r * s * 0.5), u * r, cy + v * r, c.pop, 0.03, 0)
        b.box(0.012, H / 2 - v * r, 0.012, u * r, (cy + v * r + y1) / 2, z + 0.05, {c: c.metal})
      }
      break
    case 'orchard':
      b.bar(
        [[0, y0 + 0.05, z], [0.06, cy - r * 0.2, z], [-0.04, cy + r * 0.25, z]],
        t => 0.07 - 0.04 * t,
        {c: '#9a6a48', n: 5, seg: 8},
      )
      for (let i = 0; i < 4; i++)
        for (const k of [-1, 1])
          leaf(
            b,
            k * 0.02,
            y0 + H * (0.14 + i * 0.17),
            z + 0.02 - (i % 2) * 0.02,
            r * (0.8 - i * 0.08),
            k * (1.25 - i * 0.17),
            i % 2 ? c.leaf2 : c.leaf,
            0.17,
            0.09,
          )
      S(
        [[0, r * 0.5], [r * 0.28, r * 0.14], [r * 0.24, -r * 0.22], [0, -r * 0.34], [-r * 0.24, -r * 0.22], [-r * 0.28, r * 0.14]],
        0,
        cy + r * 0.45,
        c.bloom,
        0.09,
        -0.05,
      )
      b.ball(r * 0.12, 0, cy + r * 0.42, z - 0.13, {c: c.glow, glow: true, detail: 0, s: [1, 1.6, 0.5]})
      for (const [u, v] of [[-0.65, 0.4], [0.7, 0.12], [0.45, 0.7]]) {
        b.ball(r * 0.13, u * r, cy + v * r, z - 0.02, {c: '#ffcf7a', detail: 0, s: [1, 1, 0.5]})
      }
      break
    case 'crew':
      for (const [u, v, wd, hh, col] of [
        [-0.4, -0.45, 0.8, 0.55, c.metal],
        [0.45, -0.45, 0.7, 0.55, '#4cb6b0'],
        [-0.2, 0.15, 0.75, 0.55, '#ffd54a'],
        [0.55, 0.2, 0.5, 0.55, c.light],
        [0.05, 0.7, 0.6, 0.45, '#c9808f'],
      ]) {
        b.box(wd * r, hh * r, 0.09, u * r, cy + v * r, z, {c: col, bevel: 0.04})
        disc(u * r, cy + v * r, Math.min(wd, hh) * r * 0.22, c.deep, -0.055, 8)
      }
      break
    default:
      for (let k = 0; k < 4; k++)
        b.ring(r * (1 - k * 0.2), 0.06, 0, y0 + H * 0.2, z + 0.04 - k * 0.015, {
          c: [c.light, '#ff7583', '#4cb6b0', '#ffb845'][k],
          arc: PI,
          n: 12,
          m: 4,
        })
      b.box(w * 0.9, 0.1, 0.08, 0, y0 + H * 0.2, z, {c: c.deep})
      S(
        [[-r * 0.3, 0], [0, r * 0.34], [r * 0.3, 0], [r * 0.12, 0], [r * 0.12, -r * 0.26], [-r * 0.12, -r * 0.26], [-r * 0.12, 0]],
        0,
        y0 + H * 0.18 - r * 0.0,
        '#ffc93f',
        0.07,
        -0.06,
      )
  }
}
