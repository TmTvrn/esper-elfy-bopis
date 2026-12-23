// Keeps the spring and the top floor light.
//  builder(): the kit's builder, but every part gets only as many sides as its size can show from about two metres.
//  gather(): once everything stands, still parts that share a material become one mesh for each group or moving part.
import * as T from 'three'
import {ctx} from './scene-context.mjs'
import {builder as full, solid, lit, glass} from './prop-kit.mjs'

const V3 = ([x, y, z]) => new T.Vector3(x, y, z)
const most = s => (Array.isArray(s) ? Math.max(...s.map(Math.abs)) : s || 1)
// sides of a circle of radius r before its corners show
const sides = (r, n) => Math.min(n, r < 0.02 ? 4 : r < 0.08 ? 5 : r < 0.17 ? 6 : r < 0.27 ? 7 : r < 0.4 ? 9 : r < 0.7 ? 12 : 99)

// fewest straight lengths that keep a bent bar within `far` of its true line
function lengths(pts, n, far, closed) {
  if (pts.length < 3 && !closed) return 1
  const c = new T.CatmullRomCurve3(pts.map(V3), closed),
    N = 48,
    fine = c.getSpacedPoints(N),
    a = new T.Vector3(),
    b = new T.Vector3(),
    q = new T.Vector3(),
    l = new T.Line3()
  for (let k = closed ? 4 : 2; k < n; k++) {
    let worst = 0
    for (let i = 0; i < k && worst <= far; i++) {
      c.getPointAt(i / k, a)
      c.getPointAt((i + 1) / k, b)
      l.set(a, b)
      for (let j = Math.ceil((i * N) / k); j <= ((i + 1) * N) / k && worst <= far; j++) {
        l.closestPointToPoint(fine[j], true, q)
        worst = Math.max(worst, q.distanceTo(fine[j]))
      }
    }
    if (worst <= far) return k
  }
  return n
}

export function builder() {
  const b = full(),
    k = {...b}
  let S = 1
  b.at = (x, y, z, ry, fn, s = 1) => {
    const was = S
    S *= s
    k.at(x, y, z, ry, fn, s)
    S = was
    return b
  }
  b.ball = (r, x, y, z, o = {}) => {
    const R = r * S * most(o.s)
    if (o.gem) return k.ball(r, x, y, z, o)
    if (R < 0.034) return k.ball(r * 1.08, x, y, z, {...o, gem: true, n: 0})
    if (o.n) return k.ball(r, x, y, z, {...o, n: Math.min(o.n, R < 0.1 ? 6 : R < 0.3 ? 8 : R < 0.6 ? 12 : 18)})
    return k.ball(R < 0.17 ? r * 1.05 : r, x, y, z, {...o, detail: Math.min(o.detail ?? 1, R < 0.17 ? 0 : R < 0.8 ? 1 : 9)})
  }
  b.chamfer = (w, h, d, x, y, z, o = {}) =>
    Math.min(w, h, d) * S < 0.05 || Math.max(w, h, d) * S < 0.14
      ? o.top
        ? k.chamfer(w, h, d, x, y, z, o)
        : k.box(w, h, d, x, y, z, o)
      : k.chamfer(w, h, d, x, y, z, o)
  b.cyl = (r, h, x, y, z, o = {}) => {
    const R = Math.max(r, o.r2 ?? r) * S * most(o.s)
    return k.cyl(r, h, x, y, z, {...o, n: sides(R, o.n || 10), open: o.open || (R < 0.045 && h * S > 0.3)})
  }
  b.lathe = (p, x, y, z, o = {}) =>
    k.lathe(p, x, y, z, {...o, n: o.arc ? o.n : sides(Math.max(...p.map(q => q[0])) * S * most(o.s) * 0.8, o.n || 12)})
  b.ring = (R, r, x, y, z, o = {}) =>
    k.ring(R, r, x, y, z, {
      ...o,
      m: Math.min(o.m || 6, r * S < 0.045 ? 3 : r * S < 0.08 ? 4 : 6),
      n: o.arc ? o.n : Math.min(o.n || 18, R * S < 0.12 ? 7 : R * S < 0.3 ? 10 : R * S < 0.7 ? 16 : R * S < 1.6 ? 24 : 99),
    })
  b.bar = (p, r, o = {}) => {
    const R = (typeof r === 'number' ? r : Math.max(r(0), r(0.5), r(1))) * S,
      n = Math.min(o.n || 6, R < 0.022 ? 3 : R < 0.055 ? 4 : R < 0.1 ? 5 : 6)
    if (o.smooth === false) return k.bar(p, r, {...o, n})
    const far = Math.max(0.014, Math.min(0.034, R * 0.45)) / S
    return k.bar(p, r, {...o, n, seg: lengths(p, o.seg || Math.max(2, (p.length - 1) * 4), far, !!o.closed)})
  }
  return b
}
// ---- one mesh per material
const two = (m, name) => {
  const c = m.clone()
  c.side = T.DoubleSide
  c.shadowSide = T.BackSide
  c.name = name
  return c
}
let mats

// Sheets drawn once for each face keep one copy: the merged mesh shows both sides.
function single(P, C) {
  const seen = new Map(),
    p = [],
    c = [],
    K = i => Math.round(P[i] * 2e3) + ',' + Math.round(P[i + 1] * 2e3) + ',' + Math.round(P[i + 2] * 2e3)
  for (let i = 0; i < P.length; i += 9) {
    const a = K(i),
      b = K(i + 3),
      d = K(i + 6)
    if (a === b || b === d || a === d) continue
    const key = [a, b, d].sort().join('|')
    if (seen.has(key)) continue
    seen.set(key, 1)
    for (let j = 0; j < 9; j++) {
      p.push(P[i + j])
      c.push(C[i + j])
    }
  }
  return [p, c]
}

export function gather() {
  if (/[?&]loose\b/.test(location.search)) return // keeps the names, for finding out what stands where
  mats ??= new Map([[solid, two(solid, 'attic solid')], [lit, two(lit, 'attic glow')], [glass, glass]])
  for (const key of ['spring', 'trail0', 'trail1', 'trail2']) {
    const root = ctx.groups[key]
    if (!root) continue
    root.updateMatrixWorld(true)
    const sets = new Map(),
      drop = []
    ;(function walk(o, home) {
      if (o.userData.moving || o.name === 'orbit-boat' || !o.visible) home = o
      if (!home.visible) return
      if (
        o.isMesh &&
        !o.isInstancedMesh &&
        mats.has(o.material) &&
        !o.children.length &&
        !o.userData.moving &&
        o.geometry.attributes.color &&
        !o.geometry.attributes.uv
      ) {
        const k = home.uuid + o.material.uuid
        if (!sets.has(k)) sets.set(k, {home, mat: o.material, list: []})
        sets.get(k).list.push(o)
        drop.push(o)
      }
      for (const c of [...o.children]) walk(c, home)
    })(root, root)
    for (const {home, mat, list} of sets.values()) {
      const back = home.matrixWorld.clone().invert(),
        M = new T.Matrix4(),
        v = new T.Vector3(),
        P = [],
        C = []
      for (const o of list) {
        M.multiplyMatrices(back, o.matrixWorld)
        const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry,
          p = g.attributes.position,
          c = g.attributes.color
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(M)
          P.push(v.x, v.y, v.z)
          C.push(c.getX(i), c.getY(i), c.getZ(i))
        }
      }
      const [p, c] = mat === glass ? [P, C] : single(P, C),
        g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      g.computeVertexNormals()
      const m = new T.Mesh(g, mats.get(mat))
      m.name = list.length > 1 ? key + ' · still' : list[0].name
      m.userData = {...list[0].userData}
      m.castShadow = list.some(o => o.castShadow)
      m.receiveShadow = list.some(o => o.receiveShadow)
      home.add(m)
    }
    for (const o of drop) {
      o.removeFromParent()
      o.geometry.dispose()
    }
  }
}
