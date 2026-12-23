// The boards the signs are painted on, in each land's own outline, with their lamps.
import {cos, sin, PI, shade, tau} from '../../core/prop-kit.mjs'
import {LANDS} from '../../core/lands.mjs'
import {star2} from './pictograms.mjs'

// ---------- land frames
// Outline round a w x h board, at least m outside it, in that land's shape. u scales the ornament.
export function outline(k, w, h, m, u) {
  const X = w / 2 + m,
    Y = h / 2 + m,
    P = [],
    arc = (cx, cy, rx, ry, a0, a1, n) => {
      for (let i = 0; i <= n; i++) {
        const a = a0 + ((a1 - a0) * i) / n
        P.push([cx + rx * cos(a), cy + ry * sin(a)])
      }
    }
  const bumps = (x0, x1, y, amp, n) => {
    for (let i = 0; i < n; i++) {
      const a = x0 + ((x1 - x0) * i) / n,
        d = (x1 - x0) / n
      P.push([a, y], [a + d * 0.25, y + amp * 0.75], [a + d * 0.5, y + amp], [a + d * 0.75, y + amp * 0.75])
    }
    P.push([x1, y])
  }
  const n = Math.max(2, Math.round(w / (0.42 * Math.max(u, 0.4))))
  switch (k) {
    case 'tide':
      bumps(-X, X, -Y, -0.035 * u, n)
      P.push([X + 0.12 * u, 0])
      bumps(X, -X, Y, 0.09 * u, n)
      P.push([-X - 0.12 * u, 0])
      break
    case 'star': {
      const s = 0.07 * u,
        c = Math.min(w * 0.22, 0.5)
      P.push(
        [-X, -Y - s],
        [X, -Y - s],
        [X, -Y],
        [X + s, -Y],
        [X + s, Y - s],
        [X, Y - s],
        [X, Y],
        [X - s, Y],
        [X - s, Y + s],
        [c, Y + s],
        [c, Y + s * 2],
        [-c, Y + s * 2],
        [-c, Y + s],
        [-X + s, Y + s],
        [-X + s, Y],
        [-X, Y],
        [-X, Y - s],
        [-X - s, Y - s],
        [-X - s, -Y],
        [-X, -Y],
      )
      break
    }
    case 'pipe': {
      const c = 0.07 * u
      P.push([-X + c, -Y], [X - c, -Y], [X, -Y + c], [X, Y - c], [X - c, Y], [-X + c, Y], [-X, Y - c], [-X, -Y + c])
      break
    }
    case 'dig':
      P.push(
        [-X - 0.08 * u, -Y - 0.05 * u],
        [-w * 0.2, -Y],
        [w * 0.15, -Y - 0.04 * u],
        [X + 0.05 * u, -Y],
        [X + 0.02 * u, 0],
        [X + 0.1 * u, Y + 0.04 * u],
        [w * 0.3, Y + 0.02 * u],
        [w * 0.05, Y + 0.1 * u],
        [-w * 0.28, Y + 0.03 * u],
        [-X - 0.06 * u, Y + 0.08 * u],
        [-X - 0.01, 0.05 * u],
      )
      break
    case 'yard':
      P.push([-X, -Y], [X, -Y], [X, Y])
      for (let i = 1; i < 10; i++) {
        const t = i / 10
        P.push([X - 2 * X * t, Y + 0.2 * u * sin(PI * t)])
      }
      P.push([-X, Y])
      break
    case 'market':
      P.push([-X, -Y])
      for (let i = 0; i < n; i++) {
        const d = (2 * X) / n,
          a = -X + d * i
        P.push([a + d * 0.2, -Y - 0.07 * u], [a + d * 0.5, -Y - 0.1 * u], [a + d * 0.8, -Y - 0.07 * u], [a + d, -Y])
      }
      P.push([X, Y], [X * 0.6, Y + 0.07 * u], [-X * 0.6, Y + 0.07 * u], [-X, Y])
      break
    case 'clock': {
      const e = Math.min(Y * 0.62, 0.2 * u + 0.02)
      arc(X, 0, e, Y, -PI / 2, PI / 2, 8)
      arc(-X, 0, e, Y, PI / 2, PI * 1.5, 8)
      break
    }
    case 'collect': {
      P.push([-X, -Y], [X, -Y])
      arc(X, 0, 0.16 * u, Y * 0.72, -PI / 2, PI / 2, 6)
      P.push([X, Y])
      arc(0, Y, w * 0.2, 0.1 * u, 0, PI, 8)
      P.push([-X, Y])
      arc(-X, 0, 0.16 * u, Y * 0.72, PI / 2, PI * 1.5, 6)
      break
    }
    case 'midway':
      P.push(
        [-X, -Y],
        [X, -Y],
        [X + 0.09 * u, Y],
        [X * 0.66, Y + 0.04 * u],
        [X * 0.3, Y + 0.1 * u],
        [0, Y + 0.26 * u],
        [-X * 0.3, Y + 0.1 * u],
        [-X * 0.66, Y + 0.04 * u],
        [-X - 0.09 * u, Y],
      )
      break
    case 'paper': {
      const f = 0.1 * u
      P.push(
        [-X, -Y],
        [X, -Y],
        [X + f * 1.5, -Y * 0.5],
        [X + f * 0.4, 0],
        [X + f * 1.5, Y * 0.5],
        [X, Y],
        [0, Y + 0.05 * u],
        [-X, Y],
        [-X - f * 1.5, Y * 0.5],
        [-X - f * 0.4, 0],
        [-X - f * 1.5, -Y * 0.5],
      )
      break
    }
    case 'cloud':
      bumps(-X, X, -Y, -0.08 * u, Math.max(2, n - 1))
      arc(X, 0, 0.13 * u, Y, -PI / 2, PI / 2, 6)
      bumps(X, -X, Y, 0.13 * u, Math.max(2, n - 1))
      arc(-X, 0, 0.13 * u, Y, PI / 2, PI * 1.5, 6)
      break
    case 'orchard':
      P.push([-X + 0.08 * u, -Y], [X - 0.08 * u, -Y], [X, -Y + 0.08 * u], [X, Y])
      for (let i = 1; i < 12; i++) {
        const t = i / 12
        P.push([X - 2 * X * t, Y + 0.24 * u * Math.pow(1 - Math.abs(2 * t - 1), 0.6)])
      }
      P.push([-X, Y], [-X, -Y + 0.08 * u])
      break
    case 'under': {
      const c = 0.1 * u
      P.push(
        [-X + c, -Y],
        [X - c, -Y],
        [X, -Y + c],
        [X, Y],
        [X * 0.55, Y + 0.11 * u],
        [0, Y + 0.15 * u],
        [-X * 0.55, Y + 0.11 * u],
        [-X, Y],
        [-X, -Y + c],
      )
      break
    }
    default: {
      const r = Math.min(0.14 * u, Y * 0.6)
      arc(X - r, -Y + r, r, r, -PI / 2, 0, 4)
      arc(X - r, Y - r, r, r, 0, PI / 2, 4)
      arc(-X + r, Y - r, r, r, PI / 2, PI, 4)
      arc(-X + r, -Y + r, r, r, PI, PI * 1.5, 4)
    }
  }
  return P.filter((p, i) => {
    const q = P[(i + 1) % P.length]
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4
  })
}

// Metal edge and coloured surround, symmetric front and back; the board face is at |z| = .045.
export function plate(b, k, w, h, u, z = 0) {
  const L = LANDS[k]
  b.slab(outline(k, w, h, 0.085 * u, u), 0.04, 0, 0, z, {c: L.metal[0], bevel: 0.012})
  b.slab(outline(k, w, h, 0.04 * u, u), 0.09, 0, 0, z, {c: k === 'paper' ? L.wall[1] : k === 'cloud' ? L.wall[2] : L.seat[0]})
}
// ---------- what makes each shop sign its land's
const gem = (b, r, x, y, z, c, glow = true) => b.ball(r, x, y, z, {c, gem: true, glow})
// Rim-up profile and sides of the little shade over each board; it turns its back to the reader and its light to the name.
const HOOD = {
  tide: [[[0.13, -0.1], [0.1, 0.03], [0.02, 0.1]], 6],
  star: [[[0.11, -0.1], [0.09, -0.06], [0.04, 0.02], [0.015, 0.12]], 8],
  pipe: [[[0.1, -0.11], [0.08, 0.08], [0.03, 0.1]], 8],
  dig: [[[0.13, -0.08], [0.1, 0.02], [0.03, 0.12]], 4],
  yard: [[[0.11, -0.1], [0.11, 0.04], [0.05, 0.1]], 8],
  market: [[[0.14, -0.07], [0.09, 0.02], [0.02, 0.09]], 10],
  clock: [[[0.12, -0.1], [0.075, -0.03], [0.065, 0.06], [0.01, 0.1]], 8],
  collect: [[[0.12, -0.08], [0.11, 0.02], [0.04, 0.09]], 6],
  midway: [[[0.13, -0.1], [0.03, 0.1]], 8],
  paper: [[[0.13, -0.09], [0.07, 0.01], [0.09, 0.02], [0.02, 0.1]], 8],
  cloud: [[[0.12, -0.08], [0.13, 0], [0.08, 0.08], [0.01, 0.1]], 7],
  orchard: [[[0.13, -0.11], [0.085, -0.03], [0.08, 0.04], [0.015, 0.12]], 6],
}

export function lamp(b, k, x, y) {
  const L = LANDS[k],
    m = L.metal[0],
    z = -0.3,
    H = HOOD[k]
  b.bar([[x, y - 0.1, 0.02], [x, y + 0.12, -0.04], [x, y + 0.16, -0.2], [x, y + 0.08, z]], 0.016, {c: L.metal[1], n: 4, seg: 6})
  if (H) {
    const c =
      {
        tide: [L.pop, m],
        pipe: L.metal,
        dig: L.seat,
        yard: [L.seat[0], L.seat[0]],
        market: [L.seat[0], m],
        collect: L.seat,
        midway: [L.seat[0], L.wall[2]],
        paper: [L.metal[0], L.wall[2]],
        cloud: [L.wall[2], L.seat[0]],
        orchard: [L.leaf[2], L.leaf[0]],
      }[k] || m
    shade(b, x, y, z, H[0], c, L.glow, {n: H[1], rx: 0.6, up: 0.0, r: 0.05})
  } else {
    b.chamfer(k === 'crew' ? 0.2 : 0.34, 0.05, 0.12, x, y + 0.03, z, {c: m, r: 0.016})
    b.box(k === 'crew' ? 0.2 : 0.34, 0.09, 0.016, x, y - 0.015, z - 0.052, {c: m})
    b.box(k === 'crew' ? 0.14 : 0.3, 0.012, 0.05, x, y, z + 0.01, {c: L.glow, glow: true})
  }
}
export const DRESS = {
  tide(b, L, x, h) {
    for (const s of [-1, 1]) {
      const P = []
      for (let i = 0; i <= 14; i++) {
        const t = i / 14,
          a = -PI / 2 + t * PI * 2.6,
          r = 0.21 * (1 - t * 0.72)
        P.push([s * (x - 0.06 + r * cos(a)), -h * 0.42 + r * sin(a) * 0.9, -0.1])
      }
      b.bar(P, t => 0.028 * (1 - t * 0.6), {c: L.metal[0], n: 5, seg: 18})
      gem(b, 0.075, s * (x + 0.19), 0, -0.09, L.pop)
      gem(b, 0.05, s * (x + 0.1), h * 0.36, -0.09, '#39d8e6')
    }
  },
  star(b, L, x, h) {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const y = 0.17 - i * 0.12,
          l = 0.42 - i * 0.07
        b.slab(
          [[0, y], [s * l, y + 0.06], [s * (l - 0.04), y - 0.05], [0, y - 0.07]],
          0.035,
          s * (x + 0.04),
          0,
          -0.03,
          {c: i & 1 ? L.seat[0] : L.metal[0]},
        )
      }
      b.slab(star2(0, 0, 0.15, 0.06, 8), 0.05, s * x, 0.03, -0.11, {c: L.metal[0]})
      gem(b, 0.05, s * x, 0.03, -0.15, L.glow)
    }
  },
  pipe(b, L, x, h) {
    const Y = h / 2 + 0.11,
      X = x + 0.05
    b.bar(
      [[-X, -Y, -0.06], [-X, Y, -0.06], [X, Y, -0.06], [X, -Y, -0.06], [x * 0.45, -Y, -0.06]],
      0.042,
      {c: L.metal[0], n: 7, smooth: false},
    )
    for (const [px, py, v] of [[-X, 0, 1], [X, 0, 1], [-X * 0.5, Y, 0], [X * 0.5, Y, 0]])
      b.cyl(0.075, 0.05, px, py, -0.06, {c: L.metal[1], n: 8, rz: v ? 0 : PI / 2})
    b.ring(0.13, 0.025, -X, -Y, -0.14, {c: L.pop, m: 4, n: 12})
    b.cyl(0.035, 0.1, -X, -Y, -0.1, {c: L.metal[1], rx: PI / 2, n: 6})
    for (const a of [0, PI / 2]) b.box(0.24, 0.022, 0.02, -X, -Y, -0.14, {c: L.pop, rz: a})
  },
  dig(b, L, x, h) {
    for (const s of [-1, 1]) {
      const px = s * (x + 0.06)
      b.chamfer(0.17, h + 0.42, 0.14, px, -0.02, -0.02, {c: L.seat[0], r: 0.03})
      for (const y of [h * 0.38, -h * 0.38]) b.chamfer(0.23, 0.07, 0.19, px, y, -0.02, {c: L.metal[1], r: 0.015})
      for (const [dx, dy, l, a] of [[0, 0, 0.27, 0], [0.09, -0.02, 0.18, -0.6], [-0.08, -0.03, 0.15, 0.55]])
        b.lathe([[0.045, 0], [0.055, l * 0.7], [0.001, l]], px + dx, h / 2 + 0.19 + dy, -0.02, {c: [L.wall[1], L.wall[2]], n: 5, rz: a * 1})
    }
  },
  yard(b, L, x, h) {
    for (const s of [-1, 1]) {
      b.cyl(0.07, 0.16, s * (x + 0.1), 0, -0.03, {c: L.metal[1], rz: PI / 2, n: 8})
      b.cyl(0.19, 0.08, s * (x + 0.21), 0, -0.03, {c: L.metal[0], rz: PI / 2, n: 12})
      b.cyl(0.09, 0.11, s * (x + 0.21), 0, -0.03, {c: L.glow, rz: PI / 2, n: 10, glow: true})
    }
    const n = Math.round((x * 2) / 0.24)
    for (let i = 0; i < n; i++) {
      const a = -x + (i * 2 * x) / n,
        w = (2 * x) / n,
        c = i & 1 ? '#fff1d0' : L.pop
      b.tri([a + 0.02, -h / 2 - 0.08, -0.05], [a + w / 2, -h / 2 - 0.27, -0.05], [a + w - 0.02, -h / 2 - 0.08, -0.05], {c})
      b.tri([a + 0.02, -h / 2 - 0.08, -0.05], [a + w - 0.02, -h / 2 - 0.08, -0.05], [a + w / 2, -h / 2 - 0.27, -0.05], {c})
    }
  },
  market(b, L, x, h) {
    const n = Math.max(4, Math.round((x * 2) / 0.34)),
      y0 = h / 2 + 0.3,
      y1 = h / 2 + 0.09,
      X = x + 0.12
    for (let i = 0; i < n; i++) {
      const a = -X + (i * 2 * X) / n,
        w = (2 * X) / n,
        c = i & 1 ? L.wall[2] : L.wall[1],
        t = [[a, y0, 0], [a + w, y0, 0]],
        f = [[a, y1, -0.4], [a + w, y1, -0.4]]
      b.tri(t[0], t[1], f[1], {c})
      b.tri(t[0], f[1], f[0], {c})
      b.tri(t[0], f[1], t[1], {c: L.seat[1]})
      b.tri(t[0], f[0], f[1], {c: L.seat[1]})
      b.tri(f[0], f[1], [a + w / 2, y1 - 0.1, -0.4], {c})
      b.tri(f[1], f[0], [a + w / 2, y1 - 0.1, -0.4], {c})
    }
    b.bar([[-X, y1, -0.4], [X, y1, -0.4]], 0.016, {c: L.metal[0], n: 4, smooth: false})
    for (const s of [-1, 1]) {
      b.lathe([[0.04, 0], [0.14, 0.06], [0.16, 0.11]], s * (x + 0.06), -h / 2 - 0.11, -0.1, {c: L.metal[0], n: 10})
      for (const [dx, dy, c] of [[-0.05, 0, L.pop], [0.06, 0.01, '#ff86a8'], [0, 0.07, L.leaf[1]]])
        b.ball(0.065, s * (x + 0.06) + dx, -h / 2 + 0.02 + dy, -0.1, {c, detail: 0})
    }
  },
  clock(b, L, x, h) {
    const cog = (X, Y, R, c) => {
      const v = [],
        n = 10
      for (let i = 0; i < n; i++) {
        const a = (i * tau) / n
        for (const [d, q] of [[-0.2, 0.78], [-0.11, 1], [0.13, 1], [0.22, 0.78]])
          v.push([R * q * cos(a + d), R * q * sin(a + d)])
      }
      b.slab(v, 0.045, X, Y, -0.07, {c})
      b.cyl(R * 0.4, 0.07, X, Y, -0.07, {c: L.seat[0], rx: PI / 2, n: 10})
      gem(b, R * 0.17, X, Y, -0.11, L.pop)
    }
    cog(-x - 0.14, -h * 0.3, 0.27, L.metal[0])
    cog(-x - 0.2, h * 0.16, 0.15, L.metal[1])
    cog(x + 0.15, h * 0.26, 0.21, L.metal[0])
    for (const s of [-1, 1])
      b.ring(0.3, 0.028, s * (x - 0.02), 0, -0.02, {c: L.leaf[1], m: 4, n: 12, arc: PI * 0.9, rz: s > 0 ? -PI * 0.45 : PI * 0.55})
  },
  collect(b, L, x, h) {
    for (const s of [-1, 1]) {
      const X = s * (x + 0.2)
      b.lathe(
        [[0.02, -0.42], [0.06, -0.36], [0.025, -0.3], [0.045, -0.1], [0.09, 0], [0.045, 0.1], [0.025, 0.3], [0.07, 0.36], [0.001, 0.46]],
        X,
        0,
        -0.02,
        {c: L.metal[0], n: 8},
      )
      b.ring(0.16, 0.024, s * (x - 0.02), 0, -0.09, {c: L.metal[0], m: 4, n: 14, s: [0.7, 1.25, 1]})
      gem(b, 0.08, s * (x - 0.02), 0, -0.09, L.pop)
    }
  },
  midway(b, L, x, h) {
    const P = outline('midway', x * 2 - 0.22, h, 0.135, 1)
    let acc = 0.1
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length],
        d = Math.hypot(q[0] - p[0], q[1] - p[1])
      for (; acc < d; acc += 0.19) {
        const t = acc / d
        gem(b, 0.036, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, -0.075, Math.round((p[0] + q[0] * t) * 7) & 1 ? L.glow : L.pop)
      }
      acc -= d
    })
  },
  paper(b, L, x, h) {
    for (const s of [-1, 1]) {
      const X = s * (x + 0.14)
      b.cyl(0.095, h + 0.3, X, 0, -0.04, {c: '#f7ebcf', n: 10})
      for (const y of [-1, 1]) {
        b.cyl(0.115, 0.05, X, y * (h / 2 + 0.14), -0.04, {c: L.pop, n: 10})
        b.lathe([[0.05, 0], [0.065, 0.05], [0.001, 0.11]], X, y * (h / 2 + 0.16), -0.04, {c: L.metal[0], n: 8, rz: y < 0 ? PI : 0})
      }
      b.slab(star2(0, 0, 0.11, 0.047), 0.03, X, 0, -0.15, {c: L.pop})
    }
  },
  cloud(b, L, x, h) {
    for (const s of [-1, 1])
      for (const [dx, dy, r] of [[0.02, -h * 0.48, 0.17], [0.22, -h * 0.4, 0.12], [-0.19, -h * 0.53, 0.11]])
        b.ball(r, s * (x + dx), dy, -0.02, {c: L.seat[0], s: [1.15, 0.85, 0.7], detail: 1})
    for (const [s, l] of [[-1, 0.22], [1, 0.34]]) {
      const X = s * x * 0.72,
        Y = -h / 2 - l - 0.1
      b.bar([[X, -h / 2, -0.04], [X, Y, -0.04]], 0.008, {c: L.metal[1], n: 4, smooth: false})
      const v = []
      for (let i = 0; i <= 9; i++) {
        const a = 0.62 + (i * (tau - 1.6)) / 9
        v.push([0.11 * cos(a), 0.11 * sin(a)])
      }
      for (let i = 8; i >= 1; i--) {
        const a = 0.62 + (i * (tau - 1.6)) / 9,
          k = 1 - 0.45 * sin((PI * i) / 9)
        v.push([0.11 * cos(a) * k + 0.01 * sin((PI * i) / 9), 0.11 * sin(a) * k])
      }
      b.slab(v, 0.04, X, Y - 0.07, -0.04, {c: L.metal[0]})
    }
  },
  orchard(b, L, x, h) {
    const leaf = (X, Y, a, l, c) => {
      const u = [cos(a), sin(a)],
        n = [-u[1], u[0]],
        P = [
          [X, Y, -0.07],
          [X + u[0] * l * 0.45 + n[0] * l * 0.25, Y + u[1] * l * 0.45 + n[1] * l * 0.25, -0.11],
          [X + u[0] * l, Y + u[1] * l, -0.08],
          [X + u[0] * l * 0.45 - n[0] * l * 0.25, Y + u[1] * l * 0.45 - n[1] * l * 0.25, -0.11],
        ]
      b.tri(P[0], P[3], P[2], {c})
      b.tri(P[0], P[2], P[1], {c})
      b.tri(P[0], P[2], P[3], {c})
      b.tri(P[0], P[1], P[2], {c})
    }
    for (const s of [-1, 1]) {
      b.bar(
        [
          [s * (x + 0.02), -h / 2 - 0.2, -0.05],
          [s * (x + 0.16), -h * 0.15, -0.05],
          [s * (x + 0.04), h * 0.3, -0.05],
          [s * (x * 0.6), h / 2 + 0.2, -0.05],
        ],
        t => 0.045 * (1 - t * 0.6),
        {c: L.seat[0], n: 5, seg: 14},
      )
      for (const [dx, dy, a, c] of [
        [0.12, -0.2, s > 0 ? 0.2 : PI - 0.2, 1],
        [0.11, 0.14, s > 0 ? 0.9 : PI - 0.9, 0],
        [-0.06, 0.34, s > 0 ? 1.9 : PI - 1.9, 1],
      ])
        leaf(s * (x + dx), dy, a, 0.3, L.leaf[c])
      b.lathe(
        [[0.001, 0], [0.06, 0.05], [0.07, 0.11], [0.03, 0.19], [0.008, 0.23]],
        s * (x + 0.19),
        -h / 2 - 0.18,
        -0.08,
        {c: L.leaf[2], n: 6},
      )
    }
  },
  crew(b, L, x, h) {
    for (const s of [-1, 1])
      for (const t of [-1, 1]) b.chamfer(0.18, 0.18, 0.13, s * (x - 0.01), t * (h / 2 + 0.03), -0.02, {c: L.metal[0], r: 0.055})
  },
  under(b, L, x, h) {
    const Y = h / 2 + 0.24
    b.bar(
      [[-x - 0.2, -h * 0.3, -0.04], [-x - 0.2, Y, -0.04], [x + 0.2, Y, -0.04], [x + 0.2, -h * 0.3, -0.04]],
      0.032,
      {c: L.metal[0], n: 6, smooth: false},
    )
    for (const X of [-x * 0.6, 0, x * 0.6]) {
      b.box(0.09, 0.13, 0.07, X, Y - 0.02, 0.0, {c: L.metal[1]})
    }
    for (const s of [-1, 1]) {
      b.chamfer(0.13, 0.13, 0.13, s * (x + 0.2), -h * 0.3, -0.04, {c: L.metal[1], r: 0.03})
      const n = 4
      for (let i = 0; i < n; i++) {
        const y = -h / 2 + (i * h) / n,
          X = s * (x + 0.07),
          c = i & 1 ? L.pop : '#ffc93f'
        b.tri([X - 0.05, y, -0.08], [X + 0.05, y + 0.07, -0.08], [X + 0.05, y + h / n + 0.07, -0.08], {c})
        b.tri([X - 0.05, y, -0.08], [X + 0.05, y + h / n + 0.07, -0.08], [X - 0.05, y + h / n, -0.08], {c})
      }
    }
  },
}
