// The way in. Guests walk under the hull of the sixth boat, lying in its cradle: stern over the door, planks lapping
// down to the keel overhead, cradle ribs with lanterns on both sides, and the prow leaning out over the spring court.
import * as T from 'three'
import {builder, solid, lit, mix, PI, tau, sin, cos, clamp} from '../../core/prop-kit.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {ctx, V} from '../../core/scene-context.mjs'
import {addStillModel} from '../../core/place-model.mjs'

const Y = 0.08,
  S0 = 0.45,
  S1 = 13.7,
  GUN = 5.08,
  WALL = 3.62
const BRASS = '#e7a94a',
  SHADE = '#8a5528',
  SEAM = '#5cf0e4',
  WARM = '#ffd27a'
const COPPER = ['#a4552f', '#b9633a', '#c9784a', '#8f4a35', '#ad6a4c', '#7d4a4e'],
  PATINA = ['#3f8f86', '#2f7a7c', '#58a894']
const beam = z => {
  const t = clamp((z - 9.6) / (S1 - 9.6))
  return 3.95 * Math.sqrt(Math.max(0, 1 - t ** 2.3))
}
const keel = z => {
  const t = clamp((z - 9.6) / (S1 - 9.6))
  return 3.0 + 1.35 * t ** 2.4
}
// One point of the skin: side -1..1, s 0 at the keel to 1 at the gunwale. out pushes it off the skin.
const skin = (z, side, s, out = 0) => {
  const a = (s * PI) / 2,
    k = keel(z),
    B = beam(z),
    w = 0.12 + (B - 0.12) * sin(a)
  return [side * Math.max(0.12, w), k + (GUN - k) * (1 - cos(a)) ** 0.92 - out, z]
}
const noise = i => {
  const v = Math.sin(i * 91.7 + 13.1) * 43758.5
  return v - Math.floor(v)
}

// Two triangles that face `eye`, whichever way the corners were given. World z runs against plan z.
function quad(b, p, q, r, t, eye, o) {
  const u = [0, 1, 2].map(i => q[i] - p[i]),
    v = [0, 1, 2].map(i => r[i] - p[i]),
    n = [-(u[1] * v[2] - u[2] * v[1]), -(u[2] * v[0] - u[0] * v[2]), -(u[0] * v[1] - u[1] * v[0])]
  const m = [0, 1, 2].map(i => eye[i] - (p[i] + r[i]) / 2),
    f = n[0] * m[0] + n[1] * m[1] + n[2] * m[2]
  if (f > 0) (b.tri(p, q, r, o), b.tri(p, r, t, o))
  else (b.tri(p, r, q, o), b.tri(p, t, r, o))
}

function hull(b) {
  const N = 8,
    zs = []
  for (let z = S0; z < S1 - 0.01; z += z < 9.5 ? 1.13 : 0.59) zs.push(z)
  zs.push(S1)
  for (const side of [-1, 1])
    for (let j = 0; j < N; j++) {
      const a = j / N,
        c = (j + 1) / N
      for (let i = 0; i < zs.length - 1; i++) {
        const z = zs[i],
          y = zs[i + 1],
          id = i * 17 + j * 5 + (side > 0 ? 131 : 0),
          eye = [side * 0.2, 0, (z + y) / 2 + (z > 9.5 ? 3 : 0)]
        const base = noise(id) > 0.86 ? PATINA[id % 3] : COPPER[Math.floor(noise(id + 7) * COPPER.length)],
          lap = 0.05
        // lapped strake: its lower edge stands proud, so every board throws a line of shade
        const p = skin(z, side, a, lap),
          q = skin(y, side, a, lap),
          r = skin(y, side, c),
          t = skin(z, side, c),
          g = 0.015
        quad(b, p, q, r, t, eye, {c: mix(base, '#2b1736', 0.1 + 0.22 * c)})
        quad(b, skin(z, side, a), skin(y, side, a), q, p, [-side * 9, 2, (z + y) / 2], {c: mix(base, '#ffc98a', 0.35)})
        if (i % 2 === j % 2 && z < 11)
          for (const e of [0.16, 0.84])
            b.ball(0.026, ...skin(z + 0.09, side, a + (c - a) * e, lap * (1 - e) + 0.012), {c: BRASS, detail: 0})
        if (j === 2 || j === 5)
          quad(
            b,
            skin(z, side, a, lap + g),
            skin(y, side, a, lap + g),
            skin(y, side, a + 0.02, lap + g - 0.004),
            skin(z, side, a + 0.02, lap + g - 0.004),
            eye,
            {c: SEAM, glow: true},
          )
      }
    }
  // Keel timber, brass shoe, and one long line of light that points the way.
  const line = d => zs.map(z => [0, keel(z) + d, z])
  for (let i = 0; i < zs.length - 1; i++) {
    const [p, q] = [line(-0.02)[i], line(-0.02)[i + 1]],
      L = Math.hypot(q[1] - p[1], q[2] - p[2]),
      rx = Math.atan2(q[1] - p[1], q[2] - p[2]),
      m = [0, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]
    b.box(0.42, 0.2, L + 0.02, ...m, {c: '#5a2c3c', rx})
    b.box(0.3, 0.06, L + 0.02, 0, m[1] - 0.12, m[2], {c: BRASS, rx, bevel: 0.02})
    b.box(0.07, 0.02, L - 0.12, 0, m[1] - 0.158, m[2], {c: SEAM, glow: true, rx})
  }
  // Prow: stem post, scroll, and the sixth lantern as its figurehead.
  const k = keel(S1)
  b.bar(
    [[0, k - 0.05, S1 - 0.1], [0, k + 0.4, S1 + 0.12], [0, GUN - 0.25, S1 + 0.05], [0, GUN + 0.02, S1 - 0.25]],
    0.13,
    {c: BRASS, n: 7, seg: 10},
  )
  for (const s of [-1, 1]) {
    b.bar(
      [0, 0.3, 0.62, 0.95, 1.2, 1.35].map((t, i) => [
        s * (0.16 + [0, 0.34, 0.62, 0.66, 0.42, 0.3][i]),
        k + 0.18 + [0, -0.16, 0.02, 0.34, 0.42, 0.26][i],
        S1 - [0.1, 0.12, 0.35, 0.5, 0.42, 0.36][i],
      ]),
      t => 0.07 - 0.04 * t,
      {c: SHADE, n: 6, seg: 14},
    )
    for (let j = 0; j < 3; j++)
      b.ball(0.06 - 0.012 * j, s * (0.42 + 0.15 * j), k + 0.42 + 0.12 * j, S1 - 0.12 - 0.2 * j, {
        c: ['#ff8fb0', SEAM, WARM][j],
        glow: true,
        gem: true,
      })
  }
  b.at(0, k - 0.12, S1 + 0.12, 0, () => {
    b.lathe([[0.03, -0.62], [0.16, -0.5], [0.23, -0.3], [0.2, -0.1], [0.08, 0.02]], 0, 0, 0, {c: ['#ffb84a', '#fff2c0'], n: 8, glow: true})
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + (i * PI) / 2,
        x = cos(a),
        z = sin(a)
      b.bar(
        [
          [x * 0.05, 0.06, z * 0.05],
          [x * 0.22, -0.06, z * 0.22],
          [x * 0.27, -0.3, z * 0.27],
          [x * 0.18, -0.55, z * 0.18],
          [x * 0.04, -0.68, z * 0.04],
        ],
        0.022,
        {c: BRASS, n: 5, seg: 10},
      )
    }
    b.cyl(0.13, 0.1, 0, 0.05, 0, {c: SHADE, n: 8})
    b.ball(0.05, 0, -0.7, 0, {c: BRASS, detail: 0})
    b.ring(0.235, 0.02, 0, -0.28, 0, {c: BRASS, rx: PI / 2, n: 12, m: 4})
  })
  // Gunwale: a rolled brass edge with a string of drops.
  for (const s of [-1, 1]) {
    b.bar(
      zs.map(z => [s * Math.max(0.12, beam(z)), GUN, z]),
      0.075,
      {c: BRASS, n: 6, smooth: false},
    )
    for (let i = 0; i < 7; i++) {
      const z = 9.9 + i * 0.55
      b.ball(0.06, s * (beam(z) + 0.03), GUN - 0.17, z, {c: i % 2 ? '#ff8fb0' : WARM, glow: true, gem: true})
    }
  }
}

function stern(b) {
  // Transom over the door side: carved board, name, two stern lights.
  const P = []
  for (let i = -10; i <= 10; i++) {
    const p = skin(S0, Math.sign(i) || 1, Math.abs(i) / 10)
    P.push([i === 0 ? 0 : p[0], p[1] - 0.02])
  }
  P.push([3.95, GUN + 0.12], [-3.95, GUN + 0.12])
  b.slab(P, 0.16, 0, 0, S0 - 0.02, {c: ['#6c2f43', '#9a4a3a']})
  for (let i = 0; i < 20; i++) {
    const f = u => {
      const p = skin(S0 - 0.13, Math.sign(u) || 1, Math.abs(u) / 10)
      return [u === 0 ? 0 : p[0], p[1] + 0.02, p[2]]
    }
    b.bar([f(i - 10), f(i - 9)], 0.055, {c: BRASS, n: 6, smooth: false})
  }
  b.box(7.9, 0.12, 0.24, 0, GUN + 0.06, S0 - 0.08, {c: BRASS, bevel: 0.03})
  for (const s of [-1, 1]) {
    b.bar(
      [
        [s * 1.95, 3.9, S0 - 0.16],
        [s * 2.3, 4.1, S0 - 0.18],
        [s * 2.65, 4.0, S0 - 0.18],
        [s * 2.6, 3.78, S0 - 0.17],
        [s * 2.42, 3.86, S0 - 0.17],
      ],
      t => 0.055 - 0.03 * t,
      {c: BRASS, n: 6, seg: 14},
    )
    b.at(s * 3.05, 4.5, S0 - 0.2, 0, () => {
      b.lathe([[0.05, -0.24], [0.15, -0.12], [0.15, 0.1], [0.05, 0.2]], 0, 0, 0, {c: '#ffc45e', n: 6, glow: true})
      b.cyl(0.17, 0.05, 0, 0.21, 0, {c: BRASS, n: 6})
      b.cyl(0.11, 0.05, 0, -0.25, 0, {c: BRASS, n: 6})
      for (let i = 0; i < 6; i++) b.cyl(0.012, 0.42, 0.155 * cos((i * tau) / 6), 0, 0.155 * sin((i * tau) / 6), {c: SHADE, n: 4})
    })
  }
}

function cradle(b) {
  // Two long rails on posts, with a glowing porthole band between rail and hull.
  for (const s of [-1, 1]) {
    const x = s * WALL
    b.box(0.34, 0.24, 12, x, 2.98, 6.4, {c: '#5b3357', bevel: 0.04})
    b.box(0.38, 0.05, 12, x, 3.12, 6.4, {c: BRASS})
    b.box(0.06, 0.03, 11.9, x - s * 0.18, 2.88, 6.4, {c: SEAM, glow: true})
    b.box(0.1, 1.95, 12, x + s * 0.12, 4.1, 6.4, {c: ['#3a2453', '#2a1b44']})
    for (let i = 0; i < 5; i++) {
      const z = 2.4 + i * 2.4 - (i === 4 ? 0.35 : 0),
        u = x + s * 0.06
      b.ring(0.33, 0.055, u, 3.72, z, {c: BRASS, ry: PI / 2, n: 16, m: 5})
      b.cyl(0.31, 0.03, u, 3.72, z, {c: i % 2 ? '#4bd8d8' : '#ffc468', glow: true, rz: PI / 2, n: 16})
      b.box(0.05, 0.6, 0.03, u - s * 0.02, 3.72, z, {c: SHADE})
      b.box(0.05, 0.03, 0.6, u - s * 0.02, 3.72, z, {c: SHADE})
      for (let k = 0; k < 6; k++)
        b.ball(0.03, u - s * 0.04, 3.72 + 0.4 * sin((k * tau) / 6), z + 0.4 * cos((k * tau) / 6), {c: BRASS, detail: 0})
    }
    // Ribs: a foot on the wall or post, a knee, then along the planks to the keel.
    for (let i = 0; i < 6; i++) {
      const z = 1.15 + i * 2.13,
        pts = []
      for (const t of [0.72, 0.58, 0.44, 0.3, 0.16, 0.05]) pts.push(skin(z, s, t, 0.13))
      b.bar([[x - s * 0.12, 2.95, z], [x - s * 0.16, 3.45, z], ...pts], 0.085, {c: '#6d3a55', n: 6, seg: 16})
      b.bar([[x - s * 0.14, 3.02, z], [x - s * 0.2, 3.42, z], ...pts.map(p => [p[0], p[1] - 0.075, p[2]])], 0.03, {c: BRASS, n: 5, seg: 16})
      b.ball(0.11, x - s * 0.14, 3.0, z, {c: BRASS, detail: 1})
      b.cyl(0.1, 0.1, s * 0.26, keel(z) - 0.02, z, {c: BRASS, n: 8})
      // hanging lantern
      const lx = x - s * 0.52
      b.bar([[x - s * 0.16, 3.2, z], [x - s * 0.4, 3.3, z], [lx, 3.18, z]], 0.022, {c: BRASS, n: 5})
      LANTERNS.push([lx, 3.18, z])
    }
  }
  // Four carved posts where the walls open to the carts and to Collect.
  for (const [x, z] of [[-3.42, 0.55], [-3.42, 6.2], [3.42, 0.55], [3.42, 6.0]])
    b.at(x, Y, z, 0, () => {
      b.chamfer(0.44, 0.3, 0.4, 0, 0.15, 0, {c: '#3a2453', r: 0.05})
      b.chamfer(0.34, 2.3, 0.3, 0, 1.45, 0, {c: ['#5b3357', '#8a4a63'], r: 0.05, top: [0.85, 0.9]})
      for (const y of [0.36, 1.02, 2.5]) b.chamfer(0.42, 0.07, 0.38, 0, y, 0, {c: BRASS, r: 0.02})
      const s = x < 0 ? 1 : -1
      b.bar([[s * 0.17, 1.15, 0], [s * 0.2, 1.5, 0], [s * 0.17, 1.9, 0.05], [s * 0.19, 2.3, 0]], 0.025, {c: SEAM, glow: true, n: 5, seg: 8})
      for (const y of [1.3, 1.7, 2.1]) b.ball(0.045, s * 0.2, y, 0.07, {c: '#ff8fb0', glow: true, gem: true})
      b.box(0.4, 0.16, 0.36, 0, 2.7, 0, {c: SHADE, bevel: 0.03})
    })
}
// The twelve lanterns hang from hooks, so they can swing when the tide passes: the row starts at the spring and runs to the door.
const LANTERNS = []

function lanterns() {
  const b = builder()
  b.cyl(0.008, 0.22, 0, -0.1, 0, {c: SHADE, n: 4})
  b.lathe([[0.03, -0.3], [0.12, -0.18], [0.14, 0], [0.06, 0.13]], 0, -0.34, 0, {c: ['#ffb24a', '#ffe9b0'], n: 7, glow: true})
  b.lathe([[0.2, -0.36], [0.185, -0.27], [0.11, -0.19], [0.03, -0.16]], 0, 0, 0, {c: [SHADE, BRASS], n: 10})
  b.ring(0.2, 0.012, 0, -0.36, 0, {c: BRASS, rx: PI / 2, n: 14, m: 4})
  b.ball(0.03, 0, -0.66, 0, {c: '#ff8fb0', glow: true, gem: true})
  const out = b.done(false),
    all = [solid, lit].map((m, i) => {
      const o = new T.InstancedMesh(out[i ? 'glow' : 'solid'], m, LANTERNS.length)
      o.name = 'Keel · lanterns'
      o.userData.plan = o.userData.moving = true
      ctx.group('props0').add(o)
      return o
    })
  const M = new T.Matrix4(),
    q = new T.Quaternion(),
    one = new T.Vector3(1, 1, 1),
    axis = new T.Vector3(0, 0, 1)
  let still = false
  const pose = t => {
    const s = since(0, 6)
    if (s < 0 && still) return
    still = s < 0 || s > 16
    LANTERNS.forEach(([x, y, z], i) => {
      const u = s < 0 ? -1 : s - (14 - z) * 0.14,
        a = u < 0 || u > 13 ? 0.0 : 0.62 * Math.min(1, u * 1.4) * Math.exp(-u * 0.2) * sin(u * 3.4) * Math.sign(x)
      M.compose(V(x, y, z), q.setFromAxisAngle(axis, a), one)
      for (const o of all) o.setMatrixAt(i, M)
    })
    for (const o of all) o.instanceMatrix.needsUpdate = true
  }
  pose(0)
  every(pose)
}

export function buildKeelEntrance() {
  LANTERNS.length = 0
  addStillModel('Keel · hull', 'props0', hull)
  addStillModel('Keel · stern', 'props0', stern)
  addStillModel('Keel · cradle', 'props0', cradle)
  lanterns()
  ctx.group('props0')
  ctx.sign('SIXTH BERTH', 0, 3.8, S0 - 0.13, 3.3, 0.56, '#2a1550', 0, '#ffe3a0')
}
