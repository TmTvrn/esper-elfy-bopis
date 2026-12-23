// The gallery edges, the root columns and the little village under them.
import {builder} from '../../core/lean-builder.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {SEAT, rad, at, PLUM, VIOLET, GOLD, GAPS, angleOf, LILAC, BRONZE, strap, SEA, put, clear, nest, CZ} from './shared.mjs'
import {PI, cos, sin, tau, mix} from '../../core/prop-kit.mjs'
import {lerp} from '../../core/curves.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {fall} from '../../render/water.mjs'

// ---------------------------------------------------------------- root columns, vaults, gallery edges
const ROOTS = [7, 33, 67, 97, 127, 162, 187, 217, 244, 307, 337]
const LEVEL = {0: [0.08, 5.62], 1: [6.08, 11.62], 2: [12.08, 19.55]}

export function galleries() {
  for (const [l, [y, top]] of Object.entries(LEVEL)) {
    const b = builder(),
      G = ctx.group(SEAT)
    // Columns: two stems twist up and open into three ribs under the vault.
    ROOTS.forEach((d, i) => {
      const a = rad(d),
        [x, , z] = at(a, 14.62, 0),
        H = top - y,
        cap = H - (l === '2' ? 2.2 : 1.5)
      b.at(x, y, z, PI / 2 + a, () => {
        b.lathe([[0.3, 0], [0.3, 0.1], [0.22, 0.2], [0.17, 0.42]], 0, 0, 0, {n: 8, c: [PLUM, VIOLET]})
        b.ring(0.23, 0.03, 0, 0.2, 0, {c: GOLD, rx: PI / 2, n: 10})
        for (const s of [0, PI]) {
          const n = 9
          b.bar(
            Array.from({length: n}, (_, j) => {
              const t = j / (n - 1),
                q = s + t * PI * 1.5
              return [0.085 * cos(q), 0.3 + t * (cap - 0.3), 0.085 * sin(q)]
            }),
            t => 0.115 - 0.035 * sin(PI * t),
            {c: s ? '#6b4f9c' : '#4c3a78', n: 6, seg: 14},
          )
        }
        b.ring(0.17, 0.035, 0, cap, 0, {c: GOLD, rx: PI / 2, n: 10})
        b.ring(0.15, 0.026, 0, cap * 0.5, 0, {c: GOLD, rx: PI / 2, n: 10})
        b.ball(0.13, 0, cap + 0.12, -0.05, {c: '#ffdf9a', glow: true, gem: true, s: [1, 1.5, 1]})
        for (const [dx, dz] of [[-2.6, 0.5], [2.6, 0.5], [0, 2.7], [-1.7, 2.3], [1.7, 2.3]])
          b.bar(
            [[0, cap - 0.1, 0], [dx * 0.22, cap + (H - cap) * 0.55, dz * 0.22], [dx * 0.6, H - 0.28, dz * 0.6], [dx, H - 0.1, dz]],
            t => 0.12 - 0.06 * t,
            {c: '#4c3a78', n: 5, seg: 8},
          )
      })
    })
    if (l !== '0') {
      // Fascia with scallops and lamps, balustrade, flower boxes. The landings stay open.
      const fy = y - 0.08,
        seg = 66,
        gaps = l === '1' ? GAPS[0] : GAPS[1],
        g0 = ((angleOf(gaps[0]) % tau) + tau) % tau,
        g1 = ((angleOf(gaps[1]) % tau) + tau) % tau,
        within = (a, m = 0) => a > g0 - m && a < g1 + m
      const gl = builder()
      for (let i = 0; i < seg; i++) {
        const a0 = (tau * i) / seg,
          a1 = (tau * (i + 1)) / seg,
          am = (a0 + a1) / 2
        const strip = (r0, h0, r1, h1, c, o = {}) => {
          const A = at(a0, r0, fy + h0),
            B = at(a1, r0, fy + h0),
            C = at(a1, r1, fy + h1),
            D = at(a0, r1, fy + h1)
          for (const f of [[A, C, B], [A, D, C]])
            (b.tri(...f, {c, ...o}), b.tri(f[0], f[2], f[1], {c, ...o}))
        }
        strip(14.18, 0.085, 14.18, -0.5, i % 2 ? VIOLET : '#5a4490')
        strip(14.15, 0.09, 14.15, -0.02, GOLD)
        strip(14.15, -0.42, 14.15, -0.5, GOLD)
        strip(14.18, -0.5, 14.75, -0.36, PLUM)
        strip(14.17, -0.14, 14.17, -0.18, '#8ff3ee', {glow: true})
        strip(14.17, 0.084, 14.24, 0.086, GOLD)
        strip(14.24, 0.084, 14.6, 0.086, i % 2 ? '#4a3872' : '#584389')
        strip(14.52, 0.088, 14.6, 0.088, GOLD)
        const [x, , z] = at(am, 14.12, 0)
        if (!within(am, 0.03))
          b.at(x, fy - 0.5, z, PI / 2 + am + PI, () => {
            for (const [P, Q, R] of [
              [[-0.66, 0.1], [0.66, 0.1], [0.5, -0.08]],
              [[-0.66, 0.1], [0.5, -0.08], [-0.5, -0.08]],
              [[-0.5, -0.08], [0.5, -0.08], [0, -0.24]],
            ]) {
              const f = [P, Q, R].map(q => [...q, 0]),
                c = {c: i % 2 ? LILAC : '#5a4490'}
              b.tri(...f, c)
              b.tri(f[0], f[2], f[1], c)
            }
            b.ball(0.06, 0, -0.27, 0, {c: '#ffe2a0', glow: true, gem: true})
          })
        // balustrade, in lengths that end at the landing posts
        const m = 0.012
        if (within(am, m)) continue
        const r = 14.34,
          p = (a, h) => at(a, r, y + h),
          c = (u, h) => p(lerp(a0, a1, u), h)
        b.bar([p(a0, 1.12), p(a1, 1.12)], 0.052, {c: '#c98a3c', n: 6, smooth: false})
        b.bar([p(a0, 1.165), p(a1, 1.165)], 0.03, {c: '#ffe3a6', n: 4, smooth: false})
        b.bar([p(a0, 0.12), p(a1, 0.12)], 0.024, {c: BRONZE, n: 4, smooth: false})
        b.cyl(0.04, 1.12, ...p(a0, 0.56), {c: GOLD, n: 6})
        b.ball(0.075, ...p(a0, 1.25), {c: '#ffe9b0', glow: i % 2 === 0, gem: true})
        b.bar([c(0.04, 0.14), c(0.18, 0.66), c(0.5, 0.98), c(0.82, 0.66), c(0.96, 0.14)], 0.019, {c: GOLD, n: 4, seg: 8})
        strap(b, [c(0.25, 0.14), c(0.42, 0.4), c(0.5, 0.66)], 0.016)
        strap(b, [c(0.75, 0.14), c(0.58, 0.4), c(0.5, 0.66)], 0.016)
        b.ball(0.055, ...c(0.5, 0.75), {c: i % 3 ? SEA : '#ff8fb0', gem: true, glow: true})
        const A = c(0, 0.14),
          B = c(1, 0.14),
          C = c(1, 1.08),
          D = c(0, 1.08)
        gl.tri(A, B, C, {c: '#a9ecf4', glass: true})
        gl.tri(A, C, D, {c: '#a9ecf4', glass: true})
        // hanging gardens in groups of three, never over the arrival rays or a landing
        const near = d => Math.abs((((am * 180) / PI - d + 540) % 360) - 180)
        if (i % 6 < 3 && sin(am) > -0.93 && !within(am, 0.16)) {
          const base = at(am, 14.02, fy - 0.02)
          b.box(1.1, 0.2, 0.26, base[0], base[1], base[2], {c: ['#573a82', '#7a58ad'], r: 0.04, ry: PI / 2 + am})
          for (let k = 0; k < 5; k++) {
            const q = lerp(a0, a1, 0.12 + k * 0.19),
              pr = at(q, 13.98 + 0.1 * randomAt2Offset(i, k), fy + 0.1)
            b.ball(0.13 + 0.06 * randomAt2Offset(k, i), pr[0], pr[1] + 0.02, pr[2], {
              c: ['#2a8f74', '#1f7f83', '#47a868'][k % 3],
              s: [1.2, 0.8, 1.1],
              detail: 0,
            })
            b.ball(0.075, pr[0], pr[1] + 0.12, pr[2], {c: ['#ff9ac2', '#ffd0e6', '#ff6f9f'][k % 3], gem: true, s: 1.2, glow: k % 2 === 0})
            const L = 0.5 + 0.9 * randomAt2Offset(i, k + 30),
              ro = 13.93
            for (let v = 0; v < Math.ceil(L / 0.22); v++) {
              const pv = at(q + 0.004 * sin(v * 1.7), ro, fy - 0.05 - v * 0.22)
              b.ball(0.085 - 0.006 * v,...pv, {c: v % 3 === 2 ? '#ff8fbe' : v % 2 ? '#2a8f74' : '#3fb07c', s: [1.05, 1.45, 0.6], gem: true})
            }
          }
        }
      }
      put(G, gl, {name: 'gallery-glass', mats: {glass: clear}})
    }
    put(G, b, {name: 'gallery' + l})
  }
}

// ---------------------------------------------------------------- the village in the eye of the dome
export function village() {
  const G = nest('village'),
    b = builder(),
    R = 6
  const roofs = ['#42a8b2', '#f2748f', '#8a6bd0', '#ffb23c', '#66c8c9', '#ff8a6b']
  const isle = (x, y, z, r, k) => {
    b.lathe(
      [[0, -r * 1.15], [r * 0.28, -r * 0.8], [r * 0.62, -r * 0.42], [r * 0.95, -r * 0.12], [r, 0], [r * 0.94, 0.1]],
      x,
      y,
      z,
      {n: 9, c: ['#2a1745', '#6d4896']},
    )
    b.lathe([[r * 0.97, 0.02], [r * 0.9, 0.2], [0, 0.28]], x, y, z, {n: 9, c: ['#2f8f6a', '#8fd46c']})
    for (let i = 0; i < 3; i++) {
      const a = randomAt2Offset(k, i) * tau
      b.ball(r * 0.13, x + cos(a) * r * 0.6, y - r * 0.45, z + sin(a) * r * 0.6, {
        c: ['#c98bff', '#6ff0ff'][i % 2],
        gem: true,
        glow: true,
        s: [0.8, 1.7, 0.8],
      })
    }
  }
  const house = (x, y, z, s, ry, k) =>
    b.at(
      x,
      y,
      z,
      ry,
      () => {
        b.chamfer(0.9, 0.95, 0.8, 0, 0.47, 0, {c: ['#e3bd8a', '#fbe6bd'], r: 0.06})
        b.lathe(
          [[0.78, 0], [0.6, 0.22], [0.26, 0.85], [0.1, 1.25], [0, 1.5]],
          0,
          0.92,
          0,
          {n: 8, c: [mix(roofs[k % 6], '#2a1745', 0.3), roofs[k % 6]]},
        )
        b.ring(0.76, 0.03, 0, 0.95, 0, {c: GOLD, rx: PI / 2, n: 8})
        for (const sx of [-0.23, 0.23])
          b.slab([[-0.1, 0], [0.1, 0], [0.1, 0.24], [0, 0.36], [-0.1, 0.24]], 0.04, sx, 0.38, -0.41, {c: '#ffdf7a', glow: true})
        b.slab([[-0.1, 0], [0.1, 0], [0.1, 0.24], [0, 0.36], [-0.1, 0.24]], 0.04, 0, 0.38, 0.41, {c: '#ffdf7a', glow: true})
        b.ball(0.07, 0, 2.48, 0, {c: '#fff0b0', glow: true})
      },
      s,
    )
  const tree = (x, y, z, s, k) => {
    b.bar(
      [[x, y, z], [x + 0.06 * s, y + 0.5 * s, z], [x - 0.04 * s, y + 0.9 * s, z]],
      t => 0.07 * s * (1 - 0.5 * t),
      {c: '#6a4058', n: 5, seg: 4},
    )
    for (let i = 0; i < 4; i++) {
      const a = (tau * i) / 4 + k
      b.ball(0.34 * s, x + cos(a) * 0.24 * s, y + (1.05 + 0.16 * (i % 2)) * s, z + sin(a) * 0.24 * s, {
        c: k % 2 ? ['#ff7fb4', '#ffb4d2'][i % 2] : ['#3bb7b0', '#8fe8d2'][i % 2],
        s: [1, 0.75, 1],
        detail: 0,
      })
    }
  }
  const isles = []
  for (let i = 0; i < 9; i++) {
    const a = (tau * (i + 0.25)) / 9,
      y = 15.2 + 0.6 * sin(3 * a + 1),
      r = 1.5 + 0.45 * randomAt2Offset(i, 60),
      x = R * cos(a),
      z = CZ + R * sin(a)
    isles.push([x, y, z, r])
    isle(x, y, z, r, i)
    house(x + 0.35 * cos(a), y + 0.24, z + 0.35 * sin(a), 0.78 + 0.2 * randomAt2Offset(i, 61), PI / 2 + a + PI, i)
    if (i % 2) house(x - sin(a) * 0.95, y + 0.2, z + cos(a) * 0.95, 0.52, a, i + 2)
    tree(x + sin(a) * 0.95, y + 0.22, z - cos(a) * 0.95, 0.95, i)
    tree(x - sin(a) * 0.4 - cos(a) * 0.7, y + 0.24, z + cos(a) * 0.4 - sin(a) * 0.7, 0.6, i + 1)
    b.bar([[x, y - r * 1.1, z], [x, y - r * 1.1 - 0.7, z]], 0.012, {c: GOLD, n: 4})
    b.ball(0.13, x, y - r * 1.1 - 0.85, z, {c: '#ffe58c', glow: true, s: [1, 1.3, 1]})
  }
  // rope bridges with lamps; one gap where the sixth boat would land
  isles.forEach(([x, y, z, r], i) => {
    if (i === 6) return
    const [u, v, w, q] = isles[(i + 1) % 9],
      d = Math.hypot(u - x, w - z),
      A = [lerp(x, u, (r / d) * 0.9), y + 0.3, lerp(z, w, (r / d) * 0.9)],
      B = [lerp(u, x, (q / d) * 0.9), v + 0.3, lerp(w, z, (q / d) * 0.9)]
    for (const h of [0, 0.32]) {
      const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 0.3 + h, (A[2] + B[2]) / 2]
      b.bar([[A[0], A[1] + h, A[2]], M, [B[0], B[1] + h, B[2]]], h ? 0.014 : 0.05, {c: h ? GOLD : '#8a5a3a', n: 4, seg: 8})
      if (h) b.ball(0.06, ...M, {c: '#ffe58c', glow: true})
    }
  })
  put(G, b, {name: 'village'})
  // thin falls drop from three islands
  for (const i of [1, 4, 7]) {
    const [x, y, z, r] = isles[i],
      a = Math.atan2(z - CZ, x)
    fall({
      group: SEAT,
      tone: 'spring',
      from: [x - cos(a) * r * 0.9, y + 0.16, z - sin(a) * r * 0.9],
      to: [x - cos(a) * (r + 0.25), y - 2.7, z - sin(a) * (r + 0.25)],
      w: 0.45,
      speed: 3.4,
    })
  }
  const m = builder()
  for (let i = 0; i < 46; i++) {
    const t = (tau * i) / 46,
      r = 7.6 + 2.4 * randomAt2Offset(i, 80)
    const p = at(t, r, 10.6 + 4 * randomAt2Offset(i, 81))
    if (sin(t) < -0.4 && p[1] < 11.5) continue
    m.ball(0.07, ...p, {c: randomAt2Offset(i, 82) > 0.7 ? '#9ff4ff' : '#fff2c6', glow: true, s: [0.8, 1.5, 0.8]})
  }
  put(nest('motes'), m, {name: 'motes'})
}
