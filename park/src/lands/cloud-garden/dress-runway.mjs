// The Atelier runway: eight dresses come out of a curtained gate, ride a slow belt round a folding mirror and go back in.
// It stands on the street before the opal front, low enough for the smallest guest. Floor at 12.08.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {solid, mix, sunlit, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {every} from '../../core/clock.mjs'
import {since} from '../../motion/turn-of-the-tide.mjs'
import {addTopFloorMeshes} from '../../building/top-floor-groups.mjs'
import {lerp} from '../../core/curves.mjs'
import {leafBlade} from '../../building/spring/plants.mjs'
import {LANDS} from '../../core/lands.mjs'
import {facing, hangPrints} from '../../merchandise/studio-prints.mjs'
const F = 12.08,
  X = -14.9,
  Z = 14.1,
  A = 1.5,
  R = 0.58,
  TOP = 0.36,
  ROUND = 4 * A + tau * R,
  GEM = ['#ff9ad8', '#8fe9ff', '#ffe08a', '#b79bff', '#9ff5cf']
// Point u metres along the belt, and the way it heads. It starts in the gate at the east end.
const on = u => {
  u = ((u % ROUND) + ROUND) % ROUND
  const h = (PI * R) / 2
  if (u < h) {
    const a = u / R
    return [A + R * cos(a), R * sin(a), a + PI / 2]
  }
  u -= h
  if (u < 2 * A) return [A - u, R, PI]
  u -= 2 * A
  if (u < 2 * h) {
    const a = PI / 2 + u / R
    return [-A + R * cos(a), R * sin(a), a + PI / 2]
  }
  u -= 2 * h
  if (u < 2 * A) return [-A + u, -R, 0]
  u -= 2 * A
  const a = -PI / 2 + u / R
  return [A + R * cos(a), R * sin(a), a + PI / 2]
}
const oval = (r, n = 9) => {
  const p = []
  for (const [x, a0] of [[A, -PI / 2], [-A, PI / 2]])
    for (let i = 0; i <= n; i++) {
      const a = a0 + (PI * i) / n
      p.push([x + r * cos(a), r * sin(a)])
    }
  return p
}
const DRESS = [
  // three bells of petticoat under a star collar
  b => {
    for (const [y, r, h, c] of [[0.12, 0.3, 0.24, '#e6488f'], [0.3, 0.24, 0.22, '#ff86ba'], [0.46, 0.17, 0.2, '#ffc0da']])
      b.lathe([[r, y], [r * 0.86, y + h * 0.35], [r * 0.45, y + h]], 0, 0, 0, {n: 7, c: [c, sunlit(c, 0.25)]})
    b.lathe([[0.08, 0.62], [0.125, 0.82], [0.06, 0.96]], 0, 0, 0, {n: 6, c: ['#b02a6c', '#ff86ba']})
    for (let i = 0; i < 7; i++) {
      const a = (tau * i) / 7,
        w = 0.26,
        l = [0.09 * cos(a - 0.4), 0.95, 0.09 * sin(a - 0.4)],
        r = [0.09 * cos(a + 0.4), 0.95, 0.09 * sin(a + 0.4)],
        t = [w * cos(a), 1.1, w * sin(a)]
      b.tri(l, t, r, {c: '#ffe08a'})
      b.tri(l, r, t, {c: '#d9a23c'})
    }
  },
  // a gown of leaves with a tall moon behind the neck
  b => {
    for (let k = 0; k < 3; k++)
      for (let i = 0; i < 5; i++) {
        const a = (tau * (i + k * 0.5)) / 5
        leafBlade(
          b,
          [0.07 * cos(a), 0.7 - 0.13 * k, 0.07 * sin(a)],
          a,
          0.5 - 0.06 * k,
          0.21,
          ['#1f8f8a', '#39bfae', '#9ff0d8'][k],
          -1.25 + 0.1 * k,
        )
      }
    b.lathe([[0.075, 0.6], [0.12, 0.82], [0.055, 0.98]], 0, 0, 0, {n: 6, c: ['#14625f', '#39bfae']})
    b.ring(0.17, 0.026, 0, 1.12, 0.05, {c: '#f3fffb', n: 9, m: 4})
  },
  // a comet: tight and dark, with a long tail of light behind it
  b => {
    b.lathe([[0.2, 0.1], [0.13, 0.35], [0.085, 0.62], [0.125, 0.84], [0.055, 1]], 0, 0, 0, {n: 6, c: ['#241a5e', '#4a3fb8']})
    for (let i = 0; i < 5; i++) {
      const s = (i - 2) * 0.09
      b.bar(
        [[s * 0.4, 0.78, 0.09], [s, 0.4, 0.2], [s * 1.7, 0.12, 0.36 + 0.05 * (i % 2)]],
        t => 0.045 * (1 - 0.6 * t),
        {c: ['#ffe08a', '#ffb45a', '#ff7f9e', '#ffb45a', '#ffe08a'][i], n: 4, seg: 3},
      )
    }
    for (let i = 0; i < 7; i++)
      b.ball(0.02, 0.13 * cos(i * 2.4), 0.2 + i * 0.075, 0.13 * sin(i * 2.4) - 0.01, {c: '#fff4cf', gem: true, detail: 0})
    for (const s of [-1, 1])
      b.bar(
        [[s * 0.1, 0.86, 0], [s * 0.26, 1.02, 0.02], [s * 0.2, 1.16, 0.02]],
        t => 0.03 * (1 - 0.7 * t),
        {c: '#8f7cff', n: 4, seg: 3},
      )
  },
  // four lantern sleeves and a skirt like a stack of clouds
  b => {
    for (const [y, r, c] of [[0.2, 0.27, '#7f8fe0'], [0.4, 0.21, '#a9b4f2'], [0.56, 0.15, '#d5dbff']])
      b.ball(r, 0, y, 0, {c, detail: 1, s: [1, 0.55, 1]})
    b.lathe([[0.08, 0.6], [0.12, 0.82], [0.055, 0.97]], 0, 0, 0, {n: 6, c: ['#5a63b8', '#a9b4f2']})
    for (const [s, y] of [[-1, 0.86], [1, 0.86], [-1, 0.7], [1, 0.7]]) {
      b.bar([[s * 0.09, y, 0], [s * 0.2, y - 0.03, 0]], 0.02, {c: '#d5dbff', n: 4, seg: 1})
      b.ball(0.075, s * 0.25, y - 0.05, 0, {c: '#ffd9a0', detail: 0, s: [1, 1.2, 1]})
    }
  },
]

export function buildDressRunway() {
  const M = LANDS.cloud.metal,
    b = builder(),
    deep = '#3d1f5e'
  b.at(X, F, Z, 0, () => {
    const O = oval(0.96),
      I = oval(0.9),
      n = O.length,
      flat = (p, q, y, c) => {
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n
          b.tri([p[i][0], y, p[i][1]], [p[j][0], y, p[j][1]], [q[j][0], y, q[j][1]], {c})
          b.tri([p[i][0], y, p[i][1]], [q[j][0], y, q[j][1]], [q[i][0], y, q[i][1]], {c})
        }
      }
    // skirt of cut opal: long facets, every second one tipped out
    const at = (p, y) => [p[0], y, p[1]]
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        steps = Math.max(1, Math.round(Math.hypot(O[j][0] - O[i][0], O[j][1] - O[i][1]) / 0.34))
      for (let k = 0; k < steps; k++) {
        const P = t => [lerp(O[i][0], O[j][0], t / steps), lerp(O[i][1], O[j][1], t / steps)],
          p = P(k),
          q = P(k + 1),
          m = P(k + 0.5),
          r = Math.hypot(m[0] - Math.sign(m[0]) * Math.min(A, Math.abs(m[0])), m[1]),
          o = [m[0] + ((m[0] - Math.sign(m[0]) * Math.min(A, Math.abs(m[0]))) / r) * 0.05, m[1] + (m[1] / r) * 0.05],
          c = GEM[(i * 3 + k) % 5]
        b.tri(at(p, 0.06), at(q, 0.06), at(o, 0.2), {c: mix(c, deep, 0.45)})
        b.tri(at(q, 0.06), at(q, TOP - 0.03), at(o, 0.2), {c: mix(c, deep, 0.2)})
        b.tri(at(q, TOP - 0.03), at(p, TOP - 0.03), at(o, 0.2), {c: sunlit(c, 0.2)})
        b.tri(at(p, TOP - 0.03), at(p, 0.06), at(o, 0.2), {c: mix(c, deep, 0.1)})
      }
    }
    const loop = (r, y, t, c) =>
      b.bar(
        [...oval(r), oval(r)[0]].map(p => at(p, y)),
        t,
        {c, n: 5, seg: 40, smooth: false},
      )
    loop(0.97, 0.045, 0.045, deep)
    loop(0.95, TOP, 0.035, M[0])
    flat(I, oval(0.8), TOP + 0.012, '#fff0f6')
    flat(oval(0.8), oval(0.36), TOP - 0.02, '#241534')
    loop(0.8, TOP + 0.015, 0.012, M[0])
    loop(0.36, TOP + 0.015, 0.012, M[0])
    {
      const q = oval(0.36)
      for (let i = 1; i < q.length - 1; i++) b.tri(at(q[0], TOP + 0.012), at(q[i], TOP + 0.012), at(q[i + 1], TOP + 0.012), {c: '#ff9cc6'})
    }
    // the folding mirror along the middle, tipped so guests of any height find themselves in it
    for (let i = 0; i < 4; i++) {
      const x0 = -1.28 + i * 0.58,
        z0 = i % 2 ? 0.1 : -0.1,
        z1 = -z0,
        h = 1.12 + 0.22 * sin((PI * (i + 0.5)) / 4),
        L = Math.hypot(0.58, 0.2),
        a = Math.atan2(z1 - z0, 0.58)
      b.at(x0 + 0.29, TOP, 0, a, () => {
        b.box(L, h + 0.08, 0.05, 0, h / 2 + 0.04, 0, {c: deep})
        for (const s of [-1, 1]) {
          b.box(L - 0.1, h - 0.06, 0.012, 0, h / 2 + 0.04, s * 0.032, {c: '#bfe6f2'})
          b.tri([-L / 2 + 0.08, h * 0.5, s * 0.041], [L / 2 - 0.08, h * 0.95, s * 0.041], [L / 2 - 0.08, h * 0.62, s * 0.041], {
            c: '#effcff',
          })
          b.tri([-L / 2 + 0.08, h * 0.5, s * 0.041], [L / 2 - 0.08, h * 0.62, s * 0.041], [L / 2 - 0.08, h * 0.95, s * 0.041], {
            c: '#effcff',
          })
        }
        b.ball(0.055, -L / 2, h + 0.12, 0, {c: GEM[i], gem: true, detail: 0, s: [1, 1.4, 1]})
      })
    }
    // the gate at the east end: two stems, a scalloped hood and curtains tied back
    for (const s of [-1, 1]) {
      b.bar(
        [[A + 0.02, 0, s * 0.88], [A + 0.02, 1.75, s * 0.88], [A + 0.02, 2.12, s * 0.6], [A + 0.02, 2.26, 0]],
        0.045,
        {c: M[0], n: 6, seg: 10},
      )
      b.ball(0.09, A + 0.02, 1.78, s * 0.88, {c: GEM[s + 1], gem: true, detail: 0, s: [1, 1.5, 1]})
      for (let i = 0; i < 5; i++) {
        const z = s * (0.84 - 0.07 * i),
          c = i % 2 ? '#d9437f' : '#f06aa0'
        b.bar(
          [
            [A + 0.02, 2.1 - 0.0 * i + 0.03 * i, s * (0.8 - 0.13 * i)],
            [A + 0.02, 1.55, s * (0.82 - 0.09 * i)],
            [A + 0.02, 1.02, s * (0.85 - 0.02 * i)],
            [A + 0.02, TOP + 0.03, s * (0.86 - 0.055 * i)],
          ],
          t => 0.05 + 0.02 * Math.abs(t - 0.62),
          {c, n: 5, seg: 7},
        )
      }
      b.ring(0.075, 0.022, A + 0.02, 1.03, s * 0.82, {c: M[0], n: 10, rx: PI / 2})
    }
    for (let i = 0; i < 9; i++) {
      const t = (i + 0.5) / 9,
        z = lerp(-0.78, 0.78, t),
        y = 2.24 - 0.42 * Math.abs(2 * t - 1) ** 2.2
      for (const s of [-1, 1])
        b.tri(
          [A + 0.02 + s * 0.03, y + 0.04, z - s * 0.1],
          [A + 0.02 + s * 0.03, y + 0.04, z + s * 0.1],
          [A + 0.02 + s * 0.05, y - 0.22, z],
          {c: i % 2 ? '#8f3fb0' : '#ffc0da'},
        )
    }
    for (let i = 0; i < 5; i++) {
      const a = (PI * (i + 0.5)) / 5
      for (const s of [-1, 1])
        b.tri(
          [A + 0.02, 2.3, s * 0.09 * sin(a)],
          [A + 0.02, 2.3 + 0.34 * sin(a), 0.42 * cos(a) * s],
          [A + 0.02, 2.3 + 0.34 * sin(a + 0.5), 0.42 * cos(a + 0.5) * s],
          {c: GEM[i]},
        )
    }
    // foot lamps on the stage edge, small and shaded, and a stool with a ribbon roll at the end
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        b.at(-1.4 + i * 0.56, TOP, s * 0.87, s < 0 ? PI : 0, () => {
          b.ball(0.035, 0, 0.03, 0, {c: '#fff0c0', glow: true, detail: 0})
          b.lathe([[0.06, 0], [0.055, 0.06], [0.0, 0.075]], 0, 0.0, 0.025, {n: 5, c: M[0]})
        })
      }
  })
  addTopFloorMeshes(b, 'dress runway')
  hangPrints('trail2', 'Vesperine', [-1, 1].map(s => ({key: 'couture-label', w: 0.6, h: 0.3, on: facing([X, F + 0.2, Z + s * 1.02], [0, s])})), {plan: true})
  ctx.sign?.('Next out: comet silk', X + A + 1.03, F + 0.2, Z, 0.9, 0.11, '#3d1f5e', PI / 2, '#ffe8b0')
  // slats and stands ride together
  const G = ctx.group('trail2'),
    make = (g, n, name, mat) => {
      const m = new T.InstancedMesh(g, mat, n)
      m.name = name
      m.frustumCulled = false
      m.userData.moving = m.userData.plan = true
      G.add(m)
      return m
    }
  const NS = 46,
    slats = make(new T.BoxGeometry(0.03, 0.012, 0.4), NS, 'runway belt', new T.MeshStandardMaterial({color: '#7d5aa8', roughness: 0.6}))
  const robes = DRESS.map((fn, i) => {
    const b = builder()
    b.lathe([[0.13, 0], [0.12, 0.03], [0.02, 0.05], [0.018, 0.14]], 0, 0, 0, {n: 6, c: M[0]})
    b.bar([[0, 0.1, 0], [0, 1.03, 0]], 0.018, {c: M[0], n: 4, seg: 1})
    fn(b)
    b.ball(0.035, 0, 1.03, 0, {c: M[0], detail: 0})
    return make(b.done(false).solid, 2, 'runway dress', solid)
  })
  const O = new T.Object3D()
  let u = 0
  const show = () => {
    for (let i = 0; i < NS; i++) {
      const [x, z, a] = on(u + (i * ROUND) / NS)
      O.position.copy(V(X + x, F + TOP - 0.008, Z + z))
      O.rotation.set(0, a, 0)
      O.scale.setScalar(1)
      O.updateMatrix()
      slats.setMatrixAt(i, O.matrix)
    }
    slats.instanceMatrix.needsUpdate = true
    for (let i = 0; i < 8; i++) {
      const w = u + (i * ROUND) / 8,
        [x, z, a] = on(w)
      O.position.copy(V(X + x, F + TOP, Z + z))
      O.rotation.set(0, a + PI / 2 + w * 1.1, 0)
      O.scale.setScalar(i > 3 ? 0.86 : 1)
      O.updateMatrix()
      robes[i % 4].setMatrixAt(i > 3 ? 1 : 0, O.matrix)
    }
    for (const m of robes) m.instanceMatrix.needsUpdate = true
  }
  show()
  every((t, dt = 0, view) => {
    const c = view?.cam?.position
    if (c && (Math.abs(c.y - F - 3) > 9 || Math.hypot(c.x - X, -c.z - Z) > 45)) return
    if (t === 0) u = 0
    const s = since(X, Z),
      fast = s >= 0 && s < 13 ? 1 + 2.4 * sin((PI * s) / 13) : 1
    u += Math.min(dt || 0, 0.1) * 0.16 * fast
    show()
  })
}
