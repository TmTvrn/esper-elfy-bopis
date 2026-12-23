// Shared kit for the toy displays: cached canvas plates and their lettering, a posed local frame (rig) that draws in an object's
// own metres, and the lamp and light pool that go with a display.
import * as T from 'three'
import {V, ctx, cos, sin} from '../core/scene-context.mjs'
import {requestRedraw} from '../core/redraw.mjs'

const PI = Math.PI
const X3 = new T.Vector3(1, 0, 0),
  Y3 = new T.Vector3(0, 1, 0),
  Z3 = new T.Vector3(0, 0, 1)
const mats = new Map()
export const imgLoader = new T.TextureLoader()

export function canvasMat(key, cw, ch, draw) {
  if (typeof draw === 'string' && !mats.has(key)) {
    // preview: a flat image print instead of the drawn plate
    const t = imgLoader.load(draw, requestRedraw)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    mats.set(key, new T.MeshBasicMaterial({map: t, transparent: true, alphaTest: 0.04, side: T.DoubleSide}))
  }
  if (!mats.has(key)) {
    const cv = document.createElement('canvas')
    cv.width = cw
    cv.height = ch
    draw(cv.getContext('2d'), cw, ch)
    const t = new T.CanvasTexture(cv)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    mats.set(key, new T.MeshBasicMaterial({map: t, transparent: true, alphaTest: 0.04, side: T.DoubleSide}))
  }
  return mats.get(key)
}
export const BLACK = '"Arial Black","Trebuchet MS",Verdana,sans-serif'
export const FONT = '"Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif'
export const rr = (a, x, y, w, h, r) => {
  a.beginPath()
  a.moveTo(x + r, y)
  a.arcTo(x + w, y, x + w, y + h, r)
  a.arcTo(x + w, y + h, x, y + h, r)
  a.arcTo(x, y + h, x, y, r)
  a.arcTo(x, y, x + w, y, r)
  a.closePath()
}

export function word(a, str, x, y, size, fill, stroke, lw, style = '900', font = BLACK) {
  a.font = `${style} ${size}px ${font}`
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.lineJoin = 'round'
  if (stroke) {
    a.lineWidth = lw
    a.strokeStyle = stroke
    a.strokeText(str, x, y)
  }
  a.fillStyle = fill
  a.fillText(str, x, y)
}

export function star(a, cx, cy, r, r2, pts, rot, fill) {
  a.beginPath()
  for (let i = 0; i < pts * 2; i++) {
    const rad = i % 2 ? r2 : r,
      an = rot + (i * PI) / pts
    a.lineTo(cx + rad * cos(an), cy + rad * sin(an))
  }
  a.closePath()
  a.fillStyle = fill
  a.fill()
}

export const glow = (c, o) => new T.MeshBasicMaterial({color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide})
export const geoSph = new T.SphereGeometry(1, 18, 12),
  geoCone = new T.ConeGeometry(1, 1, 18, 1, true),
  geoPlane = new T.PlaneGeometry(1, 1)
export const geoDisc = new T.CircleGeometry(1, 28)

// A frame in the object's own metres: f forward, u up, l to the left. yaw turns it (0 = forward is east), then pitch (nose up) and roll (left up).
export function rig(name, ox, oy, oz, o = {}) {
  const {yaw = 0, pitch = 0, roll = 0, s = 1} = o
  const q = new T.Quaternion().setFromAxisAngle(Y3, yaw).multiply(new T.Quaternion().setFromAxisAngle(Z3, pitch))
    .multiply(new T.Quaternion().setFromAxisAngle(X3, roll))
  const W = (f, u, l) => {
    const v = new T.Vector3(f * s, u * s, -l * s).applyQuaternion(q)
    return [ox + v.x, oy + v.y, oz - v.z]
  }
  const QE = (ex, ey, ez) => q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(ex, ey, ez)))
  const K = (kind, f, u, l, w, h, d, col, lit = false, ex = 0, ey = 0, ez = 0) => {
    ctx.group(name)
    const [x, y, z] = W(f, u, l)
    ctx.put(kind, x, y, z, w * s, h * s, d * s, col, QE(ex, ey, ez), 0, 0, lit)
  }
  const M = (a, b, r, col, lit = false) => {
    ctx.group(name)
    ctx.beam(W(...a), W(...b), r * s, col, lit)
  }
  const TU = (pts, r, col, lit = false, smooth = true) => {
    ctx.group(name)
    ctx.tube(
      pts.map(p => W(...p)),
      r * s,
      col,
      lit,
      smooth,
    )
  }
  const mesh = (geo, mat, f, u, l, sx, sy, sz, ex = 0, ey = 0, ez = 0) => {
    const m = new T.Mesh(geo, mat)
    const [x, y, z] = W(f, u, l)
    m.position.copy(V(x, y, z))
    m.quaternion.copy(QE(ex, ey, ez))
    m.scale.set(sx * s, sy * s, sz * s)
    ctx.group(name).add(m)
    return m
  }
  // plate: face is the Y turn of the plane normal, 0 = to the right of travel (south when yaw is 0), PI/2 = forward, PI = left, -PI/2 = back.
  const plate = (key, cw, ch, draw, f, u, l, w, h, face = 0) => mesh(geoPlane, canvasMat(key, cw, ch, draw), f, u, l, w, h, 1, 0, face, 0)
  // translucent cone, base centre a, apex b.
  const cone = (a, b, r, mat) => {
    const A = V(...W(...a)),
      B = V(...W(...b)),
      dir = B.clone().sub(A),
      m = new T.Mesh(geoCone, mat)
    m.quaternion.setFromUnitVectors(Y3, dir.clone().normalize())
    m.position.copy(A).add(B).multiplyScalar(0.5)
    m.scale.set(r * s, dir.length(), r * s)
    ctx.group(name).add(m)
    return m
  }
  const ring = (R, f, cu, cl, col, r, lit = true, n = 28) => {
    for (let i = 0; i < n; i++) {
      const a0 = (i * 2 * PI) / n,
        a1 = ((i + 1) * 2 * PI) / n
      M([f, cu + R * sin(a0), cl + R * cos(a0)], [f, cu + R * sin(a1), cl + R * cos(a1)], r, col, lit)
    }
  }
  return {K, M, TU, W, mesh, plate, cone, ring, q}
}

// A real lamp in a named group, and a flat translucent disc of light under it.
export function lamp(name, x, y, z, col, power, range) {
  const p = new T.PointLight(col, power, range, 2)
  p.position.copy(V(x, y, z))
  ctx.group(name).add(p)
}

export function pool(name, x, y, z, r, col, o) {
  const m = new T.Mesh(geoDisc, glow(col, o))
  m.rotation.x = -Math.PI / 2
  m.position.copy(V(x, y, z))
  m.scale.setScalar(r)
  ctx.group(name).add(m)
}
