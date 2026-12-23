// Painter of the receiving bay: the crew and crane share one baked mesh, built here in plan metres.
// Dark lower rings give the small objects reflected violet from the floor, even at night.
import * as T from 'three'
import {addScaled, cross} from '../../../core/points.mjs'
import {cos, sin, ctx} from '../../../core/scene-context.mjs'
import {tau} from '../../../core/math.mjs'
import {cachedTriple} from '../../../core/colors.mjs'

export function createReceivingPaint({e, G}) {
  const {sign, TOP: {I1}} = e
  const ink = '#201833',
    navy = '#25225a',
    plum = '#7c3264',
    rose = '#fa3974',
    gold = '#ffaf19',
    sun = '#ffe66c',
    orange = '#ef6624',
    cream = '#fff5cc',
    mint = '#96ffdf',
    aqua = '#1dcabb',
    ocean = '#106084',
    steel = '#939ddd',
    paper = '#fff1da',
    cobalt = '#2464cc',
    sky = '#6fd6ff',
    lime = '#b8f542'
  const both = [-1, 1],
    verts = [],
    colors = [],
    wash = [],
    tints = [],
    palette = new Map()

  const tone = (c, k) => cachedTriple(c).map(v => Math.min(1, v * k))

  const mix = (a, b, t) => addScaled(a, addScaled(b, a, -1), t)
  const norm = a => {
    const l = Math.hypot(...a) || 1
    return a.map(v => v / l)
  }

  function tri(a, b, c, A, B = A, C = A) {
    verts.push(...a, ...b, ...c)
    colors.push(...cachedTriple(A), ...cachedTriple(B), ...cachedTriple(C))
  }
  function quad(a, b, c, d, A, B = A, C = A, D = A) {
    tri(a, b, c, A, B, C)
    tri(a, c, d, A, C, D)
  }
  // First axis is the axis of extrusion. A front facing east uses the other two in z,y order.
  const axes = [
    (x, y, z, u, v, h) => [x + h, y + v, z + u],
    (x, y, z, u, v, h) => [x + u, y + h, z + v],
    (x, y, z, u, v, h) => [x + u, y + v, z + h],
  ]
  function ring(x, y, z, u, v, axis = 1, n = 8) {
    return Array.from({length: n}, (_, i) => axes[axis](x, y, z, u * cos((i * tau) / n), v * sin((i * tau) / n), 0))
  }
  function cap(p, c) {
    for (let i = 2; i < p.length; i++) tri(p[0], p[i - 1], p[i], c)
  }
  function join(a, b, lo, hi) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length,
        k = 0.77 + 0.23 * cos((tau * (i + 0.5)) / a.length - 1.04),
        c = tone(lo, k),
        d = tone(hi, k)
      quad(a[i], a[j], b[j], b[i], c, c, d, d)
    }
  }
  function drum(x, y, z, r, h, c, axis = 1, n = 10, v = r) {
    const a = ring(x, y, z, r, v, axis, n),
      b = a.map(p => p.slice())
    for (let i = 0; i < n; i++) {
      a[i][axis] -= h / 2
      b[i][axis] += h / 2
    }
    cap(a, tone(c, 0.6))
    join(a, b, tone(c, 0.65), c)
    cap(b, c)
  }
  function orb(x, y, z, w, h, d, c, hi = tone(c, 1.4), n = 7) {
    const a = ring(x, y - h * 0.32, z, w, d, 1, n),
      b = ring(x, y + h * 0.48, z, w * 0.91, d * 0.91, 1, n)
    join(a, b, tone(c, 0.62), c)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      tri(a[i], a[j], [x, y - h, z], tone(c, 0.64), tone(c, 0.55), tone(c, 0.26))
      tri(b[i], b[j], [x, y + h, z], c, tone(c, 0.89), hi)
    }
  }
  function bar(a, b, r, c, d = r) {
    const n = norm(addScaled(b, a, -1)),
      u = norm(cross(n, Math.abs(n[1]) > 0.97 ? [1, 0, 0] : [0, 1, 0])),
      v = cross(u, n)
    const corners = p =>
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => addScaled(addScaled(p, u, s * d), v, t * r))
    const l = corners(a),
      h = corners(b)
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      quad(l[i], l[j], h[j], h[i], tone(c, [0.39, 0.82, 1.32, 0.64][i]))
    }
    cap(l, tone(c, 0.5))
    cap(h, c)
  }
  function pipe(path, r, c) {
    for (let i = 1; i < path.length; i++) bar(path[i - 1], path[i], r, c)
  }
  // Faceted chain of alternating flat/edge oval links along a->b for crane hoists.
  function chain(a, b, n, r, c, hi = steel) {
    for (let i = 0; i < n; i++) {
      const p = mix(a, b, i / n),
        q = mix(a, b, (i + 1) / n),
        m = mix(p, q, 0.5),
        odd = i % 2
      block(
        m[0],
        m[1],
        m[2],
        odd ? r * 1.9 : r * 0.95,
        Math.hypot(...addScaled(q, p, -1)) * 0.92,
        odd ? r * 0.95 : r * 1.9,
        odd ? c : tone(c, 0.8),
        odd ? hi : c,
        r * 0.28,
      )
    }
  }
  function block(x, y, z, w, h, d, c, hi = tone(c, 1.2), bevel = 0) {
    const X = w / 2,
      Z = d / 2,
      b = bevel
    const pts = b
      ? [[-X + b, -Z], [X - b, -Z], [X, -Z + b], [X, Z - b], [X - b, Z], [-X + b, Z], [-X, Z - b], [-X, -Z + b]]
      : [[-X, -Z], [X, -Z], [X, Z], [-X, Z]]
    const p = pts.map(([u, v]) => [x + u, y - h / 2, z + v]),
      q = p.map(v => addScaled(v, [0, h, 0]))
    join(p, q, c, hi)
    cap(p, tone(c, 0.4))
    cap(q, hi)
  }
  // Winged diamond freight emblem facing east (+x) or south/north (dir on z).
  function badge(x, y, z, s) {
    const gem = (dx, r, c) =>
      quad([x + dx, y + r * s, z], [x + dx, y, z + s * r], [x + dx, y - r * s, z], [x + dx, y, z - s * r], c, c, tone(c, 0.57), c)
    gem(0, 0.95, ink)
    gem(0.004, 0.81, gold)
    gem(0.008, 0.69, navy)
    gem(0.012, 0.52, mint)
    for (const side of both)
      for (let i = 0; i < 3; i++) {
        const a = y + (0.35 - i * 0.32) * s
        bar(
          [x + 0.004, a, z + side * s * (0.68 + 0.1 * (1 - i))],
          [x + 0.004, a + s * 0.09, z + side * s * (2.05 - 0.25 * i)],
          s * 0.115,
          mint,
          0.009,
        )
      }
  }
  function badgeZ(x, y, z, s, dir = -1) {
    const gem = (dz, r, c) =>
      quad([x, y + r * s, z + dz], [x + s * r, y, z + dz], [x, y - r * s, z + dz], [x - s * r, y, z + dz], c, c, tone(c, 0.57), c)
    gem(0, 0.95, ink)
    gem(dir * 0.004, 0.81, gold)
    gem(dir * 0.008, 0.69, navy)
    gem(dir * 0.012, 0.52, mint)
    for (const side of both)
      for (let i = 0; i < 3; i++) {
        const a = y + (0.35 - i * 0.32) * s
        bar(
          [x + side * s * (0.68 + 0.1 * (1 - i)), a, z + dir * 0.005],
          [x + side * s * (2.05 - 0.25 * i), a + s * 0.09, z + dir * 0.005],
          s * 0.115,
          mint,
          0.009,
        )
      }
  }
  function overlay(pts, c, alpha) {
    for (let i = 2; i < pts.length; i++)
      for (const j of [0, i - 1, i]) {
        wash.push(...pts[j])
        tints.push(...cachedTriple(c), Array.isArray(alpha) ? alpha[j] : alpha)
      }
  }
  function shade(x, z, w, d, y = I1 + 0.006, c = '#170b31', a = 0.78) {
    const p = ring(x, y, z, w, d, 1, 12)
    for (let i = 0; i < p.length; i++) overlay([[x, y, z], p[i], p[(i + 1) % p.length]], c, [a, 0, 0])
  }
  function glowDisc(x, y, z, u, v, axis, c, a = 0.42) {
    const p = ring(x, y, z, u, v, axis, 10)
    for (let i = 0; i < p.length; i++) overlay([[x, y, z], p[i], p[(i + 1) % p.length]], c, [a, 0, 0])
  }
  function lightCone(x, y, z, r0, r1, h, c, a = 0.15) {
    const top = ring(x, y, z, r0, r0, 1, 8),
      bot = ring(x, y - h, z, r1, r1, 1, 8)
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8
      overlay([top[i], top[j], bot[j], bot[i]], c, [a, a, 0, 0])
    }
  }
  function flush() {
    for (const [p, c, fade] of [[verts, colors, false], [wash, tints, true]]) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(c, fade ? 4 : 3))
      const mesh = new T.Mesh(
        g,
        new T.MeshBasicMaterial({
          color: ctx.P.streets && !fade ? '#bdbdbd' : '#ffffff',
          vertexColors: true,
          side: T.DoubleSide,
          transparent: fade,
          depthWrite: !fade,
          forceSinglePass: true,
        }),
      )
      mesh.scale.z = -1
      mesh.name = fade ? 'Receiving · window light and contact' : 'Receiving · weighbridge and crew'
      G.add(mesh)
    }
  }

  return {
    sign,
    I1,
    ink,
    navy,
    plum,
    rose,
    gold,
    sun,
    orange,
    cream,
    mint,
    aqua,
    ocean,
    steel,
    paper,
    cobalt,
    sky,
    lime,
    both,
    tone,
    mix,
    tri,
    quad,
    ring,
    cap,
    join,
    drum,
    orb,
    bar,
    pipe,
    chain,
    block,
    badge,
    badgeZ,
    overlay,
    shade,
    glowDisc,
    lightCone,
    flush,
  }
}
