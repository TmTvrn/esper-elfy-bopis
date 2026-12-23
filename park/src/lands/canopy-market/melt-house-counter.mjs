// The Melt House ice-cream showcase with its scoop artist, and the Jelly Milk parfait case.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import meltLogo from '../../../assets/logos/melt-house.png?inline'
import conePrint from '../../../assets/logos/melthouse-cone-print.png?inline'
import {aroundCircle} from '../../core/lists.mjs'
import {tau} from '../../core/math.mjs'

export function buildMeltHouseAndJellyMilk(kit) {
  const {box, group, B, S, F, decal, CHERRY, PLUM, Y, INK, INK2, PINK, CREAM, STEEL2, JPINK, JLILAC, RUBY, FLAN, JAM} = kit
  {
    // Three tight vertex-color batches: opaque shop/showcase (burger1), expressive scoop artist (people1),
    // and one shared RGBA translucent glass/crystal gleam batch (burger1).
    const opaque = {p: [], c: []},
      cast = {p: [], c: []},
      glaze = {p: [], c: []},
      palette = new Map()
    let dst = opaque
    const tint = (c, k = 1) => {
      if (!palette.has(c)) palette.set(c, new T.Color(c))
      const {r, g, b} = palette.get(c)
      return [Math.min(1, r * k), Math.min(1, g * k), Math.min(1, b * k)]
    }
    function tri(a, b, c, ca, cb = ca, cc = ca, k = 1) {
      for (const [p, col] of [[a, ca], [b, cb], [c, cc]]) {
        dst.p.push(p[2], Y + p[1], -p[0])
        dst.c.push(...tint(col, k))
      }
    }
    function quad(a, b, c, d, lo, hi = lo, k = 1) {
      tri(a, b, c, lo, lo, hi, k)
      tri(a, c, d, lo, hi, hi, k * 0.92)
    }
    function gtri(a, b, c, ca, aa, cb = ca, ab = aa, cc = ca, ac = aa) {
      for (const [p, col, al] of [[a, ca, aa], [b, cb, ab], [c, cc, ac]]) {
        glaze.p.push(p[2], Y + p[1], -p[0])
        glaze.c.push(...tint(col, 1), al)
      }
    }
    function gquad(a, b, c, d, lo, alo, hi = lo, ahi = alo) {
      gtri(a, b, c, lo, alo, lo, alo, hi, ahi)
      gtri(a, c, d, lo, alo, hi, ahi, hi, ahi)
    }

    function join(a, b, lo, hi = lo, shade = true, lift = 0) {
      for (let i = 0, n = a.length; i < n; i++) {
        const j = (i + 1) % n,
          k = shade ? 0.78 + 0.26 * cos((i * tau) / n + 0.55) + lift : 1
        quad(a[i], a[j], b[j], b[i], lo, hi, k)
      }
    }
    function cap(pts, p, c, k = 1) {
      pts.forEach((a, i) => tri(a, pts[(i + 1) % pts.length], p, c, c, c, k * (i % 2 ? 0.95 : 1.02)))
    }
    // Spun profiles, with optional sideways offsets for the curled tips and tilted cap.
    function spin(u, h, x, n, rows, closed = false, shade = true) {
      let prev
      rows.forEach(([dy, r, c, du = 0, dx = 0, depth = r], i) => {
        const ring = aroundCircle(n, a => [u + du + r * sin(a), h + dy, x + dx + depth * cos(a)])
        if (i) join(prev, ring, rows[i - 1][2], c, shade)
        if (i === rows.length - 1 || (!i && closed)) cap(ring, [u + du, h + dy, x + dx], c)
        prev = ring
      })
    }
    function gem([u, h, x], w, t, d, c, shine = c, n = 6) {
      const ring = aroundCircle(n, a => [u + w * sin(a), h, x + d * cos(a)])
      cap(ring, [u, h - t, x], c, 0.88)
      ring.forEach((v, i) => tri(v, ring[(i + 1) % n], [u, h + t, x], c, c, shine, 0.82 + 0.24 * cos((i * tau) / n)))
    }
    function star3d([u, h, x], ro, ri, d, c, shine, rot = 0) {
      const ring = aroundCircle(10, (a, i) => {
        const r = i % 2 ? ri : ro
        return [u + r * sin(a + rot), h + r * cos(a + rot), x]
      })
      const front = [u, h, x + d],
        back = [u, h, x - d]
      ring.forEach((v, i) => {
        const nxt = ring[(i + 1) % 10]
        tri(v, nxt, front, i % 2 ? c : shine, i % 2 ? shine : c, shine, i % 2 ? 0.96 : 1.08)
        tri(nxt, v, back, c, c, c, 0.78)
      })
    }
    function sphereFac([u, h, x], ru, rh, rx, cLo, cMid, cHi, segs = 10, rings = 5, tiltU = 0, tiltX = 0) {
      const cu = cos(tiltU),
        su = sin(tiltU),
        cx = cos(tiltX),
        sx = sin(tiltX)
      const pt = (du, dh, dx) => {
        const h1 = dh * cx - dx * sx,
          x1 = dh * sx + dx * cx
        return [u + du * cu - h1 * su, h + du * su + h1 * cu, x + x1]
      }
      let prev
      for (let r = 0; r <= rings; r++) {
        const phi = (r * Math.PI) / rings,
          sp = sin(phi),
          cp = cos(phi)
        const col = r <= 1 ? cHi : r >= rings - 1 ? cLo : cMid
        if (r === 0) {
          prev = pt(0, rh, 0)
          continue
        }
        if (r === rings) {
          cap(prev, pt(0, -rh, 0), cLo, 0.9)
          break
        }
        const ring = aroundCircle(segs, a => pt(ru * sp * sin(a), rh * cp, rx * sp * cos(a)))
        if (r === 1) ring.forEach((v, i) => tri(prev, v, ring[(i + 1) % segs], cHi, col, col, 0.92 + 0.14 * cos((i * tau) / segs)))
        else join(prev, ring, r === 2 ? cHi : cMid, col)
        prev = ring
      }
    }
    // Parallel-transport the narrow piping around bends to avoid twists at the verticals.
    function pipe(points, r, c, n = 5) {
      let previous, side
      const pts = points.map(p => new T.Vector3(...p))
      pts.forEach((v, i) => {
        const t = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize()
        side ??= Math.abs(t.z) < 0.93 ? new T.Vector3(0, 0, 1) : new T.Vector3(1, 0, 0)
        side.addScaledVector(t, -side.dot(t)).normalize()
        const up = new T.Vector3().crossVectors(side, t),
          s = Array.isArray(r) ? r[i] : r
        const ring = aroundCircle(n, a =>
          v.clone().addScaledVector(side, s * cos(a)).addScaledVector(up, s * sin(a)).toArray(),
        )
        if (i) join(previous, ring, c)
        if (!i || i === pts.length - 1) cap(ring, v.toArray(), c)
        previous = ring
      })
    }
    const brass = '#ffb442',
      brassHi = '#ffe896',
      lemon = '#fff49a',
      rose = '#ff4062',
      wine = '#620e36',
      cocoa = '#49182a',
      aqua = '#69efe0',
      silver = '#dce5f3'
    const f = F('e', -17.55, 0, 0)
    // Closed bullnose counter with stepped brass plinth moldings and crisp faceted crimson body panels.
    const outline = (h, r, x = -18) =>
      aroundCircle(16, (a, i) => {
        const t = ((i % 8) * Math.PI) / 7 + (i < 8 ? 0 : Math.PI)
        return [(i < 8 ? 5.02 : 3.09) + r * sin(t), h, x + r * cos(t)]
      })
    const body = [
      [0.003, 0.56, '#340e27'],
      [0.008, 0.54, '#5c1b39'],
      [0.015, 0.414, '#210c24'],
      [0.085, 0.41, '#47163d'],
      [0.095, 0.425, brass],
      [0.106, 0.43, brassHi],
      [0.118, 0.46, '#5c0a29'],
      [0.134, 0.466, '#7d0b2c'],
      [0.35, 0.462, '#9c0b2e'],
      [0.83, 0.462, '#e9193e'],
      [0.962, 0.462, '#7c0b2c'],
      [0.968, 0.535, '#932849'],
      [0.987, 0.563, '#e99983'],
      [1, 0.567, '#74547a'],
      [1.013, 0.569, '#ffe6c4'],
      [1.042, 0.569, '#fff4d8'],
      [1.06, 0.537, '#ffc999'],
    ]
    let prior
    body.forEach(([h, r, c], i) => {
      const line = outline(h, r, h > 0.965 ? -17.98 : -18)
      if (i) join(prior, line, body[i - 1][2], c, false)
      if (i === body.length - 1) cap(line, [4.05, h, -17.98], '#ffe4c8')
      prior = line
    })
    // Back of the dipping fridge. Flush drawers, cool air slots, recessed grips.
    for (let i = 0; i < 3; i++) {
      const z = 3.38 + i * 0.67
      B(-18.474, -18.45, 0.185, 0.867, z - 0.31, z + 0.31, wine)
      B(-18.481, -18.472, 0.23, 0.832, z - 0.28, z + 0.28, i === 2 ? STEEL2 : '#a51739')
      B(-18.49, -18.48, 0.724, 0.788, z - 0.18, z + 0.18, INK2)
      B(-18.497, -18.49, 0.768, 0.79, z - 0.16, z + 0.16, brass)
      if (i === 2) for (let j = 0; j < 5; j++) B(-18.486, -18.48, 0.28 + j * 0.068, 0.306 + j * 0.068, z - 0.22, z + 0.22, INK2)
    }
    // One clean cream scalloped cloth that follows the bullnose: the target's counter has no lettering or relief under it.
    {
      const front = u => {
        const d = u < 3.09 ? 3.09 - u : u > 5.02 ? u - 5.02 : 0
        return -17.98 + Math.sqrt(Math.max(0, 0.578 * 0.578 - d * d))
      }
      const n = 8,
        u0 = 2.58,
        w = (5.53 - u0) / n
      for (let i = 0; i < n; i++) {
        const mid = u0 + (i + 0.5) * w
        const arc = (drop, k) =>
          Array.from({length: 9}, (_, j) => {
            const a = (j * Math.PI) / 8,
              u = mid - (w / 2) * cos(a)
            return [u, drop - 0.17 * sin(a), front(u) + k]
          })
        for (const [top, drop, k, c] of [[0.93, 0.895, -0.012, '#5c0820'], [1.05, 0.92, 0, '#fff3d6']]) {
          const edge = arc(drop, k)
          for (let j = 0; j < 8; j++) quad([edge[j][0], top, edge[j][2]], edge[j], edge[j + 1], [edge[j + 1][0], top, edge[j + 1][2]], c)
        }
      }
    }
    // Foreground Melt House stanchion jewel finials (z 2.6, 4.2, 5.8) + golden hanging ice-cream spoon charm on close post (z 4.2).
    for (const zs of [2.6, 4.2, 5.8]) {
      sphereFac([zs, 0.99, -16.05], 0.093, 0.093, 0.093, '#9e0c56', '#ff3d9c', '#ffbae2', 10, 5)
      gem([zs, 1.032, -15.972], 0.024, 0.024, 0.014, '#ffd8f0', '#ffffff', 5)
      spin(zs, 0.858, -16.05, 10, [[0, 0.048, '#b56a1d'], [0.018, 0.053, brass], [0.036, 0.048, brassHi], [0.046, 0.044, '#a86018']])
    }
    // Souvenir seals repeat on each demonstration cuff, the take-home packs and the handoff cup.
    const flavour = ['#834fdf', '#592028', '#db0b43', '#009aa4', '#ff6e06']
    const sleeve = ['#c198ff', '#ffda91', '#ff76b1', '#5debcc', '#ffce30']
    function seal(u, h, x, r, i) {
      const p = (a, b, d = 0) => [u + a * r, h + b * r, x + d * r]
      cap(
        aroundCircle(10, t => p(1.12 * sin(t), 1.12 * cos(t), -0.02)),
        p(0, 0, 0.02),
        brass,
      )
      cap(
        aroundCircle(9, t => p(sin(t), cos(t))),
        p(0, 0, 0.08),
        '#fff7d6',
      )
      const c = flavour[i]
      if (i === 0 || i === 3)
        pipe(
          [
            [0.77, -0.1],
            [0.58, 0.13],
            [0.39, 0.04],
            [0.28, 0.46],
            [-0.16, 0.59],
            [-0.54, 0.34],
            [-0.61, -0.13],
            [-0.34, -0.48],
            [0.04, -0.4],
            [0.2, -0.16],
            [0.03, 0.11],
            [-0.21, 0],
          ].map(([a, b]) => p(a, b, 0.14)),
          0.125 * r,
          c,
          3,
        )
      else if (i === 1) {
        gem(p(0, 0.21, 0.1), r * 0.7, r * 0.47, r * 0.22, c)
        gem(p(0.17, -0.21, 0.1), r * 0.24, r * 0.54, r * 0.19, c)
      } else if (i === 2) {
        for (const [a, b] of [[-0.36, -0.21], [0.36, -0.21], [0, 0.36]])
          gem(p(a, b, 0.13), r * 0.37, r * 0.37, r * 0.22, c, rose)
      } else
        for (let j = 0; j < 6; j++)
          tri(
            p(0, 0, 0.13),
            p(0.78 * sin((j * tau) / 6), 0.78 * cos((j * tau) / 6), 0.13),
            p(0.78 * sin((j * tau) / 6 + 0.83), 0.78 * cos((j * tau) / 6 + 0.83), 0.13),
            c,
          )
    }
    // Five big soft-serve cones in one simple row: one flat colour per scoop so each reads from the queue.
    const cream = [
      ['#7a3fd0', '#b378f5', '#d9b6ff'],
      ['#e0a95f', '#ffe2a8', '#fff6dc'],
      ['#c70f66', '#ff4296', '#ff8cc4'],
      ['#1f9f8c', '#66e0c0', '#b9fbe4'],
      ['#e08a00', '#ffc414', '#ffe566'],
    ]
    for (let i = 0; i < 5; i++) {
      const u = 2.82 + 0.5 * i,
        x = -17.74,
        h = 1.06,
        [low, base, high] = cream[i]
      spin(u, h, x, 9, [[0, 0.085, '#b96a08'], [0.3, 0.17, '#f7a91e'], [0.31, 0.195, '#ffd45a'], [0.355, 0.19, '#ffc534']], true)
      let ring, colour
      ;[
        [0.34, 0.17, low],
        [0.38, 0.25, base],
        [0.44, 0.235, high],
        [0.47, 0.16, low],
        [0.51, 0.205, base],
        [0.56, 0.175, high],
        [0.59, 0.105, low],
        [0.63, 0.14, base],
        [0.68, 0.09, high],
        [0.76, 0.004, high],
      ].forEach(([y, r, c], j) => {
        const next = aroundCircle(12, (a, k) => {
          const rad = r * (k % 2 ? 0.93 : 1.05),
            b = a + j * 0.17
          return [u + sin(b) * rad, h + y + (j > 8 ? 0.0 : 0.012 * sin(a * 2 + i)), x + cos(b) * rad]
        })
        if (j) join(ring, next, colour, c)
        ring = next
        colour = c
      })
    }
    // Plain deep-red Melt House tower: the logo cloud and one framed cone print, nothing crossing them.
    B(-20.19, -20.12, 0.98, 3.55, 3.09, 5.01, '#5c0a2a')
    B(-20.16, -20, 1, 3.5, 3.15, 4.95, CHERRY)
    B(-20, -19.985, 1, 3.5, 4.78, 4.95, '#8f0c2c')
    decal(meltLogo, 256, 211, 'e', -20, 3.66, 4.05, 1.74, 0.09, 'melt-house-cloud')
    // Stepped gilded frame around the intact cone advertisement print.
    B(-20, -19.96, 1.74, 2.82, 3.64, 4.46, CREAM)
    B(-19.97, -19.945, 1.78, 2.78, 3.68, 4.42, '#14807c')
    decal(conePrint, 288, 512, 'e', -20, 2.28, 4.05, 0.94, 0.07, 'melt-house-cone-print')
    // Warm backlit arched back-wall tub shelves (top: nested scalloped cups, mid: gable carry cartons, bottom: snap-lid tubs).
    B(-20.19, -20.055, 1.095, 3.049, 5.005, 5.817, INK2)
    for (let row = 0; row < 3; row++) {
      const h = 1.51 + row * 0.409
      B(-20.06, -19.644, h - 0.047, h, 5, 5.831, cocoa)
      B(-19.656, -19.628, h - 0.036, h + 0.004, 5, 5.831, brass, true)
      B(-19.634, -19.622, h - 0.012, h + 0.004, 5.01, 5.82, brassHi, true)
      B(-19.994, -19.698, h - 0.054, h - 0.032, 5.06, 5.77, '#ffd985', true)
      for (let j = 0; j < 3; j++) {
        const z = 5.147 + j * 0.264,
          x = -19.79
        const c = sleeve[j],
          k = flavour[j]
        spin(z, h + 0.002, x, 7, [[0, 0.116, wine]])
        if (row === 1) {
          if (j === 2) {
            // Vacant sold-out spot with tiny brass shelf tag & subtle coaster mark
            B(-19.634, -19.622, h - 0.032, h - 0.01, z - 0.038, z + 0.038, CREAM)
            continue
          }
          // Faceted gable-top take-home carry carton with pitched cream flap & arched cut-out handle
          B(x - 0.102, x + 0.102, h + 0.005, h + 0.215, z - 0.111, z + 0.111, c)
          quad(
            [z - 0.111, h + 0.215, x + 0.102],
            [z + 0.111, h + 0.215, x + 0.102],
            [z + 0.092, h + 0.272, x + 0.022],
            [z - 0.092, h + 0.272, x + 0.022],
            cream[j][2],
            '#fff9e6',
          )
          quad(
            [z - 0.111, h + 0.215, x - 0.102],
            [z + 0.111, h + 0.215, x - 0.102],
            [z + 0.092, h + 0.272, x - 0.022],
            [z - 0.092, h + 0.272, x - 0.022],
            c,
            cream[j][2],
          )
          pipe([[z - 0.082, h + 0.255, x], [z - 0.056, h + 0.318, x], [z + 0.056, h + 0.318, x], [z + 0.082, h + 0.255, x]], 0.02, c, 5)
          seal(z, h + 0.098, x + 0.105, 0.065, j)
        } else {
          spin(z, h, x, 9, [[0.007, 0.076, k], [0.148, 0.108, c], [0.176, 0.11, CREAM], [0.196, 0.111, k]])
          seal(z, h + 0.092, x + 0.101, 0.059, j)
          if (row === 2) {
            // Nested pleated scalloped souvenir cups stacked 3-high on the top shelf
            for (let m = 0; m < 2; m++) {
              const ring = aroundCircle(12, (a, i) => [z + 0.118 * sin(a), h + 0.23 + 0.058 * m + (i % 2 ? 0.018 : 0), x + 0.118 * cos(a)])
              join(
                aroundCircle(12, a => [z + 0.094 * sin(a), h + 0.178 + 0.058 * m, x + 0.094 * cos(a)]),
                ring,
                k,
                m ? c : lemon,
              )
              cap(ring, [z, h + 0.2 + 0.058 * m, x], wine)
            }
          }
        }
      }
    }
    // Recessed stainless dipping deck + 4 steel bain-marie wells + tidy chilled topping bowls + brass waffle-cone dispenser + spoon rinse cup.
    B(-18.42, -18.02, 1.055, 1.072, 2.92, 4.96, '#bac8d4')
    B(-18.43, -18.01, 1.066, 1.076, 2.91, 4.97, '#e8f1f8')
    for (let j = 0; j < 4; j++) {
      const z = 3.15 + j * 0.525,
        x = -18.239
      spin(z, 1.062, x, 10, [[0, 0.219, STEEL2], [0.031, 0.211, silver], [0.035, 0.188, CREAM], [0.02, 0.17, INK2]])
      if (j % 2)
        spin(z, 1.082, x, 9, [[0.001, 0.161, cream[j][0]], [0.018, 0.156, cream[j][1]], [0.052, 0.076, cream[j][2]]])
      else {
        spin(z, 1.093, x, 9, [[0, 0.188, '#9392a4'], [0.022, 0.17, silver], [0.036, 0.038, '#d7dfed']])
        pipe([[z, 1.125, x], [z, 1.162, x]], 0.028, brass)
      }
    }
    // Tidy chilled topping bowls (ruby berries, golden mango cubes, dark chocolate crisps) beside the scooper.
    for (let i = 0; i < 3; i++) {
      const z = 4.98 + i * 0.14,
        x = -18.3
      spin(z, 1.062, x, 9, [[0, 0.052, STEEL2], [0.054, 0.068, silver], [0.064, 0.064, '#f0f6fc'], [0.052, 0.056, INK2]])
      const topCol = [['#c90e3e', '#ff6ba8'], ['#eb7a08', '#ffe366'], ['#451828', '#9c4b2d']][i]
      for (let k = 0; k < 4; k++) {
        const a = (k * tau) / 4 + i * 0.6
        gem([z + 0.024 * sin(a), 1.124 + (k % 2) * 0.01, x + 0.024 * cos(a)], 0.019, 0.017, 0.019, topCol[0], topCol[1], 5)
      }
      pipe([[z + 0.01, 1.115, x - 0.01], [z + 0.048, 1.185, x - 0.025]], 0.006, brass, 4)
    }
    // Stainless spoon rinse cup with gleaming spoons tucked beside the scooper & behind the till (matching 08.png).
    spin(5.42, 1.062, -18.17, 9, [[0, 0.068, STEEL2], [0.148, 0.084, silver], [0.162, 0.074, INK2]])
    for (let i = -1; i <= 1; i++) {
      const p = [5.42 + 0.055 * i, 1.318 + 0.036 * cos(i * 2.6), -18.18 + 0.03 * i]
      pipe([[5.42, 1.14, -18.18], p], 0.0085, silver, 4)
      gem(p, 0.022, 0.038, 0.014, silver, '#ffffff')
    }
    // Angled checkout till tucked inside the north curved end, facing the queue, with glowing buttons and curling chit.
    B(-18.068, -17.742, 1.06, 1.151, 5.252, 5.481, PLUM)
    S('box', -17.926, 1.196, 5.362, 0.34, 0.094, 0.225, brass, false, 0, 0, -0.5)
    S('box', -17.901, 1.228, 5.362, 0.315, 0.053, 0.217, INK, false, 0, 0, -0.5)
    for (let i = 0; i < 3; i++) S('box', -17.853, 1.242, 5.295 + 0.068 * i, 0.081, 0.019, 0.057, [aqua, lemon, rose][i], true, 0, 0, -0.5)
    B(-17.753, -17.729, 1.101, 1.127, 5.3, 5.418, INK2)
    const ticket = [[1.115, -17.729], [1.134, -17.672], [1.122, -17.635], [1.081, -17.617], [1.066, -17.57]]
    for (let i = 1; i < ticket.length; i++)
      quad([5.31, ...ticket[i - 1]], [5.408, ...ticket[i - 1]], [5.408, ...ticket[i]], [5.31, ...ticket[i]], '#fff5da')

    // ---- EXPRESSIVE SKY-BLUE ALIEN ICE-CREAM SCOOPER (routed to people1 group!) ----
    dst = cast
    {
      const U = 5.282,
        D = -18.746,
        skin = '#42c4d4',
        skinHi = '#8cf4ee',
        skinLo = '#1e7c96',
        dark = '#173359'
      const p = (a, h, d) => [U + a, h, D + d]
      // Legs & boots
      for (const s of [-1, 1]) {
        pipe([p(0.086 * s, 0.77, 0), p(0.105 * s, 0.39, -0.045), p(0.108 * s, 0.104, 0.02)], [0.078, 0.059, 0.047], dark, 7)
        spin(U + s * 0.108, 0.02, D + 0.04, 8, [
          [0, 0.086, PLUM, 0, 0, 0.14],
          [0.049, 0.095, dark, 0, 0, 0.149],
          [0.13, 0.057, skin, 0, -0.022],
        ])
      }
      // Crisp pastel collared shirt + pleated crimson/berry apron + tie bow + brass spoon clasp
      spin(
        U,
        0.55,
        D,
        10,
        [
          [0, 0.22, wine],
          [0.033, 0.232, brass],
          [0.087, 0.22, RUBY],
          [0.44, 0.148, wine],
          [0.63, 0.164, rose],
          [0.774, 0.208, CREAM],
          [0.824, 0.082, '#fff3d4'],
        ],
        true,
      )
      // Pleated crimson apron front facets & crisp pastel collar lapels
      for (let j = -2; j <= 2; j++)
        tri(
          p(j * 0.066, 0.612, 0.232 - 0.02 * j * j),
          p(j * 0.066 + 0.052, 0.612, 0.22 - 0.022 * j * j),
          p(j * 0.047, 1.024, 0.152 - 0.012 * j * j),
          rose,
          RUBY,
          wine,
        )
      for (const s of [-1, 1]) {
        // Crisp pointed pastel cream collar lapels framing the neck
        tri(p(0, 1.33, 0.132), p(s * 0.138, 1.29, 0.122), p(s * 0.065, 1.22, 0.166), '#fffaf0', CREAM, '#ffe5c4')
        // Back apron bow & red shoulder straps with crisp cream trim piping
        pipe(
          [p(0, 1, -0.146), p(s * 0.112, 1.053, -0.144), p(s * 0.06, 0.971, -0.157), p(0, 1, -0.146), p(s * 0.084, 0.794, -0.223)],
          0.019,
          CREAM,
        )
        pipe([p(0.158 * s, 1.318, 0.067), p(0.092 * s, 1.2, 0.155), p(0.074 * s, 1.091, 0.152)], 0.025, RUBY)
        pipe([p(0.144 * s, 1.314, 0.078), p(0.082 * s, 1.202, 0.162), p(0.066 * s, 1.094, 0.16)], 0.008, CREAM, 4)
      }
      // Gleaming brass spoon clasp pin on the apron bib
      pipe([p(-0.038, 1.156, 0.172), p(0.044, 1.236, 0.178)], 0.013, brass)
      gem(p(0.048, 1.242, 0.18), 0.028, 0.038, 0.02, brass, lemon)
      pipe([p(0, 1.327, 0.036), p(0, 1.508, 0.071)], 0.072, skin)
      // Sky-blue dewdrop alien head with twin sculpted side ear-fin lobes
      spin(
        U,
        1.397,
        D + 0.065,
        12,
        [
          [0, 0.074, skinLo, 0.053],
          [0.078, 0.184, skin, 0.025],
          [0.208, 0.256, skin],
          [0.33, 0.242, skinHi, -0.034, -0.032],
          [0.414, 0.174, aqua, -0.088, -0.076],
          [0.468, 0.086, '#c8fff2', -0.166, -0.107],
          [0.48, 0.01, skin, -0.258, -0.142],
        ],
        true,
      )
      for (const s of [-1, 1]) {
        sphereFac(p(0.22 * s, 1.552, 0.038), 0.088, 0.098, 0.086, skinLo, skin, skinHi, 8, 4)
        gem(p(0.258 * s, 1.576, 0.082), 0.022, 0.028, 0.014, skinHi, '#ffffff', 4)
      }
      // Midnight crescent face mask sculpted cleanly inside cast (zero burger1 dependency!)
      sphereFac(p(0.046, 1.578, 0.244), 0.184, 0.154, 0.094, '#140a26', '#211338', '#352059', 12, 6, -0.22, 0.28)
      // Wide sparkling amber-gold almond eyes with luminous irises & twin white star catchlights
      for (const [a, h, d, w, tilt] of [[-0.014, 1.576, 0.334, 0.064, -0.26], [0.158, 1.542, 0.312, 0.042, 0.22]]) {
        sphereFac(p(a, h, d), w, 0.036, 0.022, '#e68a00', '#ffcc14', '#fff799', 8, 4, tilt, 0.18)
        gem(p(a + 0.012, h + 0.01, d + 0.02), 0.019, 0.02, 0.01, '#fffde0', '#ffffff', 4)
        gem(p(a - 0.014, h - 0.008, d + 0.018), 0.01, 0.01, 0.008, '#ffffff', '#fff49a', 4)
      }
      // Hovering glassy freckles & warm welcoming smile
      gem(p(-0.174, 1.561, 0.255), 0.018, 0.02, 0.016, lemon, '#ffffff')
      gem(p(-0.136, 1.531, 0.259), 0.012, 0.013, 0.012, brass, lemon)
      pipe([p(0.032, 1.474, 0.278), p(0.078, 1.46, 0.282), p(0.118, 1.474, 0.276)], 0.008, '#ff7fa8', 4)
      // Crisp folded pastel ivory soda-jerk service cap with crimson stripe
      spin(
        U - 0.125,
        1.798,
        D + 0.031,
        8,
        [
          [0, 0.114, '#a33829'],
          [0.044, 0.138, CREAM, -0.01],
          [0.062, 0.132, rose, -0.026],
          [0.142, 0.188, '#fffdf0', -0.052],
          [0.184, 0.116, '#ffe1bd', -0.07],
        ],
        true,
      )
      gem(p(-0.118, 1.862, 0.146), 0.016, 0.016, 0.012, brass, lemon, 5)
      // Welcoming arms, gleaming silver hinged ice-cream scoop with white sparkle star, and berry souvenir cup
      const hand = p(0.064, 1.352, 0.397),
        cup = p(0.208, 1.171, 0.44),
        bowl = p(0.202, 1.456, 0.47)
      for (const s of [-1, 1]) {
        const elbow = p(0.243 * s, s < 0 ? 1.113 : 1.026, 0.204)
        pipe([p(0.143 * s, 1.312, 0.008), p(0.21 * s, 1.216, 0.091), elbow], [0.086, 0.082, 0.05], '#ffe6bc', 7)
        pipe([elbow, s < 0 ? p(-0.174, 1.163, 0.304) : p(0.266, 1.064, 0.358), s < 0 ? hand : cup], [0.043, 0.045, 0.032], skin, 7)
      }
      pipe([p(0.008, 1.314, 0.371), bowl], 0.015, brass)
      pipe([hand, p(0.088, 1.404, 0.416), p(0.136, 1.434, 0.442)], 0.012, silver)
      gem(p(0.139, 1.412, 0.455), 0.031, 0.031, 0.022, brass, lemon)
      for (let j = 0; j < 2; j++) pipe([hand, p(0.061 + j * 0.035, 1.382, 0.412), p(0.047 + j * 0.04, 1.368, 0.428)], 0.014, aqua)
      spin(
        bowl[0],
        bowl[1],
        bowl[2],
        10,
        [[-0.048, 0.075, '#f5f0ff'], [-0.031, 0.079, '#565071'], [0.032, 0.064, silver], [0.052, 0.03, '#ffffff']],
        true,
      )
      // Gleaming metallic 4-point highlight sparkle on the silver scoop
      gem(p(0.216, 1.482, 0.532), 0.012, 0.046, 0.009, '#ffffff')
      gem(p(0.216, 1.482, 0.532), 0.044, 0.01, 0.009, '#fffbe0')
      // Souvenir berry cup held in left hand with freshly scooped pink berry ball
      spin(cup[0], cup[1], cup[2], 10, [[0, 0.066, flavour[2]], [0.14, 0.101, sleeve[2]], [0.158, 0.107, CREAM]], true)
      seal(cup[0], cup[1] + 0.083, cup[2] + 0.094, 0.041, 2)
      spin(
        cup[0],
        1.358,
        cup[2] + 0.026,
        10,
        [[0, 0.052, RUBY], [0.02, 0.074, PINK], [0.058, 0.072, '#ffd0ec'], [0.082, 0.038, rose]],
        true,
      )
      gem(p(0.224, 1.414, 0.51), 0.012, 0.016, 0.008, '#ffe6f5', '#ffffff', 4)
    }

    // ---- JELLY MILK COUNTER & ILLUMINATED GLASS PASTRY/PARFAIT SHOWCASE (z 1.2..2.5) ----
    // The case is drawn 1.6 m long and pressed to 1.22 m, so the lane past the pans stays 1.2 m wide.
    dst = opaque
    const nz = z => 2.55 - (2.55 - z) * 0.76,
      marks = [opaque.p.length, glaze.p.length]
    {
      const B = (x0, x1, h0, h1, z0, z1, c, lit) =>
        box((x0 + x1) / 2, Y + (h0 + h1) / 2, (nz(z0) + nz(z1)) / 2, x1 - x0, h1 - h0, nz(z1) - nz(z0), c, 0, 0, 0, lit)
      B(-18.54, -17.46, 0, 0.007, 0.82, 2.58, '#36152f') // painted floor contact shadow
      B(-18.45, -17.55, 0, 0.12, 0.9, 2.5, '#4a2f6a')
      B(-18.46, -17.54, 0.007, 0.036, 0.89, 2.51, INK2) // recessed plinth toe-kick
      B(-17.55, -17.534, 0.044, 0.08, 0.98, 2.42, '#877696') // brushed steel kickplate rail
      B(-18.46, -17.54, 0.108, 0.126, 0.89, 2.51, brass) // gilded counter base molding trim
      B(-18.45, -17.57, 0.12, 0.95, 0.9, 2.5, JPINK)
      B(-18.55, -17.4, 0.95, 1.0, 0.85, 2.55, CREAM)
      B(-17.42, -17.392, 0.962, 0.986, 0.85, 2.55, '#dce6eb') // chrome counter edge rail
      const jq = F('e', -17.55, 0, 0),
        jf = {
          ...jq,
          q: (k, u, v, n, w, ...r) => jq.q(k, nz(u), v, n, w * 0.82, ...r),
          disc: (u, ...r) => jq.disc(nz(u), ...r),
          text: (q, u, v, n, w, ...r) => jq.text(q, nz(u), v, n, w * 0.82, ...r),
        }
      jf.q('box', 1.7, 0.5, 0.014, 1.55, 0.38, 0.034, '#7a4ec2') // beveled outer lavender molding
      jf.q('box', 1.7, 0.5, 0.024, 1.5, 0.34, 0.03, JLILAC)
      jf.q('box', 1.7, 0.325, 0.036, 1.52, 0.016, 0.014, '#d9c4ff') // plaque lower catchlight rail
      jf.text('JELLY MILK', 1.7, 0.5, 0.045, 1.1, 0.24, JLILAC, CREAM)
      // Five glowing brass-bezeled warm sconce bubbles along the pink counter fascia (matching 08.png)
      for (let i = 0; i < 5; i++) {
        const zb = 1.06 + i * 0.32
        jf.disc(zb, 0.845, 0.026, 0.076, 0.024, brass)
        jf.q('seed', zb, 0.845, 0.046, 0.056, 0.056, 0.028, '#fff4c2', true)
      }
      // Illuminated brass-framed beveled glass pastry/parfait showcase (z 0.95..2.45, h 1.00..1.98)
      const u0 = 0.95,
        u1 = 2.45,
        xb = -18.39,
        xf = -17.64,
        xt = -17.84,
        h0 = 1.0,
        h1 = 1.78,
        h2 = 1.96
      // Warm sunlit peach-to-rose backlit interior back panel + frosted marble base deck
      quad(
        [u0, h0 + 0.04, xb + 0.01],
        [u1, h0 + 0.04, xb + 0.01],
        [u1, h2 - 0.02, xb + 0.01],
        [u0, h2 - 0.02, xb + 0.01],
        '#d98aa8',
        '#ffdfc4',
      )
      B(-18.41, -17.62, 1.0, 1.045, 0.94, 2.46, '#ffe8d4')
      B(-17.63, -17.61, 1.005, 1.045, 0.94, 2.46, brass, true)
      // Mitered golden brass showcase frame posts, chamfered front-top struts & glowing top cornice
      for (const u of [u0, u1]) {
        pipe([[u, h0 + 0.02, xb], [u, h2, xb], [u, h2, xt], [u, h1, xf], [u, h0 + 0.02, xf], [u, h0 + 0.02, xb]], 0.026, brass, 6)
        pipe([[u, h1, xf + 0.012], [u, h2, xt + 0.012]], 0.011, brassHi, 4)
      }
      pipe([[u0, h2, xb], [u1, h2, xb]], 0.026, brass, 6)
      pipe([[u0, h2, xt], [u1, h2, xt]], 0.028, brassHi, 6)
      pipe([[u0, h1, xf], [u1, h1, xf]], 0.024, brassHi, 6)
      // Warm glowing top interior LED strip & backlit brass-trimmed shelves
      B(-18.28, -17.9, 1.925, 1.958, 0.99, 2.41, '#fff2b2', true)
      for (const [hh, fx] of [[1.29, -17.69], [1.56, -17.74]]) {
        B(-18.36, fx, hh, hh + 0.022, 0.98, 2.42, '#ffe9cc')
        B(fx - 0.02, fx + 0.006, hh - 0.004, hh + 0.024, 0.97, 2.43, brass, true)
        B(-18.3, fx - 0.04, hh - 0.016, hh, 0.99, 2.41, '#ffdf96', true)
      }
      // Three delectable showcase rows aligned at the glass (top: layered Jelly Milk parfaits, mid: ruby gummies, bottom: golden flan).
      for (let i = 0; i < 5; i++) {
        const z = 1.18 + i * 0.26,
          xTop = -17.92,
          xMid = -17.86,
          xBot = -17.85
        // Top shelf: multi-tier glowing pink/peach layered Jelly Milk parfait cup + ruby pearls + domed lid + striped straw
        spin(z, 1.584, xTop, 10, [
          [0, 0.052, '#c71e63'],
          [0.038, 0.058, '#e6347e'],
          [0.044, 0.06, '#ffb88c'],
          [0.098, 0.068, '#ffd0a6'],
          [0.104, 0.07, '#ff87be'],
          [0.156, 0.076, '#ffc4e2'],
          [0.162, 0.079, '#fff8eb'],
          [0.178, 0.082, CREAM],
        ])
        // Tiny glowing berry jelly pearls peeking through the lower cup face
        for (const du of [-0.028, 0, 0.028]) gem([z + du, 1.612, xTop + 0.056], 0.011, 0.011, 0.008, '#ff3885', '#ffe0f0', 4)
        // Domed frosted parfait lid with highlight ring & angled pink-and-cream straw
        spin(z, 1.762, xTop, 10, [[0, 0.082, '#ffe4f2'], [0.032, 0.072, '#fff5fb'], [0.058, 0.044, '#ffffff'], [0.066, 0.024, '#e8d4ff']])
        pipe([[z, 1.815, xTop], [z + 0.018, 1.868, xTop + 0.024], [z + 0.036, 1.918, xTop + 0.048]], 0.0085, PINK, 5)
        pipe([[z + 0.01, 1.844, xTop + 0.013], [z + 0.024, 1.884, xTop + 0.032]], 0.0095, CREAM, 5)
        // Middle shelf: tilted jewel ruby gummy cubes on crisp cream-gold mini trays with bright specular facets
        spin(z, 1.314, xMid, 8, [[0, 0.084, brass], [0.008, 0.08, CREAM]])
        S('box', xMid, 1.405, nz(z), 0.134, 0.134, 0.134, RUBY, false, 0.38, 0.72, 0.28)
        gem([z + 0.024, 1.445, xMid + 0.074], 0.02, 0.026, 0.012, '#ff7ca0', '#ffffff', 4)
        gem([z - 0.022, 1.385, xMid + 0.072], 0.014, 0.014, 0.01, '#ff4a7c', '#ffc4d8', 4)
        // Bottom shelf: squat golden-caramel puddings (flan) on scalloped cream porcelain plates with glossy ruby caps
        spin(z, 1.046, xBot, 10, [[0, 0.108, brass], [0.01, 0.116, CREAM], [0.02, 0.104, '#fffaf0']])
        spin(z, 1.064, xBot, 10, [
          [0, 0.088, '#d6841c'],
          [0.058, 0.084, FLAN],
          [0.102, 0.074, '#ffcf59'],
          [0.11, 0.076, '#a30b29'],
          [0.128, 0.068, JAM],
          [0.144, 0.044, '#ff3b5c'],
        ])
        gem([z + 0.024, 1.196, xBot + 0.046], 0.014, 0.01, 0.008, '#ff9eb2', '#ffffff', 4)
      }
      // Translucent beveled glass enclosure panes + crisp GameCube diagonal specular reflection ribbons (shared glaze batch).
      gquad(
        [u0 + 0.02, h0 + 0.04, xf],
        [u1 - 0.02, h0 + 0.04, xf],
        [u1 - 0.02, h1, xf],
        [u0 + 0.02, h1, xf],
        '#d8f6ff',
        0.13,
        '#fff8eb',
        0.18,
      )
      gquad([u0 + 0.02, h1, xf], [u1 - 0.02, h1, xf], [u1 - 0.02, h2, xt], [u0 + 0.02, h2, xt], '#ffffff', 0.22, '#d4f4ff', 0.16)
      gquad([u0, h0 + 0.04, xb], [u0, h0 + 0.04, xf], [u0, h1, xf], [u0, h1, xb], '#cceeff', 0.14, '#fff4e0', 0.16)
      gquad([u1, h0 + 0.04, xf], [u1, h0 + 0.04, xb], [u1, h1, xb], [u1, h1, xf], '#cceeff', 0.14, '#fff4e0', 0.16)
      // Diagonal crisp white/aqua specular glass glints across the front and chamfered top glass
      for (const [ua, ub, al] of [[1.1, 1.22, 0.52], [1.26, 1.31, 0.38], [1.88, 1.98, 0.46], [2.18, 2.24, 0.34]]) {
        gquad(
          [ua, h0 + 0.09, xf + 0.004],
          [ub, h0 + 0.09, xf + 0.004],
          [ub + 0.16, h1 - 0.03, xf + 0.004],
          [ua + 0.16, h1 - 0.03, xf + 0.004],
          '#ffffff',
          al,
          '#e0fbff',
          al * 0.85,
        )
        gquad(
          [ua + 0.16, h1 + 0.01, xf - 0.007],
          [ub + 0.16, h1 + 0.01, xf - 0.007],
          [ub + 0.21, h2 - 0.01, xt + 0.016],
          [ua + 0.21, h2 - 0.01, xt + 0.016],
          '#ffffff',
          al * 1.1,
          '#fff9e6',
          al * 0.9,
        )
      }
    }
    ;[opaque, glaze].forEach((q, n) => {
      for (let i = marks[n] + 2; i < q.p.length; i += 3) q.p[i] = -nz(-q.p[i])
    })
    // the half door of the kitchen stands open against the wall; two marks on the floor show where it swings
    B(-18.05, -17.95, 0, 1.02, 0.02, 0.1, INK2)
    S('seed', -18, 1.06, 0.06, 0.06, 0.06, 0.06, JPINK)
    B(-19.02, -18.07, 0.2, 0.92, 0.045, 0.085, JPINK)
    B(-19.02, -18.07, 0.9, 0.95, 0.03, 0.1, CREAM)
    B(-19.02, -18.07, 0.18, 0.22, 0.035, 0.095, brass)
    S('post', -18.55, 0.6, 0.095, 0.15, 0.02, 0.15, brass, false, Math.PI / 2)
    S('post', -18.55, 0.6, 0.105, 0.12, 0.02, 0.12, CREAM, false, Math.PI / 2)
    for (const x of [-18.44, -17.6]) B(x, x + 0.05, 0.004, 0.012, 0.12, 1.1, JPINK)

    // Emit the three tight BufferGeometry meshes: opaque Melt House + showcase, people1 scooper, and RGBA glassware.
    const emit = (batch, targetGroup, name, isGlaze = false) => {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(batch.p, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(batch.c, isGlaze ? 4 : 3))
      const mat = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide, transparent: isGlaze, depthWrite: !isGlaze})
      if (isGlaze) mat.forceSinglePass = true
      const m = new T.Mesh(g, mat)
      m.name = name
      targetGroup.add(m)
    }
    emit(opaque, ctx.groups.burger1, 'Melt House • folded sugar, sample counter and pastry case')
    emit(cast, group('people1'), 'Melt House • scoop artist')
    group('burger1')
    emit(glaze, ctx.groups.burger1, 'Melt House • showcase glass and crystal gleam', true)
  }
  // dividers between the three stations below the cream slabs
  for (const [z, c] of [[2.6, INK], [5.55, INK]]) {
    B(-18.42, -17.75, 0, 0.93, z - 0.025, z + 0.025, c)
  }
  // =========================================================================================================
  // 3. OVERHEAD MENU GANTRY over Dripburger (h 2.665..4.75, faces east) + the Jelly Milk ad + wordmark
  // =========================================================================================================
}
