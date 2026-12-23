// The keepers of two Attic shops and their floors: the conductor of the Crystal Choir with the floor that answers a step, and the
// six-armed weaver of the Opal Atelier.
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'
import {mix, PI, tau, sin, cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {time} from '../../core/clock.mjs'
import {addTopFloorMeshes, WEAVER} from '../../building/top-floor-groups.mjs'
import {Gem} from '../../building/spring/crystal.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {lerp, smoothPoints} from '../../core/curves.mjs'
const F = 12.08,
  GOLD = '#e8ae48',
  BONE = '#efe6d2'
const NOTES = ['#4fe3f2', '#7a8cff', '#c07bff', '#ff7fc4', '#ff8f5c', '#ffd25a', '#7ff0a8']
// Light in the seam runs along with the time, and a ring of it spreads from wherever the visitor stands.
const seamMat = new T.MeshBasicMaterial({vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3})
seamMat.onBeforeCompile = s => {
  s.uniforms.uTime = time
  s.vertexShader =
    'attribute vec2 aFlow;varying vec2 vF;varying vec3 vP;\n' +
    s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vF=aFlow;vP=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader =
    'uniform float uTime;varying vec2 vF;varying vec3 vP;\n' +
    s.fragmentShader.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
  float d=distance(vP.xz,cameraPosition.xz)*step(abs(vP.y-cameraPosition.y),2.6)+99.*step(2.6,abs(vP.y-cameraPosition.y));
  float key=smoothstep(.0,.06,fract(vF.x*2.))*smoothstep(1.,.94,fract(vF.x*2.));
  float run=pow(.5+.5*sin(vF.x*1.7-uTime*1.4),6.),hit=smoothstep(1.5,.2,d),wave=exp(-pow(d-fract(uTime*.7)*4.,2.)*5.)*smoothstep(4.,1.,d);
  diffuseColor.rgb*=(.3+.5*run+1.1*hit+.8*wave)*(.25+.75*key);diffuseColor.rgb+=vec3(.5)*hit*key;`,
    )
}
seamMat.customProgramCacheKey = () => 'choir-seam'

function choirFloor() {
  const g = new Gem(),
    b = builder(),
    [x0, z0, w, d] = [-35.4, 36.1, 9.3, 15.8],
    nx = 8,
    nz = 13,
    pt = (i, j) => {
      const e = i === 0 || j === 0 || i === nx || j === nz,
        k = j % 2 && i > 0 && i < nx ? 0.5 : 0
      return [
        x0 + (w * (i + k * 0.9 + (e ? 0 : (randomAt2Offset(i, j) - 0.5) * 0.5))) / nx,
        z0 + (d * (j + (e ? 0 : (randomAt2Offset(j, i + 9) - 0.5) * 0.5))) / nz,
      ]
    }
  const Y = F + 0.007,
    ink = ['#141040', '#1f1a5c', '#2a2478', '#3a2f94', '#15395f', '#1c5a7c', '#4a3aa8'],
    lines = []
  const cut = (A, B, C) => {
    // every stone is cut like a gem seen from above: a table with three bevels
    const c = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3],
      s = q => [lerp(q[0], c[0], 0.32), lerp(q[1], c[1], 0.32)],
      T3 = [A, B, C],
      I = T3.map(s),
      n = Math.floor(randomAt2Offset(c[0], c[1]) * 7),
      v = q => [q[0], Y, q[1]]
    const col = k => () => new T.Color(mix(ink[n], k > 1 ? '#6f7cf0' : k ? '#0b0828' : '#a98cf0', [0.16, 0.3, 0.26, 0.1][k]))
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3
      g.quad(v(T3[i]), v(I[i]), v(I[j]), v(T3[j]), col(i))
    }
    g.tri(v(I[0]), v(I[2]), v(I[1]), col(3))
    lines.push([A, B], [B, C], [C, A])
  }
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++) {
      const a = pt(i, j),
        c = pt(i + 1, j),
        e = pt(i + 1, j + 1),
        f = pt(i, j + 1)
      if (j % 2) {
        cut(a, f, c)
        cut(c, f, e)
      } else {
        cut(a, f, e)
        cut(a, e, c)
      }
    }
  const seen = new Set()
  for (const [A, B] of lines) {
    const k = [A, B]
      .map(q => q.map(v => v.toFixed(2)).join())
      .sort()
      .join('|')
    if (seen.has(k)) continue
    seen.add(k)
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
      u = ((B[1] - A[1]) / L) * 0.011,
      v = (-(B[0] - A[0]) / L) * 0.011,
      y = Y + 0.002,
      q = [[A[0] - u, y, A[1] - v], [B[0] - u, y, B[1] - v], [B[0] + u, y, B[1] + v], [A[0] + u, y, A[1] + v]]
    b.tri(q[0], q[1], q[2], {c: '#b98a3e'})
    b.tri(q[0], q[2], q[1], {c: '#b98a3e'})
    b.tri(q[0], q[2], q[3], {c: '#b98a3e'})
    b.tri(q[0], q[3], q[2], {c: '#b98a3e'})
  }
  const m = g.mesh(
    new T.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      roughness: 0.22,
      metalness: 0.1,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
    'choir floor',
  )
  ctx.group('pave2').add(m)
  addTopFloorMeshes(b, 'choir seams')
  // the one seam that plays
  const s = new Gem(),
    path = smoothPoints(
      [
        [-35.4, 38.2],
        [-33.6, 38.3],
        [-31.4, 38.5],
        [-29.4, 39.9],
        [-28.1, 42.4],
        [-28.9, 45],
        [-28.6, 48.2],
        [-30.8, 50.2],
        [-33.2, 49],
        [-33.4, 46.2],
        [-35.4, 44.6],
      ].map(([x, z]) => [x, 0, z]),
      110,
    )
  let run = 0
  for (let i = 0; i < 110; i++) {
    const A = path[i],
      B = path[i + 1],
      P = path[Math.max(0, i - 1)],
      N = path[Math.min(110, i + 2)],
      off = (a, c) => {
        const l = Math.hypot(c[0] - a[0], c[2] - a[2])
        return [(-(c[2] - a[2]) / l) * 0.12, ((c[0] - a[0]) / l) * 0.12]
      },
      [ax, az] = off(P, B),
      [bx, bz] = off(A, N),
      l = Math.hypot(B[0] - A[0], B[2] - A[2]),
      y = Y + 0.005,
      c = new T.Color(NOTES[Math.floor((run + l / 2) * 2) % 7])
    s.quad(
      [A[0] + ax, y, A[2] + az],
      [A[0] - ax, y, A[2] - az],
      [B[0] - bx, y, B[2] - bz],
      [B[0] + bx, y, B[2] + bz],
      () => c,
      [run, 1],
      [run, -1],
      [run + l, -1],
      [run + l, 1],
    )
    run += l
  }
  seamMat.side = T.DoubleSide
  ctx.group('trail2').add(s.mesh(seamMat, 'choir playing seam'))
}
const limb = (b, p, r, c) => b.bar(p, r, {c, n: 7, seg: 10})

function hand(b, [x, y, z], c, s = 1, up = 1) {
  b.ball(0.05 * s, x, y, z, {c, s: [1, 0.7, 1]})
  for (let i = 0; i < 4; i++) {
    const a = -0.9 + i * 0.6
    b.bar(
      [
        [x, y, z],
        [x + 0.07 * s * sin(a), y + 0.05 * s * up, z - 0.06 * s * cos(a)],
        [x + 0.09 * s * sin(a), y + 0.12 * s * up, z - 0.075 * s * cos(a)],
      ],
      t => 0.016 * s * (1 - 0.5 * t),
      {c, n: 4, seg: 4},
    )
  }
}
const CONDUCT = [-33.5, 40.65, -0.86]

function conductor() {
  const b = builder(),
    gl = builder(),
    [X, Z, ang] = CONDUCT
  b.at(X, F, Z, ang, () => {
    // table: pale top with a gold line, pleated plum skirt
    b.lathe([[1.0, 0], [1.04, 0.08], [0.98, 0.12]], 0, 0, 0, {n: 28, c: [GOLD, '#8d5a2b'], s: [1.25, 1, 0.72]})
    b.lathe([[0.97, 0.1], [0.94, 0.8]], 0, 0, 0, {n: 28, c: ['#4a1540', '#8a2f66'], s: [1.25, 1, 0.72]})
    for (let i = 0; i < 36; i++) {
      const a = (tau * i) / 36
      b.cyl(0.026, 0.7, 1.2 * cos(a), 0.46, 0.69 * sin(a), {c: i % 2 ? '#a63d7c' : '#5d1c4c', n: 5})
    }
    b.lathe(
      [[1.02, 0.8], [1.1, 0.84], [1.1, 0.9], [1.06, 0.92], [0, 0.925]],
      0,
      0,
      0,
      {n: 32, c: ['#a98f86', '#f2e4d4'], s: [1.25, 1, 0.72]},
    )
    b.bar(
      Array.from({length: 25}, (_, i) => [1.375 * cos((tau * i) / 24), 0.87, 0.79 * sin((tau * i) / 24)]),
      0.014,
      {c: '#ffe0a0', n: 4, seg: 48},
    )
    b.bar(
      Array.from({length: 25}, (_, i) => [1.2 * cos((tau * i) / 24), 0.93, 0.68 * sin((tau * i) / 24)]),
      0.007,
      {c: GOLD, n: 4, seg: 48},
    )
    const y = 0.93
    // three boxes to open: a barn that shows a stage, a numbered lock case, a round window to somewhere green
    b.at(-0.72, y, -0.05, 0.12, () => {
      b.chamfer(0.36, 0.36, 0.26, 0, 0.18, 0, {c: ['#17131f', '#3a3345'], r: 0.02})
      for (const s of [-1, 1])
        b.slab([[0, 0.36], [s * 0.22, 0.33], [s * 0.22, 0.37], [0, 0.55], [0, 0.5]], 0.3, 0, 0, 0, {c: s > 0 ? '#c23a35' : '#e0564a'})
      b.slab([[-0.16, 0.36], [0.16, 0.36], [0, 0.5]], 0.26, 0, 0, 0, {c: '#8a2a2c'})
      b.box(0.06, 0.06, 0.01, 0, 0.415, -0.137, {c: '#fff1c8', glow: true})
      b.box(0.25, 0.26, 0.02, 0, 0.17, -0.128, {c: GOLD})
      b.box(0.21, 0.22, 0.02, 0, 0.17, -0.132, {c: '#ffb765', glow: true})
      for (let i = 0; i < 4; i++) b.box(0.21, 0.02, 0.02, 0, 0.27 - i * 0.024, -0.138, {c: '#fff6e4'})
      for (let i = 0; i < 5; i++) b.box(0.012, 0.05 + 0.02 * (i % 2), 0.01, -0.07 + 0.035 * i, 0.16, -0.144, {c: NOTES[i], glow: true})
      b.box(0.2, 0.02, 0.03, 0, 0.07, -0.14, {c: '#8a4a2c'})
    })
    b.at(0, y, 0.02, 0, () => {
      b.chamfer(0.46, 0.27, 0.24, 0, 0.145, 0, {c: ['#121018', '#37323f'], r: 0.03})
      b.box(0.4, 0.03, 0.01, 0, 0.25, -0.122, {c: '#ffb52a'})
      for (let i = 0; i < 6; i++) b.box(0.03, 0.032, 0.012, -0.17 + i * 0.068, 0.25, -0.123, {c: '#17131f', rz: 0.5})
      b.bar([[-0.1, 0.28, 0], [-0.09, 0.36, 0], [0.09, 0.36, 0], [0.1, 0.28, 0]], 0.022, {c: '#ff7a3a', n: 6})
      for (const s of [-1, 1]) {
        b.cyl(0.085, 0.13, s * 0.095, 0.135, -0.09, {c: ['#5b5666', '#8f889c'], rz: PI / 2, n: 12})
        b.ball(0.024, s * 0.2, 0.05, -0.11, {c: GOLD})
        b.ball(0.024, s * 0.2, 0.22, -0.11, {c: GOLD})
      }
      for (const f of [
        [-0.095, 0.135, 0.015, 0.1],
        [0.12, 0.135, 0.014, 0.1],
        [0.085, 0.18, 0.055, 0.014],
        [0.09, 0.135, 0.05, 0.014],
        [0.085, 0.09, 0.055, 0.014],
      ])
        b.box(f[2], f[3], 0.012, f[0], f[1], -0.178, {c: '#ff8a3a', glow: true})
    })
    b.at(0.7, y, -0.03, -0.12, () => {
      b.chamfer(0.3, 0.06, 0.18, 0, 0.03, 0, {c: ['#5a3520', '#a06a3a'], r: 0.02})
      b.ring(0.17, 0.045, 0, 0.24, 0, {c: ['#8a5a2c', '#e8b050'], n: 20})
      b.ring(0.135, 0.014, 0, 0.24, -0.04, {c: '#57f3f0', glow: true, n: 22})
      b.cyl(0.13, 0.02, 0, 0.24, 0, {c: '#1d6a5a', rx: PI / 2, n: 18, glow: true})
      for (let i = 0; i < 5; i++)
        b.ball(0.04, 0.06 * cos(i * 1.3), 0.24 + 0.06 * sin(i * 1.3), -0.02, {
          c: ['#8fe07a', '#4fc0a0', '#d8f08a'][i % 3],
          glow: true,
          s: [1, 1, 0.3],
          detail: 0,
        })
      for (let i = 0; i < 6; i++) b.ball(0.014, 0.17 * cos((i * PI) / 3), 0.24 + 0.17 * sin((i * PI) / 3), -0.045, {c: '#ffe7a0'})
    })
    b.at(1.05, y, -0.18, 0.3, () => {
      b.ring(0.06, 0.022, 0, 0.24, 0, {c: GOLD, n: 10})
      b.ball(0.02, -0.022, 0.25, -0.02, {c: '#57f3f0', glow: true})
      b.ball(0.02, 0.022, 0.25, -0.02, {c: '#57f3f0', glow: true})
      b.bar([[0, 0.18, 0], [0.01, 0.02, 0]], 0.016, {c: GOLD, n: 5, seg: 2})
      for (const q of [0.04, 0.09]) b.box(0.06, 0.025, 0.02, 0.035, q, 0, {c: '#7ff0ea', glow: true})
    })
    // three notes fall from the chimes, one to each box
    for (const [u, z, c] of [[-0.72, -0.05, '#4fe3f2'], [0, 0.02, '#ffc23a'], [0.7, -0.03, '#ff5a5a']]) {
      b.bar([[u, 1.5, z], [u, 5.05, z]], 0.01, {c, glow: true, n: 4, seg: 2})
      b.ring(0.26, 0.012, u, 0.94, z, {c, glow: true, rx: PI / 2, n: 24})
      for (let k = 0; k < 5; k++)
        b.ball(0.022, u, 1.7 + k * 0.62 + 0.2 * randomAt2Offset(k, u), z, {c, gem: true, glow: true, s: [0.8, 1.6, 0.8], detail: 0})
      b.lathe([[0, 0], [0.09, 0.16], [0.09, 0.62], [0.05, 0.68]], u, 5, z, {n: 4, c: [c, '#f4fbff'], glow: true})
      gl.at(X, F, Z, ang, () =>
        gl.lathe([[0.05, 4.1], [0.2, 0]], u, 0.94, z, {n: 10, c, glass: true}),
      )
    }
    // the conductor, 2.8 m tall, in a long pale coat with one red line
    b.at(-0.28, 0, 1.28, 0, () => {
      const S = '#a58a9c',
        S2 = '#c9b0bd',
        C = '#e8dcc6',
        R = '#d23a3a'
      for (const s of [-1, 1]) {
        limb(b, [[s * 0.13, 0.06, 0], [s * 0.12, 0.6, -0.02], [s * 0.1, 1.2, 0]], 0.085, ['#17131f', '#312b3a'])
        b.ball(0.1, s * 0.14, 0.05, -0.06, {c: '#17131f', s: [0.8, 0.55, 1.5]})
        for (let i = 0; i < 4; i++) b.ball(0.014, s * 0.2, 0.35 + i * 0.16, -0.05, {c: '#d8c9a8', detail: 0})
      }
      b.lathe(
        [
          [0.4, 0.62],
          [0.34, 0.95],
          [0.2, 1.38],
          [0.19, 1.5],
          [0.285, 1.8],
          [0.27, 1.94],
          [0.15, 2.03],
          [0.125, 2.06],
          [0.15, 2.24],
          [0.12, 2.24],
        ],
        0,
        0,
        0,
        {n: 12, c: ['#b9a88f', C], s: [1, 1, 0.8]},
      )
      for (const s of [-1, 1]) {
        const p = [[s * 0.12, 1.3, 0.16], [s * 0.36, 1.1, 0.24], [s * 0.56, 0.3, 0.5], [s * 0.3, 0.12, 0.52], [s * 0.1, 0.62, 0.36]]
        for (let i = 1; i < 4; i++) {
          const q = [p[0], p[i], p[i + 1]]
          b.tri(...q, {c: C})
          b.tri(q[0], q[2], q[1], {c: '#8a2f3a'})
        }
        b.bar([p[0], p[1], p[2], p[3]], 0.014, {c: R, n: 4, seg: 12})
      }
      b.slab([[-0.11, 0.6], [0.12, 0.6], [0.05, 1.3], [-0.02, 1.3]], 0.02, 0, 0, -0.262, {c: '#211c29', rx: -0.13})
      b.bar(
        [
          [0.06, 2.2, -0.115],
          [0.07, 1.95, -0.2],
          [-0.03, 1.84, -0.235],
          [0.03, 1.62, -0.2],
          [0, 1.4, -0.165],
          [-0.07, 1, -0.265],
          [-0.13, 0.62, -0.32],
        ],
        0.014,
        {c: R, n: 4, seg: 22},
      )
      b.bar(
        Array.from({length: 13}, (_, i) => [0.15 * cos((tau * i) / 12), 2.245, 0.12 * sin((tau * i) / 12)]),
        0.012,
        {c: R, n: 4, seg: 20},
      )
      for (let i = 0; i < 4; i++) b.ring(0.077, 0.014, 0, 2.27 + i * 0.045, 0, {c: S, rx: PI / 2, n: 10})
      b.cyl(0.07, 0.24, 0, 2.33, 0, {c: S, n: 9})
      b.ball(0.2, 0, 2.63, 0.06, {c: [S, S2], detail: 3, s: [0.92, 0.82, 1.75], rx: 0.32})
      b.ball(0.13, 0, 2.5, -0.13, {c: [S, S2], detail: 2, s: [0.85, 1.05, 0.95]})
      b.ball(0.03, 0, 2.52, -0.262, {c: S2, s: [0.7, 1.6, 0.8]})
      for (const s of [-1, 1]) {
        b.ball(0.062, s * 0.085, 2.585, -0.225, {c: '#1a1426', detail: 2, s: [1.35, 0.62, 0.5], rz: s * 0.32})
        b.ball(0.042, s * 0.08, 2.582, -0.25, {c: '#5fd0dc', glow: true, s: [1.1, 0.7, 0.4], rz: s * 0.32})
        b.ball(0.014, s * 0.076, 2.585, -0.27, {c: '#120c1c'})
        b.bar([[s * 0.02, 2.6, -0.255], [s * 0.085, 2.635, -0.25], [s * 0.16, 2.64, -0.19]], 0.014, {c: S, n: 4, seg: 5})
      }
      b.bar([[-0.045, 2.435, -0.245], [0, 2.43, -0.255], [0.045, 2.435, -0.245]], 0.009, {c: '#6a4a5c', n: 4, seg: 3})
      limb(
        b,
        [[-0.24, 1.86, 0], [-0.46, 1.52, -0.04], [-0.6, 1.62, -0.36]],
        t => 0.095 - 0.03 * t,
        C,
      )
      limb(b, [[-0.56, 1.6, -0.28], [-0.66, 1.76, -0.48]], 0.05, S)
      b.ring(0.075, 0.018, -0.59, 1.63, -0.34, {c: R, n: 10, rx: 0.7})
      hand(b, [-0.68, 1.82, -0.52], S2, 1.35, 1)
      limb(
        b,
        [[0.24, 1.86, 0], [0.5, 1.56, 0.1], [0.25, 1.36, -0.08]],
        t => 0.095 - 0.03 * t,
        C,
      )
      hand(b, [0.22, 1.34, -0.12], S2, 1, -0.4)
      // the red wire cube with its black bead
      b.at(-0.7, 2.2, -0.55, 0.5, () => {
        const r = 0.2
        for (const u of [-r, r])
          for (const v of [-r, r]) {
            for (const p of [[[u, v, -r], [u, v, r]], [[u, -r, v], [u, r, v]], [[-r, u, v], [r, u, v]]])
              b.bar(p, 0.011, {c: '#ff4a4a', glow: true, n: 4, seg: 2})
            for (const w of [-r, r]) b.ball(0.022, u, v, w, {c: '#ff9a8a', glow: true, detail: 0})
          }
        b.ball(0.065, 0, 0, 0, {c: '#17101f', detail: 2})
        b.ball(0.015, -0.02, 0.03, -0.055, {c: '#ffffff', glow: true})
      })
    })
  })
  addTopFloorMeshes(b, 'choir conductor')
  addTopFloorMeshes(gl, 'choir light')
}

function weaver() {
  const b = builder(),
    [X, Z, ang] = WEAVER,
    D = '#3d3160',
    D2 = '#7564a0'
  b.at(
    X,
    F,
    Z,
    ang,
    () => {
      b.lathe(
        [[1.28, 0], [1.3, 0.1], [1.22, 0.14], [1.22, 0.3], [1.28, 0.34], [1.2, 0.38], [0, 0.385]],
        0,
        0,
        0,
        {n: 24, c: ['#5c3f78', '#e6c3e8'], s: [1, 1, 0.86]},
      )
      for (let i = 0; i < 16; i++) {
        const a = (tau * i) / 16
        b.ball(0.06, 1.24 * cos(a), 0.22, 1.07 * sin(a), {c: NOTES[i % 7], gem: true, glow: true, s: [0.8, 1.5, 0.8]})
      }
      b.bar(
        Array.from({length: 25}, (_, i) => [1.27 * cos((tau * i) / 24), 0.35, 1.09 * sin((tau * i) / 24)]),
        0.02,
        {c: GOLD, n: 5, seg: 48},
      )
      b.at(0, 0.38, 0.2, 0, () => {
        b.lathe(
          [
            [0.62, 0],
            [0.55, 0.06],
            [0.3, 0.4],
            [0.2, 0.85],
            [0.19, 1.05],
            [0.26, 1.45],
            [0.25, 1.58],
            [0.12, 1.72],
            [0.075, 1.8],
            [0.07, 1.96],
          ],
          0,
          0,
          0,
          {n: 14, c: [D, D2]},
        )
        b.ball(0.17, 0, 2.1, -0.01, {c: [D, D2], detail: 3, s: [0.86, 1.1, 0.95]})
        b.ball(0.03, 0, 2.05, -0.17, {c: D2, s: [0.7, 1.6, 0.8]})
        // pale silk wound round the body and over one shoulder
        for (let i = 0; i < 5; i++) {
          const y = 0.5 + i * 0.21
          b.bar(
            Array.from({length: 12}, (_, k) => {
              const a = (k * tau) / 11 + i,
                r = lerp(0.29, 0.215, Math.min(1, i / 2.5)) + 0.035 * (i === 4)
              return [r * cos(a), y + (0.2 * k) / 11, r * sin(a)]
            }),
            0.075,
            {c: [mix(BONE, '#b79fb8', 0.35), BONE], n: 5, seg: 22},
          )
        }
        b.bar(
          [[-0.22, 1.35, -0.18], [0, 1.5, -0.24], [0.2, 1.68, -0.12], [0.22, 1.7, 0.08], [0.1, 1.5, 0.24]],
          0.07,
          {c: BONE, n: 6, seg: 14},
        )
        for (let i = 0; i < 4; i++)
          b.bar(
            [[0.2, 0.9, 0.16], [0.32 + 0.05 * i, 0.5, 0.28 + 0.06 * i], [0.3 + 0.12 * i, 0.06, 0.4 + 0.05 * i]],
            t => 0.05 + 0.04 * t,
            {c: i % 2 ? BONE : '#d9cbd6', n: 4, seg: 8},
          )
        // tall crown, veil and the band of pearls that covers the eyes
        b.lathe(
          [[0.17, 2.14], [0.165, 2.28], [0.2, 2.44], [0.27, 2.6], [0.25, 2.63], [0, 2.58]],
          0,
          0,
          0,
          {n: 10, c: [mix(BONE, '#b79fb8', 0.3), '#fffaf0']},
        )
        for (const y of [2.2, 2.235]) b.ring(0.176, 0.018, 0, y, 0, {c: '#2a2036', rx: PI / 2, n: 12})
        for (const s of [-1, 0, 1])
          b.bar(
            [[s * 0.14, 2.2, 0.1], [s * 0.2, 1.95, 0.17], [s * 0.26, 1.62, 0.24]],
            t => 0.09,
            {c: mix(BONE, '#d9b9dc', 0.3), n: 4, seg: 6},
          )
        for (let i = 0; i < 7; i++) {
          const a = -PI / 2 + (i - 3) * 0.27
          b.ball(0.02, 0.158 * cos(a), 2.11, 0.168 * sin(a) - 0.01, {c: '#fff3dc', glow: true, detail: 1})
        }
        // loom board held low by two hands; the four others draw the threads
        const E = (u, v, h = 0) => [u, 1.05 - v * 0.32 + h, -0.5 - v * 0.62]
        b.tri(E(-0.62, -0.35), E(-0.62, 0.45), E(0.62, 0.45), {c: BONE})
        b.tri(E(-0.62, -0.35), E(0.62, 0.45), E(0.62, -0.35), {c: BONE})
        b.tri(E(-0.62, -0.35), E(0.62, 0.45), E(-0.62, 0.45), {c: BONE})
        b.tri(E(-0.62, -0.35), E(0.62, -0.35), E(0.62, 0.45), {c: BONE})
        for (const q of [
          [E(-0.62, -0.35, 0.03), E(0.62, -0.35, 0.03)],
          [E(-0.62, 0.45, 0.03), E(0.62, 0.45, 0.03)],
          [E(-0.62, -0.35, 0.03), E(-0.62, 0.45, 0.03)],
          [E(0.62, -0.35, 0.03), E(0.62, 0.45, 0.03)],
        ])
          b.bar(q, 0.035, {c: ['#c79b5a', '#f2d9a4'], n: 5, seg: 2})
        const hue = ['#ff4f6a', '#ff8a3a', '#ffd23a', '#8fe05a', '#3fd8c0', '#4f9aff', '#9a6aff', '#e26ad8'],
          hands = [[-0.98, 1.95, -0.5], [-0.95, 1.42, -0.62], [0.98, 2.05, -0.42], [1.02, 1.5, -0.6]]
        for (let i = 0; i < 24; i++) {
          const u = lerp(-0.57, 0.57, i / 23),
            c = hue[(((i % 24) * 8) / 24) | 0]
          b.bar([E(u, -0.33, 0.05), E(u, 0.43, 0.05)], 0.008, {c, glow: true, n: 3, seg: 2})
          for (const v of [-0.35, 0.45]) b.ball(0.014, ...E(u, v, 0.07), {c: GOLD, detail: 0})
          const h = hands[i < 6 ? 0 : i < 12 ? 1 : i < 18 ? 3 : 2]
          b.bar([E(u, ((i % 3) - 1) * 0.25, 0.05), h], 0.0045, {c, glow: true, n: 3, seg: 2})
        }
        hands.forEach(([x, y, z], i) => {
          const s = Math.sign(x),
            sy = 1.62 - 0.12 * (i % 2)
          limb(
            b,
            [[s * 0.2, sy, 0], [s * 0.62, sy + 0.02 + (i % 2 ? -0.1 : 0.1), 0.05], [x, y, z]],
            t => 0.062 - 0.028 * t,
            [D, D2],
          )
          hand(b, [x, y, z], D2, 1.15, 1)
          b.ring(0.058, 0.018, lerp(s * 0.62, x, 0.75), lerp(sy, y, 0.75), lerp(0.05, z, 0.75), {c: BONE, n: 9, ry: s * 1.1})
        })
        for (const s of [-1, 1]) {
          limb(
            b,
            [[s * 0.2, 1.42, -0.03], [s * 0.52, 1.12, -0.05], [s * 0.6, 0.98, -0.42]],
            t => 0.06 - 0.025 * t,
            [D, D2],
          )
          hand(b, [s * 0.62, 0.96, -0.46], D2, 1.1, 0.6)
          b.ring(0.055, 0.018, s * 0.57, 1.03, -0.28, {c: BONE, n: 9, rx: 0.4})
        }
      })
      // finished cloth runs off the loom and over the step
      const n = 14
      for (let i = 0; i < n; i++)
        for (let k = 0; k < 8; k++) {
          const p = (i, k) => {
              const t = i / n
              return [
                lerp(-0.46, 0.46, k / 8) * (1 + 0.25 * t),
                Math.max(0.03, 1.22 - 1.25 * Math.pow(t, 0.7) + 0.03 * sin(k * 2 + i)) + 0.38 * (1 - t) * 0.1,
                -0.62 - 0.95 * t - 0.03 * cos(k * 1.7),
              ]
            },
            A = p(i, k),
            B = p(i, k + 1),
            C = p(i + 1, k + 1),
            E = p(i + 1, k),
            c = mix(hue(k), '#fff2ff', 0.25 + 0.25 * randomAt2Offset(i, k))
          b.tri(A, B, C, {c})
          b.tri(A, C, B, {c})
          b.tri(A, C, E, {c})
          b.tri(A, E, C, {c})
        }
    },
    0.82,
  )
  function hue(k) {
    return ['#ff6f86', '#ff9a5a', '#ffd95a', '#a0e87a', '#5fe0cc', '#6fa8ff', '#a98aff', '#ea86dc'][k]
  }
  addTopFloorMeshes(b, 'opal weaver')
}

// Crystal organ on the long wall west of the choir: pipes over a stave whose notes repeat the colours of the floor's seam.
function organ() {
  const b = builder(),
    z = 36.06,
    x0 = -39.3,
    x1 = -34.0,
    n = 27,
    W = x1 - x0
  b.box(W + 0.3, 0.1, 0.16, (x0 + x1) / 2, F + 1.32, z + 0.06, {c: ['#8d5a2b', GOLD]})
  b.box(W + 0.1, 3.3, 0.04, (x0 + x1) / 2, F + 3.0, z + 0.01, {c: ['#2c1a5a', '#3f2a86']})
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1),
      x = lerp(x0 + 0.1, x1 - 0.1, u),
      h = 1.0 + 1.45 * Math.pow(Math.abs(2 * u - 1), 1.3) + 0.35 * Math.cos(u * tau * 2.5) * 0.4,
      c = NOTES[i % 7],
      r = 0.07 + 0.022 * Math.abs(2 * u - 1),
      y = F + 4.75 - h
    b.lathe([[0, -0.22], [r, 0], [r, h], [r * 0.6, h + 0.1]], x, y, z + 0.14, {n: 6, c: [mix(c, '#1b1450', 0.45), mix(c, '#ffffff', 0.25)]})
    b.lathe([[0, -0.23], [r * 1.05, -0.01], [r * 1.05, 0.05]], x, y, z + 0.14, {n: 6, c, glow: true})
    b.box(0.05, 0.16, 0.012, x, y + 0.3, z + 0.14 + r * 0.9, {c: '#0f0a2e'})
  }
  for (const [y, h] of [[4.35, 0.09], [3.72, 0.05]])
    b.box(W + 0.2, h, 0.05, (x0 + x1) / 2, F + y, z + 0.25, {c: GOLD})
  for (const x of [x0 - 0.12, x1 + 0.12]) {
    b.bar([[x, F + 1.3, z + 0.1], [x, F + 4.6, z + 0.1], [x, F + 4.95, z + 0.16]], 0.075, {c: ['#8d5a2b', GOLD], n: 7, seg: 5})
    b.ball(0.14, x, F + 5.05, z + 0.16, {c: '#c9b6ff', gem: true, glow: true, s: [0.8, 1.5, 0.8]})
  }
  for (let k = 0; k < 5; k++)
    b.bar(
      Array.from({length: 9}, (_, i) => [lerp(x0, x1, i / 8), F + 1.52 + k * 0.075 + 0.07 * sin(i * 1.1), z + 0.05]),
      0.007,
      {c: '#e9c97a', n: 4, seg: 26},
    )
  for (let i = 0; i < 19; i++) {
    const u = (i + 0.6) / 19.6,
      x = lerp(x0, x1, u),
      k = Math.floor(randomAt2Offset(i, 3) * 5),
      y = F + 1.52 + k * 0.075 + 0.07 * sin(u * 8.8),
      c = NOTES[k + (i % 2)]
    b.ball(0.052, x, y, z + 0.08, {c, glow: true, s: [1.25, 0.9, 0.6], detail: 1})
    b.bar([[x + 0.05, y, z + 0.08], [x + 0.05, y + 0.3, z + 0.08]], 0.009, {c: '#fff0c4', n: 4, seg: 2})
    if (i % 3 === 0)
      b.bar([[x + 0.05, y + 0.3, z + 0.08], [x + 0.14, y + 0.2, z + 0.08]], 0.014, {c: '#fff0c4', n: 4, seg: 2})
  }
  addTopFloorMeshes(b, 'choir organ')
}

export function buildChoirConductorAndWeaver() {
  organ()
  choirFloor()
  conductor()
  weaver()
}
