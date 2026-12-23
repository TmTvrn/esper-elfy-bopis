// The folded and turned shapes of Seed Court, with shadows and highlights baked into their facets.
import * as T from 'three'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function seedCourtShapes({gold, sun, sides, bronze, rose, aqua, mint}) {
  // A small set of folded and turned profiles. Bake highlights and shadow directly
  // into the facets, including the undersides seen on the return trip.
  const pts = [],
    colors = [],
    tPts = [],
    tColors = [],
    cache = new Map()
  function finish(group, name) {
    if (!pts.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    const mesh = new T.Mesh(g, new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide}))
    mesh.name = name
    ctx.group(group).add(mesh)
    pts.length = colors.length = 0
  }
  function finishGlass(group, name, opacity = 0.32) {
    if (!tPts.length) return
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(tPts, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(tColors, 3))
    const mesh = new T.Mesh(
      g,
      new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity, depthWrite: false, side: T.DoubleSide}),
    )
    mesh.name = name
    ctx.group(group).add(mesh)
    tPts.length = tColors.length = 0
  }
  const mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t)
  const tint = (c, k = 1) => {
    if (typeof c === 'string') {
      if (!cache.has(c)) cache.set(c, new T.Color(c).toArray())
      c = cache.get(c)
    }
    return k === 1 ? c : c.map(v => v * k)
  }
  let X = 0,
    Z = 0,
    C = 1,
    S = 0
  // u goes right as read, v projects away from the face. Zero angle faces north.
  function face(x, z, a = 0) {
    X = x
    Z = z
    C = cos(a)
    S = sin(a)
  }
  let UP = y => 0 // lifts part of the signpost
  const useLift = next => {
    UP = next
  }
  function vertex([u, y, v], c) {
    pts.push(X - C * u + S * v, y + UP(y), -Z - S * u - C * v)
    colors.push(...tint(c))
  }
  function tVertex([u, y, v], c) {
    tPts.push(X - C * u + S * v, y, -Z - S * u - C * v)
    tColors.push(...tint(c))
  }
  function tri(a, b, c, A, B = A, D = A) {
    vertex(a, A)
    vertex(b, B)
    vertex(c, D)
  }
  function quad(a, b, c, d, A, B = A, D = A, E = A) {
    tri(a, b, c, A, B, D)
    tri(c, d, a, D, E, A)
  }
  function tTri(a, b, c, A, B = A, D = A) {
    tVertex(a, A)
    tVertex(b, B)
    tVertex(c, D)
  }
  function tQuad(a, b, c, d, A, B = A, D = A, E = A) {
    tTri(a, b, c, A, B, D)
    tTri(c, d, a, D, E, A)
  }
  function fan(loop, o, c, k = 1) {
    loop.forEach((a, i) => tri(a, loop[(i + 1) % loop.length], o, tint(c, k), tint(c, k), c))
  }
  function join(r, s, c) {
    r.forEach((p, i) => {
      const j = (i + 1) % r.length,
        f = tint(c, 0.76 + 0.23 * cos(i * 1.87))
      quad(p, r[j], s[j], s[i], tint(f, 0.62), f, tint(c, 1.18), f)
    })
  }
  function oval(x, y, v, w, h, n = 10, vertical = false) {
    return Array.from({length: n}, (_, i) => {
      const a = (i * tau) / n
      return vertical ? [x + w * cos(a), y + h * sin(a), v] : [x + w * cos(a), y, v + h * sin(a)]
    })
  }
  function disc(x, y, v, w, h, c, n = 12, vertical = false, k = 0.55) {
    fan(oval(x, y, v, w, h, n, vertical), [x, y, v], c, k)
  }
  function tDisc(x, y, v, w, h, c, n = 12, vertical = false, k = 0.55) {
    const loop = oval(x, y, v, w, h, n, vertical),
      o = [x, y, v]
    loop.forEach((a, i) => tTri(a, loop[(i + 1) % loop.length], o, tint(c, k), tint(c, k), c))
  }
  function lathe(x, v, profile, n = 10) {
    let prev
    for (const [y, w, d, c, u = 0, z = 0] of profile) {
      const r = oval(x + u, y, v + z, w, d, n)
      if (prev) join(prev, r, c)
      else fan(r, [x + u, y, v + z], c)
      prev = r
    }
    const [y, , , c, u = 0, z = 0] = profile.at(-1)
    fan(prev, [x + u, y, v + z], c)
  }
  function gem(x, y, v, w, h, d, c, n = 7) {
    const r = oval(x, y - h * 0.14, v, w, d, n),
      q = oval(x, y + h * 0.45, v, w * 0.78, d * 0.78, n)
    fan(r, [x, y - h, v], tint(c, 0.5), 1.45)
    join(r, q, c)
    fan(q, [x, y + h, v], tint(c, 1.57), 0.65)
  }
  // Chamfered enamel and solid edging, with deep side facets.
  function plate(x, y, v, w, h, d, c, r = 0.03, rim = c) {
    const p = (s, z) => {
      const a = w / 2 - s,
        b = h / 2 - s,
        k = Math.min(r, a * 0.8, b * 0.8)
      return [
        [-a, b - k],
        [-a + k, b],
        [a - k, b],
        [a, b - k],
        [a, -b + k],
        [a - k, -b],
        [-a + k, -b],
        [-a, -b + k],
      ].map(([u, t]) => [x + u, y + t, z])
    }
    const a = p(0, v - d),
      b = p(0, v - Math.min(d * 0.5, r * 0.5)),
      e = p(Math.min(r * 0.52, h * 0.2, w * 0.2), v)
    fan(a, [x, y, v - d], tint(c, 0.47))
    join(a, b, tint(rim, 0.62))
    join(b, e, rim)
    fan(e, [x, y, v], c, 0.8)
  }
  // Four-sided rails and tapered stalks, with a continuous glint along one fold.
  function line(p, r, c, end = r) {
    let ring
    p.forEach((a, i) => {
      const d = new T.Vector3(...p[Math.min(p.length - 1, i + 1)]).sub(new T.Vector3(...p[Math.max(i - 1, 0)])).normalize()
      const n = new T.Vector3(0, 0, 1)
      if (Math.abs(d.z) > 0.9) n.set(1, 0, 0)
      const u = d.clone().cross(n).normalize(),
        w = u.clone().cross(d)
      const loop = [u, w, u.clone().negate(), w.clone().negate()].map(t =>
        t.multiplyScalar(r + ((end - r) * i) / (p.length - 1)).add(new T.Vector3(...a)).toArray(),
      )
      if (ring) join(ring, loop, c)
      ring = loop
    })
  }
  // Folded leaves with an off-centre keel and a polished selvage.
  function leaf(a, b, w, c, hi = gold, bend = 0) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1
    const at = (t, u, v) => {
      const [x, y, z] = mix(a, b, t)
      return [x - (u * dy) / l, y + (u * dx) / l, z + v]
    }
    const e = at(0.36, w + bend, 0),
      f = at(0.72, w * 0.7 + bend, 0),
      g = at(0.59, -w + bend, 0),
      h = at(0.25, -w * 0.73 + bend, 0)
    const k = at(0.48, bend * 0.96, w * 0.65),
      r = at(0.5, bend, -w * 0.45)
    tri(a, e, k, tint(c, 0.27), c, hi)
    tri(e, f, k, c, tint(c, 1.4), tint(c, 0.73))
    tri(f, b, k, c, hi, tint(c, 1.4))
    tri(a, k, h, tint(c, 0.2), c, tint(c, 0.48))
    tri(h, k, g, tint(c, 0.37), tint(c, 1.18), c)
    tri(g, k, b, tint(c, 0.55), c, hi)
    fan([a, e, f, b, g, h], r, tint(c, 0.65), 0.86)
    line([a, k, b], w * 0.067, hi, 0.002)
  }
  // Multi-faceted jewel-cut hero leaf for close-up crown & wall prism silhouettes.
  function bevelLeaf(a, b, w, cDark, cMid, cBright, hi = gold, bend = 0) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1
    const at = (t, u, v) => {
      const [x, y, z] = mix(a, b, t)
      return [x - (u * dy) / l, y + (u * dx) / l, z + v]
    }
    const p1 = at(0.24, w * 0.78 + bend * 0.7, 0),
      p2 = at(0.52, w + bend, 0),
      p3 = at(0.78, w * 0.62 + bend * 0.6, 0)
    const q1 = at(0.22, -w * 0.72 + bend * 0.7, 0),
      q2 = at(0.5, -w * 0.96 + bend, 0),
      q3 = at(0.76, -w * 0.56 + bend * 0.6, 0)
    const k1 = at(0.34, bend * 0.85, w * 0.56),
      k2 = at(0.66, bend * 0.6, w * 0.48),
      bk = at(0.48, bend, -w * 0.44)
    // Upper lit jewel half
    tri(a, p1, k1, cDark, cMid, cBright)
    tri(p1, p2, k1, cMid, cBright, hi)
    tri(p2, k2, k1, cBright, hi, cMid)
    tri(p2, p3, k2, cMid, cBright, hi)
    tri(p3, b, k2, cBright, hi, cMid)
    // Lower shaded jewel half
    tri(a, k1, q1, tint(cDark, 0.7), cMid, cDark)
    tri(q1, k1, q2, cDark, cMid, tint(cMid, 0.82))
    tri(q2, k1, k2, tint(cMid, 0.82), cBright, cMid)
    tri(q2, k2, q3, cDark, cMid, cBright)
    tri(q3, k2, b, cMid, cBright, hi)
    fan([a, p1, p2, p3, b, q3, q2, q1], bk, tint(cDark, 0.75), 0.8)
    // Raised golden edge rim & central keel vein
    line([a, p1, p2, p3, b], w * 0.055, hi, w * 0.022)
    line([a, q1, q2, q3, b], w * 0.052, tint(hi, 0.82), w * 0.02)
    line([a, k1, k2, b], w * 0.058, sun, w * 0.018)
  }
  function star(x, y, v, r, c = sun) {
    for (const s of sides) {
      tri([x - r * 0.65, y, v], [x, y + r * s, v], [x, y, v + 0.012], gold, c, c)
      tri([x + r * 0.65, y, v], [x, y + r * s, v], [x, y, v + 0.012], c, gold, c)
    }
  }
  function chevron(u, v, du, dv, sz, y, c1 = gold, c2 = sun) {
    const l = Math.hypot(du, dv) || 1,
      fx = du / l,
      fz = dv / l,
      rx = -fz,
      rz = fx
    const tip = [u + fx * sz, y, v + fz * sz],
      inTip = [u + fx * sz * 0.18, y, v + fz * sz * 0.18]
    for (const s of sides) {
      const wing = [u - fx * sz * 0.55 + rx * s * sz * 0.82, y, v - fz * sz * 0.55 + rz * s * sz * 0.82]
      const inWing = [u - fx * sz * 0.55 + rx * s * sz * 0.36, y, v - fz * sz * 0.55 + rz * s * sz * 0.36]
      quad(tip, wing, inWing, inTip, c2, c1, bronze, c2)
    }
  }
  function skiff(x, y, v, k) {
    leaf([x - k * 0.95, y + 0.12 * k, v], [x + k, y + 0.45 * k, v], k * 0.38, rose, '#ffd8a6', -0.24 * k)
    gem(x + 0.08 * k, y + 0.35 * k, v + 0.05 * k, 0.42 * k, 0.24 * k, 0.22 * k, '#1c628c', 6)
    gem(x + 0.14 * k, y + 0.42 * k, v + 0.12 * k, 0.26 * k, 0.11 * k, 0.08 * k, aqua, 6)
    line([[x - 0.65 * k, y - 0.16 * k, v], [x + 0.48 * k, y - 0.11 * k, v]], 0.058 * k, mint)
  }
  return {
    finish,
    finishGlass,
    tint,
    face,
    useLift,
    tri,
    quad,
    tQuad,
    fan,
    disc,
    tDisc,
    lathe,
    gem,
    plate,
    line,
    leaf,
    bevelLeaf,
    star,
    chevron,
    skiff,
  }
}
