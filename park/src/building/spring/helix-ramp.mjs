// The ramp that winds round the spring from Station to the Attic.
import {builder} from '../../core/lean-builder.mjs'
import {END, at, angleOf, slope, clear, GOLD, VIOLET, LILAC, open, BRONZE, strap, SEA, GAPS, PLUM, put, SEAT} from './shared.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {sin, PI} from '../../core/prop-kit.mjs'
import {lerp} from '../../core/curves.mjs'

// the two landings, where the outer rail stands open
export function helix() {
  const b = builder(),
    g = builder(),
    path = [],
    S = []
  for (let n = 0; n < 20; n++)
    for (const [a, z, k] of [[0, 0.925, 2], [0.925, 8.275, 8], [8.275, 9.2, 2]])
      for (let i = n || a ? 1 : 0; i <= k; i++) S.push(9.2 * n + a + ((z - a) * i) / k)
  S.push(END)
  for (const s of S) path.push([s, ...at(angleOf(s), 12.5, slope(s))])
  ctx.helix = path
  const q = (p, r, s, u, o) => {
    b.tri(p, r, s, o)
    b.tri(p, s, u, o)
  }
  for (let i = 1; i < S.length; i++) {
    const s0 = S[i - 1],
      s1 = S[i],
      a0 = angleOf(s0),
      a1 = angleOf(s1),
      y0 = slope(s0),
      y1 = slope(s1),
      am = (a0 + a1) / 2,
      clear = sin(am) < -0.7 && y0 > 1.5,
      flat = Math.abs(y1 - y0) < 1e-6
    const P = (r, dy) => [at(a0, r, y0 + dy), at(a1, r, y1 + dy)]
    const band = (r0, r1, dy, c, B = b, o = {}) => {
      const [A, D] = P(r0, dy),
        [E, F] = P(r1, dy)
      B.tri(A, F, D, {c, ...o})
      B.tri(A, E, F, {c, ...o})
    }
    const face = (r, d0, d1, c, out, B = b, o = {}) => {
      const [A, D] = P(r, d0),
        [E, F] = P(r, d1)
      if (out) {
        B.tri(A, D, F, {c, ...o})
        B.tri(A, F, E, {c, ...o})
      } else {
        B.tri(A, F, D, {c, ...o})
        B.tri(A, E, F, {c, ...o})
      }
    }
    if (clear) {
      // glass over the arrival view
      for (const B of [g])
        (B.tri(...P(11.1, 0), at(a1, 13.9, y1), {c: '#8fe9f2', glass: true}),
          B.tri(at(a0, 11.1, y0), at(a1, 13.9, y1), at(a0, 13.9, y0), {c: '#8fe9f2', glass: true}))
      band(13.62, 13.9, 0.01, GOLD)
      face(13.9, 0, -0.26, VIOLET, true)
      face(13.92, -0.2, -0.26, GOLD, true)
    } else {
      band(11.1, 11.34, 0.012, GOLD)
      band(11.34, 13.66, 0, flat ? '#8a6fb8' : i % 2 ? '#5b4588' : '#64509a')
      band(13.66, 13.9, 0.012, GOLD)
      if (flat) band(11.5, 11.62, 0.016, '#ffe0a0')
      if (flat) band(13.38, 13.5, 0.016, '#ffe0a0')
      face(13.9, 0.012, -0.34, VIOLET, true)
      face(13.92, -0.27, -0.34, GOLD, true)
      face(11.1, 0.012, -0.34, VIOLET, false)
      face(11.08, -0.27, -0.34, GOLD, false)
      face(11.085, -0.1, -0.17, '#7ff2ee', false, b, {glow: true})
      // Painted underside: a harlequin of land colours between brass ribs, a star in each length and small lights down both edges.
      const U = (a, r, y) => at(a, r, y - 0.34),
        ym = (y0 + y1) / 2,
        low = y0 < 1.7,
        hue = [['#45b9b0', '#86ecd9'], ['#d76a96', '#ffa9c0'], ['#e39350', '#ffd596'], ['#8a76d2', '#c4b2f4']][Math.floor(i / 6) % 4]
      const top = U(am, 11.62, ym),
        bot = U(am, 13.38, ym),
        l = U(a0, 12.5, y0),
        r = U(a1, 12.5, y1),
        mid = U(am, 12.5, ym - 0.07)
      if (low) {
        const [A, D] = P(11.1, -0.34),
          [E, F] = P(13.9, -0.34)
        q(A, D, F, E, {c: '#4a3a86'})
      } else {
        const [A, D] = P(11.1, -0.34),
          [E, F] = P(13.9, -0.34),
          v = i % 2 ? '#6b58b8' : '#7c68c4'
        b.tri(A, D, top, {c: '#9a82d8'})
        b.tri(F, E, bot, {c: '#9a82d8'})
        for (const t of [[A, top, l], [D, r, top], [F, bot, r], [E, l, bot]])
          b.tri(...t, {c: v})
        b.tri(l, top, mid, {c: hue[1]})
        b.tri(top, r, mid, {c: hue[0]})
        b.tri(r, bot, mid, {c: hue[1]})
        b.tri(bot, l, mid, {c: hue[0]})
        if (i % 2)
          b.bar([U(a0, 11.12, y0 - 0.03), U(a0, 11.7, y0 - 0.1), U(a0, 13.3, y0 - 0.1), U(a0, 13.88, y0 - 0.03)], 0.05, {
            c: i % 2 ? GOLD : LILAC,
            n: 4,
            smooth: false,
          })
        b.ball(0.12, ...U(am, 12.5, ym - 0.09), {c: '#ffd98c', glow: true, gem: true, s: [1, 0.7, 1]})
        for (const R of [11.28, 13.72]) b.ball(0.05, ...U(am, R, ym - 0.03), {c: '#ffe6a8', glow: true, gem: true})
      }
    }
    if (y0 < 1.0 && !clear)
      for (const [r, o] of [[13.88, true], [11.12, false]]) {
        const A = at(a0, r, y0 - 0.3),
          D = at(a1, r, y1 - 0.3),
          E = at(a0, r, 0.08),
          F = at(a1, r, 0.08)
        o ? q(A, D, F, E, {c: VIOLET}) : q(A, E, F, D, {c: VIOLET})
      }
  }
  // rails: a hand rail each side with an arched gold panel in every length
  const rails = (r, out) => {
    const list = []
    let run = []
    for (const s of S) {
      const cut = out && open(s)
      if (cut && run.length) {
        list.push(run)
        run = []
      } else if (!cut) run.push(s)
    }
    if (run.length > 1) list.push(run)
    for (const R of list) {
      const p = (s, h) => at(angleOf(s), r, slope(s) + h)
      b.bar(
        R.map(s => p(s, 1.06)),
        0.05,
        {c: '#c98a3c', n: 6, smooth: false},
      )
      b.bar(
        R.map(s => p(s, 1.1)),
        0.03,
        {c: '#ffe3a6', n: 4, smooth: false},
      )
      b.bar(
        R.map(s => p(s, 0.14)),
        0.024,
        {c: BRONZE, n: 3, smooth: false},
      )
      const from = R[0],
        len = R.at(-1) - R[0],
        n = Math.max(1, Math.round(len / 1.55))
      for (let i = 0; i <= n; i++) {
        const s = from + (len * i) / n,
          clear = sin(angleOf(s)) < -0.7 && slope(s) > 1.5 && !out,
          [x, y, z] = p(s, 0)
        b.cyl(0.036, 1.06, x, y + 0.53, z, {c: clear ? '#9adfe6' : GOLD, n: 6})
        b.ball(0.075, x, y + 1.17, z, {c: '#ffe9b0', glow: i % 3 === 0, gem: true})
        if (i < n) {
          const e = from + (len * (i + 1)) / n,
            sm = u => lerp(s, e, u),
            c = (u, h) => p(sm(u), h)
          if (!clear) {
            b.bar([c(0.05, 0.16), c(0.2, 0.62), c(0.5, 0.92), c(0.8, 0.62), c(0.95, 0.16)], 0.017, {c: GOLD, n: 4, seg: 8})
            strap(b, [c(0.22, 0.16), c(0.4, 0.4), c(0.5, 0.62)], 0.016)
            strap(b, [c(0.78, 0.16), c(0.6, 0.4), c(0.5, 0.62)], 0.016)
            b.ball(0.045, ...c(0.5, 0.7), {c: i % 2 ? '#ff8fb0' : SEA, gem: true, glow: true})
          }
          const A = c(0, 0.16),
            B = c(1, 0.16),
            C = c(1, 1.02),
            D = c(0, 1.02)
          g.tri(A, B, C, {c: '#9fe9f0', glass: true})
          g.tri(A, C, D, {c: '#9fe9f0', glass: true})
        }
      }
    }
  }
  rails(11.17, false)
  rails(13.83, true)
  // The top end is closed by a gate across the ramp; each landing has a brass sill.
  {
    const a = angleOf(END),
      y = 12
    for (const h of [0.14, 0.6, 1.06])
      b.bar([at(a, 11.17, y + h), at(a, 13.83, y + h)], h > 1 ? 0.05 : 0.024, {c: h > 1 ? '#c98a3c' : BRONZE, n: 5, smooth: false})
    for (let i = 0; i <= 5; i++) {
      const [x, , z] = at(a, lerp(11.17, 13.83, i / 5), 0)
      b.cyl(0.036, 1.06, x, y + 0.53, z, {c: GOLD, n: 6})
    }
    b.ball(0.16, ...at(a, 12.5, y + 0.82), {c: '#ff8fb0', gem: true, glow: true})
  }
  for (const [s0, s1] of GAPS) {
    const n = 6,
      y = slope(s0 + 0.5)
    for (let i = 0; i < n; i++) {
      const a0 = angleOf(lerp(s0, s1, i / n)),
        a1 = angleOf(lerp(s0, s1, (i + 1) / n))
      q(at(a0, 13.6, y + 0.02), at(a0, 14.75, y + 0.082), at(a1, 14.75, y + 0.082), at(a1, 13.6, y + 0.02), {
        c: i % 2 ? '#e9b85c' : '#f3cd7c',
      })
      q(at(a0, 13.9, y - 0.34), at(a1, 13.9, y - 0.34), at(a1, 14.4, y - 0.3), at(a0, 14.4, y - 0.3), {c: PLUM})
    }
    for (const s of [s0, s1]) {
      const a = angleOf(s)
      b.bar([at(a, 13.83, y + 1.06), at(a, 14.34, y + 1.12)], 0.045, {c: '#c98a3c', n: 6})
      b.bar([at(a, 13.83, y + 0.5), at(a, 14.34, y + 0.55)], 0.02, {c: BRONZE, n: 4})
      const [x, , z] = at(a, 14.34, 0)
      b.cyl(0.06, 1.3, x, y + 0.7, z, {c: GOLD, n: 8})
      b.ball(0.13, x, y + 1.46, z, {c: '#ffe7a0', glow: true, gem: true, s: [1, 1.4, 1]})
    }
  }
  // Station mouth: two shell posts and a first sill
  {
    const a = angleOf(0)
    for (const r of [11.1, 13.9]) {
      const [x, , z] = at(a - 0.02, r, 0)
      b.lathe([[0.3, 0.08], [0.24, 0.3], [0.12, 0.6], [0.14, 1.15], [0.24, 1.3], [0, 1.36]], x, 0, z, {n: 8, c: [PLUM, LILAC]})
      b.ball(0.2, x, 1.55, z, {c: '#ffe9b0', glow: true, gem: true, s: [1, 1.5, 1]})
      b.ring(0.24, 0.03, x, 1.3, z, {c: GOLD, rx: PI / 2, n: 10})
    }
  }
  put(ctx.group(SEAT), b, {name: 'ramp'})
  put(ctx.group(SEAT), g, {name: 'ramp-glass', mats: {glass: clear}})
}
