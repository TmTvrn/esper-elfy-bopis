// Orchard Trail, the outdoor land of the Attic: a rock gate, the stone giant that holds a small mountain, a cooled lava path,
// the camp under Twinmoon Ridge and the lookout over the train. Plan coordinates, floor at 12.08.
import {ctx} from '../../core/scene-context.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import * as T from 'three'
import {mass, shard, RIDGE, BASALT} from '../../core/rock-geometry.mjs'
import {addTopFloorMeshes, addTrailRocks} from '../../building/top-floor-groups.mjs'
import {grassTuft, addFlower, hangingVine, TRAIL_GREENS} from '../../props/small-plants.mjs'
import {Gem} from '../../building/spring/crystal.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {ramp} from '../../core/colors.mjs'
import {smoothPoints, lerp} from '../../core/curves.mjs'
import {leafBlade, bell} from '../../building/spring/plants.mjs'
import {buildSculptedGiant, clearingStone} from './trail-giant-sculpt.mjs'
const F = 12.08,
  GOLD = '#e8ae48',
  BARK = '#7a5238'

// ---- the giant --------------------------------------------------------------------------------------------------------
function giant() {
  const g = new Gem(),
    b = builder(),
    ang = -0.62 // looks south-west, to the gate and the lifts
  g.at(28.8, F, 30.6, ang, () => b.at(28.8, F, 30.6, ang, () => buildSculptedGiant(g, b)))
  // foot of the clearing: boulders, grass and flowers that hide the join with the floor
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24 + 0.1,
      r = 2.25 + 0.2 * randomAt2Offset(i, 3),
      x = 28.8 + r * cos(a),
      z = 30.6 + r * 1.02 * sin(a)
    if (randomAt2Offset(i, 9) > 0.45)
      clearingStone(g, x, F + 0.12, z, 0.24 + 0.15 * randomAt2Offset(i), 0.22 + 0.1 * randomAt2Offset(i, 2), 0.24, i + 200)
    else grassTuft(b, x, F, z, 1.1, i)
    if (i % 3 === 0) addFlower(b, x + 0.1, F + 0.08, z, 1.35, '#ff9ac8')
  }
  addTrailRocks(g, 'giant')
  addTopFloorMeshes(b, 'giant dressing')
}

// ---- the gate ---------------------------------------------------------------------------------------------------------
function ridgeGate() {
  const g = new Gem(),
    b = builder(),
    z = 14.2
  // each leg is three tall leaning boulders with smaller ones wedged between, the lintel five long ones
  for (const s of [-1, 1]) {
    const X = s < 0 ? 14.95 : 20.08
    for (const [dx, y, dz, w, h, d, l, k] of [
      [0.1, 0.8, 0, 0.72, 1.05, 0.95, 0.1, 1],
      [-0.08, 2.2, 0.12, 0.6, 1.1, 0.8, -0.16, 2],
      [0.02, 3.5, -0.08, 0.62, 0.95, 0.82, -0.3, 3],
      [-0.3, 1.5, -0.55, 0.36, 0.5, 0.4, 0.4, 4],
      [0.3, 0.35, -0.7, 0.4, 0.42, 0.4, 0, 5],
      [-0.32, 0.4, 0.7, 0.42, 0.5, 0.4, 0.2, 6],
      [0.26, 2.9, -0.5, 0.3, 0.45, 0.34, -0.5, 7],
    ])
      mass(g, [X + s * dx, F + y, z + dz], [w, h, d], {
        seed: k * 5 + s * 2 + 11,
        detail: k < 4 ? 3 : 2,
        pal: RIDGE,
        band: 0.42,
        dip: 0.35 * s,
        step: 0.045,
        rough: 0.1,
        square: 0.72,
        turn: k * 0.8,
        lean: s * l,
        lift: 0.17,
      })
  }
  for (const [u, w, h, l] of [
    [0.08, 0.95, 0.62, 0.75],
    [0.3, 0.95, 0.6, 0.4],
    [0.52, 0.9, 0.66, 0],
    [0.72, 0.95, 0.58, -0.4],
    [0.93, 0.95, 0.62, -0.75],
  ])
    mass(g, [lerp(15.1, 19.95, u), F + 4.1 + 0.8 * sin(PI * u), z + 0.1 * sin(u * 20)], [w, h, 0.84], {
      seed: (u * 90) | 0,
      detail: 3,
      pal: RIDGE,
      band: 0.4,
      dip: 0.2,
      step: 0.045,
      rough: 0.1,
      square: 0.74,
      lean: l,
      lift: 0.17,
    })
  for (const [x, h, w] of [[14.9, 1.25, 0.7], [16.1, 1.7, 0.8], [17.5, 2.15, 1], [18.7, 1.55, 0.8], [20.1, 1.1, 0.6]]) {
    const y = F + 4.4 + 0.55 * sin((PI * (x - 14.9)) / 5.3)
    shard(g, [x, y, z], [x + 0.35, y + 0.1 + h, z + 0.15], w, 0.7, {pal: RIDGE, seed: (x * 9) | 0})
  }
  // crystals in the seams, moss on top, vines and one seed lantern on a chain
  for (let i = 0; i < 9; i++) {
    const s = i % 2 ? 1 : -1,
      x = s < 0 ? 15.35 + 0.1 * randomAt2Offset(i) : 19.7 - 0.1 * randomAt2Offset(i)
    b.ball(0.1 + 0.06 * randomAt2Offset(i, 2), x, F + 0.5 + i * 0.4, z - 0.8, {
      c: ['#ff9ae0', '#7ff0ff', '#c99bff'][i % 3],
      gem: true,
      glow: true,
      s: [0.6, 1.8, 0.6],
      rz: s * 0.5,
    })
  }
  for (let i = 0; i < 20; i++) {
    const u = i / 19,
      x = lerp(14.8, 20.3, u),
      y = F + 4.75 + 0.85 * sin(PI * u)
    b.ball(0.24 + 0.1 * randomAt2Offset(i), x, y, z - 0.35 + 0.7 * randomAt2Offset(i, 4), {
      c: TRAIL_GREENS[i % 4],
      s: [1.3, 0.55, 1.2],
      detail: 0,
    })
    if (i % 2) addFlower(b, x, y + 0.1, z - 0.4, 1.5, i % 4 === 1 ? '#ff9ac8' : '#ffffff')
  }
  for (let i = 0; i < 13; i++) {
    const u = (i + 0.5) / 13
    hangingVine(
      b,
      lerp(15.4, 19.6, u),
      F + 3.85 + 0.7 * sin(PI * u),
      z - 0.75 + 0.1 * randomAt2Offset(i),
      0.35 + 0.9 * randomAt2Offset(i, 7) * (Math.abs(u - 0.5) * 1.5 + 0.25),
      i,
    )
  }
  b.bar([[17.45, F + 4.5, z - 0.3], [17.45, F + 4, z - 0.3]], 0.014, {c: GOLD, n: 4, seg: 2})
  b.lathe(
    [[0, -0.3], [0.17, -0.12], [0.2, 0.08], [0.1, 0.26], [0, 0.3]],
    17.45,
    F + 3.75,
    z - 0.3,
    {n: 6, c: ['#ffb24a', '#fff2c0'], glow: true},
  )
  b.ring(0.2, 0.02, 17.45, F + 3.8, z - 0.3, {c: GOLD, rx: PI / 2, n: 6})
  for (const x of [14.9, 20.2]) {
    grassTuft(b, x, F, z - 1.05, 1.4, (x * 3) | 0)
    grassTuft(b, x, F, z + 1.05, 1.4, (x * 5) | 0)
  }
  addTrailRocks(g, 'ridge gate')
  addTopFloorMeshes(b, 'gate dressing')
}

// ---- cooled lava runs flush in the paving from the peak past the giant to the Lava Cube ----------------------------------
function lavaPath() {
  const g = new Gem(),
    n = 40,
    spine = smoothPoints(
      [[29, 17], [27.2, 19.2], [25.7, 21.6], [25.3, 24.4], [25.4, 27.6], [25.2, 31], [23.2, 32.6], [20.9, 33.8]].map(([x, z]) => [x, 0, z]),
      n,
    ),
    lava = new T.MeshBasicMaterial({vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2})
  for (let i = 0; i < n; i++) {
    const [ax, , az] = spine[i],
      [bx, , bz] = spine[i + 1],
      L = Math.hypot(bx - ax, bz - az),
      dx = (bx - ax) / L,
      dz = (bz - az) / L,
      w = 0.72 + 0.16 * sin(i * 0.9)
    const q = (u, v, y) => [ax + dx * u * L - dz * v, F + y, az + dz * u * L + dx * v],
      c = ramp(['#ff5a1c', '#ff8a24', '#ffc14a'], randomAt2Offset(i) * 0.8 + 0.1)
    g.quad(q(0, -w, 0.004), q(0, w, 0.004), q(1.02, w, 0.004), q(1.02, -w, 0.004), () => c)
    // worn plates of basalt with lit joints between them
    for (let k = 0; k < 3; k++) {
      const v0 = lerp(-w - 0.1, w + 0.1, k / 3) + 0.035,
        v1 = lerp(-w - 0.1, w + 0.1, (k + 1) / 3) - 0.035,
        j = e => (randomAt2Offset(i * 5 + k, e) - 0.5) * 0.05
      const c0 = ramp(BASALT, 0.2 + 0.5 * randomAt2Offset(i, k)),
        P = [
          [0.03, v0 + j(1)],
          [0.5, v0 - 0.02],
          [0.97, v0 + j(2)],
          [0.99, (v0 + v1) / 2],
          [0.96, v1],
          [0.5, v1 + 0.02],
          [0.04, v1 + j(3)],
          [0.01, (v0 + v1) / 2],
        ].map(([u, v]) => q(u, v, 0.009)),
        m = q(0.5, (v0 + v1) / 2, 0.011)
      for (let e = 0; e < 8; e++) g.tri(P[(e + 1) % 8], P[e], m, (nn, p, h) => c0.clone().multiplyScalar(0.85 + 0.35 * h))
    }
  }
  lava.side = T.DoubleSide
  ctx.group('trail2').add(g.mesh(lava, 'lava path'))
}

// ---- the camp and the lookout -------------------------------------------------------------------------------------------
function camp() {
  const b = builder(),
    g = new Gem()
  // canvas roof on poles over the pack rack, dyed in bands, with a scalloped edge and lamps
  b.at(34.2, F, 25, 0, () => {
    const W = 2.05,
      D = 1.75,
      H = 2.75,
      ridge = 3.75,
      cols = ['#e0683c', '#f6c766', '#1f8f86', '#f7e3b8']
    for (const s of [-1, 1])
      for (const q of [-1, 1]) {
        b.bar([[s * W, 0, q * D], [s * W * 0.96, H, q * D * 0.96]], 0.06, {c: BARK, n: 6, seg: 2})
        b.ball(0.1, s * W * 0.96, H + 0.06, q * D * 0.96, {c: GOLD})
        b.bar([[s * W * 0.96, H, q * D * 0.96], [s * (W + 0.35), 0.02, q * (D + 0.3)]], 0.014, {c: '#e9d3a6', n: 4, seg: 2})
      }
    for (const s of [-1, 1])
      for (let i = 0; i < 8; i++) {
        const z0 = lerp(-D - 0.15, D + 0.15, i / 8),
          z1 = lerp(-D - 0.15, D + 0.15, (i + 1) / 8),
          c = cols[i % 4],
          P = u => [s * (W + 0.2) * u, lerp(ridge, H - 0.05, u) - 0.22 * sin(PI * u)]
        for (let k = 0; k < 4; k++) {
          const [x0, y0] = P(k / 4),
            [x1, y1] = P((k + 1) / 4),
            f = [[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]]
          for (const t of [[0, 1, 2], [0, 2, 3], [0, 2, 1], [0, 3, 2]])
            b.tri(f[t[0]], f[t[1]], f[t[2]], {c: mix(c, '#3a1a30', 0.05 * k)})
        }
        const [x, y] = P(1),
          f = [[x, y, z0], [x, y, z1], [x + 0.02 * s, y - 0.26, (z0 + z1) / 2]]
        b.tri(...f, {c})
        b.tri(f[0], f[2], f[1], {c})
      }
    b.bar([[0, ridge + 0.03, -D - 0.35], [0, ridge + 0.03, D + 0.35]], 0.05, {c: BARK, n: 6, seg: 2})
    for (const q of [-1, 1]) {
      b.ball(0.12, 0, ridge + 0.03, q * (D + 0.38), {c: GOLD, gem: true})
      b.bar([[0, ridge - 0.05, q * (D + 0.2)], [0, ridge - 0.55, q * (D + 0.2)]], 0.012, {c: GOLD, n: 4, seg: 2})
      b.lathe(
        [[0, -0.18], [0.13, -0.06], [0.15, 0.08], [0, 0.2]],
        0,
        ridge - 0.7,
        q * (D + 0.2),
        {n: 6, c: ['#ffb24a', '#fff2c0'], glow: true},
      )
    }
  })
  // fire ring with a kettle
  const X = 33.6,
    Z = 21.9,
    R = 0.5
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9
    mass(g, [X + R * cos(a), F + 0.1, Z + R * sin(a)], [0.17, 0.14, 0.15], {seed: 300 + i, detail: 1, pal: RIDGE})
  }
  for (let i = 0; i < 4; i++) b.cyl(0.06, 0.7, X, F + 0.12 + 0.04 * i, Z, {c: BARK, rz: PI / 2, ry: (i * PI) / 4, n: 6})
  for (let i = 0; i < 7; i++) {
    const a = (tau * i) / 7,
      r = i ? 0.13 : 0
    b.lathe(
      [[0.11, 0], [0.13, 0.12], [0.05, 0.34], [0, 0.5 - 0.12 * (i > 0)]],
      X + r * cos(a),
      F + 0.15,
      Z + r * sin(a),
      {n: 6, c: ['#ff6a1c', i ? '#ffc04a' : '#fff2b0'], glow: true},
    )
  }
  for (let s = 0; s < 3; s++) {
    const a = (tau * s) / 3 + 0.4
    b.bar([[X + 0.62 * cos(a), F, Z + 0.62 * sin(a)], [X, F + 1.45, Z]], 0.03, {c: BARK, n: 5, seg: 2})
  }
  b.bar([[X, F + 1.42, Z], [X, F + 0.95, Z]], 0.01, {c: GOLD, n: 4, seg: 2})
  b.lathe([[0, 0], [0.2, 0.03], [0.24, 0.16], [0.16, 0.3], [0.05, 0.34], [0, 0.38]], X, F + 0.6, Z, {n: 9, c: ['#14555c', '#3cb6b0']})
  b.bar([[X + 0.2, F + 0.72, Z], [X + 0.34, F + 0.82, Z], [X + 0.36, F + 0.9, Z]], 0.03, {c: '#3cb6b0', n: 5, seg: 4})
  // lookout: a timber floor, two brass scopes and a shade of leaves
  for (let i = 0; i < 15; i++) b.box(0.23, 0.03, 3.1, 36.32 + i * 0.245, F + 0.012, 33.75, {c: i % 3 ? '#8f6444' : '#a5764f'})
  for (const z of [32.2, 35.3]) b.box(3.66, 0.05, 0.09, 38.03, F + 0.02, z, {c: GOLD})
  for (const z of [32.7, 35]) {
    b.lathe([[0.24, 0], [0.2, 0.08], [0.07, 0.2], [0.06, 1.05], [0.11, 1.12]], 39.25, F, z, {n: 8, c: ['#3a2a45', '#7a5a86']})
    b.cyl(0.09, 0.62, 39.28, F + 1.28, z, {c: ['#c98a3c', '#ffe0a0'], rz: PI / 2 - 0.12, n: 10})
    b.ring(0.13, 0.02, 39.58, F + 1.32, z, {c: '#fff2c0', ry: PI / 2, n: 12})
    b.ring(0.1, 0.018, 38.97, F + 1.24, z, {c: '#2a1a3a', ry: PI / 2, n: 12})
  }
  for (const z of [32.25, 35.4]) {
    b.bar(
      [[39.55, F, z], [39.4, F + 2.6, z], [38.6, F + 3.5, z], [37.4, F + 3.75, z]],
      t => 0.1 - 0.05 * t,
      {c: BARK, n: 6, seg: 10},
    )
    b.bar(
      [[36.4, F, z], [36.5, F + 2.6, z], [36.9, F + 3.45, z], [37.4, F + 3.75, z]],
      t => 0.09 - 0.04 * t,
      {c: BARK, n: 6, seg: 10},
    )
  }
  b.bar([[37.4, F + 3.75, 32.1], [37.4, F + 3.95, 33.8], [37.4, F + 3.75, 35.5]], 0.07, {c: BARK, n: 6, seg: 6})
  for (let i = 0; i < 22; i++) {
    const z = 32.2 + 3.2 * randomAt2Offset(i, 2),
      s = i % 2 ? 1 : -1
    leafBlade(
      b,
      [37.4 + s * 0.1, F + 3.8, z],
      (s > 0 ? 0 : PI) - 0.3 + randomAt2Offset(i) * 0.6,
      1.35 + 0.5 * randomAt2Offset(i, 4),
      0.28,
      TRAIL_GREENS[i % 4],
      -0.12,
    )
  }
  for (let i = 0; i < 5; i++) {
    const x = 36.8 + i * 0.55,
      z = 32.6 + i * 0.5
    b.bar([[x, F + 3.6, z], [x, F + 3.1, z]], 0.008, {c: GOLD, n: 4, seg: 2})
    bell(b, x, F + 3.15, z, 1)
  }
  addTrailRocks(g, 'camp stones')
  addTopFloorMeshes(b, 'camp')
}

// ---- a bean trellis covers the backs of the shop shelves that face the giant ----------------------------------------------
function trellis(x0, x1, z, y0, h) {
  const b = builder(),
    n = Math.round((x1 - x0) / 0.75)
  b.chamfer(x1 - x0 + 0.1, h + 0.1, 0.05, (x0 + x1) / 2, F + y0 + h / 2, z + 0.05, {c: ['#123b3f', '#1f5f55'], r: 0.02})
  const fruit = ['#ff9a4a', '#ff6f8f', '#ffd25a', '#8fe0a0']
  for (let i = 0; i <= n; i++) {
    const x = lerp(x0, x1, i / n)
    b.cyl(0.035, h, x, F + y0 + h / 2, z, {c: BARK, n: 6})
    b.ball(0.06, x, F + y0 + h + 0.03, z, {c: GOLD})
  }
  for (const s of [-1, 1])
    for (let i = -3; i < n; i++) {
      const a = [lerp(x0, x1, (s > 0 ? i : n - i) / n), y0],
        e = [a[0] + ((s * (x1 - x0)) / n) * 3, y0 + h],
        t0 = Math.max(0, s > 0 ? (x0 - a[0]) / (e[0] - a[0]) : (x1 - a[0]) / (e[0] - a[0])),
        t1 = Math.min(1, s > 0 ? (x1 - a[0]) / (e[0] - a[0]) : (x0 - a[0]) / (e[0] - a[0]))
      if (t1 - t0 > 0.05)
        b.bar(
          [[lerp(a[0], e[0], t0), F + lerp(a[1], e[1], t0), z - 0.02], [lerp(a[0], e[0], t1), F + lerp(a[1], e[1], t1), z - 0.02]],
          0.018,
          {c: '#a5764f', n: 4, seg: 2},
        )
    }
  for (let i = 0; i < n * 46; i++) {
    const x = lerp(x0, x1, randomAt2Offset(i, 90)),
      y = F + y0 + h * randomAt2Offset(i, 91)
    leafBlade(
      b,
      [x, y, z - 0.05 - 0.12 * randomAt2Offset(i, 95)],
      -PI / 2 + (randomAt2Offset(i, 92) - 0.5) * 2.4,
      0.44 + 0.26 * randomAt2Offset(i, 93),
      0.225,
      ['#4fc4a8', '#6fd07a', '#a0dc74', '#35ab8e'][i % 4],
      -0.75 + 0.45 * randomAt2Offset(i, 94),
    )
    if (i % 7 === 0) b.ball(0.12, x, y - 0.08, z - 0.14, {c: fruit[((i / 7) | 0) % 4], s: [1, 1.25, 1], glow: i % 3 === 0, detail: 1})
  }
  // the side towards the bonsai: laths, fewer leaves and some of the same fruit
  for (let i = 0; i <= n * 2; i++)
    b.box(0.045, h - 0.1, 0.02, lerp(x0 + 0.1, x1 - 0.1, i / n / 2), F + y0 + h / 2, z + 0.09, {c: i & 1 ? '#a5764f' : BARK})
  for (const v of [0.12, 0.5, 0.88]) b.box(x1 - x0, 0.06, 0.02, (x0 + x1) / 2, F + y0 + h * v, z + 0.108, {c: '#c08a5c'})
  for (let i = 0; i < 84; i++) {
    const x = lerp(x0 + 0.1, x1 - 0.1, randomAt2Offset(i, 190)),
      y = F + y0 + h * (0.1 + 0.9 * Math.sqrt(randomAt2Offset(i, 191)))
    leafBlade(
      b,
      [x, y, z + 0.13 + 0.1 * randomAt2Offset(i, 195)],
      -PI / 2 + (randomAt2Offset(i, 192) - 0.5) * 2.4,
      0.46 + 0.26 * randomAt2Offset(i, 193),
      0.24,
      ['#4fc4a8', '#6fd07a', '#a0dc74', '#35ab8e'][i % 4],
      0.75 - 0.45 * randomAt2Offset(i, 194),
    )
    if (i % 7 === 0) b.ball(0.12, x, y - 0.08, z + 0.2, {c: fruit[((i / 7) | 0) % 4], s: [1, 1.25, 1], glow: i % 3 === 0, detail: 0})
  }
  addTopFloorMeshes(b, 'bean trellis')
}

export function buildTrailGiantAndCamp() {
  giant()
  ridgeGate()
  lavaPath()
  camp()
  trellis(26.6, 32.1, 34.98, 0.35, 3.0)
}
