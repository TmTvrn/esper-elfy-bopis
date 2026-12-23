// The paving pattern of each land.
import {sin, PX, slab, poly, tone, open, circ, star, rr, cells, ragged, both, cos} from './surface-paint.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {mix} from '../../core/prop-kit.mjs'
import {SECTORS} from '../../core/lands.mjs'
import {tau, PI} from '../../core/math.mjs'

// ---------------------------------------------------------------- one paving pattern per land (1024 px = 6 m)
export const FLOOR = {
  // Read with polar coordinates: across is the way round the spring, up is the way out. Rings of ripples.
  tide(P, L) {
    const [a, b, j, brass] = L.floor
    P.wipe(a, 'stone')
    const wave = (v, x, amp) => v + amp * sin((x * tau * 6) / PX)
    const rows = [0, 176, 344, 512, 688, 856, 1024],
      amp = y => (y % 512 ? 22 : 0)
    for (let r = 0; r < 6; r++) {
      const n = 6,
        o = randomAt2Offset(r, 3) * PX
      for (let i = 0; i < n; i++) {
        const x0 = o + (i * PX) / n,
          x1 = x0 + PX / n,
          top = [],
          bot = []
        for (let s = 0; s <= 10; s++) {
          const x = x0 + ((x1 - x0) * s) / 10
          top.push([x, wave(rows[r], x, amp(rows[r]))])
          bot.push([x, wave(rows[r + 1], x, amp(rows[r + 1]))])
        }
        const t = randomAt2Offset(r, i),
          base = r % 3 === 1 ? b : a,
          shape = [...top, ...bot.reverse()]
        P.wrap((c, m) =>
          slab(P, c, m, poly(shape), (x0 + x1) / 2, (rows[r] + rows[r + 1]) / 2, tone(base, (t - 0.5) * 0.24), j, {seed: r * 17 + i + 1}),
        )
      }
    }
    for (const y of [0, 512]) {
      P.wrap((c, m) => {
        P.fill(c, m, poly([[-20, y - 17], [PX + 20, y - 17], [PX + 20, y + 17], [-20, y + 17]]), j, 'joint')
        for (const [d, w] of [[-13, 9], [13, 5]])
          P.line(c, m, open([[-20, y + d], [PX + 20, y + d]]), brass, w)
        for (let i = 0; i < 12; i++) P.fill(c, m, circ((i * PX) / 12 + 40, y + 1, 6.5), '#39d8e6', 'wet')
      })
    }
    for (const y of [176, 344, 688, 856]) {
      const pts = []
      for (let x = -40; x <= PX + 40; x += 12) pts.push([x, wave(y, x, 22)])
      P.wrap((c, m) => {
        P.line(
          c,
          m,
          open(pts),
          y === 344 || y === 856 ? brass : mix(L.floor[1], '#8fe4f0', 0.5),
          y === 344 || y === 856 ? 7 : 5,
          y === 344 || y === 856 ? 'metal' : 'paint',
        )
      })
    }
    for (let i = 0; i < 6; i++) {
      const x = ((i + 0.5) * PX) / 6
      for (const y of [260, 772])
        P.wrap((c, m) => {
          const p = new Path2D()
          p.arc(x, y + 22, 46, PI * 1.15, PI * 1.85)
          p.moveTo(x - 20, y + 24)
          p.arc(x, y + 34, 25, PI * 1.2, PI * 1.8)
          P.line(c, m, p, mix(brass, a, 0.25), 5)
        })
    }
  },
  // Big diagonal slabs, eight-point stars and the dotted routes between them.
  star(P, L) {
    const [a, b, j, gold] = L.floor
    P.wipe(a)
    const s = PX / 4
    for (let i = -1; i < 9; i++)
      for (let k = -1; k < 9; k++) {
        if ((i + k) & 1) continue
        const x = (i * s) / 1,
          y = (k * s) / 1
        const t = randomAt2Offset((i + 8) % 8, (k + 8) % 8)
        P.wrap((c, m) =>
          slab(
            P,
            c,
            m,
            poly([[x, y - s], [x + s, y], [x, y + s], [x - s, y]]),
            x,
            y,
            tone((((i + 8) % 8) + ((k + 8) % 8)) % 4 ? a : b, (t - 0.5) * 0.2),
            j,
            {seed: ((i + 8) % 8) * 9 + ((k + 8) % 8), w: s * 1.4},
          ),
        )
      }
    const stars = [[256, 256, 74], [768, 640, 92], [180, 830, 44], [720, 130, 40], [480, 520, 34]]
    const route = [[0, 1, -90], [0, 3, 40], [1, 3, 70], [0, 4, -30], [4, 1, 40], [2, 0, 60], [2, 4, -50]]
    for (const [p, q, bend] of route) {
      const [x0, y0] = stars[p],
        [x1, y1] = stars[q],
        mx = (x0 + x1) / 2 - ((y1 - y0) * bend) / 300,
        my = (y0 + y1) / 2 + ((x1 - x0) * bend) / 300
      const d = new Path2D()
      d.moveTo(x0, y0)
      d.quadraticCurveTo(mx, my, x1, y1)
      P.wrap((c, m) => P.line(c, m, d, gold, 11, 'metal', [1, 30]))
    }
    for (const [x, y, R] of stars)
      P.wrap((c, m) => {
        if (R > 50) {
          P.fill(c, m, circ(x, y, R * 1.08), j, 'joint')
          P.line(c, m, circ(x, y, R * 1.08), gold, 8)
          P.line(c, m, circ(x, y, R * 0.86), gold, 3)
        }
        P.fill(c, m, star(x, y, 8, R, R * 0.38), gold, 'metal')
        P.fill(c, m, star(x, y, 4, R * 0.62, R * 0.16, PI / 4), '#2b1d4a', 'stone')
        P.fill(c, m, circ(x, y, R * 0.16), '#ffe8ad', 'metal')
      })
    P.speck(260, ['#ffe0a0', '#cbb6ff'], 1.2, 3.2, 5)
  },
  // Riveted deck plate with diamond tread, and a grating channel every 3 m.
  pipe(P, L) {
    const [a, b, j, hot] = L.floor,
      steel = '#6b6878',
      copper = L.metal[0]
    P.wipe(a)
    for (let r = 0; r < 2; r++) {
      const y0 = r * 512 + 128,
        h = 384
      for (let i = 0; i < 3; i++) {
        const x0 = (i * PX) / 3 + r * 170,
          w = PX / 3,
          t = randomAt2Offset(r, i + 4)
        P.wrap((c, m) => {
          const p = rr(x0 + 2, y0 + 2, w - 4, h - 4, 10)
          slab(P, c, m, p, x0 + w / 2, y0 + h / 2, tone(t > 0.66 ? mix(a, L.metal[1], 0.55) : t > 0.33 ? b : a, (t - 0.5) * 0.2), j, {
            seed: r * 5 + i + 2,
            w: w,
            kind: 'stone',
            jw: 8,
          })
          if ((i + r) % 2 === 0)
            for (let u = 0; u < 6; u++)
              for (let v = 0; v < 6; v++) {
                const x = x0 + 44 + (u * (w - 88)) / 5,
                  y = y0 + 44 + (v * (h - 88)) / 5,
                  d = (u + v) % 2 ? 1 : -1
                P.line(c, m, open([[x - 13, y - 13 * d + 3], [x + 13, y + 13 * d + 3]]), '#1a1822', 11, 'joint')
                P.line(c, m, open([[x - 13, y - 13 * d], [x + 13, y + 13 * d]]), steel, 9, 'metal')
              }
          else {
            P.line(c, m, rr(x0 + 52, y0 + 52, w - 104, h - 104, 36), mix(a, steel, 0.5), 7, 'metal')
          }
          for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1], [0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]]) {
            const x = x0 + 19 + u * (w - 38),
              y = y0 + 19 + v * (h - 38)
            P.fill(c, m, circ(x + 2, y + 3, 8), '#17141f', 'joint')
            P.fill(c, m, circ(x, y, 7.5), copper, 'metal')
            P.fill(c, m, circ(x - 2, y - 2, 2.6), '#ffd8a8', 'metal')
          }
        })
      }
      P.wrap((c, m) => {
        const y = r * 512
        P.fill(c, m, rr(-20, y + 6, PX + 40, 116, 0), '#15131c', 'matte')
        for (let x = 10; x < PX; x += 32) {
          P.fill(c, m, rr(x, y + 22, 15, 84, 5), steel, 'metal')
          P.fill(c, m, rr(x + 2, y + 24, 4, 80, 2), '#9d98ad', 'metal')
        }
        for (const d of [12, 116]) {
          P.line(c, m, open([[-20, y + d], [PX + 20, y + d]]), copper, 15)
          P.line(c, m, open([[-20, y + d - 4], [PX + 20, y + d - 4]]), '#f0b080', 3)
        }
        P.line(c, m, open([[-20, y + 136], [PX + 20, y + 136]]), hot, 7, 'paint', [52, 34])
      })
    }
    P.speck(90, ['rgba(160,82,40,.35)', 'rgba(40,20,30,.4)'], 4, 26, 8)
  },
  // Cracked slate, crossed by two banded agate veins.
  dig(P, L) {
    const [a, b, j, amber] = L.floor
    P.wipe(j, 'joint')
    for (const [i, q] of cells(0, 30, 0, 3)
      .map(q => ({...q, pts: ragged(q.pts)}))
      .entries()) {
      const t = randomAt2Offset(i, 9),
        p = poly(q.pts),
        base = [mix(a, '#8f6f63', 0.3), mix(b, '#ecd6b2', 0.3), mix(a, '#a08a90', 0.4), mix(b, a, 0.6)][i % 4]
      P.wrap((c, m) => {
        slab(P, c, m, p, q.x, q.y, tone(base, (t - 0.5) * 0.26), j, {seed: i + 4, w: 230, jw: 9, edge: 7})
        if (!m && t > 0.2) {
          const d = new Path2D()
          let x = q.x + (randomAt2Offset(i, 2) - 0.5) * 120,
            y = q.y + (randomAt2Offset(i, 3) - 0.5) * 120
          d.moveTo(x, y)
          for (let s = 0; s < 4; s++) {
            x += (randomAt2Offset(i, s + 20) - 0.35) * 56
            y += (randomAt2Offset(i, s + 40) - 0.4) * 56
            d.lineTo(x, y)
          }
          c.save()
          c.clip(p)
          P.line(c, m, d, j, 3.5, 'joint')
          c.restore()
        }
      })
    }
    for (const [y0, amp, ph, k] of [[300, 90, 0, 1], [810, 70, 2.4, 0.55]]) {
      const pts = []
      for (let x = -60; x <= PX + 60; x += 16)
        pts.push([x, y0 + amp * sin((x * tau) / PX + ph) + 22 * sin((x * tau * 4) / PX + ph * 3) + 9 * sin((x * tau * 11) / PX)])
      for (const [w, c_, kind] of [
        [62, j, 'joint'],
        [50, '#70406c', 'wet'],
        [38, '#b9704f', 'wet'],
        [27, '#d8ab84', 'wet'],
        [20, '#553484', 'wet'],
        [11, '#3aa8a4', 'wet'],
        [3, '#bfeee6', 'wet'],
      ])
        P.wrap((c, m) => P.line(c, m, open(pts), c_, w * k, kind))
    }
    P.speck(70, ['#55e0d2', '#c98bff', amber], 2, 6, 12, 'metal')
  },
  // Large pavers, a pair of inlaid rails on timber ties, lane paint.
  yard(P, L) {
    const [a, b, j, orange] = L.floor
    P.wipe(a)
    for (let r = 0; r < 6; r++)
      for (let i = 0; i < 4; i++) {
        const h = PX / 6,
          w = PX / 4,
          x = i * w + ((r % 2) * w) / 2,
          y = r * h,
          t = randomAt2Offset(r, i + 11)
        P.wrap((c, m) =>
          slab(P, c, m, rr(x, y, w, h, 4), x + w / 2, y + h / 2, tone(t > 0.7 ? b : a, (t - 0.5) * 0.2), j, {seed: r * 7 + i + 3, w}),
        )
      }
    P.wrap((c, m) => {
      P.fill(c, m, rr(-20, 352, PX + 40, 320, 0), '#2a2f38', 'matte')
      for (let x = 14; x < PX; x += PX / 10) {
        slab(P, c, m, rr(x, 372, 56, 280, 6), x + 28, 512, tone('#7a4a38', (randomAt2Offset(x, 1) - 0.5) * 0.3), '#1a151c', {
          kind: 'matte',
          seed: x | 0,
          w: 120,
          jw: 5,
        })
      }
      for (const y of [424, 600]) {
        P.fill(c, m, rr(-20, y - 20, PX + 40, 40, 0), '#1b1a22', 'joint')
        P.fill(c, m, rr(-20, y - 13, PX + 40, 22, 0), '#a9b6c2', 'metal')
        P.fill(c, m, rr(-20, y - 12, PX + 40, 6, 0), '#eef4f8', 'metal')
      }
      for (const y of [350, 674])
        P.line(c, m, open([[-20, y], [PX + 20, y]]), '#1a9196', 13)
      for (const y of [296, 728]) {
        P.line(c, m, open([[-20, y], [PX + 20, y]]), orange, 24, 'paint')
      }
      for (let x = 30; x < PX; x += 256) {
        P.fill(c, m, rr(x, 128, 120, 30, 6), '#e8dcc4', 'paint')
        P.fill(c, m, poly([[x + 40, 872], [x + 84, 872], [x + 130, 918], [x + 84, 964], [x + 40, 964], [x + 86, 918]]), '#d6f04a', 'paint')
      }
    })
    P.speck(140, ['rgba(20,20,30,.35)', 'rgba(240,230,210,.2)'], 2, 11, 14)
  },
  // Overlapping terrazzo fans with brass ribs.
  market(P, L) {
    const [a, b, j, gold] = L.floor
    const R = PX / 8,
      H = PX / 16
    P.wipe(a)
    for (let r = -2; r < 18; r++)
      for (let i = -1; i < 5; i++) {
        const x = i * R * 2 + (r & 1) * R,
          y = r * H,
          rr_ = ((r % 16) + 16) % 16,
          ii = ((i % 4) + 4) % 4,
          t = randomAt2Offset(rr_, ii)
        const base = rr_ % 4 < 2 ? ((ii + rr_) % 2 ? a : b) : (ii * 3 + rr_) % 3 ? a : mix(b, '#e9b98a', 0.55)
        both(P, (c, m) => {
          const p = circ(x, y, R)
          P.fill(c, m, p, tone(base, (t - 0.5) * 0.2), 'stone')
          if (!m) {
            c.save()
            c.clip(p)
            for (let k = 0; k < 70; k++) {
              c.fillStyle = [mix(base, '#f7dcb4', 0.55), mix(base, '#4a1a2c', 0.6), mix(base, '#1f8f86', 0.6), mix(base, '#ffb090', 0.5)][
                k % 4
              ]
              c.beginPath()
              c.ellipse(
                x + (randomAt2Offset(k, rr_ * 5 + ii) - 0.5) * R * 2,
                y + (randomAt2Offset(k, rr_ * 9 + ii + 1) - 0.5) * R * 2,
                2.5 + 4 * randomAt2Offset(k, 3),
                2 + 2 * randomAt2Offset(k, 5),
                k,
                0,
                tau,
              )
              c.fill()
            }
            c.restore()
          }
          for (let k = 1; k < 6; k++) {
            const q = PI + (k * PI) / 6
            P.line(
              c,
              m,
              open([[x + 22 * cos(q), y + 22 * sin(q)], [x + (R - 12) * cos(q), y + (R - 12) * sin(q)]]),
              mix(gold, base, 0.35),
              3.5,
            )
          }
          P.line(c, m, p, j, 11, 'joint')
          P.line(c, m, circ(x, y, R - 9), gold, 5)
          P.fill(c, m, circ(x, y, 24), rr_ % 4 < 2 ? '#3fa894' : gold, rr_ % 4 < 2 ? 'wet' : 'metal')
          P.line(c, m, circ(x, y, 30), gold, 5)
        })
      }
  },
  // Dark smoked baskets with great gear wheels of warmer wood, rimmed in rose copper.
  clock(P, L) {
    const [a, b, j, brass] = L.floor
    P.wipe(j, 'joint')
    const blocks = (c, m, x0, y0, x1, y1, color, joint) => {
      const s = PX / 8
      for (let i = Math.floor(x0 / s); i * s < x1; i++)
        for (let k = Math.floor(y0 / s); k * s < y1; k++)
          for (let n = 0; n < 3; n++) {
            const v = (i + k) & 1,
              x = i * s + (v ? (n * s) / 3 : 0),
              y = k * s + (v ? 0 : (n * s) / 3),
              w = v ? s / 3 : s,
              h = v ? s : s / 3
            const p = rr(x, y, w, h, 3)
            P.fill(
              c,
              m,
              p,
              tone(color, (randomAt2Offset(((i + 8) % 8) * 8 + ((k + 8) % 8), n) - 0.5) * 0.09 + (v ? 0.025 : -0.025)),
              'stone',
            )
            P.line(c, m, p, joint, 3, 'joint')
          }
    }
    const dark = mix(a, '#0e1514', 0.25),
      pale = '#3f7466'
    P.wrap((c, m) => blocks(c, m, 0, 0, PX, PX, dark, j))
    const gear = (x, y, R, n, turn, color) =>
      P.wrap((c, m) => {
        const pts = [],
          tooth = R * 0.13
        for (let i = 0; i < n; i++) {
          const q = turn + (i * tau) / n,
            d = tau / n
          for (const [f, r] of [[0, R - tooth], [0.16, R], [0.46, R], [0.62, R - tooth]])
            pts.push([x + r * cos(q + f * d), y + r * sin(q + f * d)])
        }
        const p = poly(pts)
        P.line(c, m, p, j, 30, 'joint')
        c.save()
        c.clip(p)
        blocks(c, m, x - R, y - R, x + R, y + R, color, mix(color, j, 0.55))
        c.restore()
        P.line(c, m, p, brass, 15)
        // open spokes: windows cut back to the dark wood
        for (let i = 0; i < 6; i++) {
          const q = turn + (i * tau) / 6 + 0.14,
            e = q + tau / 6 - 0.28,
            h = new Path2D()
          h.arc(x, y, R * 0.66, q, e)
          h.arc(x, y, R * 0.3, e - 0.1, q + 0.1, true)
          h.closePath()
          P.fill(c, m, h, dark, 'stone')
          P.line(c, m, h, brass, 9)
        }
        P.fill(c, m, circ(x, y, R * 0.19), '#2b7a68', 'wet')
        P.line(c, m, circ(x, y, R * 0.19), brass, 13)
        P.fill(c, m, circ(x, y, R * 0.06), brass, 'metal')
      })
    gear(300, 300, 292, 16, 0, pale)
    gear(790, 720, 292, 16, 0.2, pale)
    gear(810, 200, 166, 11, 0.1, '#2f6157')
    gear(230, 800, 166, 11, 0.3, '#2f6157')
  },
  // Chequer with pools of light falling through a pierced leaf lattice overhead.
  collect(P, L, E) {
    const [a, b, j, cream] = L.floor
    const s = PX / 8
    P.wipe(a)
    for (let i = 0; i < 8; i++)
      for (let k = 0; k < 8; k++) {
        const t = randomAt2Offset(i, k + 21),
          x = i * s,
          y = k * s
        P.wrap((c, m) =>
          slab(P, c, m, rr(x, y, s, s, 3), x + s / 2, y + s / 2, tone((i + k) % 2 ? b : mix(a, j, 0.42), (t - 0.5) * 0.14), j, {
            seed: i * 8 + k + 1,
            w: s,
            jw: 4,
            edge: 4,
          }),
        )
      }
    P.wrap((c, m) => {
      for (const v of [0, 512]) {
        P.line(c, m, open([[v, -20], [v, PX + 20]]), cream, 7)
        P.line(c, m, open([[-20, v], [PX + 20, v]]), cream, 7)
      }
      for (const x of [0, 512])
        for (const y of [0, 512]) {
          P.fill(c, m, star(x, y, 4, 48, 16), cream, 'metal')
          P.fill(c, m, circ(x, y, 11), '#c94b63', 'wet')
        }
    })
    const leaf = (x, y, q, l, w) => {
      const p = new Path2D(),
        C = cos(q),
        S = sin(q),
        at = (u, v) => [x + C * u - S * v, y + S * u + C * v]
      p.moveTo(...at(0, 0))
      p.quadraticCurveTo(...at(l * 0.45, -w), ...at(l, 0))
      p.quadraticCurveTo(...at(l * 0.45, w), ...at(0, 0))
      return p
    }
    for (const [x, y, R, turn] of [[256, 256, 1, 0], [768, 768, 1, 0.5], [770, 240, 0.62, 0.9], [240, 790, 0.62, 0.2]]) {
      const holes = []
      for (let i = 0; i < 7; i++) {
        const q = turn + (i * tau) / 7
        holes.push(leaf(x + 34 * R * cos(q), y + 34 * R * sin(q), q, 118 * R, 40 * R))
        holes.push(leaf(x + 138 * R * cos(q + 0.45), y + 138 * R * sin(q + 0.45), q + 1, 66 * R, 22 * R))
      }
      holes.push(circ(x, y, 20 * R))
      for (const dx of [-PX, 0, PX])
        for (const dy of [-PX, 0, PX])
          for (const [c, al, soft] of [[P.g, 0.22, 0.2], [E, 0.16, 0.08]]) {
            c.save()
            c.translate(dx, dy)
            c.globalCompositeOperation = 'lighter'
            const g = c.createRadialGradient(x, y, 0, x, y, 235 * R)
            g.addColorStop(0, `rgba(190,230,120,${soft})`)
            g.addColorStop(1, 'rgba(190,230,120,0)')
            c.fillStyle = g
            c.fillRect(x - 240, y - 240, 480, 480)
            c.shadowColor = 'rgba(215,250,150,.8)'
            c.shadowBlur = 14
            c.fillStyle = `rgba(170,220,90,${al})`
            for (const p of holes) c.fill(p)
            c.restore()
          }
    }
  },
  // Violet-black glass: framed tiles, short neon arcs, stars and confetti.
  midway(P, L, E) {
    const lime = L.floor[3],
      a = '#271240',
      b = '#35185a',
      j = '#0f0719',
      inks = [lime, '#ff4fb8', '#5ff0e0', '#ffb84a', '#b46cff']
    const s = PX / 6
    P.wipe(a)
    const glow = (path, color, w, fill) => {
      for (const dx of [-PX, 0, PX])
        for (const dy of [-PX, 0, PX]) {
          E.save()
          E.translate(dx, dy)
          if (fill) {
            E.fillStyle = color
            E.fill(path)
          } else {
            E.strokeStyle = color
            E.lineWidth = w
            E.lineCap = 'round'
            E.stroke(path)
          }
          E.restore()
        }
    }
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 6; k++) {
        const t = randomAt2Offset(i, k + 2),
          x = i * s,
          y = k * s,
          base = tone((i + k) % 2 ? a : b, (t - 0.5) * 0.12)
        P.wrap((c, m) => {
          slab(P, c, m, rr(x, y, s, s, 6), x + s / 2, y + s / 2, base, j, {seed: i * 6 + k + 1, w: s, jw: 6, edge: 4})
          // second scale: an inset frame or a small diamond; third: glitter in the glass
          if ((i + k) % 2) P.line(c, m, rr(x + 22, y + 22, s - 44, s - 44, 14), '#5a2f86', 4, 'metal')
          else {
            const d = poly([[x + s / 2, y + 26], [x + s - 26, y + s / 2], [x + s / 2, y + s - 26], [x + 26, y + s / 2]])
            P.fill(c, m, d, tone(base, 0.06), 'stone')
            P.line(c, m, d, '#6d3796', 4, 'metal')
          }
        })
      }
    P.speck(1500, ['#8d5cc0', '#b98ae0', '#4f2878', '#ffd9a0'], 1, 2.6, 61)
    // Arcs: short, thick and scattered, each with a thin partner.
    for (let n = 0; n < 26; n++) {
      const x = (((n % 5) + 0.15 + 0.7 * randomAt2Offset(n, 71)) * PX) / 5,
        y = ((Math.floor(n / 5) + 0.15 + 0.7 * randomAt2Offset(n, 72)) * PX) / 5.2,
        R = 34 + 62 * randomAt2Offset(n, 73),
        q = randomAt2Offset(n, 74) * tau,
        len = 1.1 + 1.2 * randomAt2Offset(n, 75),
        color = inks[n % 5],
        w = 9 + 5 * randomAt2Offset(n, 76)
      const d = new Path2D()
      d.arc(x, y, R, q, q + len)
      const e = new Path2D()
      e.arc(x, y, R + w + 8, q + 0.2, q + len - 0.2)
      P.wrap((c, m) => {
        P.line(c, m, d, '#0b0414', w + 9, 'joint')
        P.line(c, m, d, color, w, 'paint')
        if (n % 2) P.line(c, m, e, inks[(n + 2) % 5], 4, 'paint')
      })
      glow(d, color, w * 0.6)
    }
    for (let n = 0; n < 34; n++) {
      const x = randomAt2Offset(n, 81) * PX,
        y = randomAt2Offset(n, 82) * PX,
        R = n < 5 ? 34 : 9 + 10 * randomAt2Offset(n, 83),
        color = inks[n % 4],
        p = star(x, y, n % 3 ? 5 : 4, R, R * (n % 3 ? 0.45 : 0.28), randomAt2Offset(n, 84) * tau)
      P.wrap((c, m) => {
        P.fill(c, m, p, color, 'metal')
        if (n < 5) {
          P.line(c, m, p, '#fff0d0', 3)
          P.fill(c, m, circ(x, y, 8), '#fff0d0', 'paint')
        }
      })
      if (n % 2 === 0 || n < 5) glow(p, color, 0, true)
    }
    for (let n = 0; n < 230; n++) {
      const x = randomAt2Offset(n, 91) * PX,
        y = randomAt2Offset(n, 92) * PX,
        q = randomAt2Offset(n, 93) * PI,
        color = inks[n % 5],
        p = new Path2D()
      if (n % 4 === 0) p.arc(x, y, 4 + 3 * randomAt2Offset(n, 94), 0, tau)
      else {
        const c_ = cos(q),
          d_ = sin(q),
          l = 8 + 7 * randomAt2Offset(n, 95),
          w = 3.4
        p.moveTo(x + c_ * l - d_ * w, y + d_ * l + c_ * w)
        p.lineTo(x - c_ * l - d_ * w, y - d_ * l + c_ * w)
        p.lineTo(x - c_ * l + d_ * w, y - d_ * l - c_ * w)
        p.lineTo(x + c_ * l + d_ * w, y + d_ * l - c_ * w)
        p.closePath()
      }
      P.wrap((c, m) => P.fill(c, m, p, color, 'paint'))
    }
  },
  // Small red cobbles in fans of courses, crossed by folded cream bands.
  paper(P, L) {
    const [a, b, j, cream] = L.floor
    P.wipe(j, 'joint')
    const w = PX / 22,
      h = PX / 26
    for (let r = 0; r < 26; r++)
      for (let i = 0; i < 22; i++) {
        const x = i * w + ((r % 2) * w) / 2 + (randomAt2Offset(r, i) - 0.5) * 5,
          y = r * h + (randomAt2Offset(i, r) - 0.5) * 4,
          t = randomAt2Offset(r * 3, i * 7)
        P.wrap((c, m) =>
          slab(P, c, m, rr(x + 2, y + 2, w - 4, h - 4, 11), x + w / 2, y + h / 2, tone(t > 0.7 ? b : a, (t - 0.45) * 0.34), j, {
            seed: r * 22 + i,
            w: w,
            fig: 0,
            jw: 3,
            edge: 4,
          }),
        )
      }
    for (const y0 of [160, 672]) {
      const n = 8,
        s = PX / n,
        h_ = 92
      P.wrap((c, m) => {
        P.fill(c, m, rr(-40, y0 - 64, PX + 80, h_ + 128, 0), j, 'joint')
      })
      for (let i = -1; i <= n; i++) {
        const x = i * s,
          up = 36
        P.wrap((c, m) => {
          const A = poly([[x, y0], [x + s / 2, y0 - up], [x + s / 2, y0 - up + h_], [x, y0 + h_]]),
            B = poly([[x + s / 2, y0 - up], [x + s, y0], [x + s, y0 + h_], [x + s / 2, y0 - up + h_]])
          P.fill(c, m, A, cream, 'paint')
          P.fill(c, m, B, '#c9a878', 'paint')
          P.line(c, m, open([[x + s / 2, y0 - up], [x + s / 2, y0 - up + h_]]), '#fff6dc', 4, 'paint')
          P.line(c, m, open([[x, y0 - 22], [x + s / 2, y0 - up - 22], [x + s, y0 - 22]]), '#434184', 9, 'paint')
          P.line(c, m, open([[x, y0 + h_ + 22], [x + s / 2, y0 - up + h_ + 22], [x + s, y0 + h_ + 22]]), '#d9a748', 7, 'metal')
          P.fill(c, m, star(x + s / 2, y0 + 10, 5, 20, 8), '#e8482f', 'paint')
        })
      }
    }
  },
  // Quilted slabs with stitching and a gold button at every meeting.
  cloud(P, L) {
    const [a, b, j, gold] = L.floor
    const s = PX / 8
    P.wipe(j, 'joint')
    for (let i = 0; i < 8; i++)
      for (let k = 0; k < 8; k++) {
        if ((i + k) & 1) continue
        const x = i * s,
          y = k * s,
          t = randomAt2Offset(i, k + 33)
        const p = new Path2D()
        p.moveTo(x, y - s)
        p.quadraticCurveTo(x + s * 0.66, y - s * 0.66, x + s, y)
        p.quadraticCurveTo(x + s * 0.66, y + s * 0.66, x, y + s)
        p.quadraticCurveTo(x - s * 0.66, y + s * 0.66, x - s, y)
        p.quadraticCurveTo(x - s * 0.66, y - s * 0.66, x, y - s)
        const base = tone(
          (i % 4 === 0 && k % 4 === 0) || (i % 4 === 2 && k % 4 === 2) ? b : i % 2 ? a : mix(a, '#b48acb', 0.35),
          (t - 0.5) * 0.14,
        )
        P.wrap((c, m) => {
          P.fill(c, m, p, base, 'soft')
          if (!m) {
            const g = c.createRadialGradient(x - s * 0.25, y - s * 0.3, 4, x, y, s)
            g.addColorStop(0, 'rgba(255,238,250,.38)')
            g.addColorStop(0.55, 'rgba(255,238,250,.05)')
            g.addColorStop(1, 'rgba(25,8,48,.42)')
            c.fillStyle = g
            c.fill(p)
            c.save()
            c.translate(x, y)
            c.scale(0.8, 0.8)
            c.translate(-x, -y)
            c.strokeStyle = 'rgba(255,226,190,.75)'
            c.lineWidth = 4
            c.setLineDash([13, 11])
            c.stroke(p)
            c.setLineDash([])
            c.restore()
          }
          P.line(c, m, p, j, 8, 'joint')
        })
      }
    for (let i = 0; i < 8; i++)
      for (let k = 0; k < 8; k++) {
        if (!((i + k) & 1)) continue
        const x = i * s,
          y = k * s
        P.wrap((c, m) => {
          P.fill(c, m, circ(x + 2, y + 3, 15), '#2a1c48', 'joint')
          P.fill(c, m, circ(x, y, 13), gold, 'metal')
          P.fill(c, m, circ(x - 4, y - 4, 4), '#fff0c8', 'metal')
        })
      }
    for (let i = 0; i < 3; i++) {
      const x = [256, 768, 512][i],
        y = [256, 512, 896][i]
      P.wrap((c, m) => {
        const p = new Path2D()
        p.arc(x, y, 42, 0.5, tau - 1.1)
        p.arc(x + 20, y - 12, 30, tau - 1.2, 0.75, true)
        p.closePath()
        P.fill(c, m, p, gold, 'metal')
      })
    }
  },
  // Flat river stones bedded in sand, moss in the joints.
  orchard(P, L) {
    const [a, b, j, straw] = L.floor
    P.wipe(j, 'joint')
    P.speck(2600, ['#4a6e58', '#2f7a62', '#7a8a62'], 3, 9, 31, 'matte')
    for (const [i, q] of cells(8, 8, 0.95, 11).entries()) {
      const pts = q.pts.map(([x, y]) => [q.x + (x - q.x) * 0.89, q.y + (y - q.y) * 0.89]),
        p = new Path2D(),
        n = pts.length
      const mid = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2]
      p.moveTo(...mid(pts[n - 1], pts[0]))
      for (let k = 0; k < n; k++) p.quadraticCurveTo(...pts[k], ...mid(pts[k], pts[(k + 1) % n]))
      p.closePath()
      const t = randomAt2Offset(i, 44),
        base = [a, b, '#8d7e98', '#c9b0a0', mix(a, '#6f8a88', 0.5)][i % 5]
      P.wrap((c, m) => slab(P, c, m, p, q.x, q.y, tone(base, (t - 0.55) * 0.3), '#4c3a50', {seed: i + 7, w: 130, jw: 5, edge: 8}))
    }
    for (let i = 0; i < 20; i++) {
      const x = randomAt2Offset(i, 71) * PX,
        y = randomAt2Offset(i, 72) * PX
      for (let k = 0; k < 38; k++) {
        const u = x + (randomAt2Offset(i, k) - 0.5) * 110 * randomAt2Offset(k, i),
          v = y + (randomAt2Offset(k, i + 5) - 0.5) * 90
        P.wrap((c, m) => P.fill(c, m, circ(u, v, 4 + 9 * randomAt2Offset(k, 7)), ['#23705c', '#3f9468', '#74c678'][k % 3], 'matte'))
      }
      if (i % 3 === 0)
        P.wrap((c, m) => {
          P.fill(c, m, star(x, y, 5, 14, 6), '#ff9ac0', 'paint')
          P.fill(c, m, circ(x, y, 4), straw, 'metal')
        })
    }
  },
  // Rounded rubber tiles, fine studs, two clean walking lines.
  crew(P, L) {
    const [a, b, j, orange] = L.floor
    const s = PX / 6
    P.wipe(j, 'joint')
    for (let i = 0; i < 6; i++)
      for (let k = 0; k < 6; k++) {
        const t = randomAt2Offset(i, k + 51),
          x = i * s,
          y = k * s,
          base = tone((i * 5 + k * 3) % 7 < 2 ? b : a, (t - 0.5) * 0.12)
        P.wrap((c, m) => {
          slab(P, c, m, rr(x + 4, y + 4, s - 8, s - 8, 22), x + s / 2, y + s / 2, base, j, {
            kind: 'soft',
            seed: i * 6 + k + 2,
            fig: 2,
            w: s,
            jw: 5,
            edge: 5,
          })
          if ((i + k) % 3 === 0 && !m)
            for (let u = 0; u < 4; u++)
              for (let v = 0; v < 4; v++) {
                const X = x + 34 + (u * (s - 68)) / 3,
                  Y = y + 34 + (v * (s - 68)) / 3
                c.fillStyle = 'rgba(20,30,45,.3)'
                c.beginPath()
                c.arc(X + 2, Y + 3, 9, 0, tau)
                c.fill()
                c.fillStyle = 'rgba(225,240,255,.22)'
                c.beginPath()
                c.arc(X, Y, 8, 0, tau)
                c.fill()
              }
        })
      }
    P.wrap((c, m) => {
      for (const [y, color, w] of [[s, orange, 34], [s + 34, '#fff0c8', 9], [PX - s, '#ffd54a', 16]])
        P.line(c, m, open([[-20, y], [PX + 20, y]]), color, w, 'paint')
      for (let x = s / 2; x < PX; x += s * 2) P.fill(c, m, rr(x - 34, s * 3 - 12, 68, 24, 12), orange, 'paint')
    })
    P.speck(900, ['rgba(20,30,50,.3)', 'rgba(230,245,255,.25)', 'rgba(255,154,82,.3)'], 1.5, 3.5, 52)
  },
  // Sealed concrete poured in 3 m bays, painted lanes.
  under(P, L) {
    const [a, b, j, yellow] = L.floor
    P.wipe(a)
    for (let i = 0; i < 2; i++)
      for (let k = 0; k < 2; k++) {
        const t = randomAt2Offset(i, k + 81),
          s = 512
        P.wrap((c, m) =>
          slab(P, c, m, rr(i * s, k * s, s, s, 2), i * s + 256, k * s + 256, tone(a, (t - 0.5) * 0.14), j, {
            seed: i * 2 + k + 9,
            fig: 26,
            w: 460,
            jw: 7,
            edge: 3,
          }),
        )
      }
    P.speck(2400, ['rgba(20,30,40,.35)', 'rgba(220,235,240,.22)'], 1, 3.5, 82)
    P.wrap((c, m) => {
      for (const y of [170, 854]) {
        P.line(c, m, open([[-20, y], [PX + 20, y]]), '#22262e', 34, 'joint')
        P.line(c, m, open([[-20, y], [PX + 20, y]]), yellow, 24, 'paint')
      }
      P.line(c, m, open([[-20, 512], [PX + 20, 512]]), '#e8ecee', 10, 'paint', [110, 90, 110, 90])
      P.line(c, m, open([[-20, 222], [PX + 20, 222]]), SECTORS.spine, 14, 'paint')
      for (const x of [150, 662]) {
        P.fill(c, m, poly([[x, 300], [x + 56, 300], [x + 110, 354], [x + 56, 408], [x, 408], [x + 54, 354]]), '#e8ecee', 'paint')
      }
      for (let x = 40; x < 330; x += 60)
        P.fill(c, m, poly([[x, 884], [x + 30, 884], [x - 30, 944], [x - 60, 944]]), yellow, 'paint')
      for (const [x, y] of [[768, 768], [256, 768]]) {
        P.line(c, m, circ(x, y - 30, 34), j, 8, 'metal')
        P.fill(c, m, circ(x, y - 30, 8), '#2a3038', 'joint')
      }
    })
  },
}
