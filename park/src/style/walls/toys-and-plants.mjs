// Small things on wall shelves and in wall planters.
import {tau, mix, sin, PI} from '../../core/prop-kit.mjs'
import {leaf, crystal} from './ornaments.mjs'

// ------------------------------------------------------------------ toys (stand on y, about .2-.34 tall)
export const TOYS = ['#ff8fb0', '#5ff0e0', '#ffd24a', '#b4f53a', '#ff7a4d', '#c98bff', '#fff1c4', '#4cb6ff', '#e8482f']

export function toy(b, n, x, y, z, s, a, d) {
  const eye = (dx, dy, r = 0.026) => {
    const u = x + dx * s,
      v = y + dy * s,
      q = z - 0.1 * s,
      w = r * 0.6 * s,
      h = r * 0.9 * s
    b.tri([u - w, v, q], [u + w, v, q], [u, v + h, q], {c: '#140c22'})
    b.tri([u - w, v, q], [u, v - h, q], [u + w, v, q], {c: '#140c22'})
  }
  const turned = (pts, o = {}) => b.lathe(pts, x, y, z, {n: 6, s, ...o})
  switch (n) {
    case 0:
      b.ball(0.1 * s, x, y + 0.09 * s, z, {c: a, detail: 0, s: [1.05, 0.95, 0.9]})
      b.ball(0.082 * s, x, y + 0.22 * s, z, {c: a, detail: 0, s: [1.25, 0.9, 1]})
      for (const [k, h] of [[-1, 0.1], [1, 0.14]]) {
        b.tri(
          [x + k * 0.02 * s, y + 0.27 * s, z],
          [x + k * 0.06 * s, y + 0.27 * s, z],
          [x + k * (0.05 + h * 0.4) * s, y + (0.27 + h) * s, z],
          {c: d},
        )
        b.tri(
          [x + k * 0.02 * s, y + 0.27 * s, z],
          [x + k * (0.05 + h * 0.4) * s, y + (0.27 + h) * s, z],
          [x + k * 0.06 * s, y + 0.27 * s, z],
          {c: d},
        )
        b.ball(0.024 * s, x + k * (0.05 + h * 0.4) * s, y + (0.27 + h) * s, z, {c: d, gem: true})
      }
      eye(-0.035, 0.23)
      eye(0.035, 0.23)
      break
    case 1:
      turned([[0, 0], [0.11, 0.01], [0.1, 0.08], [0.075, 0.09], [0.07, 0.16], [0.04, 0.17], [0, 0.25]], {c: [a, d]})
      break
    case 2:
      b.box(0.2 * s, 0.17 * s, 0.14 * s, x, y + 0.085 * s, z, {c: a})
      b.box(0.045 * s, 0.176 * s, 0.146 * s, x, y + 0.088 * s, z, {c: d})
      for (const k of [-1, 1])
        b.tri([x, y + 0.172 * s, z], [x + k * 0.09 * s, y + 0.23 * s, z], [x + k * 0.05 * s, y + 0.172 * s, z - 0.01], {c: d})
      break
    case 3:
      turned([[0, 0], [0.085, 0.01], [0.1, 0.14], [0.05, 0.22], [0.06, 0.29], [0, 0.29]], {c: [d, a]})
      break
    case 4:
      turned([[0, 0.03], [0.06, 0.04], [0.065, 0.22], [0, 0.36]], {c: [a, '#fff1c4']})
      for (const k of [-1, 1])
        b.slab(
          [[0, 0], [k * 0.08, -0.02], [0, 0.13]].map(([p, q]) => [p * s, q * s]),
          0.02,
          x + k * 0.055 * s,
          y + 0.02 * s,
          z,
          {c: d},
        )
      break
    case 5:
      turned([[0, 0], [0.12, 0.02], [0.12, 0.1], [0.08, 0.18], [0, 0.2]], {c: a})
      eye(-0.04, 0.1, 0.035)
      eye(0.04, 0.1, 0.035)
      b.ball(0.035 * s, x, y + 0.23 * s, z, {c: d, gem: true})
      break
    case 6:
      b.slab(
        [[-0.15, 0.07], [0.15, 0.07], [0.09, 0], [-0.09, 0]].map(([p, q]) => [p * s, q * s]),
        0.11 * s,
        x,
        y,
        z,
        {c: a},
      )
      b.box(0.012, 0.2 * s, 0.012, x, y + 0.17 * s, z, {c: '#e2ac4f'})
      b.tri([x + 0.015, y + 0.11 * s, z], [x + 0.13 * s, y + 0.12 * s, z], [x + 0.015, y + 0.29 * s, z], {c: d})
      break
    default:
      b.box(0.15 * s, 0.15 * s, 0.12 * s, x, y + 0.075 * s, z, {c: a})
      b.box(0.12 * s, 0.11 * s, 0.11 * s, x + 0.015 * s, y + 0.205 * s, z, {c: d, ry: 0.45})
  }
}

export function shelfRow(b, R, x0, x1, y, z, max = 4, scale = 1) {
  const n = Math.max(2, Math.min(max, Math.floor((x1 - x0) / 0.34)))
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n + (R() - 0.5) * 0.06,
      kind = (R() * 8) | 0,
      a = TOYS[(R() * TOYS.length) | 0]
    let d = TOYS[(R() * TOYS.length) | 0]
    if (d === a) d = '#2a1d3d'
    toy(b, kind, x, y, z, (0.88 + R() * 0.4) * scale, a, d)
  }
}
// Which habits each land grows: broad pads, arching fronds, trailing strands, rosettes, crystals, puffs, blades.
export const PLANTS = {
  tide: ['blade', 'pad', 'strand'],
  star: ['pad', 'frond', 'rosette'],
  pipe: ['pad', 'strand', 'pad'],
  dig: ['crystal', 'rosette', 'crystal'],
  yard: ['rosette', 'blade', 'rosette'],
  market: ['pad', 'frond', 'strand'],
  clock: ['frond', 'strand', 'blade'],
  collect: ['pad', 'frond', 'strand'],
  midway: ['frond', 'rosette', 'strand'],
  paper: ['rosette', 'blade', 'pad'],
  cloud: ['puff', 'strand', 'puff'],
  orchard: ['pad', 'frond', 'strand'],
  crew: ['pad', 'rosette', 'frond'],
  under: ['pad', 'strand', 'frond'],
}

export function plant(b, c, R, x, y, how, col) {
  const z = -0.11 - R() * 0.09
  switch (how) {
    case 'pad':
      for (let k = 0; k < 4; k++) {
        const a = R() * tau,
          px = x + (R() - 0.5) * 0.28,
          py = y + (R() - 0.5) * 0.24,
          q = z - k * 0.018,
          r = 0.08 + R() * 0.06
        b.slab(
          [[0, r * 1.25], [r * 0.85, r * 0.35], [r * 0.6, -r * 0.7], [0, -r * 0.95], [-r * 0.6, -r * 0.7], [-r * 0.85, r * 0.35]],
          0.015,
          px,
          py,
          q,
          {c: k % 2 ? col : mix(col, '#000000', 0.18), rz: (R() - 0.5) * 1.6, rx: -0.3},
        )
      }
      break
    case 'frond':
      for (const k of [-1, 0, 1]) {
        const bx = x + k * 0.04,
          ex = x + k * (0.22 + R() * 0.08),
          ey = y + (k ? -0.04 : 0.24),
          mx = x + k * 0.14,
          my = y + 0.2
        let px = bx,
          py = y - 0.08
        for (let i = 1; i <= 3; i++) {
          const t = i / 3,
            qx = (1 - t) * (1 - t) * bx + 2 * (1 - t) * t * mx + t * t * ex,
            qy = (1 - t) * (1 - t) * (y - 0.08) + 2 * (1 - t) * t * my + t * t * ey,
            a = Math.atan2(qx - px, qy - py),
            len = 0.15 - t * 0.07
          for (const s of [-1, 1]) leaf(b, qx, qy, z - 0.02, len, a + s * 1.1, s < 0 ? col : mix(col, '#000000', 0.15), 0.16, 0.02)
          px = qx
          py = qy
        }
        leaf(b, px, py, z - 0.02, 0.09, k * 1.3, col, 0.16, 0.02)
      }
      break
    case 'strand':
      for (let k = 0; k < 2; k++) {
        const sx = x + (k - 0.5) * 0.16 + (R() - 0.5) * 0.05,
          n = 3 + ((R() * 3) | 0)
        let py = y + 0.14
        for (let i = 0; i < n; i++) {
          const px = sx + sin(i * 1.7 + k) * 0.035
          leaf(b, px, py, z - 0.01 * k, 0.11 - 0.008 * i, PI + (i % 2 ? 0.8 : -0.8), i % 2 ? col : mix(col, '#ffffff', 0.14), 0.26, 0.02)
          py -= 0.075
        }
      }
      break
    case 'rosette':
      for (let k = 0; k < 6; k++) leaf(b, x, y, z, 0.19, (k * tau) / 6 + 0.2, k % 2 ? col : mix(col, '#ffffff', 0.16), 0.2, 0.07)
      for (let k = 0; k < 4; k++) leaf(b, x, y, z - 0.05, 0.11, (k * tau) / 4, mix(col, '#ffffff', 0.28), 0.2, 0.07)
      break
    case 'blade':
      for (let k = 0; k < 5; k++)
        leaf(
          b,
          x + (k - 2.5) * 0.04,
          y - 0.16,
          z - (k % 2) * 0.02,
          0.3 + R() * 0.18,
          (k - 2.5) * 0.16 + (R() - 0.5) * 0.2,
          k % 2 ? col : mix(col, '#000000', 0.2),
          0.07,
          0.03,
        )
      break
    case 'crystal':
      for (let k = 0; k < 4; k++)
        crystal(
          b,
          x + (R() - 0.5) * 0.16,
          y - 0.08,
          z + 0.03,
          0.045 + R() * 0.035,
          0.17 + R() * 0.2,
          [c.light, c.pop, c.mid, c.light][k],
          (k - 1.5) * 0.5,
        )
      break
    default:
      for (const [dx, dy, r] of [[0, 0, 0.13], [-0.13, -0.04, 0.09], [0.13, -0.03, 0.1], [0.04, 0.09, 0.08]])
        b.ball(r, x + dx, y + dy, z + 0.03, {c: dy > 0 ? c.bloom : mix(col, '#ffffff', 0.2), detail: 1, s: [1, 0.85, 0.55]})
  }
}
