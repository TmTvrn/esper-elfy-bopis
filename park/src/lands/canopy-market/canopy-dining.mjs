// The orchard mezzanine. Plan space, with local heights measured from the dining carpet.
import * as T from 'three'
import m10BaseUrl from '../../../assets/materials/canopy-dining/m10-compass-mosaic-base-512.webp?inline'
import m10RoughUrl from '../../../assets/materials/canopy-dining/m10-compass-mosaic-roughness-256.webp?inline'
import m10FieldUrl from '../../../assets/materials/canopy-dining/m10-jade-field-256.webp?inline'
import {ctx, sin, cos} from '../../core/scene-context.mjs'
import {addScaled, mixPoints} from '../../core/points.mjs'
import {requestRedraw} from '../../core/redraw.mjs'
import {tau} from '../../core/math.mjs'
import {seats} from '../../building/fittings/shared.mjs'

export function buildCanopyDining() {
  const Y = ctx.D.levels['1'] + 0.08,
    both = [-1, 1]
  const plum = '#401c42',
    berry = '#c41c52',
    ruby = '#d91b4c',
    coral = '#ff6650',
    pink = '#ff51a2',
    rose = '#ff92cf',
    gold = '#ffc158',
    sun = '#fff49a',
    amber = '#ffaa33',
    honey = '#ed7f27',
    bronze = '#9c421f',
    bark = '#592433',
    grape = '#281832',
    ink = '#140f29',
    aqua = '#68ffe6',
    teal = '#146257',
    jade = '#118f81',
    emerald = '#18a87b',
    deep = '#163549',
    lime = '#d7f541',
    milk = '#fff6d9',
    cream = '#ffe8bd',
    mint = '#88e694',
    lilac = '#be8ade'
  const make = () => ({p: [], c: []}),
    deck = make(),
    roof = make(),
    cast = make(),
    glaze = make(),
    chairMesh = make(),
    chairSites = [],
    colors = new Map()
  let dst = deck
  const seq = (n, f) => Array.from({length: n}, (_, i) => f(i, (tau * i) / n))

  const ray = (a, r = 1, h = 0) => [r * cos(a), h, r * sin(a)]
  function vertex([x, y, z], c, k) {
    if (!colors.has(c)) colors.set(c, new T.Color(c))
    const v = colors.get(c)
    dst.p.push(x, Y + y, -z)
    if (dst === glaze) dst.c.push(v.r, v.g, v.b, k)
    else dst.c.push(v.r * k, v.g * k, v.b * k)
  }
  function tri(a, b, c, A, B = A, C = B, k = 1) {
    vertex(a, A, k)
    vertex(b, B, k)
    vertex(c, C, k)
  }
  function quad(a, b, c, d, A, B = A, C = B, D = A, k = 1) {
    tri(a, b, c, A, B, C, k)
    tri(a, c, d, A, C, D, k)
  }
  // A flared branch, stem or limb. Carry the section across elbows to close the joints.
  function stem(path, r, A, B = A, n = 5) {
    let u, last
    path.forEach((p, i) => {
      const v = new T.Vector3(...path[Math.min(path.length - 1, i + 1)]).sub(new T.Vector3(...path[Math.max(i - 1, 0)])).normalize()
      if (!u) u = Math.abs(v.y) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)
      const w = v.clone().cross(u).normalize()
      u = w.clone().cross(v)
      const section = seq(n, (_, t) => addScaled(p, u.clone().multiplyScalar(cos(t)).addScaledVector(w, sin(t)).toArray(), r[i] ?? r))
      if (last)
        for (let j = 0; j < n; j++) {
          const l = (j + 1) % n
          quad(
            last[j],
            last[l],
            section[l],
            section[j],
            j === 0 ? B : A,
            j === n - 1 ? B : A,
            j === n - 1 ? B : A,
            j === 0 ? B : A,
            0.82 + 0.2 * cos((tau * (j + 0.4)) / n),
          )
        }
      last = section
    })
  }
  function turn([x, y, z], rows, n = 8, d = 1) {
    let prev, R, C
    for (const [h, r, c] of rows) {
      const row = seq(n, (_, a) => [x + r * cos(a), y + h, z + r * sin(a) * d])
      if (prev)
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n,
            k = 0.82 - 0.18 * cos((tau * (i + 0.5)) / n + 0.48) + 0.07 * cos(i * 3)
          if (R) tri(prev[i], prev[j], row[i], C, C, c, k)
          if (r) tri(row[i], prev[j], row[j], c, C, c, k)
        }
      prev = row
      C = c
      R = r
    }
  }
  function gem(p, r, h, A, B, C = milk, d = 1, n = 6) {
    turn(p, [[-h, 0, A], [-h * 0.21, r, A], [h * 0.52, r * 0.8, B], [h, 0, C]], n, d)
  }
  function glow([x, y, z], w, d, c, k, n = 9) {
    const old = dst
    dst = glaze
    for (let j = 0; j < n; j++) {
      vertex([x, y, z], c, k)
      for (const a of [j, j + 1]) vertex([x + w * cos((tau * a) / n), y, z + d * sin((tau * a) / n)], c, 0)
    }
    dst = old
  }
  // Soft vertical/cross halo card in the translucent glaze batch (zero draw-call cost).
  function halo(p, r, c, k, n = 7) {
    const old = dst
    dst = glaze
    for (const [ux, uz] of [[0, 1], [1, 0]]) {
      for (let j = 0; j < n; j++) {
        const a0 = (tau * j) / n,
          a1 = (tau * (j + 1)) / n
        vertex(p, c, k)
        vertex([p[0] + r * ux * cos(a0), p[1] + r * sin(a0), p[2] + r * uz * cos(a0)], c, 0)
        vertex([p[0] + r * ux * cos(a1), p[1] + r * sin(a1), p[2] + r * uz * cos(a1)], c, 0)
      }
    }
    dst = old
  }
  function blade(a, b, w, curve, A, B, C) {
    let prev = [a, a, a]
    for (const t of [0.31, 0.62, 0.83, 1]) {
      const f = t === 1 ? 0 : sin(t * 3.142),
        m = mixPoints(a, b, t),
        p = addScaled(m, curve, 0.52 * f)
      const row = [addScaled(p, w, -f), addScaled(m, curve, f), addScaled(p, w, f)]
      for (let j = 0; j < 2; j++) {
        const l = j ? B : A,
          r = j ? C : B
        if (t > 0.31) tri(prev[j], prev[j + 1], row[j], l, r, l, 0.58 + 0.55 * t)
        if (t < 1) tri(row[j], prev[j + 1], row[j + 1], l, r, r, 0.67 + 0.45 * t)
      }
      prev = row
    }
  }
  // Serrated, rolling terminal frond on a tapering ribbon.
  function curl(p, s, r) {
    let prev = p
    for (let i = 0; i <= 21; i++) {
      const t = i * 0.34,
        q = r * (1 - i / 27)
      const v = [p[0] + s * r * 0.52 * (1 - (cos(t) * q) / r), p[1] + r * 1.52 + q * sin(t), p[2] + 0.81 * (r - q * cos(t))]
      const w = [0.6 * s * cos(t), -sin(t), 0.8 * cos(t)],
        tip = addScaled(v, w, -r * (0.5 - i * 0.015))
      const a = mixPoints(prev, v, 0.7)
      quad(prev, v, addScaled(tip, [0, 0.038, 0]), addScaled(a, w, -r * 0.18), '#528331', lime, sun, '#83bc20')
      tri(prev, v, addScaled(a, w, r * 0.19), teal, '#94c525', lime)
      prev = v
    }
  }
  function flower(p, r, t) {
    for (let j = 0; j < 5; j++) {
      const a = t + (tau * j) / 5,
        b = addScaled(p, ray(a, r, 0.16 * r))
      const v = addScaled(p, ray(a + 0.51, r * 0.66, 0.29 * r)),
        m = addScaled(p, ray(a - 0.38, r * 0.71, 0.21 * r))
      tri(p, v, b, berry, pink, milk)
      tri(p, b, m, coral, '#ffd5e4', '#fd3896')
    }
    gem(p, r * 0.27, r * 0.41, honey, gold, sun, 1, 5)
  }
  function chandelier(x, y, z, r) {
    // Sweeping outer fluted propeller petals curling back around a glowing crystal cluster.
    const shape = [
      [0.08, -0.04, 0.135, 0],
      [0.33, 0.038, 0.235, 0.24],
      [0.65, 0.092, 0.29, 0.43],
      [0.92, 0.018, 0.265, 0.66],
      [1.03, -0.124, 0.21, 0.87],
      [0.98, -0.232, 0.146, 1.04],
      [0.88, -0.282, 0.068, 1.16],
      [0.83, -0.248, 0.01, 1.19],
    ]
    const stripes = ['#690c3c', '#ba0e43', '#f3395c', '#ff765e', '#ff9a32', '#ffec59', '#fffeae']
    for (let i = 0; i < 9; i++) {
      let row
      const angle = (i * tau) / 9
      for (const [j, [d, h, w, twist]] of shape.entries()) {
        const a = angle + twist
        const next = stripes.map((_, k) => {
          const u = k / 3 - 1,
            t = a + (w * u) / Math.max(0.4, d)
          return [
            x + r * d * cos(t),
            y + r * (h - u * w * 0.45 + 0.026 * sin(i * 3 + j * 0.63) + 0.028 * cos(k * 2 + j * 0.52)),
            z + r * d * sin(t),
          ]
        })
        if (row)
          for (let k = 0; k < 6; k++) {
            const A = stripes[k],
              B = stripes[k + 1],
              s = 1.06 + 0.13 * cos(i * 9 + j + k) - (0.3 * Math.abs(3.5 - j)) / 4
            tri(row[k], row[k + 1], next[k], A, B, A, s)
            tri(next[k], row[k + 1], next[k + 1], A, B, B, s + 0.13)
          }
        row = next
      }
    }
    const p = [x, y, z]
    // Inner 6-petal luminous rosette cradling the turquoise chandelier crystal core.
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6 + 0.31
      blade(
        addScaled(p, ray(a, 0.09 * r, -0.04 * r)),
        addScaled(p, ray(a + 0.28, 0.56 * r, -0.14 * r)),
        ray(a + 1.57, 0.16 * r, 0.03 * r),
        [0, -0.11 * r, 0],
        coral,
        amber,
        sun,
      )
    }
    // Faceted central turquoise briolette crystal + golden calyx prongs + 4 orbiting aqua shards.
    turn(
      p,
      [
        [-0.56 * r, 0, milk],
        [-0.42 * r, 0.135 * r, '#c8ffff'],
        [-0.27 * r, 0.18 * r, aqua],
        [-0.11 * r, 0.128 * r, '#05d7cd'],
        [0.02 * r, 0.155 * r, teal],
        [0.08 * r, 0.245 * r, gold],
        [0.12 * r, 0.16 * r, bronze],
      ],
      10,
    )
    for (let i = 0; i < 6; i++) {
      const a = (i * tau) / 6
      stem(
        [addScaled(p, ray(a, 0.12 * r, 0.05 * r)), addScaled(p, ray(a, 0.18 * r, -0.08 * r)), addScaled(p, ray(a, 0.14 * r, -0.22 * r))],
        [0.018, 0.014, 0.009],
        bronze,
        sun,
        4,
      )
    }
    for (let i = 0; i < 4; i++) {
      const a = (i * tau) / 4 + 0.42,
        q = addScaled(p, ray(a, 0.25 * r, -0.35 * r - 0.04 * r * sin(i * 2)))
      stem([addScaled(p, ray(a, 0.14 * r, -0.04 * r)), q], 0.01, gold, sun, 3)
      gem(q, 0.052 * r, 0.115 * r, teal, aqua, '#d8ffff', 1, 6)
    }
    halo(addScaled(p, [0, -0.34 * r, 0]), 0.46 * r, aqua, 0.28, 8)
    halo(addScaled(p, [0, -0.28 * r, 0]), 0.52 * r, sun, 0.15, 8)
    // 18 staggered sweeping golden filaments tipped with glowing apricot pearls.
    for (let i = 0; i < 18; i++) {
      const a = (tau * i) / 18,
        b = (d, h) => addScaled(p, ray(a, d * r, h * r)),
        q = b(0.34 + 0.046 * sin(i * 13), -0.56 + 0.11 * sin(i * 2.38))
      stem([b(0.09, -0.05), b(0.23, -0.13), b(0.31, -0.23), q], [0.025, 0.015, 0.012, 0.008], honey, sun, 4)
      gem(q, 0.046, 0.058, honey, sun, milk)
      if (i % 3 === 0) {
        gem(b(0.31, -0.23), 0.034, 0.042, coral, sun)
        halo(q, 0.13, sun, 0.22, 5)
      }
    }
  }
  // Overlapping peacock fans and pale jade skylight ribs under the 4 m roof datum.
  dst = roof
  for (let i = 0; i < 12; i++) {
    const x = -13.45 + (i * 33.9) / 12,
      w = 33.9 / 12
    for (let k = 0; k < 5; k++) {
      const z = 0.08 + 1.468 * k
      quad([x, 3.892, z], [x + w, 3.892, z], [x + w, 3.892, z + 1.468], [x, 3.892, z + 1.468], deep, '#437e97', '#a4f6eb', '#297e81')
      quad([x, 3.88, z], [x + w, 3.88, z], [x + w, 3.88, z + 0.075], [x, 3.88, z + 0.075], teal)
    }
    stem([[x, 3.82, 0.15], [x, 3.82, 7.38]], 0.074, deep, aqua, 5)
  }
  // Carved botanical trunk pillars along the south facade with gilded buttress veins and copper collars.
  for (const x of [-10.5, -6, 6, 10.5, 15, 19.5]) {
    dst = deck
    const near = x < 0,
      p = [x, 0, 0.15]
    turn(
      p,
      [
        [0, 0.734, grape],
        [0.22, 0.72, plum],
        [1, 0.56, '#862e42'],
        [1.7, 0.515, plum],
        [2.49, 0.69, bark],
        [3.55, 0.92, plum],
        [3.9, 0.944, bark],
      ],
      near ? 10 : 8,
      0.64,
    )
    // Gilded vertical bark buttress ribs sweeping up the foreground right piers.
    if (near) {
      for (const o of [-0.52, 0, 0.48]) {
        stem(
          [[x + o, 0.18, 0.68], [x + o * 1.04, 1.25, 0.66], [x + o * 0.95, 2.45, 0.72], [x + o * 1.12, 3.55, 0.86]],
          [0.052, 0.044, 0.048, 0.038],
          bronze,
          gold,
          4,
        )
      }
    }
    // Broad sculpted bark ribs wrapping the stepped portal jambs at x = ±6.
    if (Math.abs(x) === 6) {
      let last
      for (const [h, r, z] of [
        [0.06, 1.01, 0.93],
        [0.82, 0.954, 0.94],
        [1.5, 1.15, 1.032],
        [2.29, 1.12, 0.968],
        [3.06, 0.92, 0.91],
        [3.65, 1.15, 0.674],
      ]) {
        const ribs = seq(13, i => [x + (i / 6 - 1) * r - 0.054 * cos(i + h), h, z + 0.092 * (i % 2) + 0.074 * sin(i * 0.26)])
        if (last)
          for (let i = 0; i < 12; i++) {
            const A = i % 2 ? plum : '#7f3543',
              B = i % 2 ? (x < 0 && i % 4 === 1 ? bronze : '#90404b') : bark
            quad(last[i], last[i + 1], ribs[i + 1], ribs[i], A, B, B, A, 0.79 + 0.19 * cos(i * 7 + h))
          }
        last = ribs
      }
      for (const h of [1.24, 2.61]) {
        stem(
          [[-1, 0.47], [-1.07, 0.935], [-0.68, 1.19], [0.36, 1.215], [1.04, 1.127], [1.09, 0.48]].map(([u, v]) => [x + u, h + 0.061 * u, v]),
          0.088,
          bronze,
          gold,
          6,
        )
        for (let k = 0; k < 8; k++) {
          const q = [x - 0.833 + 0.23 * k, h + 0.064, 1.097]
          blade(
            q,
            addScaled(q, [0.284 * sin(k), 0.219 + 0.077 * sin(x + k), 0.193]),
            [0.122, 0.018, -0.016],
            [0, 0.143, 0.104],
            teal,
            emerald,
            lime,
          )
          if (k % 2 === 1) {
            const top = addScaled(q, [0.152 * cos(k), 0.31 + 0.107 * cos(x + k), 0.15])
            stem([q, top], 0.017, teal, lime, 3)
            flower(top, 0.14, k)
          }
        }
        curl([x + 0.825, h + 0.064, 1.033], 1, 0.27)
      }
      if (x === -6) curl([-6.85, 2.22, 0.92], -1, 0.28)
    }
    for (const h of [0.21, 1.18, 2.56]) {
      const r = h < 1 ? 0.8 : h < 2 ? 0.68 : 0.82
      turn(
        [x, h, 0.15],
        [[-0.09, r - 0.09, bronze], [-0.05, r, gold], [0.058, r, bronze], [0.075, r + 0.019, sun], [0.103, r - 0.16, honey]],
        near ? 12 : 8,
        0.65,
      )
      if (h < 1 || Math.abs(x) === 6) continue
      const count = near ? 7 : 5
      for (let j = 0; j < count; j++) {
        const a = 0.1 + (2.9 / (count - 1)) * j,
          b = [x + 0.87 * r * cos(a), h + 0.07, 0.15 + 0.59 * r * sin(a)]
        blade(
          b,
          addScaled(b, [0.36 * cos(a), 0.27 + 0.24 * sin(2 * j), 0.24 * sin(a)]),
          [0.1, 0, 0.044],
          [0, 0.26, 0.14],
          teal,
          '#69b438',
          lime,
        )
        if (j % 2) {
          const c = addScaled(b, ray(a, 0.15, 0.25 + 0.075 * sin(x + j)))
          stem([b, c], 0.021, teal, lime, 4)
          flower(c, 0.17, a + x)
        }
      }
      curl([x - 0.56, h + 0.06, 0.37], -1, 0.315)
    }
    if (x === -10.5) curl([-9.55, 2.62, 0.82], 1, 0.32)
    dst = roof
    for (let j = 0; j < 4; j++) {
      const s = j % 2 ? 1 : -1,
        k = x > 18 && s > 0 ? 0.74 : 1 + (j < 2 ? 1.33 : 0)
      stem(
        [[x + s * 0.31, 1.7, 0.38], [x + s * 0.5, 2.54, 0.46], [x + s * 0.77, 3.16, 0.81], [x + s * k, 3.64, 1.6], [x + s * k, 3.79, 3.6]],
        [0.13, 0.31, 0.286, 0.19, 0.06],
        bark,
        '#ef8138',
        near ? 7 : 5,
      )
    }
  }
  // Muscular branch reaching from the first stepped pier to the hero overhead blossom chandelier.
  stem(
    [[-6.32, 2.43, 0.53], [-6.72, 3.23, 0.85], [-7.52, 3.55, 1.26], [-8.43, 3.635, 2.13], [-8.73, 3.53, 2.92], [-8.73, 3.22, 2.92]],
    [0.29, 0.37, 0.33, 0.26, 0.29, 0.24],
    bark,
    honey,
    9,
  )
  // Secondary golden highlight vine winding along the hero branch.
  stem([[-6.52, 2.85, 0.72], [-7.45, 3.44, 1.18], [-8.38, 3.54, 2.04], [-8.73, 3.42, 2.82]], [0.06, 0.055, 0.048, 0.038], bronze, gold, 5)
  chandelier(-8.73, 3.32, 2.92, 1.69)
  // Sculptural folded emerald-jade canopy fan leaves (higher density near camera, trimmed far away).
  for (let i = 0; i < 10; i++) {
    const x = -12.18 + i * 3.31,
      near = i < 6,
      leaves = near ? 4 : 3
    for (let m = 0; m < 4; m++) {
      const z = 0.67 + m * 1.99
      const a = i * 1.61 + m * 2.66,
        p = [x, 3.8, z]
      for (let j = 0; j < leaves; j++) {
        const t = a + (tau / leaves) * j
        const q = addScaled(p, ray(t, 1.68 + 0.36 * cos(j * 7 + i), -0.38 - 0.285 * sin(i + 3 * j + m)))
        q[2] = Math.min(7.42, Math.max(0.38, q[2]))
        q[0] = Math.min(20.4, Math.max(-13.35, q[0]))
        blade(
          p,
          q,
          ray(t + 1.57, 0.63, 0.066),
          [0.07, -0.276, 0.03],
          j % 2 ? '#1c5678' : deep,
          j % 3 ? emerald : '#238f86',
          j % 3 ? '#78d4a8' : '#e2d476',
        )
        if (j === 1 && i < 7) {
          const b = addScaled(mixPoints(p, q, 0.7), [0, -0.04, 0]),
            c = addScaled(b, [0, -0.6 - 0.14 * cos(x), 0])
          stem([b, c], 0.012, honey, gold, 3)
          gem(c, 0.086, 0.176, berry, pink, '#ffbdfd')
          gem(addScaled(c, [0, -0.14, 0]), 0.035, 0.04, pink, milk)
        }
      }
    }
  }
  // Foreground framing emerald canopy fans and clustered luminous magenta-rose crystal seed drops.
  for (const [bx, by, bz, tx, ty, tz] of [
    [-11.8, 3.85, 6.9, -10.2, 3.18, 5.4],
    [-10.6, 3.85, 7.2, -8.9, 3.26, 5.8],
    [-11.6, 3.85, 1.1, -9.9, 3.15, 2.2],
    [-9.2, 3.85, 0.6, -7.7, 3.22, 1.9],
  ]) {
    blade([bx, by, bz], [tx, ty, tz], [0.38, 0.06, 0.34], [0.08, -0.22, 0.05], deep, emerald, lime)
  }
  for (const [cx, cy, cz, s] of [
    [-9.8, 3.28, 1.55, 1.15],
    [-9.15, 3.04, 1.22, 0.95],
    [-8.55, 3.18, 1.08, 1.05],
    [-7.55, 3.36, 1.25, 1.0],
    [-10.1, 3.12, 6.28, 0.95],
    [-8.65, 2.98, 6.55, 0.88],
    [-6.6, 3.18, 6.35, 0.82],
  ]) {
    stem([[cx, 3.84, cz], [cx, cy + 0.16 * s, cz]], 0.011, bronze, gold, 3)
    gem([cx, cy, cz], 0.09 * s, 0.19 * s, ruby, rose, '#ffe6ff', 1, 6)
    gem([cx, cy - 0.15 * s, cz], 0.036 * s, 0.045 * s, pink, milk, milk, 1, 5)
    halo([cx, cy, cz], 0.24 * s, rose, 0.24, 6)
  }
  // High overhead botanical arch framing the distant east exit (clear above headroom).
  stem(
    [[20.25, 2.55, 0.55], [20.25, 3.35, 1.5], [20.25, 3.72, 3.75], [20.25, 3.35, 6.0], [20.25, 2.55, 6.95]],
    [0.16, 0.14, 0.12, 0.14, 0.16],
    plum,
    gold,
    6,
  )
  // Soft sunlit exit glow plane strictly within DIN east boundary.
  dst = glaze
  for (let j = 0; j < 8; j++) {
    const a0 = (tau * j) / 8,
      a1 = (tau * (j + 1)) / 8
    vertex([20.32, 2.05, 3.75], aqua, 0.18)
    vertex([20.32, 2.05 + 1.65 * sin(a0), 3.75 + 1.85 * cos(a0)], sun, 0)
    vertex([20.32, 2.05 + 1.65 * sin(a1), 3.75 + 1.85 * cos(a1)], sun, 0)
  }
  // Subtle angled peach-gold sunlight shafts slanting down through the canopy skylight.
  dst = glaze
  for (const [sx, sz, w, a] of [[-9.6, 5.2, 0.68, 0.085], [-7.9, 4.1, 0.78, 0.095], [-5.8, 3.5, 0.72, 0.08], [-2.6, 3.8, 0.66, 0.065]]) {
    const top = [sx - 0.45, 3.82, sz + 0.55],
      bot = [sx + 0.95, 0.05, sz - 0.95]
    quad(
      addScaled(top, [-w, 0, 0]),
      addScaled(top, [w, 0, 0]),
      addScaled(bot, [w * 1.15, 0, 0]),
      addScaled(bot, [-w * 1.15, 0, 0]),
      sun,
      sun,
      amber,
      amber,
      a,
    )
    quad(
      addScaled(top, [-w * 1.7, 0, 0]),
      addScaled(top, [-w, 0, 0]),
      addScaled(bot, [-w * 1.15, 0, 0]),
      addScaled(bot, [-w * 1.85, 0, 0]),
      sun,
      sun,
      amber,
      amber,
      0,
    )
    quad(
      addScaled(top, [w, 0, 0]),
      addScaled(top, [w * 1.7, 0, 0]),
      addScaled(bot, [w * 1.85, 0, 0]),
      addScaled(bot, [w * 1.15, 0, 0]),
      sun,
      sun,
      amber,
      amber,
      0,
    )
  }
  dst = roof
  function bell(x, z, y, near = true) {
    const p = [x, y, z],
      n = near ? 8 : 6
    stem([p, [x, 3.89, z]], 0.022, bronze, sun, near ? 5 : 4)
    turn(p, [[0.03, 0.216, honey], [0.185, 0.096, gold], [0.22, 0.082, bronze], [0.265, 0, sun]], n)
    if (near)
      for (let j = 0; j < 4; j++) {
        const a = (tau * j) / 4 + 0.4
        tri(addScaled(p, [0, 0.19, 0]), addScaled(p, ray(a, 0.16, 0.07)), addScaled(p, ray(a + 0.55, 0.16, 0.07)), bronze, gold, bronze)
      }
    for (let j = 0; j < n; j++) {
      const a = (tau * j) / n,
        hw = Math.PI / n,
        b = (t, r, h) => addScaled(p, ray(a + t, r, h))
      const m = b(0, 0.256, -0.242),
        l = b(-hw, 0.314, -0.322),
        r = b(hw, 0.314, -0.322),
        tip = b(0, 0.378, -0.39)
      tri(b(-hw, 0.134, 0.1), b(hw, 0.134, 0.1), m, bronze, honey, sun)
      tri(b(-hw, 0.134, 0.1), m, l, honey, sun, '#ff9234')
      tri(b(hw, 0.134, 0.1), m, r, bronze, sun, gold)
      tri(l, m, tip, gold, sun, milk)
      tri(m, r, tip, sun, honey, sun)
    }
    gem(addScaled(p, [0, -0.356, 0]), 0.196, 0.192, amber, milk, sun, 1, n)
    if (near) halo(addScaled(p, [0, -0.36, 0]), 0.46, amber, 0.21, 6)
  }
  // Quiet plain jade tesserae companion floor (M10F #158) with existing aisle-vs-bay vertex shading beneath the flush clockwork & compass medallions.
  const jadeFloor = {p: [], c: [], uv: []}
  {
    const fpt = (x, z, c, k) => {
      if (!colors.has(c)) colors.set(c, new T.Color(c))
      const v = colors.get(c)
      jadeFloor.p.push(x, Y + 0.004, -z)
      jadeFloor.c.push(v.r * k, v.g * k, v.b * k)
      jadeFloor.uv.push(x / 1.12, z / 1.12)
    }
    for (let i = 0; i < 54; i++) {
      const x = -13.45 + i * 0.626,
        x1 = x + 0.626
      for (let j = 0; j < 12; j++) {
        const z = 0.1 + j * 0.61,
          z1 = z + 0.61,
          f = sin(7 * i + 2 * j),
          bay = j < 3 || j > 8
        const c0 = bay ? '#8fa4b4' : '#c6d8db',
          c1 = bay ? '#9bb0be' : '#d0e0e2',
          c2 = bay ? '#8296a8' : '#bccfd4'
        const k1 = (bay ? 0.9 : 0.92) + 0.08 * f,
          k2 = (bay ? 0.92 : 0.94) - 0.07 * f
        fpt(x, z, c0, k1)
        fpt(x1, z, c1, k1)
        fpt(x1, z1, c2, k1)
        fpt(x, z, c0, k2)
        fpt(x1, z1, c2, k2)
        fpt(x, z1, c1, k2)
      }
    }
  }
  dst = deck
  // Ornate brass balcony railing, potted blossoms, curved copper aisle borders, and dappled sunlight pools.
  function planter(x, z, s, near = true) {
    bevel(x, z, 0.52, 0.17, 0.045, [
      [0.01, 0.92, bronze, gold],
      [0.24, 1, plum, bark],
      [0.29, 1.04, bronze, gold],
      [0.31, 0.94, deep, teal],
    ])
    const n = near ? 6 : 4
    for (let k = 0; k < n; k++) {
      const q = [x - 0.38 + (k / (n - 1)) * 0.76, 0.31, z]
      blade(
        q,
        addScaled(q, [0.18 * sin(k * 2.1), 0.28 + 0.12 * cos(k * 1.7), 0.18 * s + 0.08 * cos(k)]),
        [0.09, 0.015, 0.03],
        [0, 0.14, 0.05 * s],
        teal,
        emerald,
        lime,
      )
      if (k % 2 === 0) {
        const top = addScaled(q, [0.07 * cos(k), 0.34 + 0.11 * sin(k * 1.9), 0.11 * s])
        stem([q, top], 0.013, teal, lime, 3)
        flower(top, 0.125, k * 1.3)
      }
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = -11.3 + 3.7 * i,
      near = i < 5
    for (const s of both) {
      const border = u => [x + u, 0.006, 3.75 + s * (1.16 + 0.112 * cos(1.698 * u))]
      for (let j = -3; j < 3; j++) {
        const a = border(j * 0.61667),
          b = border((j + 1) * 0.61667)
        quad(a, b, addScaled(b, [0, 0, 0.038]), addScaled(a, [0, 0, 0.038]), honey, gold, bronze, bronze)
      }
      const z = 3.75 + s * 2.05
      glow([x, 0.008, z], 2.08, 1.61, '#ffac60', 0.48)
      glow([x, 0.009, z], 1.63, 1.085, ink, 0.9)
      // Short ornate brass-and-glass guards behind individual bays keep cross aisles open.
      const v = 3.75 + s * 3.56
      for (const t of both) {
        stem([[x + t * 0.96, 0.012, v], [x + t * 0.96, 1.05, v]], 0.044, bronze, gold, near ? 6 : 4)
        turn([x + t * 0.96, 0.012, v], [[0, 0.076, bronze], [0.05, 0.064, gold], [0.08, 0.046, bronze]], 6)
        gem([x + t * 0.96, 1.08, v], 0.068, 0.115, jade, aqua, milk, 1, 5)
        stem([[x, 0.11, v], [x + t * 0.14, 0.64, v], [x + t * 0.48, 0.94, v], [x + t * 0.96, 1.0, v]], 0.025, bronze, gold, 4)
        if (near)
          stem([[x + t * 0.5, 0.11, v], [x + t * 0.5, 1.0, v]], 0.018, bronze, sun, 4)
      }
      stem([[x - 1.06, 1.022, v], [x + 1.06, 1.022, v]], 0.048, bronze, sun, near ? 6 : 4)
      stem([[x - 0.98, 0.11, v], [x + 0.98, 0.11, v]], 0.028, bronze, gold, 4)
      dst = glaze
      quad([x - 0.98, 0.12, v], [x + 0.98, 0.12, v], [x + 0.98, 1.0, v], [x - 0.98, 1.0, v], jade, deep, aqua, deep, 0.16)
      dst = deck
    }
    // Low potted botanical blossoms nestled along the south rail & select north bay corners (atrium views stay open).
    if ([0, 1, 2, 3, 5, 7].includes(i)) planter(x, 0.38, 1, near)
    if ([1, 3, 5].includes(i)) planter(x - 0.35, 7.14, -1, near)
    if (i === 0) continue
    glow([x - 0.55, 0.007, 3.71], 1.45, 1.52, '#ffa264', 0.35)
    dst = glaze
    const dapples = near ? 18 : 9
    for (let j = 0; j < dapples; j++) {
      const z = 2.45 + 2.6 * (j / dapples),
        u = x - 0.97 + 0.34 * (z - 3.7) + 0.52 * sin(23 * j + i * 0.87)
      const p = [u, 0.011, z]
      quad(
        p,
        addScaled(p, [0.31, 0, 0.048]),
        addScaled(p, [0.42, 0, 0.22]),
        addScaled(p, [0.12, 0, 0.17]),
        gold,
        sun,
        '#ff9f4d',
        coral,
        0.24 + 0.34 * (1 + cos(j * 8)) * 0.5,
      )
    }
    dst = deck
  }
  // A common polar coordinate frame for the brass index ring, ruby pivots, gears, and mint sweep hands in both clocks.
  function dial(x, y, z, r, wall) {
    const P = (u, v, h) => (wall ? [x + u * r, y + v * r, z - h] : [x + v * r, y + h, z - u * 0.95])
    const pos = (u, v, s, a, h) => P(u + s * cos(a), v + s * sin(a), h)
    const arc = wall ? Math.PI : tau
    function band(u, v, r1, r2, h, n, A, B, a0 = 0, end = tau) {
      for (let i = 0; i < n; i++) {
        const t = a0 + (i * end) / n,
          b = t + end / n
        quad(
          pos(u, v, r1, t, h),
          pos(u, v, r1, b, h),
          pos(u, v, r2, b, h),
          pos(u, v, r2, t, h),
          A,
          A,
          B,
          B,
          dst === glaze ? 0.14 : 0.88 + 0.18 * sin(i * 2.05),
        )
      }
    }
    function gear(u, v, R, n, h, rubyHub = true) {
      const p = (a, q) => pos(u, v, q * R, a, h)
      if (!wall) band(u, v, R * 0.58, R * 0.96, h - 0.0006, n, ink, grape)
      band(u, v, R * 0.66, R * 0.92, h, n, bronze, gold)
      band(u, v, R * 0.84, R * 0.92, h + 0.0003, n, gold, sun)
      for (let i = 0; i < n; i++) {
        const a = (tau * i) / n
        quad(p(a, 0.91), p(a + 2.6 / n, 0.91), p(a + 2.2 / n, 1.07), p(a + 0.2 / n, 1.07), honey, gold, sun, gold)
        if (i % 3 === 0) quad(p(a, 0.15), p(a + 0.46, 0.15), p(a + 0.12, 0.69), p(a, 0.69), bronze, honey, gold, sun)
      }
      band(u, v, 0, R * 0.23, h + 0.001, 10, rubyHub ? ruby : jade, rubyHub ? pink : aqua)
      band(u, v, 0, R * 0.1, h + 0.0013, 8, rubyHub ? pink : aqua, milk)
      band(u, v, R * 0.23, R * 0.31, h + 0.001, 10, bronze, sun)
    }
    if (wall) {
      for (let j = 0; j < 9; j++) {
        const a = (j * arc) / 8,
          p = (q, t) => pos(0, 0, q, a + t, 0.02)
        quad(p(0.14, 0), p(0.14, 0.22), p(0.84, 0.038), p(0.84, -0.008), bronze, gold, sun, honey)
        // Faceted luminous diamond lozenge hour markers along the teal enamel arc.
        const m = p(0.925, 0)
        tri(m, p(0.785, 0), p(0.925, -0.052), milk, sun, gold)
        tri(m, p(0.785, 0), p(0.925, 0.052), gold, sun, honey)
        tri(m, p(1.005, 0), p(0.925, -0.052), milk, sun, gold)
        tri(m, p(1.005, 0), p(0.925, 0.052), gold, sun, honey)
      }
      gear(0.41, 0.27, 0.27, 18, 0.035, true)
      gear(-0.16, 0.51, 0.315, 18, 0.039, true)
    } else {
      // Recessed warm golden-amber pit illusion (strictly flush with floor y <= 0.018!).
      band(0, 0, 0.52, 0.97, 0, 42, '#2a1d32', '#111a2d')
      band(0, 0, 0, 0.52, 0.0004, 32, '#a85622', '#2a1d32')
      for (let j = 0; j < 12; j++) {
        const a = (j * tau) / 12
        tri(pos(0, 0, 0, 0, 0.0008), pos(0, 0, 0.92, a, 0.0008), pos(0, 0, 0.92, a + 0.14, 0.0008), amber, bronze, '#261b30')
      }
      gear(-0.33, -0.17, 0.45, 22, 0.0022, true)
      gear(0.37, 0.22, 0.33, 16, 0.0042, true)
      gear(-0.23, 0.52, 0.22, 12, 0.0056, false)
      gear(0.44, -0.36, 0.19, 12, 0.0034, true)
    }
    for (const [a, b, A, B] of [
      [0.825, 0.852, sun, honey],
      [0.852, 0.968, plum, teal],
      [0.968, 1.038, gold, bronze],
      [1.038, 1.055, sun, honey],
    ])
      band(0, 0, a, b, wall ? 0.009 : 0.0075, 44, A, B, 0, arc)
    for (let i = 0; i < 24; i++) {
      const a = (i * arc) / 24
      band(0, 0, 0.983, 1.015, wall ? 0.014 : 0.0095, 1, gold, sun, a, 0.028)
      if (!wall) band(0, 0, 0.991, 1.008, 0.0105, 1, milk, sun, a + 0.005, 0.018)
    }
    // Iconic tapered mint-turquoise & gold clock hand sweeping across the dial.
    const h = wall ? 0.074 : 0.011,
      angle = wall ? 0.45 : 0.78
    const q = (t, s) => P(t * cos(angle) - s * sin(angle), t * sin(angle) + s * cos(angle), h)
    for (const s of both) {
      quad(q(-0.31, 0), q(-0.17, 0.06 * s), q(0.7, 0.048 * s), q(0.86, 0), gold, teal, aqua, sun)
      tri(q(0.64, s * 0.092), q(1.08, 0), q(0.71, 0), gold, sun, aqua)
    }
    if (wall) {
      // 3D faceted emerald-turquoise central jewel bearing sculpted directly in the clock plane.
      for (let i = 0; i < 10; i++) {
        const a0 = (i * tau) / 10,
          a1 = ((i + 1) * tau) / 10
        quad(
          pos(0, 0, 0.135, a0, h + 0.002),
          pos(0, 0, 0.135, a1, h + 0.002),
          pos(0, 0, 0.075, a1, h + 0.045),
          pos(0, 0, 0.075, a0, h + 0.045),
          teal,
          emerald,
          aqua,
          aqua,
        )
        tri(pos(0, 0, 0.075, a0, h + 0.045), pos(0, 0, 0.075, a1, h + 0.045), P(0, 0, h + 0.068), aqua, '#c8ffff', milk)
      }
      band(0, 0, 0.135, 0.185, h + 0.002, 16, gold, sun)
    } else {
      band(0, 0, 0, 0.128, h + 0.0012, 14, jade, aqua)
      band(0, 0, 0.128, 0.168, h + 0.0012, 14, gold, bronze)
      // Glossy flush glass disc + diagonal sunlit glass reflection bands in glaze.
      dst = glaze
      band(0, 0, 0, 0.965, 0.016, 40, teal, milk)
      for (const [off, w, al] of [[-0.38, 0.11, 0.22], [-0.08, 0.18, 0.26], [0.32, 0.09, 0.18]]) {
        const g = (u, v) => P(u * 0.72 - v * 0.69, u * 0.69 + v * 0.72, 0.0175)
        const L = Math.sqrt(Math.max(0.04, 0.9 - off * off))
        quad(g(-L, off - w), g(L, off - w), g(L, off + w), g(-L, off + w), milk, sun, sun, milk, al)
      }
      dst = deck
    }
  }
  // Flush floor clockwork medallion in the foreground aisle + rising atrium clock arc on the left edge.
  dial(-10.67, 0.005, 3.79, 1.14, false)
  dial(-8.97, 0.39, 7.443, 1.92, true)
  // Bevelled lacquer tabletops, sculpted jade chairs with golden-veined leaf cutouts, and brass foot caps.
  function bevel(x, z, w, d, b, rows) {
    let prev
    for (const [y, f, A, B] of rows) {
      const next = [
        [-w, -d + b],
        [-w + b, -d],
        [w - b, -d],
        [w, -d + b],
        [w, d - b],
        [w - b, d],
        [-w + b, d],
        [-w, d - b],
      ].map(([u, v]) => [x + u * f, y, z + v * f])
      if (prev)
        for (let i = 0; i < 8; i++) {
          const j = (i + 1) % 8
          quad(prev[i], prev[j], next[j], next[i], A, A, B, B, 0.89 + 0.14 * sin(i * 2))
        }
      prev = next
    }
    const [y, , A, B] = rows.at(-1)
    for (let i = 0; i < 8; i++) tri([x, y, z], prev[i], prev[(i + 1) % 8], B, i % 3 ? B : A, B)
  }
  function chair(x, z, s, tone) {
    const c = ([u, y], v = 0) => [x + u, y, z + s * (0.161 + 0.08 * (y - 0.44) + v)]
    const edge = [
      [-0.193, 0.416],
      [0, 0.416],
      [0.193, 0.416],
      [0.249, 0.783],
      [0.211, 0.91],
      [0.03, 0.951],
      [-0.198, 0.902],
      [-0.246, 0.768],
    ]
    const slot = [
      [-0.035, 0.665],
      [-0.012, 0.588],
      [0.057, 0.657],
      [0.087, 0.717],
      [0.08, 0.773],
      [0.046, 0.875],
      [-0.027, 0.8],
      [-0.049, 0.735],
    ]
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      for (const a of both)
        quad(
          c(edge[i], a * 0.024),
          c(edge[j], a * 0.024),
          c(slot[j], a * 0.024),
          c(slot[i], a * 0.024),
          i < 3 ? deep : tone,
          i > 3 ? '#69b592' : tone,
          tone,
          i % 2 ? teal : tone,
        )
      quad(c(edge[i], -0.024), c(edge[j], -0.024), c(edge[j], 0.024), c(edge[i], 0.024), teal, tone, i > 3 ? gold : tone, tone)
      quad(c(slot[i], -0.024), c(slot[j], -0.024), c(slot[j], 0.024), c(slot[i], 0.024), bronze, gold, sun, gold)
    }
    // Delicate golden central leaf-rib inside the carved cutout.
    stem([c([-0.008, 0.605]), c([0.018, 0.73]), c([0.038, 0.855])], [0.011, 0.009, 0.006], bronze, sun, 3)
    bevel(x, z, 0.252, 0.228, 0.048, [[0.37, 0.95, bronze, coral], [0.445, 1.01, coral, '#ff9d5c'], [0.472, 0.99, '#d45238', '#ffc778']])
    for (const a of both)
      for (const b of both) {
        const foot = [x + 0.191 * a, 0.008, z + 0.181 * b],
          heel = addScaled(foot, [0, 0.082, 0])
        stem([foot, heel], [0.043, 0.041], bronze, sun, 4)
        stem([heel, [x + 0.169 * a, 0.394, z + 0.159 * b]], [0.041, 0.061], grape, plum, 3)
      }
  }
  dst = chairMesh
  chair(0, 0, 1, '#347c62')
  dst = deck
  function napkin(x, z, r) {
    const tip = [x, 0.76 + r * 1.82, z]
    for (let i = 0; i < 14; i++) {
      const p = j => addScaled([x, 0.762, z], ray((j * tau) / 14, j % 2 ? r : r * 0.56))
      tri(tip, p(i), p(i + 1), milk, i % 2 ? '#ffe2b4' : '#f0b87a', milk, i % 2 ? 1 : 0.76)
    }
  }
  function votive(x, z) {
    // Tiny warm botanical crystal-bud tabletop candle for mid-tables.
    turn([x, 0.761, z], [[0, 0.042, bronze], [0.018, 0.046, gold], [0.026, 0.032, bronze]], 6)
    gem([x, 0.82, z], 0.036, 0.058, honey, sun, milk, 1, 6)
    halo([x, 0.83, z], 0.15, amber, 0.24, 5)
    glow([x, 0.764, z], 0.34, 0.28, amber, 0.22, 7)
  }
  function table(x, z, i) {
    turn([x, 0, z], [[0.007, 0.289, bronze], [0.075, 0.272, gold], [0.104, 0.251, bronze], [0.356, 0.087, teal], [0.69, 0.227, jade]], 8)
    for (let j = 0; j < 4; j++) {
      const p = (r, y) => addScaled([x, y, z], ray((tau * (j + 0.5)) / 4, r))
      stem([p(0.236, 0.091), p(0.081, 0.37), p(0.281, 0.697)], [0.059, 0.036, 0.054], bronze, gold, 3)
    }
    bevel(x, z, 0.8, 0.4, 0.092, [
      [0.686, 0.964, plum, berry],
      [0.708, 1, berry, coral],
      [0.75, 1, coral, gold],
      [0.76, 0.98, '#fc915b', i % 2 ? '#ffc77d' : '#ffb976'],
    ])
    for (const a of both)
      for (const b of both) {
        const p = [x + 0.662 * a, 0.761, z + 0.254 * b]
        turn(p, [[0, 0.056, bronze], [0.002, 0.044, gold], [0, 0, bark]], 7)
        const yaw = i > 0 && (i + a + b) % 5 === 0 ? a * 0.055 : 0
        chairSites.push([x + 0.4 * a, z + 0.74 * b, b, i % 3, yaw])
        glow([x + 0.4 * a, 0.008, z + 0.74 * b], 0.44, 0.397, ink, 0.82)
      }
    // Position the foreground right napkin clearly in the lower-right crop; tuck left napkin behind the flan/map.
    if (i === 0 && z < 4) napkin(x + 0.06, z + 0.14, 0.132)
    else if (i === 0 && z > 4) napkin(x - 0.05, z + 0.16, 0.11)
    else napkin(x - 0.526, z + 0.11 * (z > 4 ? 1 : -1), 0.11)
    if (i === 0) glow([x + 0.32, 0.763, z], 0.52, 0.36, sun, 0.16, 8)
  }
  // Plant-based lunch feasts (implicit botanical ethic, zero slogans).
  function sprout(p, r) {
    const top = addScaled(p, [0, 0.48 * r, 0])
    stem([p, top], 0.011, jade, lime, 4)
    for (const s of both)
      blade(
        top,
        addScaled(top, [r * s * 0.65, r * (0.86 + 0.16 * s), r * s * 0.58]),
        [0.25 * r, 0.09 * r, -0.175 * r],
        [0, r * 0.35, 0],
        jade,
        '#8fbd23',
        lime,
      )
  }
  function burger(x, z, h, hero = false) {
    const p = [x, h, z],
      n = hero ? 12 : 10
    turn(
      p,
      [
        [0, 0.12, honey],
        [0.033, 0.148, gold],
        [0.051, 0.149, honey],
        [0.063, 0.132, gold],
        [0.086, 0.153, plum],
        [0.116, 0.148, '#8c2157'],
        [0.131, 0.154, ruby],
        [0.15, 0.142, berry],
        [0.168, 0.156, lime],
        [0.186, 0.168, honey],
        [0.238, 0.148, '#ff8a20'],
        [0.274, 0.09, gold],
        [0.282, 0, sun],
      ],
      n,
    )
    for (let i = 0; i < n; i++) {
      const a = (tau * i) / n,
        f = (t, y, r) => addScaled(p, ray(a + t, r, y))
      // Ruffled chartreuse-lime leaf lettuce skirt.
      tri(f(-0.46, 0.172, 0.126), f(0.42, 0.158, 0.127), f(0, 0.134 + 0.024 * sin(i * 4), 0.188), jade, lime, lime)
      if (i % 3 === 1) tri(f(-0.4, 0.07, 0.13), f(0.44, 0.07, 0.133), f(0, 0.04, 0.182), gold, sun, '#ffa51e')
      // Glossy sesame seeds dotting the faceted orange bun crown.
      gem(f(0, 0.252, 0.118), 0.01, 0.0065, sun, milk, milk, 0.65, 4)
      if (hero && i % 2 === 0) gem(f(0.26, 0.222, 0.148), 0.009, 0.006, cream, milk, milk, 0.65, 4)
    }
    sprout([x, h + 0.272, z], 0.104)
  }
  function drink(x, z, h, hero = false) {
    const n = hero ? 12 : 9
    turn(
      [x, h, z],
      [
        [0, 0.076, berry],
        [0.196, 0.103, '#ff98be'],
        [0.212, 0.112, milk],
        [0.22, 0.105, pink],
        [0.272, 0.076, '#ffc0d7'],
        [0.298, 0, milk],
      ],
      n,
    )
    // Berry-swirl bands & floating faceted ruby jewel cubes visible through the rosy cup.
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++) {
        const a = (tau / n) * (i + (j % 2) * 0.5),
          b = (d, v) => addScaled([x, h, z], ray(a + d, 0.087 + j * 0.008, 0.045 + j * 0.058 + v))
        quad(b(0, -0.025), b(0.22, 0), b(0, 0.027), b(-0.22, 0), ruby, '#e82067', j === 2 ? milk : coral, pink)
      }
    // Bent berry-and-cream striped straw.
    for (let i = 0; i < 7; i++) {
      const b = j => [x - 0.015 * j, h + 0.268 + 0.035 * Math.min(j, 5) + 0.006 * Math.max(0, j - 5), z - 0.018 * j]
      stem([b(i), b(i + 1)], 0.0135, i % 2 ? milk : ruby, i % 2 ? milk : pink, 5)
    }
  }
  function flan(x, z, h, hero = false) {
    const n = hero ? 14 : 11
    turn(
      [x, h, z],
      [
        [0, 0.142, berry],
        [0.019, 0.192, milk],
        [0.031, 0.2, gold],
        [0.035, 0.186, milk],
        [0.022, 0.116, milk],
        [0.042, 0.126, ruby],
        [0.108, 0.108, pink],
        [0.138, 0.094, berry],
        [0.146, 0, coral],
      ],
      n,
    )
    for (let i = 0; i < 7; i++) {
      const p = addScaled([x, h + 0.148, z], ray(i * 0.9, 0.059, 0.013 * sin(i)))
      gem(p, 0.034, 0.039, '#7a154e', ruby, pink, 1, 5)
    }
    gem([x, h + 0.178, z], 0.062, 0.052, '#f8b39c', milk, milk, 1, 8)
    sprout([x + 0.042, h + 0.168, z], 0.088)
  }
  function picnic() {
    // Hero right foreground feast tray (burger, golden twist fries, berry-swirl tall cup).
    const x = -10.83,
      z = 1.78
    bevel(x, z, 0.255, 0.302, 0.067, [[0.764, 0.97, grape, bronze], [0.782, 1, bronze, gold], [0.792, 0.94, plum, deep]])
    burger(x - 0.018, z, 0.792, true)
    drink(x + 0.024, z - 0.214, 0.793, true)
    const p = [x + 0.068, 0.793, z + 0.205]
    turn(p, [[0, 0.078, plum], [0.135, 0.101, '#9e2878'], [0.152, 0.106, gold]], 8)
    // 11 curling golden spiral twist fries rising out of the carton.
    for (let j = 0; j < 11; j++) {
      const a = j * 2.38,
        d = j % 2 ? 0.059 : 0.025
      stem(
        seq(5, i => addScaled(p, ray(a + 0.36 * sin(i * 1.9), d + i * 0.009, 0.096 + i * (0.044 + 0.009 * cos(j))))),
        0.0155,
        honey,
        sun,
        5,
      )
    }
    // Crisp camera-facing winking twin-antenna emblem on the fry carton.
    const f = (u, v) => addScaled(p, [-0.081 - u * 0.58, v, 0.064 - u * 0.8])
    gem(f(0, 0.076), 0.04, 0.036, honey, gold, sun, 0.97, 8)
    for (const s of both) {
      stem([f(s * 0.013, 0.104), f(s * 0.035, 0.132)], 0.0045, sun)
      gem(f(s * 0.035, 0.132), 0.009, 0.008, gold, sun)
    }
    gem(addScaled(f(-0.015, 0.08), [-0.027, 0, 0.018]), 0.0075, 0.0095, ink, ink)
    stem([addScaled(f(0.008, 0.081), [-0.027, 0, 0.021]), addScaled(f(0.028, 0.083), [-0.027, 0, 0.018])], 0.0045, ink)
    // Hero left foreground feast (repositioned cleanly inside the camera-visible left tabletop corner!).
    flan(-10.68, 5.74, 0.761, true)
    // Wind-up botanical bud souvenir with brass feet and double-loop brass winding key.
    const toy = [-10.74, 0.838, 5.46]
    gem(toy, 0.07, 0.086, plum, ruby, pink, 1, 8)
    turn(addScaled(toy, [0, -0.045, 0]), [[0, 0.052, teal], [0.02, 0.06, emerald], [0.035, 0.046, lime]], 7)
    stem([toy, addScaled(toy, [0, 0.154, 0])], 0.01, honey, gold)
    for (const s of both) {
      gem(addScaled(toy, [-0.04, -0.06, 0.042 * s]), 0.024, 0.022, teal, gold)
      stem(
        seq(9, i => addScaled(toy, [0, 0.15 + 0.036 * sin(i * 0.785), s * 0.038 + 0.036 * cos(i * 0.785)])),
        0.0075,
        honey,
        sun,
        4,
      )
    }
    // Folded three-panel Wonder Wheel park map with inlaid golden wheel diagram and cyan rail loop.
    const m = (u, v, k = 0) => [-11.14 + u, 0.771 + 0.034 * Math.abs(sin(v * 17)) + k, 5.44 + v]
    for (let i = 0; i < 3; i++) {
      const a = i * 0.108,
        b = a + 0.108
      quad(m(0, a), m(0.25, a), m(0.25, b), m(0, b), milk, '#c79ae8', lilac, cream)
    }
    for (let j = 0; j < 8; j++) {
      const a0 = (j * tau) / 8,
        a1 = ((j + 1) * tau) / 8
      const p0 = m(0.125 + 0.072 * cos(a0), 0.162 + 0.072 * sin(a0), 0.007),
        p1 = m(0.125 + 0.072 * cos(a1), 0.162 + 0.072 * sin(a1), 0.007)
      stem([p0, p1], 0.0055, honey, gold, 3)
      if (j % 2 === 0) stem([m(0.125, 0.162, 0.007), p0], 0.004, gold, sun, 3)
    }
    stem([m(0.03, 0.06, 0.007), m(0.11, 0.25, 0.007), m(0.22, 0.22, 0.007)], 0.005, teal, aqua, 3)
  }
  picnic()
  // Cast is isolated in people1 so the viewer's figure toggle leaves table settings intact.
  const fins = [
    ['#22795a', '#71e3a0', '#caffcc', '#f6981b'],
    ['#136577', '#3acece', '#c7ffe5', '#ee3f48'],
    ['#9b3586', '#e996e2', '#ffd9fa', '#a53276'],
    ['#483283', '#777cea', '#e1c8ff', '#edac27'],
    ['#b03862', '#ff7687', '#ffcda3', '#28847f'],
    ['#254287', '#59aeef', '#aaefff', '#b6386a'],
  ]
  function guest(q, id, child, hero, angle, action) {
    const {x, z, s} = q
    q.occupied = true
    const [dark, skin, light, coat] = fins[id],
      r = child ? 0.242 : 0.295,
      y = child ? 1.14 : 1.335
    const p = [x, y, z - (hero ? 0.086 : 0.129) * s],
      n = ray(angle),
      w = ray(angle + 1.571)
    const f = (u, h, d) => addScaled(addScaled(addScaled(p, w, u * r), [0, h * r, 0]), n, d * r)
    dst = cast
    if (child) {
      bevel(x, z, 0.218, 0.205, 0.051, [[0.47, 0.97, bronze, honey], [0.606, 1, bronze, '#fa9745']])
      if (hero) {
        const fc = [x - 0.221, 0.538, z]
        for (let j = 0; j < 5; j++) {
          const a0 = (j * tau) / 5,
            a1 = a0 + 0.55
          tri(
            fc,
            [x - 0.223, 0.538 + 0.036 * sin(a0), z + 0.036 * cos(a0)],
            [x - 0.223, 0.538 + 0.036 * sin(a1), z + 0.036 * cos(a1)],
            bronze,
            gold,
            sun,
          )
        }
      }
    }
    for (const t of both) {
      const h = child ? 0.661 : 0.543
      const knee = [x + 0.105 * t, h, z - 0.361 * s]
      stem([[x + 0.105 * t, h, z], knee, [x + 0.105 * t, h - 0.31, z - 0.408 * s]], 0.068, ink, dark, hero ? 5 : 4)
      gem([x + 0.105 * t, h - 0.32, z - 0.438 * s], 0.073, 0.064, ink, skin, gold, 1.42, 5)
    }
    turn(
      [x, 0, z],
      [
        [child ? 0.59 : 0.456, 0.146, ink],
        [0.685, 0.194, dark],
        [y - 0.318, child ? 0.174 : 0.228, coat],
        [y - 0.232, 0.164, coat],
        [y - 0.189, 0.112, light],
      ],
      hero ? 9 : 7,
      0.82,
    )
    // Draped collar, capelet trim, and brass clasp.
    turn([x, y, z], [[-0.322, child ? 0.19 : 0.265, coat], [-0.288, child ? 0.185 : 0.258, gold], [-0.215, 0.14, coat]], hero ? 9 : 7, 0.82)
    gem(f(0, -1, 0.36), 0.04, 0.052, bronze, gold, sun)
    // Distinct sculpted swept ear-fins & crests per alien silhouette.
    const count = hero ? (id === 1 ? 5 : id === 2 ? 4 : 3) : 2
    for (const t of both)
      for (let j = 0; j < count; j++) {
        const b = count === 1 ? 0.5 : j / (count - 1)
        const spread = id === 1 ? 1.32 : id === 0 ? 0.96 : id === 2 ? 1.08 : 1.12
        const tip = f(
          t * ((hero ? 0.78 : 0.64) * spread + (hero ? 0.44 : 0.24) * sin(b * 3)),
          1.22 - 1.52 * b - 0.1 * id,
          -(hero ? 0.86 : 0.54) - (hero ? 0.54 : 0.26) * sin(3 * b),
        )
        blade(
          f(t * 0.38, 0.66 - b, 0.3),
          tip,
          [0, r * 0.38, 0],
          addScaled(w, n, -0.42).map(v => v * t * r * 0.36),
          dark,
          skin,
          j % 2 ? light : skin,
        )
      }
    if (hero && id === 1) {
      // Iconic upper aqua crown crest fins for the laughing teal parent.
      for (let j = 0; j < 3; j++)
        blade(f(0, 0.78 - 0.12 * j, 0.1), f(0, 1.25 - 0.2 * j, -1.05 - 0.18 * j), [0.045, 0, 0.02], [0, 0.14, 0], dark, skin, light)
    }
    turn(
      p,
      [
        [-r * 0.875, 0, light],
        [-r * 0.641, r * 0.71, skin],
        [-r * 0.204, r, skin],
        [r * 0.417, r * 0.946, light],
        [r * 0.752, r * 0.61, skin],
        [r * 0.853, 0, light],
      ],
      hero ? 12 : 7,
    )
    for (const t of both) {
      if (action === 'laugh') {
        stem(
          [f(0.69 * t, 0.069, 0.723), f(0.531 * t, 0.25, 0.832), f(0.39 * t, 0.268, 0.916), f(0.245 * t, 0.15, 0.962)],
          [0.009, 0.024, 0.026, 0.01],
          ink,
          ink,
          5,
        )
      } else {
        gem(f(t * 0.433, 0.102, 0.85), r * 0.288, r * 0.358, dark, ink, ink, 0.86, hero ? 10 : 5)
        if (hero) gem(f(t * 0.446, 0.015, 1.01), r * 0.172, r * 0.212, jade, ink, ink, 0.87, 6)
        gem(f(t * 0.414 - 0.061, 0.216, 1.058), r * 0.086, r * 0.09, milk, milk, milk, 1, 5)
        if (hero) gem(f(t * 0.442 + 0.042, -0.04, 1.045), r * 0.042, r * 0.045, aqua, milk, milk, 1, 4)
      }
      if (hero)
        for (let j = 0; j < 3; j++) {
          const v = 0.658 + 0.072 * j
          gem(f(t * v, -0.234 - 0.082 * sin(2 * j), 0.778 - j * 0.064), 0.02, 0.012, gold, sun)
        }
    }
    const mouth = action === 'laugh' ? 0.435 : 0.282
    for (const t of both) {
      quad(f(0, -0.334, 0.99), f(t * mouth, -0.272, 0.953), f(t * mouth * 0.64, -0.581, 0.841), f(0, -0.663, 0.823), ink, ink, berry, berry)
      tri(f(0, -0.513, 0.933), f(t * mouth * 0.64, -0.572, 0.864), f(0, -0.663, 0.843), pink, coral, coral)
    }
    for (const t of both) {
      const lift = action === 'fry' && t === 1,
        spoon = action === 'spoon' && t === -1,
        wave = action === 'wave' && t === 1,
        clasp = action === 'laugh' && hero
      const hand = lift
        ? [x + 0.305, 1.16, z - 0.35 * s]
        : spoon
          ? [x - 0.241, 1.015, z - 0.445 * s]
          : wave
            ? [x + 0.335, 1.33, z - 0.189 * s]
            : clasp
              ? [x + 0.09 * t, 1.02, z - 0.28 * s]
              : [x + 0.19 * t, 0.845 + 0.037 * sin(id + t), z - 0.48 * s]
      const elbow = [x + 0.267 * t, lift || wave || clasp ? 0.995 : 0.79, z - 0.19 * s]
      stem([[x + 0.16 * t, y - 0.35, z], elbow, hand], [0.087, 0.067, 0.046], dark, skin, hero ? 6 : 4)
      gem(hand, 0.067, 0.078, dark, skin, light, 0.935, hero ? 6 : 4)
      if (lift)
        stem(
          seq(17, j => addScaled(hand, [0.078 * sin(0.73 * j), j * 0.022, 0.045 * cos(j * 0.73)])),
          0.019,
          honey,
          sun,
          5,
        )
      if (spoon) {
        const tip = addScaled(hand, [-0.115, 0.068, 0.18])
        stem([hand, tip], 0.0095, bronze, sun)
        gem(tip, 0.058, 0.024, honey, gold, milk, 0.62)
        gem(addScaled(tip, [0, 0.028, 0]), 0.027, 0.042, ruby, pink)
      }
    }
    dst = deck
  }
  // Retain exact 18 tables, 72 working seats, and 17 occupied diners.
  for (const item of ctx.D.items) {
    if (item.p !== 'DIN' || item.k !== 'table') continue
    const [u, v, w, d] = item.b,
      x = u + w / 2,
      z = v + d / 2,
      i = Math.round((x + 11.3) / 3.7),
      left = z > 4
    table(x, z, i)
    dst = roof
    bell(x, z, 3.123 + 0.12 * sin(i * 4.79 + (left ? 1 : 0)), i < 6)
    dst = deck
    const family = left ? [1, 3, 4, 6, 8].includes(i) : [1, 2, 4, 5, 7].includes(i)
    for (const s of both)
      for (const side of both) {
        const seat = {x: x + (side * w) / 4, z: z + s * (d / 2 + 0.34), y: Y + 1.16, s, area: 'DIN'}
        seats.push(seat)
        if (!family) continue
        if (i === 1) {
          // Hero left & right families sit face-to-face across their tables so every silhouette reads clearly.
          if (left && s === -side) guest(seat, side < 0 ? 0 : 1, side < 0, true, side < 0 ? -2.05 : 2.55, side < 0 ? 'fry' : 'laugh')
          if (!left && s === -side) guest(seat, side < 0 ? 2 : 3, side < 0, true, side < 0 ? 2.54 : 2.41, side < 0 ? 'watch' : 'spoon')
        } else if ((i === 4 && s === 1 && side === 1) || (i !== 4 && s === (left ? 1 : -1) && !(side === 1 && i === 5))) {
          guest(
            seat,
            (2 * i + side + (left ? 1 : 2)) % 6,
            side < 0 && i % 2,
            false,
            i === 4 && !left ? -1.75 : -s * (2.17 + side * 0.42),
            i === 6 ? 'wave' : i === 3 ? 'laugh' : '',
          )
        }
      }
    if (!family) continue
    if (i > 1) {
      // Deeper occupied bays have half-finished fruit tarts, rosy drinks, and warm tabletop bud votives.
      const v = [x + 0.19, 0.761, z]
      turn(v, [[0, 0.11, plum], [0.026, 0.187, gold], [0.033, 0.16, milk], [0.025, 0, milk]], 8)
      for (let j = 0; j < (i % 4) + 1; j++)
        gem(addScaled(v, ray(j * 2.4, 0.078, 0.059)), 0.057, 0.045, i % 2 ? berry : bronze, i % 2 ? pink : honey, sun, 1, 4)
      turn([x - 0.18, 0.761, z + 0.19], [[0, 0.063, berry], [0.167, 0.086, i % 2 ? pink : gold], [0.173, 0, milk]], 7)
      stem([[x - 0.18, 0.928, z + 0.19], [x - 0.165, 1.066, z + 0.15], [x - 0.111, 1.087, z + 0.14]], 0.011, berry, milk, 3)
      if ([2, 3, 5, 6].includes(i)) votive(x - 0.04, z - 0.16 * (left ? 1 : -1))
      continue
    }
    if (left && i % 2) burger(x + 0.18, z + 0.04, 0.763)
    else flan(x + 0.044, z, 0.763)
    drink(x + (left ? -0.192 : 0.38), z + (left ? 0.128 : -0.152), 0.763)
    glow([x + 0.08, 0.764, z], 0.46, 0.34, amber, 0.18, 7)
  }
  // Tiny distant strolling guest silhouette off-center at the far east exit (clear of central lane, in people1).
  dst = cast
  turn([19.8, 0, 4.28], [[0.02, 0.12, teal], [0.5, 0.2, emerald], [1.1, 0.17, gold], [1.32, 0.11, aqua], [1.66, 0, mint]], 6)
  dst = deck
  // Enamel CANOPY DINING filigree leaf medallion on the carved right trunk, aligned to the west approach.
  const a = -2.075,
    p = [-7.16, 2.014, 1.237],
    u = [cos(a), 0, sin(a)],
    v = [sin(a), 0, -cos(a)]
  function labelPoint(t, r = 1, h = 0) {
    return addScaled(addScaled(addScaled(p, u, 0.83 * r * cos(t)), [0, r * (0.44 * sin(t) - 0.078 * cos(2 * t)), 0]), v, h)
  }
  for (let j = 0; j < 24; j++) {
    const t = (tau * j) / 24,
      b = t + tau / 24
    tri(p, labelPoint(t), labelPoint(b), teal, deep, teal)
    quad(labelPoint(t), labelPoint(b), labelPoint(b, 1.055), labelPoint(t, 1.055), gold, sun, gold, bronze)
    quad(labelPoint(t, 1.055), labelPoint(b, 1.055), labelPoint(b, 1.095), labelPoint(t, 1.095), bronze, honey, gold, bronze)
  }
  // Symmetrical golden filigree leaf curls at plaque tips and botanical sprig flourish beneath DINING.
  for (const s of both) {
    stem(
      [
        addScaled(addScaled(p, u, s * 0.82), v, 0.012),
        addScaled(addScaled(p, u, s * 0.96), [0, 0.09, 0]),
        addScaled(addScaled(p, u, s * 1.04), [0, -0.02, 0]),
        addScaled(addScaled(p, u, s * 0.94), [0, -0.11, 0]),
      ],
      [0.022, 0.018, 0.014, 0.01],
      bronze,
      sun,
      4,
    )
    blade(
      addScaled(addScaled(p, [0, -0.29, 0]), v, 0.015),
      addScaled(addScaled(addScaled(p, u, s * 0.24), [0, -0.24, 0]), v, 0.02),
      [0.02, 0.038, 0.01],
      [0, 0.03, 0],
      bronze,
      gold,
      sun,
    )
  }
  ctx.group('fit1')
  for (const [str, y] of [['CANOPY', 0.135], ['DINING', -0.102]])
    ctx.sign(str, ...addScaled(addScaled(p, [0, Y + y, 0]), v, 0.012), 1.104, 0.251, '#11504e', a, '#ffe184')
  const center = addScaled(p, [0, 0.54, 0])
  for (let j = 0; j < 12; j++) {
    const f = (i, q) => addScaled(addScaled(center, u, q * cos((i * tau) / 12)), [0, q * sin((i * tau) / 12), 0])
    tri(center, f(j, 0.214), f(j + 1, 0.214), berry, plum, plum)
    quad(f(j, 0.214), f(j + 1, 0.214), f(j + 1, 0.248), f(j, 0.248), sun, gold, honey, bronze)
    // Brass gear teeth ringing the miniature clock crest.
    quad(f(j + 0.15, 0.248), f(j + 0.65, 0.248), f(j + 0.55, 0.286), f(j + 0.25, 0.286), bronze, gold, sun, gold)
    stem([addScaled(f(j, 0.151), v, 0.009), addScaled(f(j, 0.216), v, 0.009)], 0.009, gold, sun, 4)
  }
  stem(
    [
      addScaled(addScaled(center, u, -0.123), v, 0.022),
      addScaled(center, v, 0.022),
      addScaled(addScaled(addScaled(center, u, 0.093), v, 0.022), [0, 0.132, 0]),
    ],
    0.016,
    honey,
    sun,
  )
  flower(addScaled(center, [0, 0.198, 0]), 0.154, 1.4)
  for (const s of both) flower(addScaled(addScaled(center, u, s * 0.35), [0, -0.05, 0]), 0.14, 1.1 * s)
  for (const [batch, group, name] of [
    [chairMesh, 'fit1', 'Dining / jade chairs'],
    [deck, 'fit1', 'Dining / terrace'],
    [cast, 'people1', 'Dining / families'],
    [roof, 'lid1', 'Dining / flowering canopy'],
    [glaze, 'fit1', 'Dining / glass and penumbra'],
  ]) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(batch.p, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(batch.c, batch === glaze ? 4 : 3))
    const material = new T.MeshBasicMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      transparent: batch === glaze,
      depthWrite: batch !== glaze,
    })
    material.forceSinglePass = true
    const m = batch === chairMesh ? new T.InstancedMesh(g, material, chairSites.length) : new T.Mesh(g, material)
    if (batch === chairMesh) {
      chairSites.forEach(([x, z, s, tone, yaw = 0], i) => {
        m.setMatrixAt(i, new T.Matrix4().makeRotationY((s === 1 ? 0 : Math.PI) + yaw).setPosition(x, 0, -z))
        m.setColorAt(i, new T.Color(['#fff6ed', '#ebf6ff', '#fff8de'][tone]))
      })
      ctx.instances.push(m)
    }
    m.name = name
    ctx.group(group).add(m)
  }
  // Paired M10F quiet jade tesserae companion floor (256px RepeatWrapping) + single centered M10 compass mosaic medallion (ClampToEdgeWrapping).
  const texLoader = new T.TextureLoader()
  const loadM10 = (url, colorSpace, wrap = T.ClampToEdgeWrapping) => {
    const t = texLoader.load(url, requestRedraw)
    t.colorSpace = colorSpace
    t.wrapS = t.wrapT = wrap
    t.anisotropy = 4
    return t
  }
  const applyBounce = mat => {
    mat.customProgramCacheKey = () => 'diffuse-emissive-v1'
    mat.onBeforeCompile = s => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= diffuseColor.rgb;',
      )
    }
    return mat
  }
  const floorGeo = new T.BufferGeometry()
  floorGeo.setAttribute('position', new T.Float32BufferAttribute(jadeFloor.p, 3))
  floorGeo.setAttribute('color', new T.Float32BufferAttribute(jadeFloor.c, 3))
  floorGeo.setAttribute('uv', new T.Float32BufferAttribute(jadeFloor.uv, 2))
  floorGeo.computeVertexNormals()
  const floorMat = applyBounce(
    new T.MeshStandardMaterial({
      map: loadM10(m10FieldUrl, T.SRGBColorSpace, T.RepeatWrapping),
      vertexColors: true,
      roughness: 0.62,
      metalness: 0,
      emissive: '#ffffff',
      emissiveIntensity: 0.45,
    }),
  )
  const floorMesh = new T.Mesh(floorGeo, floorMat)
  floorMesh.name = 'Dining / jade tesserae floor'
  if (!ctx.P.streets) ctx.group('fit1').add(floorMesh) // the streets lay the market's fans here
  const medGeo = new T.CircleGeometry(0.96, 64)
  medGeo.rotateX(-Math.PI / 2)
  const medMat = applyBounce(
    new T.MeshStandardMaterial({
      color: '#cccccc',
      map: loadM10(m10BaseUrl, T.SRGBColorSpace),
      roughnessMap: loadM10(m10RoughUrl, T.NoColorSpace),
      roughness: 1,
      metalness: 0,
      emissive: '#ffffff',
      emissiveIntensity: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  )
  const med = new T.Mesh(medGeo, medMat)
  med.position.set(-7.6, Y + 0.0065, -3.75)
  med.name = 'Dining / compass mosaic medallion'
  ctx.group('fit1').add(med)
}
