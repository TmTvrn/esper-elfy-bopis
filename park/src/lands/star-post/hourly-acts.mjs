// What happens in the front lands when the Turn of the Tide passes: the sorting drum races and parcels rush the tubes, the
// lockers blink a pattern, the goo face gulps, and the Little Lagoon glows from below. Also the bell and the ribbons at
// Collect, which answer every finished order. Everything stands still, unseen, until its moment.
import * as T from 'three'
import {builder, solid, lit, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {every, time} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {lift} from '../../motion/detach-parts.mjs'
import {ctx, V} from '../../core/scene-context.mjs'
import {smoothstep} from '../../core/math.mjs'
import {INK, CREAM, WARM, GOLD, DIM} from './palette.mjs'
import {addStillModel} from '../../core/place-model.mjs'
const Y = 0.08,
  MINT = '#5cf0e4',
  ROSE = '#ff5c8a'
const GIFT = ['#ff5c8a', '#ffcf3a', '#2fd6c4', '#7a5cff', '#ff8a3a']

const M = new T.Matrix4(),
  Q = new T.Quaternion(),
  E = new T.Euler(),
  K = new T.Vector3(),
  P = new T.Vector3(),
  none = new T.Matrix4().makeScale(0, 0, 0)

function group(name, b) {
  const out = b.done(false),
    o = new T.Group()
  for (const [k, m] of [['solid', solid], ['glow', lit]])
    if (out[k]?.attributes.position?.count) {
      const q = new T.Mesh(out[k], m)
      q.name = name
      q.userData.plan = q.userData.moving = true
      o.add(q)
    }
  o.name = name
  o.userData.plan = o.userData.moving = true
  ctx.group('props0').add(o)
  return o
}

function many(name, geo, mat, n) {
  const o = new T.InstancedMesh(geo, mat, n)
  o.name = name
  o.frustumCulled = false
  o.userData.plan = o.userData.moving = true
  for (let i = 0; i < n; i++) o.setMatrixAt(i, none)
  o.visible = false
  ctx.group('props0').add(o)
  return o
}
/** Runs fn(seconds) only while the act at a spot lasts, and rest() once after it. */
const act = (x, z, long, fn, rest) => {
  let on = false
  every(t => {
    const s = since(x, z)
    if (s >= 0 && s < long) {
      on = true
      fn(s, t)
    } else if (on) {
      on = false
      rest?.()
    }
  })
}

function drum() {
  // A brass ring of stars under the sorting drum. It always turns a little; on the hour it goes round four times and slows down.
  const b = builder()
  b.ring(1.72, 0.035, 0, 0, 0, {c: GOLD, rx: PI / 2, n: 36, m: 5})
  b.ring(1.6, 0.018, 0, 0.015, 0, {c: DIM, rx: PI / 2, n: 36, m: 4})
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    b.at(1.72 * cos(a), 0, 1.72 * sin(a), 0, () => {
      b.cyl(0.012, 0.13, 0, -0.06, 0, {c: DIM, n: 4})
      const o = []
      for (let k = 0; k < 8; k++) {
        const r = k % 2 ? 0.045 : 0.125
        o.push([r * sin((k * PI) / 4), -0.2 + r * cos((k * PI) / 4)])
      }
      b.at(0, 0, 0, a + PI / 2, () => b.slab(o, 0.03, 0, 0, 0, {c: [WARM, MINT, '#ff8fb0'][i % 3], glow: true}))
    })
  }
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + 0.4
    b.bar([[1.6 * cos(a), 0.01, 1.6 * sin(a)], [1.47 * cos(a), 0.17, 1.47 * sin(a)]], 0.016, {c: DIM, n: 5})
  }
  const o = group('Post Office · star ring', b)
  o.position.copy(V(-19.72, 3.77, 7.62))
  every(t => {
    const s = since(-19.72, 7.62),
      u = s < 0 ? 0 : Math.min(1, s / 13)
    o.rotation.y = t * 0.1 + 4 * tau * u * u * (3 - 2 * u)
  })
  // The rush: sixteen more parcels, five times as fast.
  const T1 = [
      [-19.72, 4.12, 7.62],
      [-18.4, 4.08, 7.75],
      [-16.6, 4, 8.5],
      [-14.6, 4.02, 8.15],
      [-12.6, 4.08, 7.1],
      [-11.2, 4.2, 7],
      [-10.2, 4.4, 7.3],
      [-10.1, 4.6, 7.4],
    ],
    T2 = [
      [-19.72, 4.12, 7.62],
      [-19.42, 4.09, 9],
      [-19.37, 4.2, 10.21],
      [-19.38, 4.05, 11.36],
      [-19.12, 3.94, 11.98],
      [-18.43, 3.84, 12.12],
      [-15.4, 3.8, 12.06],
      [-13.45, 3.6, 11.9],
      [-11.44, 3.54, 11.71],
      [-10.83, 3.83, 11.6],
      [-10.78, 4.6, 11.6],
    ]
  const curves = [T1, T2].map(p => new T.CatmullRomCurve3(p.map(q => V(...q)))),
    c = builder()
  c.lathe([[0.01, -0.21], [0.125, -0.16], [0.125, 0.16], [0.01, 0.21]], 0, 0, 0, {c: CREAM, n: 8, rx: PI / 2, glow: true})
  const N = 16,
    o2 = many('Post Office · parcel rush', c.done(false).glow, lit, N),
    col = new T.Color()
  for (let i = 0; i < N; i++) o2.setColorAt(i, col.set(GIFT[i % 5]))
  const at = new T.Vector3(),
    to = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    z = new T.Vector3(0, 0, 1)
  act(
    -19.72,
    7.62,
    13,
    s => {
      o2.visible = true
      for (let i = 0; i < N; i++) {
        const cv = curves[i % 2],
          u = s * 0.3 - (i >> 1) * 0.115
        if (u < 0 || u > 0.985 || s - u / 0.3 > 9) {
          o2.setMatrixAt(i, none)
          continue
        }
        cv.getPointAt(u, at)
        cv.getPointAt(Math.min(1, u + 0.01), to)
        Q.setFromUnitVectors(z, to.sub(at).normalize())
        o2.setMatrixAt(i, M.compose(at, Q, K.setScalar(1)))
      }
      o2.instanceMatrix.needsUpdate = true
    },
    () => {
      o2.visible = false
    },
  )
}

function lockers() {
  // One light over each of the thirty doors: a run from corner to corner, a star, then all together three times.
  const b = builder()
  b.box(0.03, 0.045, 0.36, 0, 0, 0, {c: '#ffffff', glow: true})
  const o = many('Collect · locker lights', b.done(false).glow, lit, 30),
    c = new T.Color(),
    STAR = [2, 3, 7, 8, 9, 10, 12, 13, 14, 15, 16, 17, 19, 20, 21, 22, 26, 27]
  for (let i = 0; i < 30; i++) o.setColorAt(i, c.set(i % 2 ? MINT : WARM))
  act(
    4.9,
    9.7,
    14,
    s => {
      o.visible = true
      for (let i = 0; i < 30; i++) {
        const col = i % 6,
          row = (i / 6) | 0,
          on =
            s < 5
              ? (Math.floor(s * 7) - col - row + 60) % 6 < 2
              : s < 10
                ? STAR.includes(i) === (Math.floor(s * 2) % 4 !== 3)
                : Math.floor(s * 2.2) % 2 === 0
        o.setMatrixAt(i, on ? M.compose(V(4.945, Y + 0.4 * row + 0.345, 8.45 + 0.5 * col), Q.identity(), K.setScalar(1)) : none)
      }
      o.instanceMatrix.needsUpdate = true
    },
    () => {
      o.visible = false
    },
  )
}

function gulp() {
  // The goo face drops its jaw, a lump of goo falls in, and it swallows. Three times.
  const jaw = lift({
    name: 'goo jaw',
    level: '0',
    src: 'artGoo',
    box: [-38.05, 22.95, 2.3, 1.45],
    y: [2.2, 2.945],
    pivot: [-37.3, 2.85, 24.35],
  })
  const b = builder()
  b.ball(0.3, 0, 0, 0, {c: ['#6fd01a', '#e4ff7a'], glow: true, detail: 1, s: [1, 1.25, 1]})
  b.ball(0.13, 0.12, 0.42, 0, {c: '#b8ff3a', glow: true, detail: 1})
  const lump = group('Goo Sluice · lump', b)
  lump.visible = false
  if (!jaw.children.length) return
  jaw.traverse(o => {
    o.userData.moving = true
  })
  const axis = new T.Vector3(cos(0.47), 0, -sin(0.47)).normalize()
  act(
    -37,
    23.6,
    13.5,
    s => {
      const u = s % 4.2,
        k =
          s < 12.6
            ? smoothstep(0, 0.7, u) * (1 - smoothstep(1.75, 2.05, u)) + 0.35 * smoothstep(2.2, 2.45, u) * (1 - smoothstep(2.5, 2.8, u))
            : 0
      jaw.quaternion.setFromAxisAngle(axis, -0.3 * k)
      jaw.position.y = 2.85 - 0.14 * k
      const f = (u - 0.65) / 1.2
      lump.visible = s < 12.6 && f > 0 && f < 1
      if (lump.visible) {
        lump.position.copy(V(-36.72 + 0.0 * f, 5 - 2.1 * f * f, 23.3 + 0.25 * f))
        lump.scale.set(1 - 0.25 * f, 1 + 0.5 * f, 1 - 0.25 * f)
      }
    },
    () => {
      jaw.quaternion.identity()
      jaw.position.y = 2.85
      lump.visible = false
    },
  )
}

function lagoon() {
  // Light swells under the play table and the figures' stands, and bubbles rise from the water to the glass over it.
  const b = builder()
  for (let i = 0; i < 7; i++) b.box(0.08, 0.03, 1.3, -1.25 + i * 0.42, 0, 0, {c: ['#5cffe0', '#a8fff0'][i % 2], glow: true})
  const rods = group('Lagoon · light from below', b)
  rods.position.copy(V(-30.28, Y + 0.03, 44.3))
  rods.visible = false
  const c = builder()
  c.ball(0.07, 0, 0, 0, {c: '#c8fff4', glow: true, detail: 1})
  const N = 36,
    o = many('Lagoon · bubbles', c.done(false).glow, lit, N)
  const r = i => {
    const v = Math.sin(i * 43.7 + 2.3) * 4375.85
    return v - Math.floor(v)
  }
  act(
    -30.3,
    44.3,
    15,
    s => {
      const k = smoothstep(0, 1.5, s) * (1 - smoothstep(12.5, 15, s))
      rods.visible = k > 0.02
      rods.scale.set(1, 1, Math.max(0.02, k))
      o.visible = true
      for (let i = 0; i < N; i++) {
        const born = r(i) * 9,
          u = (s - born) / (3 + r(i + 50) * 1.6)
        if (u < 0 || u > 1) {
          o.setMatrixAt(i, none)
          continue
        }
        P.copy(V(-31.5 + 2.5 * r(i + 9) + 0.09 * sin(s * 3 + i), 0.7 + 2.65 * u, 43.75 + 1.15 * r(i + 20) + 0.09 * cos(s * 2.6 + i)))
        o.setMatrixAt(
          i,
          M.compose(P, Q.identity(), K.setScalar((0.5 + 0.9 * r(i + 31)) * Math.min(1, u * 5) * (u > 0.94 ? (1 - u) / 0.06 : 1))),
        )
      }
      o.instanceMatrix.needsUpdate = true
    },
    () => {
      rods.visible = o.visible = false
    },
  )
}

// ---------- the bell and the ribbons
let begun = null

/** Ring the bell and let the ribbons go. celebrate(3) starts three seconds in, for pictures. */
function celebrate(at = 0) {
  begun = time.value - at
}

function bell() {
  const X = 8.62,
    Z = 5.72,
    top = Y + 1.06
  addStillModel('Collect · bell post and ribbon horn', 'props0', b => {
    b.at(X, top, Z, -PI / 2, () => {
      b.chamfer(0.34, 0.06, 0.24, 0, 0.03, 0, {c: DIM, r: 0.02})
      b.bar([[0.13, 0.05, 0], [0.15, 0.42, 0], [0.06, 0.58, 0], [-0.04, 0.56, 0]], 0.02, {c: GOLD, n: 6, seg: 10})
      b.ball(0.03, -0.05, 0.56, 0, {c: ROSE, glow: true, gem: true})
      b.box(0.3, 0.1, 0.012, 0, 0.1, -0.125, {c: INK})
      b.box(0.26, 0.014, 0.014, 0, 0.1, -0.13, {c: WARM, glow: true})
    })
    // The horn hangs from the header, over the place where the bag changes hands.
    b.at(8.24, Y + 3.02, 2.2, -PI / 2, () => {
      b.bar([[0, 0.42, 0.14], [0, 0.2, 0.12], [0, 0.02, 0]], 0.045, {c: GOLD, n: 7, seg: 8})
      b.lathe([[0.05, 0.1], [0.07, 0], [0.13, -0.12], [0.27, -0.22], [0.25, -0.2], [0.05, 0.0]], 0, 0, 0, {c: ['#c98b3a', GOLD], n: 14})
      b.ring(0.265, 0.018, 0, -0.22, 0, {c: WARM, rx: PI / 2, n: 18, m: 4, glow: true})
      for (let i = 0; i < 5; i++)
        b.bar(
          [
            [0.1 * cos((i * tau) / 5), -0.16, 0.1 * sin((i * tau) / 5)],
            [0.13 * cos((i * tau) / 5), -0.3, 0.13 * sin((i * tau) / 5)],
            [0.1 * cos((i * tau) / 5 + 0.6), -0.4 - 0.05 * (i % 2), 0.1 * sin((i * tau) / 5 + 0.6)],
          ],
          0.012,
          {c: GIFT[i], n: 4, seg: 6},
        )
    })
  })
  const b = builder()
  b.lathe(
    [[0.012, 0.0], [0.04, -0.015], [0.075, -0.06], [0.09, -0.13], [0.125, -0.18], [0.12, -0.185], [0.02, -0.1]],
    0,
    0,
    0,
    {c: ['#c98b3a', '#ffe08a'], n: 14},
  )
  b.ball(0.028, 0, -0.19, 0, {c: DIM, detail: 1})
  b.bar([[0, -0.2, 0], [0, -0.34, 0]], 0.008, {c: CREAM, n: 4})
  b.ball(0.025, 0, -0.35, 0, {c: ROSE, detail: 1})
  const o = group('Collect · bell', b)
  o.position.copy(V(X, top + 0.545, Z - 0.04))
  // Ribbon scraps: five long curls out of the horn, each a chain of short pieces.
  const q = builder()
  q.box(0.11, 0.014, 0.19, 0, 0, 0, {c: '#ffffff'})
  const R = 8,
    L = 26,
    ribbons = many('Collect · ribbons', q.done(false).solid, solid, R * L),
    c = new T.Color()
  for (let i = 0; i < R * L; i++) ribbons.setColorAt(i, c.set(GIFT[((i / L) | 0) % 5]))
  const g = builder()
  g.slab(
    [0, 1, 2, 3, 4, 5, 6, 7].map(k => [(k % 2 ? 0.025 : 0.075) * sin((k * PI) / 4), (k % 2 ? 0.025 : 0.075) * cos((k * PI) / 4)]),
    0.02,
    0,
    0,
    0,
    {c: '#ffffff', glow: true, ry: PI / 2},
  )
  const S = 64,
    sparks = many('Collect · sparks', g.done(false).glow, lit, S)
  for (let i = 0; i < S; i++) sparks.setColorAt(i, c.set([WARM, MINT, '#ff8fb0'][i % 3]))
  const at = (k, u, s) => {
    const a = (k * tau) / R + 0.5,
      f = Math.max(0, u),
      d = Math.min(2.7, 1.9 * f * f + 0.5 * f),
      w = 0.2 + 1.15 * smoothstep(0, 1, f) * (0.75 + 0.25 * (k % 2))
    return P.set(
      8.1 - w * (0.6 + 0.5 * cos(a)) - 0.12 * sin(d * 5 + s * 2.2 + k),
      Math.max(Y + 0.03, 2.86 - d),
      2.2 + w * 1.25 * sin(a) + 0.14 * cos(d * 5 + s * 2.2 + k * 2),
    )
  }
  const p0 = new T.Vector3(),
    p1 = new T.Vector3(),
    z = new T.Vector3(0, 0, 1)
  every(() => {
    if (begun === null) return
    const s = time.value - begun
    if (s < 0 || s > 9) {
      begun = null
      ribbons.visible = sparks.visible = false
      o.rotation.set(0, 0, 0)
      return
    }
    o.rotation.x = s < 3.5 ? 0.75 * Math.exp(-s * 0.9) * sin(s * 13) : 0
    ribbons.visible = sparks.visible = true
    const size = 1 - smoothstep(7.4, 9, s)
    for (let k = 0; k < R; k++)
      for (let j = 0; j < L; j++) {
        const u = (s - 0.35) * 0.95 - j * 0.052,
          i = k * L + j
        if (u < 0) {
          ribbons.setMatrixAt(i, none)
          continue
        }
        p0.copy(at(k, u, s))
        p1.copy(at(k, u + 0.03, s))
        p0.z *= -1
        p1.z *= -1
        const flat = p0.y < Y + 0.05
        if (p1.distanceToSquared(p0) > 1e-8) Q.setFromUnitVectors(z, p1.sub(p0).normalize())
        else Q.setFromEuler(E.set(0, i * 1.7, 0))
        if (flat) {
          Q.setFromEuler(E.set(0, i * 1.7, 0))
          p0.x += 0.22 * sin(i * 2.3)
          p0.z += 0.22 * cos(i * 1.9)
          p0.y += 0.012 * (j % 4)
        }
        ribbons.setMatrixAt(i, M.compose(p0, Q, K.setScalar(size)))
      }
    for (let i = 0; i < S; i++) {
      const v = (s - 0.3 - i * 0.035) / 2
      if (v < 0 || v > 1) {
        sparks.setMatrixAt(i, none)
        continue
      }
      const a = i * 2.4,
        r = 0.35 + 2.0 * v * (0.5 + (0.5 * ((i * 7) % 10)) / 10)
      P.copy(V(7.9 - r * (0.45 + 0.45 * cos(a)), 2.85 + 1.5 * v - 2.3 * v * v, 2.4 + r * sin(a)))
      sparks.setMatrixAt(i, M.compose(P, Q.identity(), K.setScalar(1.7 * (1 - v * v))))
    }
    ribbons.instanceMatrix.needsUpdate = sparks.instanceMatrix.needsUpdate = true
  })
  // The game tells us when a guest has the order (play/index.mjs).
  if (typeof addEventListener === 'function') addEventListener('park:handed', e => celebrate(e.detail?.at || 0))
}

export function buildHourlyActs() {
  for (const f of [drum, lockers, gulp, lagoon, bell])
    try {
      f()
    } catch (e) {
      console.error('front act ' + f.name, e)
    }
}
