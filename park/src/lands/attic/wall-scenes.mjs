// Walls of the Attic that used to be bare: the quilted Cloud Room, the trailhead by the east stairs, the platform's
// departures wall, the night niche under the crystal pipes, the back of the Paper Lane map, and wear where people lean.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {every} from '../../core/clock.mjs'
import {ease01} from '../../core/math.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {lerp} from '../../core/curves.mjs'
import {leafBlade} from '../../building/spring/plants.mjs'
const F = 12.08,
  GOLD = '#e8ae48',
  PALE = '#ffe3a6',
  BARK = '#5a3340',
  HONEY = '#c98a4c',
  GREEN = ['#1f7f5c', '#2f9a68', '#5fbf6e', '#23705c']

// ---- Quilt: tufted diamonds sewn on a wall. (u along the wall, v up, w out). skip(u,v) leaves room for what already hangs there.
function quilt(b, at, L, y0, y1, skip = () => false, flip = false) {
  const s = 0.62,
    nu = Math.max(1, Math.round(L / s)),
    nv = Math.max(1, Math.round((y1 - y0) / s)),
    du = L / nu,
    dv = (y1 - y0) / nv,
    INK = ['#6b4d9c', '#7c5bb0', '#8d6cc0', '#5d458e', '#8a5aa2']
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const u = (i + 0.5) * du,
        v = y0 + (j + 0.5) * dv
      if (skip(u, v)) continue
      const c = INK[(i * 2 + j * 3) % 5],
        P = [
          [u - du / 2, v - dv / 2],
          [u + du / 2, v - dv / 2],
          [u + du / 2, v + dv / 2],
          [u - du / 2, v + dv / 2],
        ].map(p => at(...p, 0.012)),
        I = [[-0.24, -0.24], [0.24, -0.24], [0.24, 0.24], [-0.24, 0.24]].map(([a, q]) => at(u + a * du, v + q * dv, 0.085))
      for (let k = 0; k < 4; k++) {
        const n = flip ? k : (k + 1) % 4,
          m = flip ? (k + 1) % 4 : k,
          q = mix(c, k === 2 ? '#cbb0ee' : k === 0 ? '#2a1a4c' : '#a98cd8', k % 2 ? 0.16 : 0.28)
        b.tri(P[m], P[n], I[n], {c: q})
        b.tri(P[m], I[n], I[m], {c: q})
      }
      for (const [p, q, r] of flip
        ? [[0, 2, 1], [0, 3, 2]]
        : [[0, 1, 2], [0, 2, 3]])
        b.tri(I[p], I[q], I[r], {c})
      if ((i + j) % 2 === 0) b.ball(0.035, ...at(u - du / 2, v - dv / 2, 0.03), {c: GOLD, gem: true})
      if (randomAt2Offset(i, j + 3) > 0.9) {
        const [x, y, z] = at(u, v, 0.1)
        b.ball(0.085, x, y, z, {c: '#ffe9b0', gem: true, glow: true, s: [0.7, 1.2, 0.7]})
      }
    }
}

function cloudRoom() {
  const b = builder(),
    busy = (z, y) => (z > 20.3 && z < 24.9 && y < 14.75) || (z > 24.8 && z < 27.8 && y < 15.2) || (z > 29.3 && z < 35.3 && y < 14.3)
  quilt(
    b,
    (u, v, w) => [-39.93 + w, v, 17.3 + (18.5 - u)],
    18.5,
    F + 0.1,
    17.55,
    (u, v) => busy(35.8 - u, v),
    true,
  ) // west wall
  quilt(
    b,
    (u, v, w) => [-39.9 + u, v, 35.79 - w],
    6.4,
    F + 0.1,
    17.45,
    (u, v) => v < F + 2.2,
  ) // north wall, behind the shelves
  quilt(b, (u, v, w) => [-31.85 - u, v, 16.13 + w], 3.1, F + 3.1, 17.2)
  quilt(b, (u, v, w) => [-26.7 - u, v, 16.18 + w], 1.8, F + 3.1, 17.2)
  // the crew shaft by the garden door: the same quilt, with a sewn moon on the side that faces the door
  quilt(b, (u, v, w) => [-35.27 - w, v, 16.15 - u], 3.2, F + 0.5, F + 5.1)
  quilt(b, (u, v, w) => [-26.38 + w, v, 12.95 + u], 3.2, F + 0.5, F + 5.1)
  quilt(b, (u, v, w) => [-35.2 + u, v, 12.8 - w], 3.5, F + 0.5, F + 5.1)
  b.at(-35.42, F + 3.1, 14.5, -PI / 2, () => {
    const n = 9,
      p = (i, r, q) => {
        const a = 0.9 + ((tau - 1.8) * i) / n
        return [r * cos(a) + q, r * sin(a), 0]
      }
    for (let i = 0; i < n; i++) {
      const A = p(i, 0.62, 0),
        B = p(i + 1, 0.62, 0),
        k = j => 0.5 + 0.12 * Math.abs((j / n) * 2 - 1) * 2,
        C = p(i + 1, k(i + 1), 0.2 - 0.4 * 0),
        D = p(i, k(i), 0.2)
      for (const z of [0]) {
        b.tri(A, B, C, {c: i % 2 ? '#ffe3a6' : '#ffd27a', glow: true})
        b.tri(A, C, D, {c: i % 2 ? '#ffe3a6' : '#ffd27a', glow: true})
        b.tri(A, C, B, {c: '#ffe3a6', glow: true})
        b.tri(A, D, C, {c: '#ffe3a6', glow: true})
      }
    }
    b.ball(0.1, 0.42, 0.2, 0, {c: '#ffd0e6', gem: true, glow: true, s: [1, 1.4, 0.5]})
  })
  for (const y of [17.6])
    b.bar([[-39.86, y, 17.3], [-39.86, y, 35.72], [-33.5, y, 35.72]], 0.05, {c: GOLD, n: 5, smooth: false})
  addTopFloorMeshes(b, 'cloud room quilts')
}
// ---- Trailhead: a carved plan of the trail, pegs with lanterns, and nest boxes whose doors open one after another.
const BOX = [[-1.62, 3.0, 0.95], [-0.72, 3.22, 0.8], [0.72, 3.25, 0.82], [1.62, 3.02, 0.95], [-1.72, 1.95, 0.72], [1.72, 1.95, 0.72]]

function trailhead() {
  const b = builder(),
    W = 2.12,
    cz = 40
  b.at(35.52, F, cz, PI / 2, () => {
    // local -z looks east, at whoever steps out of the stairs
    const n = 14
    for (let i = 0; i < n; i++) {
      const x = -W + ((i + 0.5) * 2 * W) / n,
        h = 3.1 + 0.14 * randomAt2Offset(i, 4) - 0.1 * Math.abs(x)
      let y = 0.02
      for (let k = 0; y < h; k++) {
        const e = Math.min(h, y + 0.8 + 0.9 * randomAt2Offset(i, k + 8)),
          c = ['#8a5238', '#a5683f', '#7a4636', '#96603c'][Math.floor(randomAt2Offset(i, k) * 4)]
        b.box((2 * W) / n - 0.02, e - y - 0.015, 0.05 + 0.03 * randomAt2Offset(k, i), x, (e + y) / 2, -0.04, {
          c: [mix(c, '#3a1f3c', 0.25), c],
        })
        y = e
      }
    }
    for (const s of [-1, 1]) {
      b.bar(
        [[s * 2.2, 0, -0.1], [s * 2.12, 1.5, -0.16], [s * 2.2, 2.7, -0.12], [s * 1.7, 3.45, -0.2], [s * 0.7, 3.72, -0.22], [0, 3.68, -0.2]],
        t => 0.14 - 0.05 * t,
        {c: [BARK, '#94603a'], n: 7, seg: 14},
      )
      b.bar(
        [[s * 2.35, 0, -0.12], [s * 2.24, 1, -0.24], [s * 2.02, 2.1, -0.2]],
        t => 0.07 - 0.03 * t,
        {c: BARK, n: 5, seg: 7},
      )
    }
    for (let i = 0; i < 30; i++) {
      const x = (randomAt2Offset(i, 60) - 0.5) * 4
      leafBlade(
        b,
        [x, 3.62 - 0.09 * x * x * 0.6, -0.22],
        -PI / 2 + (randomAt2Offset(i, 61) - 0.5) * 2.4,
        0.3 + 0.25 * randomAt2Offset(i, 62),
        0.12,
        GREEN[i % 4],
        -0.15,
      )
    }
    // the map: water, meadow, three ridges and the round spring, cut in steps
    const w = 1.34,
      y0 = 0.95,
      h = 1.25
    b.box(2 * w + 0.16, h + 0.16, 0.06, 0, y0 + h / 2, -0.09, {c: HONEY})
    b.box(2 * w, h, 0.03, 0, y0 + h / 2, -0.125, {c: '#1f6f78'})
    const step = (cx, cy, rx, ry, d, c, seed) => {
      const p = []
      for (let i = 0; i < 14; i++) {
        const a = (tau * i) / 14,
          k = 0.82 + 0.3 * randomAt2Offset(i, seed)
        p.push([
          Math.max(-w + 0.02, Math.min(w - 0.02, cx + rx * k * cos(a))),
          Math.max(y0 + 0.02, Math.min(y0 + h - 0.02, cy + ry * k * sin(a))),
        ])
      }
      b.slab(p, 0.035, 0, 0, -0.14 - d, {c})
    }
    step(-0.1, 1.55, 1.3, 0.58, 0, '#2f8f6a', 1)
    step(0.75, 1.68, 0.5, 0.4, 0.03, '#57b070', 2)
    step(0.85, 1.78, 0.34, 0.27, 0.06, '#8a5a3a', 3)
    step(0.88, 1.84, 0.2, 0.17, 0.09, '#d9703f', 4)
    step(-0.95, 1.8, 0.34, 0.3, 0.03, '#7d62ad', 5)
    step(-1, 1.86, 0.19, 0.17, 0.06, '#b79bff', 6)
    step(-0.7, 1.2, 0.4, 0.2, 0.03, '#f2c867', 7)
    step(0.45, 1.18, 0.42, 0.17, 0.03, '#57b070', 8)
    for (const [r, d, c] of [[0.24, 0.05, GOLD], [0.2, 0.065, '#4fd8e6'], [0.08, 0.085, '#2f5cf0']])
      b.cyl(r, 0.03, -0.02, 1.6, -0.14 - d, {c, rx: PI / 2, n: 18})
    const way = [
      [1.22, 1.05],
      [0.95, 1.3],
      [0.6, 1.42],
      [0.42, 1.75],
      [0.62, 2.05],
      [0.2, 2.08],
      [-0.35, 1.95],
      [-0.62, 1.62],
      [-0.55, 1.36],
      [-0.95, 1.14],
      [-0.4, 1.06],
      [0.15, 1.12],
    ]
    b.bar(
      way.map(([x, y]) => [x, y, -0.235]),
      0.018,
      {c: PALE, n: 5, seg: 44},
    )
    way.forEach(([x, y], i) => {
      if (i % 2) return
      b.cyl(0.022, 0.16, x, y, -0.26, {c: '#5a3340', rx: PI / 2, n: 6})
      b.lathe([[0, -0.07], [0.045, -0.03], [0.05, 0.03], [0, 0.07]], x, y - 0.02, -0.35, {n: 6, c: '#ffc86a', glow: true})
      b.ring(0.03, 0.007, x, y + 0.06, -0.35, {c: GOLD, n: 8, m: 4})
    })
    b.lathe([[0, -0.09], [0.06, 0], [0, 0.13]], 1.22, 1.1, -0.31, {n: 4, c: '#ff5a7a', glow: true}) // you are here
    // a warm fruit bowl on a shelf under the map, for the smell line
    b.chamfer(1.5, 0.06, 0.26, 0, 0.78, -0.2, {c: [BARK, HONEY], r: 0.015})
    for (const x of [-0.6, 0.6])
      b.bar([[x, 0.76, -0.28], [x, 0.52, -0.09]], 0.022, {c: GOLD, n: 5, seg: 2})
    b.lathe([[0.06, 0], [0.15, 0.05], [0.19, 0.12], [0.17, 0.125]], -0.52, 0.81, -0.21, {n: 12, c: ['#2f9c93', '#8fe0d8']})
    for (let i = 0; i < 5; i++)
      b.ball(0.062, -0.52 + 0.09 * cos(i * 1.26), 0.94 + 0.02 * (i % 2), -0.21 + 0.08 * sin(i * 1.26), {
        c: ['#ff9a4a', '#ff6f7a', '#ffd05a'][i % 3],
        glow: i === 1,
        detail: 1,
      })
    for (let i = 0; i < BOX.length; i++) {
      const [x, y, s] = BOX[i],
        c = ['#d9663f', '#2f9c93', '#e0a53a', '#8a5cc0', '#c9547f', '#4f8fcf'][i]
      b.chamfer(0.56 * s, 0.6 * s, 0.34 * s, x, y, -0.24, {c: [mix(c, '#3a1a30', 0.3), c], r: 0.03})
      for (const q of [-1, 1])
        b.slab([[0, 0.5 * s], [q * 0.42 * s, 0.2 * s], [q * 0.42 * s, 0.27 * s], [0, 0.6 * s]], 0.42 * s, x, y, -0.25, {c: BARK})
      b.slab([[-0.28 * s, 0.29 * s], [0.28 * s, 0.29 * s], [0, 0.5 * s]], 0.32 * s, x, y, -0.24, {c: mix(c, '#fff2c0', 0.25)})
      b.cyl(0.17 * s, 0.02, x, y, -0.24 - 0.17 * s, {c: '#1a1024', rx: PI / 2, n: 14})
      b.ring(0.18 * s, 0.03 * s, x, y, -0.24 - 0.175 * s, {c: PALE, n: 14, m: 5})
      b.ball(0.11 * s, x, y - 0.02 * s, -0.25 - 0.17 * s, {
        c: ['#ff9ec4', '#8fe0d8', '#ffc46a', '#b9a2ff'][i % 4],
        detail: 1,
        s: [1, 0.95, 0.5],
      })
      for (const q of [-1, 1]) b.ball(0.034 * s, x + q * 0.045 * s, y + 0.01 * s, -0.29 - 0.17 * s, {c: '#fffbe8', glow: true, detail: 1})
      b.cyl(0.016, 0.16 * s, x, y - 0.23 * s, -0.3 - 0.17 * s, {c: BARK, rx: PI / 2, n: 5})
    }
  })
  addTopFloorMeshes(b, 'trailhead')
  ctx.group('trail2')
  ctx.sign('Mudberry Trail', 35.92, F + 2.4, cz, 1.7, 0.2, '#3a2030', PI / 2, '#ffe3a6')
  ctx.sign('Warm fruit. Breathe in.', 35.86, F + 0.66, cz + 0.02, 1.1, 0.1, '#3a2030', PI / 2, '#ffd98c')
  // six round doors on brass hinges; each opens for a few seconds, one every ten
  const g = new T.CylinderGeometry(0.185, 0.185, 0.03, 14)
  g.rotateX(PI / 2)
  g.translate(0.185, 0, 0)
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({color: '#ffffff', roughness: 0.6, flatShading: true}), BOX.length),
    M = new T.Matrix4(),
    R = new T.Matrix4(),
    S = new T.Matrix4()
  m.name = 'nest doors'
  m.userData.moving = true
  m.frustumCulled = false
  ctx.group('trail2').add(m)
  const base = new T.Matrix4().makeRotationY(PI / 2).setPosition(V(35.52, F, cz))
  BOX.forEach((_, i) => m.setColorAt(i, new T.Color(['#ffb05a', '#8fe0d8', '#ffd98c', '#c9b0ff', '#ff9ec4', '#a5d0ff'][i])))
  const pose = t => {
    BOX.forEach(([x, y, s], i) => {
      const u = (((t - i * 10 + 22) % 60) + 60) % 60,
        k = ease01(u / 1.1) * (1 - ease01((u - 6) / 1.3))
      M.copy(base).multiply(S.makeTranslation(x - 0.185 * s, y, 0.27 + 0.18 * s)).multiply(R.makeRotationY(-2.1 * k))
        .scale(new T.Vector3(s, s, s))
      m.setMatrixAt(i, M)
    })
    m.instanceMatrix.needsUpdate = true
  }
  pose(0)
  every(pose)
}

// ---- Platform: flap board on the left of the arch, three carved travel posters on the right, bags on a rack over the lean rail.
function platform() {
  const b = builder()
  b.at(-1.95, F, 52.0, PI, () => {
    // faces north, to the trains
    b.chamfer(2.3, 1.36, 0.14, 0, 2.42, -0.08, {c: ['#241a3c', '#3c2c5c'], r: 0.03})
    b.box(2.36, 0.05, 0.2, 0, 3.12, -0.09, {c: GOLD})
    b.box(2.36, 0.05, 0.2, 0, 1.72, -0.09, {c: GOLD})
    for (let r = 0; r < 4; r++) {
      const y = 2.72 - r * 0.26,
        c = ['#ff9a4a', '#8fe0d8', '#ff8fb0', '#b9a2ff'][r]
      b.ball(0.075, -1.0, y, -0.17, {c, gem: true, glow: true, s: [1, 1.2, 0.4]})
      for (let k = 0; k < 11; k++) {
        if (k === 7) continue
        const x = -0.8 + k * 0.17
        b.box(0.15, 0.094, 0.03, x, y + 0.05, -0.16, {c: '#17122a'})
        b.box(0.15, 0.094, 0.034, x, y - 0.05, -0.16, {c: '#1f1838'})
        const q = Math.floor(randomAt2Offset(r, k) * 5),
          C = k > 7 ? '#ffd98c' : '#f4ecd8'
        if (q !== 1) b.box(0.075, 0.014, 0.006, x, y + 0.055, -0.181, {c: C, glow: true})
        if (q !== 2) b.box(0.014, 0.075, 0.006, x - 0.032, y + (q % 2 ? 0.03 : -0.03), -0.181, {c: C, glow: true})
        if (q !== 3) b.box(0.075, 0.014, 0.006, x, y - 0.055, -0.181, {c: C, glow: true})
        if (q !== 0) b.box(0.014, 0.075, 0.006, x + 0.032, y - (q % 2 ? 0.03 : -0.03), -0.181, {c: C, glow: true})
      }
    }
  })
  const SKY = [['#2a2a78', '#8a4aa8', '#ff9a6a'], ['#15395f', '#2f8fa0', '#ffd98c'], ['#4a1f5c', '#c0507f', '#ffc27a']]
  for (let p = 0; p < 3; p++)
    b.at(1.12 + p * 0.88, F, 52.0, PI, () => {
      const w = 0.74,
        h = 1.26,
        y0 = 1.76
      b.chamfer(w + 0.1, h + 0.1, 0.07, 0, y0 + h / 2, -0.04, {c: ['#8d5a2b', GOLD], r: 0.02})
      for (let i = 0; i < 9; i++) {
        const u = i / 8
        b.box(w, h / 9 + 0.004, 0.02, 0, y0 + (h * (i + 0.5)) / 9, -0.08, {
          c: u < 0.5 ? mix(SKY[p][2], SKY[p][1], u * 2) : mix(SKY[p][1], SKY[p][0], u * 2 - 1),
        })
      }
      const hill = (a, c, z, s) => {
        const q = [[w / 2, y0]]
        for (let i = 8; i >= 0; i--) q.push([w * (i / 8 - 0.5), y0 + a * (1 + 0.35 * sin(i * 1.3 + s))])
        q.push([-w / 2, y0])
        b.slab(q, 0.03, 0, 0, z, {c})
      }
      hill(0.42, mix(SKY[p][1], '#20103c', 0.35), -0.1, p)
      hill(0.26, mix(SKY[p][0], '#0f0a24', 0.3), -0.125, p + 2)
      if (p === 0) {
        b.ring(0.17, 0.02, 0.02, y0 + 0.86, -0.12, {c: PALE, n: 20, glow: true})
        for (let i = 0; i < 8; i++) {
          const a = (tau * i) / 8
          b.ball(0.03, 0.02 + 0.17 * cos(a), y0 + 0.86 + 0.17 * sin(a), -0.13, {c: '#ff8fb0', glow: true, detail: 0})
        }
        for (const s of [-1, 1])
          b.bar([[0.02, y0 + 0.86, -0.12], [0.02 + s * 0.13, y0 + 0.4, -0.12]], 0.014, {c: PALE, n: 4, seg: 1})
      }
      if (p === 1) {
        b.ball(0.12, -0.14, y0 + 0.95, -0.11, {c: '#fff0c0', glow: true, detail: 1, s: [1, 1, 0.2]})
        b.slab([[-0.22, 0.0], [0.22, 0.0], [0.3, 0.12], [-0.3, 0.12]], 0.05, 0.02, y0 + 0.36, -0.15, {c: '#d9663f'})
        b.tri([0.0, y0 + 0.52, -0.16], [0.0, y0 + 0.92, -0.16], [0.24, y0 + 0.54, -0.16], {c: '#fff2d8'})
        b.tri([0.0, y0 + 0.52, -0.16], [0.24, y0 + 0.54, -0.16], [0.0, y0 + 0.92, -0.16], {c: '#fff2d8'})
      }
      if (p === 2) {
        b.slab([[-0.24, 0], [0.24, 0], [0.07, 0.5], [-0.07, 0.5]], 0.05, 0, y0 + 0.22, -0.13, {c: ['#5a2040', '#b0482f']})
        for (let i = 0; i < 5; i++)
          b.ball(0.05 + 0.014 * i, 0.05 * sin(i * 2), y0 + 0.78 + i * 0.085, -0.13, {
            c: i < 2 ? '#ffd05a' : '#ffb0a0',
            glow: true,
            detail: 0,
            s: [1, 1, 0.4],
          })
      }
      for (const s of [-1, 1])
        b.lathe([[0.03, 0], [0.06, -0.05], [0.05, -0.06]], s * 0.26, y0 + h + 0.17, -0.13, {n: 7, c: GOLD})
    })
  // rack with bags, high over the board and posters
  b.at(0, F, 52.0, PI, () => {
    for (const [x0, x1] of [[-3.05, -0.75], [0.75, 3.1]]) {
      for (const d of [0.1, 0.2, 0.3])
        b.bar([[x0, 3.32, -d], [x1, 3.32, -d]], 0.016, {c: GOLD, n: 5, seg: 1})
      for (let i = 0; i < 3; i++) {
        const x = lerp(x0 + 0.15, x1 - 0.15, i / 2)
        b.bar([[x, 3.05, -0.02], [x, 3.3, -0.3], [x, 3.4, -0.33]], 0.02, {c: '#8d5a2b', n: 5, smooth: false})
      }
      b.box(x1 - x0 - 0.2, 0.045, 0.05, (x0 + x1) / 2, 3.24, -0.24, {c: '#ffdf9a', glow: true})
      b.box(x1 - x0 - 0.1, 0.05, 0.09, (x0 + x1) / 2, 3.28, -0.25, {c: GOLD})
      for (let i = 0; i < 5; i++) {
        const x = lerp(x0 + 0.28, x1 - 0.28, i / 4),
          c = ['#d9663f', '#2f9c93', '#8a5cc0', '#e0a53a', '#c9547f'][(i + (x0 > 0 ? 2 : 0)) % 5],
          h = 0.2 + 0.1 * randomAt2Offset(i, x1)
        if (i % 3 === 1) b.cyl(0.13, 0.36, x, 3.47, -0.2, {c: [mix(c, '#201030', 0.3), c], rz: PI / 2, n: 9})
        else b.chamfer(0.36, h, 0.24, x, 3.34 + h / 2, -0.2, {c: [mix(c, '#201030', 0.3), c], r: 0.03})
        b.bar(
          [[x - 0.07, 3.34 + h, -0.2], [x - 0.05, 3.42 + h, -0.2], [x + 0.05, 3.42 + h, -0.2], [x + 0.07, 3.34 + h, -0.2]],
          0.012,
          {c: PALE, n: 4, smooth: false},
        )
      }
    }
  })
  addTopFloorMeshes(b, 'platform wall')
  ctx.group('trail2')
  ctx.sign('Next departures', 1.95 - 3.9, F + 3.0, 52.2, 1.5, 0.16, '#241a3c', PI, '#ffd98c')
}

// ---- Night niche: under the pipes the wall steps back into a small sky with a ringed world, threads of stars and a comet.
function niche() {
  const b = builder(),
    z = 36.09,
    x0 = -39.2,
    x1 = -34.1,
    n = 26,
    W = x1 - x0,
    cx = (x0 + x1) / 2,
    edge = u => F + 4.52 - (1 + 1.45 * Math.pow(Math.abs(2 * u - 1), 1.3) + 0.14 * cos(u * tau * 2.5))
  for (let j = 0; j < 5; j++) {
    const k = 1 - j * 0.13,
      l = 1 - (j + 1) * 0.13,
      C = ['#6a4fc0', '#4a37a0', '#32267e', '#201a5c', '#140f3e'][j],
      d = 0.13 - 0.026 * j,
      bot = F + 2.02
    for (let i = 0; i < n; i++) {
      const P = (q, u) => {
          const x = cx + (u - 0.5) * W * q,
            y = bot + (edge(u) - bot) * q
          return [x, Math.max(bot, y), z + d]
        },
        u = i / n,
        v = (i + 1) / n,
        A = P(k, u),
        B = P(k, v),
        D = P(l, v),
        E = P(l, u)
      b.tri(A, B, D, {c: C})
      b.tri(A, D, E, {c: C})
      b.tri(A, D, B, {c: C})
      b.tri(A, E, D, {c: C})
      b.tri(E, D, [D[0], D[1], D[2] - 0.026], {c: PALE})
      b.tri(E, [D[0], D[1], D[2] - 0.026], D, {c: PALE})
    }
  }
  for (let i = 0; i < 54; i++) {
    const u = 0.2 + 0.6 * randomAt2Offset(i, 1),
      top = F + 2.02 + (edge(u) - F - 2.02) * 0.62,
      y = lerp(F + 2.08, top, randomAt2Offset(i, 2))
    b.ball(0.012 + 0.022 * randomAt2Offset(i, 3) * randomAt2Offset(i, 4), lerp(x0, x1, u), y, z + 0.045, {
      c: ['#fff4cf', '#9ff4ff', '#ffc2e0'][i % 3],
      glow: true,
      gem: true,
    })
  }
  b.ball(0.2, cx + 0.12, F + 2.62, z + 0.07, {c: ['#ff8f5c', '#ffd98c'], detail: 2, s: [1, 1, 0.45]})
  b.bar(
    Array.from({length: 21}, (_, i) => {
      const a = (tau * i) / 20
      return [cx + 0.12 + 0.36 * cos(a), F + 2.62 + 0.1 * sin(a) + 0.1 * cos(a), z + 0.1 + 0.05 * sin(a)]
    }),
    0.014,
    {c: '#c9f4ff', glow: true, n: 4, seg: 40},
  )
  b.ball(0.07, cx - 0.75, F + 2.42, z + 0.06, {c: '#8fe9ff', glow: true, detail: 1, s: [1, 1, 0.5]})
  b.bar(
    [[cx + 0.62, F + 2.36, z + 0.06], [cx + 0.95, F + 2.5, z + 0.06], [cx + 1.25, F + 2.56, z + 0.06]],
    t => 0.022 * (1 - t) + 0.002,
    {c: '#fff0c0', glow: true, n: 4, seg: 6},
  )
  // quilted skirt under the pipes and on the back of the shelves, and a stage wall of three curtained arches toward the stairs
  quilt(b, (u, v, w) => [-34.05 - u, v, 36.1 + w], 5.2, F + 0.12, F + 1.86)
  quilt(b, (u, v, w) => [-27.1 - u, v, 35.72 + w], 6.4, F + 0.12, F + 2.05)
  quilt(
    b,
    (u, v, w) => [-39.86 + w, v, 42.95 - u],
    6.8,
    F + 3.35,
    17.45,
    () => false,
    true,
  )
  for (const y of [F + 0.16, F + 3.28]) b.box(0.1, 0.08, 6.8, -39.82, y, 39.55, {c: GOLD})
  for (let k = 0; k < 3; k++)
    b.at(-39.88, F + 0.2, 37.3 + k * 2.25, PI / 2, () => {
      const w = 1.02,
        m = 12,
        top = x => 2.1 + 0.75 * Math.sqrt(Math.max(0, 1 - (x / w) ** 2)),
        C = ['#8a2f6e', '#6a2460', '#a03f7c']
      for (let i = 0; i < m; i++) {
        const x0 = lerp(-w, w, i / m),
          x1 = lerp(-w, w, (i + 1) / m),
          d = j => (j % 2 ? -0.17 : -0.06),
          A = [x0, 0, d(i)],
          B = [x1, 0, d(i + 1)],
          D = [x1, top(x1), -0.05],
          E = [x0, top(x0), -0.05],
          s = i < m / 2 ? 1 : -1,
          g = y => y
        const c = mix(C[i % 3], '#ff9ad0', i % 2 ? 0.18 : 0)
        b.tri(A, B, D, {c})
        b.tri(A, D, E, {c})
      }
      b.bar(
        [
          [-w, 0, -0.12],
          ...Array.from({length: 9}, (_, i) => {
            const x = -w * cos((PI * i) / 8)
            return [x, top(x), -0.12]
          }),
          [w, 0, -0.12],
        ],
        0.045,
        {c: GOLD, n: 4, smooth: false},
      )
      b.lathe([[0, -0.2], [0.09, -0.06], [0.07, 0.08], [0, 0.12]], 0, 2.5, -0.26, {n: 6, c: ['#ff9ad8', '#fff2d8'], glow: true})
      for (const s of [-1, 1]) b.ball(0.07, s * w * 0.62, 1.25, -0.17, {c: GOLD, gem: true})
    })
  // three stoppered jars of first rain on a small shelf
  b.chamfer(0.95, 0.05, 0.22, -38.75, F + 0.92, 36.2, {c: ['#8d5a2b', GOLD], r: 0.012})
  for (let i = 0; i < 3; i++) {
    const x = -39.05 + i * 0.3
    b.lathe([[0.07, 0], [0.09, 0.06], [0.08, 0.16], [0.035, 0.2], [0.04, 0.24]], x, F + 0.95, 36.2, {n: 9, c: ['#2f6fc0', '#bfeaff']})
    b.ball(0.035, x, F + 1.22, 36.2, {c: GOLD, gem: true})
    b.ball(0.03, x, F + 1.04, 36.28, {c: '#dffcff', glow: true, detail: 0, s: [0.7, 1.4, 0.5]})
  }
  addTopFloorMeshes(b, 'night niche')
  ctx.group('trail2')
  ctx.sign('First rain. Lift a lid.', -38.75, F + 0.8, 36.32, 0.92, 0.1, '#1c1446', PI, '#bfeaff')
}

// ---- The back of the Paper Lane map: a folded landscape, so the walk meets a picture from either side.
function mapBack() {
  const b = builder()
  b.at(19.4, F, 8.235, 0, () => {
    const w = 0.68,
      y0 = 1.0,
      h = 0.94
    b.box(2 * w, h, 0.02, 0, y0 + h / 2, -0.012, {c: '#24306c'})
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 8; i++) {
        const x = -w + ((i + 0.5) * w) / 4,
          y = y0 + 0.42 - j * 0.12 + 0.09 * sin(i * 2.1 + j * 2),
          c = [['#5a6fc0', '#8fa5e0'], ['#c9547f', '#ff9ab0'], ['#e8583c', '#ff9a6a']][j]
        b.tri([x - w / 8, y0, -0.03 - j * 0.02], [x, y, -0.055 - j * 0.02], [x, y0, -0.055 - j * 0.02], {c: c[0]})
        b.tri([x, y0, -0.055 - j * 0.02], [x, y, -0.055 - j * 0.02], [x + w / 8, y0, -0.03 - j * 0.02], {c: c[1]})
        b.tri([x - w / 8, y0, -0.03 - j * 0.02], [x, y0, -0.055 - j * 0.02], [x, y, -0.055 - j * 0.02], {c: c[0]})
        b.tri([x, y0, -0.055 - j * 0.02], [x + w / 8, y0, -0.03 - j * 0.02], [x, y, -0.055 - j * 0.02], {c: c[1]})
      }
    b.ball(0.1, 0.42, y0 + 0.76, -0.03, {c: '#ffe3a6', glow: true, detail: 1, s: [1, 1, 0.25]})
    for (let i = 0; i < 4; i++) {
      const x = -0.45 + i * 0.24,
        y = y0 + 0.62 + 0.09 * sin(i * 2)
      for (const s of [-1, 1])
        for (const f of [[0, 1, 2], [0, 2, 1]]) {
          const P = [[x, y, -0.06], [x + s * 0.12, y + 0.07, -0.035], [x + s * 0.03, y - 0.05, -0.05]]
          b.tri(P[f[0]], P[f[1]], P[f[2]], {c: s > 0 ? '#fff6e0' : '#d8c8b0'})
        }
    }
  })
  addTopFloorMeshes(b, 'map back')
  ctx.group('trail2')
  ctx.sign('Baked paper, folded warm', 19.4, F + 1.98, 8.2, 1.3, 0.09, '#f7ead0', 0, '#a8364f')
}

// ---- The ring floor is rubbed pale where people lean on the rail, with a few dropped ticket stubs and wishing coins.
function worn() {
  for (const l of [0, 1, 2]) {
    const b = builder(),
      y = l * 6 + 0.112
    for (let i = 0; i < 17; i++) {
      const a = (tau * (i + 0.5 * randomAt2Offset(i, l))) / 17
      if (l === 0 && sin(a) < -0.85) continue
      for (let k = 0; k < 6; k++) {
        const q = a + (randomAt2Offset(k, i) - 0.5) * 0.11,
          r = 14.98 + 0.42 * randomAt2Offset(i, k + 9) * randomAt2Offset(k, i + 4),
          L = 0.05 + 0.08 * randomAt2Offset(k, i + 20),
          w = 0.009 + 0.01 * randomAt2Offset(i, k),
          t = q + PI / 2 + (randomAt2Offset(i, k + 2) - 0.5) * 0.9,
          c = cos(t),
          d = sin(t),
          P = [[-L, -w], [L, -w], [L, w], [-L, w]].map(([u, v]) => [r * cos(q) + u * c - v * d, y, 28 + r * sin(q) + u * d + v * c]),
          o = {c: mix('#5a4a86', '#a493c4', 0.2 + 0.5 * randomAt2Offset(k, i + 7))}
        b.tri(P[0], P[2], P[1], o)
        b.tri(P[0], P[3], P[2], o)
        b.tri(P[0], P[1], P[2], o)
        b.tri(P[0], P[2], P[3], o)
      }
      if (i % 3 === 0) {
        const q = a + 0.05,
          r = 15.35
        b.cyl(0.026, 0.008, r * cos(q), y + 0.005, 28 + r * sin(q), {c: '#ffd98c', n: 9})
      }
      if (i % 4 === 1) {
        const q = a - 0.06,
          r = 15.2
        b.box(0.1, 0.004, 0.05, r * cos(q), y + 0.003, 28 + r * sin(q), {c: ['#ff9a6a', '#f7ead0', '#8fd6d0'][i % 3], ry: q * 3})
      }
    }
    addTopFloorMeshes(b, 'worn floor', String(l))
  }
}

export function buildWallScenes() {
  cloudRoom()
  trailhead()
  platform()
  niche()
  mapBack()
  worn()
}
