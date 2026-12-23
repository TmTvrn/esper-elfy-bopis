// A frame for drawing a shop display around its own origin, turned and placed in the plan, with extruded slabs, decals and
// canvas plates. Used by the ink counter, its stencil kits, the Riftwick stand and the Rotten Glitch figure.
import {cos, sin, ctx, V} from '../core/scene-context.mjs'
import * as T from 'three'
import {canvasMaterials} from '../core/canvas-material.mjs'
import {PI} from '../core/math.mjs'
import {colorTexture} from '../core/textures.mjs'

// A frame places geometry authored around a local origin (front faces -x, lz across) at plan (nx, nz) on floor height y0,
// turned phi radians: 0 faces west, PI/2 south, PI east, -PI/2 north.
export function frame(nx, y0, nz, phi, s = 1, grp = 'art30') {
  const c = cos(phi),
    sn = sin(phi),
    qY = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), phi)
  const P = (lx, lz) => [nx + (lx * c - lz * sn) * s, nz + (lx * sn + lz * c) * s]
  const put = (kind, x, y, z, w, h, d, col, rx = 0, ry = 0, rz = 0, lit = false) => {
    const [X, Z] = P(x, z)
    const ql = rx?.isQuaternion ? rx : new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz))
    ctx.group(grp)
    ctx.put(kind, X, y0 + y * s, Z, w * s, h * s, d * s, col, qY.clone().multiply(ql), 0, 0, lit)
  }
  const B = (x, y, z, w, h, d, col, lit = false, rz = 0) => put('box', x, y, z, w, h, d, col, 0, 0, rz, lit)
  const R = (x, y, z, rx, ry, rz, col, lit = false) => put('round', x, y, z, rx, ry, rz, col, 0, 0, 0, lit)
  const S = (x, y, z, r, col, lit = false) => put('seed', x, y, z, r, r, r, col, 0, 0, 0, lit)
  const L = (a, b, r, col, lit = false) => {
    const [x1, z1] = P(a[0], a[2]),
      [x2, z2] = P(b[0], b[2])
    ctx.group(grp)
    ctx.beam([x1, y0 + a[1] * s, z1], [x2, y0 + b[1] * s, z2], r * s, col, lit)
  }
  const C = (x, yb, z, r, h, col, lit = false) => put('post', x, yb + h / 2, z, r, h, r, col, 0, 0, 0, lit) // upright cylinder, yb is the bottom
  const D = (x, y, z, r, t, col, lit = false, tilt = 0) => put('post', x, y, z, r, t, r, col, 0, 0, PI / 2 + tilt, lit) // disc facing the front (-x)
  const F = (x, y, z, r, t, col, lit = false) => put('post', x, y, z, r, t, r, col, 0, 0, 0, lit) // flat disc facing up, y is the centre
  const K = (kind, x, y, z, w, h, d, col, rx, ry, rz, lit) => put(kind, x, y, z, w, h, d, col, rx, ry, rz, lit)
  // horizontal circle or polygon tube in the floor plane
  const ring = (x, y, z, r, th, col, lit = false, n = 14) => {
    const pts = Array.from({length: n + 1}, (_, i) => {
      const [X, Z] = P(x + r * cos((i * PI * 2) / n), z + r * sin((i * PI * 2) / n))
      return [X, y0 + y * s, Z]
    })
    ctx.group(grp)
    ctx.tube(pts, th * s, col, lit, true)
  }
  const path = (pts, th, col, lit = false, smooth = false) => {
    ctx.group(grp)
    ctx.tube(
      pts.map(p => {
        const [X, Z] = P(p[0], p[2])
        return [X, y0 + p[1] * s, Z]
      }),
      th * s,
      col,
      lit,
      smooth,
    )
  }
  const sign = (str, x, y, z, w, h, bg, fg, ang = -PI / 2) => {
    const [X, Z] = P(x, z)
    ctx.group(grp)
    ctx.sign(str, X, y0 + y * s, Z, w * s, h * s, bg, ang + phi, fg)
  }
  // a canvas plane facing the front
  const plane = (key, cw, ch, draw, x, y, z, w, h) => {
    const [X, Z] = P(x, z),
      o = new T.Mesh(new T.PlaneGeometry(w * s, h * s), canvasMat(key, cw, ch, draw))
    o.position.copy(V(X, y0 + y * s, Z))
    o.rotation.y = -PI / 2 + phi
    ctx.group(grp)
    ctx.groups[grp].add(o)
  }
  return {put, B, R, S, L, C, D, F, K, ring, path, sign, plane, P, y0, s, phi, grp}
}
export const canvasMat = canvasMaterials()
// Extruded slabs for stencil rings, cases, gel pods and trays.
// Materials are shared by colour. A slab is an extruded 2D outline given in frame-local (lx, lz); yb is its bottom, h its height, bv a rounded bevel.
const smat = new Map()
const mat = (col, lit) => {
  const k = col + (lit ? 'L' : 'S')
  if (!smat.has(k))
    smat.set(
      k,
      lit
        ? new T.MeshBasicMaterial({color: col, side: T.DoubleSide})
        : new T.MeshStandardMaterial({color: col, roughness: 0.5, side: T.DoubleSide}),
    )
  return smat.get(k)
}

function extrude(pts, holes, h, bv) {
  const sh = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])))
  for (const hp of holes) sh.holes.push(new T.Path(hp.map(p => new T.Vector2(p[0], p[1]))))
  const o = bv
    ? {
        depth: Math.max(h - 2 * bv, 0.001),
        bevelEnabled: true,
        bevelThickness: bv,
        bevelSize: bv,
        bevelOffset: -bv,
        bevelSegments: 2,
        curveSegments: 1,
      }
    : {depth: h, bevelEnabled: false, curveSegments: 1}
  const g = new T.ExtrudeGeometry(sh, o)
  if (bv) g.translate(0, 0, bv)
  return g
}
let LEAN = null

// tilt the slabs built inside fn about a horizontal pivot (local lx, y, lz) so +lx rises by th: a kit on a wedge reads at cart eye
export function lean(f, lx, y, lz, th, fn) {
  const [X, Z] = f.P(lx, lz),
    p = V(X, f.y0 + y * f.s, Z),
    w = new T.Group()
  w.position.copy(p)
  w.quaternion.setFromAxisAngle(new T.Vector3(sin(f.phi), 0, cos(f.phi)), th)
  LEAN = {w, p}
  fn()
  LEAN = null
  ctx.group(f.grp)
  ctx.groups[f.grp].add(w)
}
// a small rectangle outline centred at (cx, cz), L along the angle ang
export const rectAt = (cx, cz, L, W, ang) =>
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [cx + ((a * L) / 2) * cos(ang) - ((b * W) / 2) * sin(ang), cz + ((a * L) / 2) * sin(ang) + ((b * W) / 2) * cos(ang)])

export function slab(f, outline, yb, h, col, {holes = [], lit = false, bv = 0} = {}) {
  const [ox, oz] = f.P(0, 0),
    pl = p => {
      const [X, Z] = f.P(p[0], p[1])
      return [X - ox, Z - oz]
    }
  const m = new T.Mesh(
    extrude(
      outline.map(pl),
      holes.map(hp => hp.map(pl)),
      h * f.s,
      bv * f.s,
    ),
    mat(col, lit),
  )
  m.rotation.x = -PI / 2
  m.position.copy(V(ox, f.y0 + yb * f.s, oz))
  if (LEAN) {
    m.position.sub(LEAN.p)
    LEAN.w.add(m)
  } else {
    ctx.group(f.grp)
    ctx.groups[f.grp].add(m)
  }
  return m
}

// an upright slab facing the front: pts are [u (viewer's right), v (up)] about the local point (lz, yb); the face is at lxFront, the back t behind it.
export function plate(f, lxFront, yb, lz, pts, t, col, {holes = [], lit = false, bv = 0} = {}) {
  const m = new T.Mesh(extrude(pts, holes, t * f.s, bv * f.s), mat(col, lit)),
    [X, Z] = f.P(lxFront + t, lz)
  m.rotation.y = -PI / 2 + f.phi
  m.position.copy(V(X, f.y0 + yb * f.s, Z))
  ctx.group(f.grp)
  ctx.groups[f.grp].add(m)
  return m
}

// a decal on an upright face
export function decal(f, url, aspect, lxFront, y, lz, w, col = null) {
  const [X, Z] = f.P(lxFront, lz),
    o = new T.Mesh(
      new T.PlaneGeometry(w * f.s, (w / aspect) * f.s),
      new T.MeshBasicMaterial({map: colorTexture(url), transparent: true, alphaTest: 0.02, side: T.FrontSide}),
    )
  o.position.copy(V(X, f.y0 + y * f.s, Z))
  o.rotation.y = -PI / 2 + f.phi
  ctx.group(f.grp)
  ctx.groups[f.grp].add(o)
  return o
}

export const rrect = (x0, x1, z0, z1, r = 0.02) => {
  const pts = []
  for (const [cx, cz, a] of [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, PI / 2], [x0 + r, z0 + r, PI], [x1 - r, z0 + r, PI * 1.5]])
    for (let k = 0; k <= 4; k++) {
      const t = a + (k * PI) / 8
      pts.push([cx + r * cos(t), cz + r * sin(t)])
    }
  return pts
}
export const tint = (hex, t) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - t) + 255 * t).toString(16).padStart(2, '0'),
    )
    .join('')

// ================================================================================================================
// UNDERSTONE: Riftwick pocket (#322, key removed), Amber Forge (#337), the Bench (#339).
// ================================================================================================================
// Local material & frame-space helpers for Riftwick (N44) and Rotten Glitch (N45)
const pmatCache = new Map()

export function pmat(key, make) {
  if (!pmatCache.has(key)) pmatCache.set(key, make())
  return pmatCache.get(key)
}

export function localGroup(f) {
  const [ox, oz] = f.P(0, 0),
    g = new T.Group()
  g.position.copy(V(ox, f.y0, oz))
  g.rotation.y = f.phi
  g.scale.setScalar(f.s)
  ctx.group(f.grp)
  ctx.groups[f.grp].add(g)
  return g
}

export function extrudeCentered(pts, depth, bv = 0, bevelSegments = 2, holes = []) {
  const sh = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])))
  for (const hp of holes) sh.holes.push(new T.Path(hp.map(p => new T.Vector2(p[0], p[1]))))
  const o = bv
    ? {
        depth: Math.max(depth - 2 * bv, 0.001),
        bevelEnabled: true,
        bevelThickness: bv,
        bevelSize: bv,
        bevelOffset: -bv,
        bevelSegments,
        curveSegments: 4,
      }
    : {depth, bevelEnabled: false, curveSegments: 4}
  const g = new T.ExtrudeGeometry(sh, o)
  g.translate(0, 0, bv - depth / 2)
  return g
}
