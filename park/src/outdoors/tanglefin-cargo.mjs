// Tanglefin tentacles and what they carry: crates, barrels, drips and the soft ground shadows.
import {sin, cos, ctx, V} from '../core/scene-context.mjs'
import * as T from 'three'
import {K, q_, ramp, addTube} from './tanglefin-kit.mjs'
import {tau} from '../core/math.mjs'

// ---- tentacles, drawn in world coordinates -----------------------------------------------------
// A walk along a bending line: pitch below horizontal rises along the length, the last part curls, and with `lay`
// a tentacle that meets the ground (or water) lies flat and spirals in plan instead.
export function crawl(root, o) {
  const {
    az,
    L,
    th0 = 0.2,
    th1 = 1.4,
    curl = 5,
    u0 = 0.7,
    turn = 0,
    wob = 0,
    ph = 0,
    n = 30,
    rad = 0.4,
    g = () => -99,
    lay = false,
    planCurl = 0,
  } = o
  let [x, y, z] = root,
    a = az,
    down = false,
    uPrev = 0
  const pts = [[x, y, z]]
  for (let i = 1; i <= n; i++) {
    const s = i / n,
      u = Math.max(0, (s - u0) / (1 - u0)),
      ds = (L / n) * (1 - 0.6 * u)
    const aa = a + wob * sin(ph + s * 6.5),
      gy = g(x, z) + rad * (1 - s * 0.6) + 0.04
    if (!down) {
      const th = th0 + (th1 - th0) * Math.pow(s, 1.2) + curl * u * u
      x += cos(th) * cos(aa) * ds
      y -= sin(th) * ds
      z += cos(th) * sin(aa) * ds
      if (y < gy) {
        y = gy
        if (lay) down = true
      }
    } else {
      a += planCurl * (u * u - uPrev * uPrev) + turn / n
      x += cos(aa) * ds
      z += sin(aa) * ds
      y += (gy - y) * 0.5
    }
    uPrev = u
    pts.push([x, y, z])
  }
  return pts
}

// Insulated cases on two-way fork skids. Their three-drop stencil also
// marks the travelling hoist at the receiving hall.
export function drops(x, y, z, yaw, s) {
  for (const k of [-1, 0, 1]) {
    const xx = x + cos(yaw) * k * 0.36 * s,
      zz = z + sin(yaw) * k * 0.36 * s
    ctx.put('round', xx, y, zz, 0.126 * s, 0.14 * s, 0.042 * s, '#fff5bf', 0, yaw, 0, true)
    ctx.put('tri', xx, y + 0.035 * s, zz, 0.235 * s, 0.305 * s, 0.05 * s, '#fff5bf', 0, yaw, 0, true)
  }
}

export function crate(c, yaw, sz, col, strap = '#392745') {
  const [x, y, z] = c,
    [w, h, d] = sz,
    u = cos(yaw),
    v = sin(yaw),
    b = h * 0.5
  const box = (dx, dy, dz, W, H, D, color) => ctx.box(x + dx * u - dz * v, y + dy, z + dx * v + dz * u, W, H, D, color, 0, yaw)
  box(0, -b - 0.08, 0, w + 0.36, 0.16, d + 0.36, '#ed9b39')
  box(0, -b - 0.36, 0, w + 0.36, 0.12, d + 0.36, '#bd6525')
  for (const k of [-1, 0, 1]) box(k * (w / 2 - 0.17), -b - 0.24, 0, 0.32, 0.2, d + 0.23, '#7b422b')
  const high = new T.Color(col).lerp(new T.Color('#fffcc0'), 0.34)
  box(0, -0.1, 0, w, h - 0.2, d, col)
  box(0, -b + 0.08, 0, w + 0.07, 0.15, d + 0.07, new T.Color(col).multiplyScalar(0.48))
  box(0, b - 0.28, 0, w + 0.11, 0.14, d + 0.11, strap)
  box(0, b - 0.09, 0, w + 0.18, 0.29, d + 0.18, high)
  box(0, b + 0.07, 0, w - 0.06, 0.08, d - 0.08, col)
  // Brass corner-protector brackets at all 8 corners + side grab handles + stencil trim bands
  for (const sx of [-1, 1])
    for (const sz2 of [-1, 1]) {
      for (const sy of [-1, 1])
        box(sx * (w * 0.5 + 0.02), sy * (b - 0.14), sz2 * (d * 0.5 + 0.02), 0.22, 0.28, 0.22, sy > 0 ? K.brassL : K.brassD)
    }
  for (const sx of [-1, 1]) {
    box(sx * (w * 0.5 + 0.05), 0.05, 0, 0.09, 0.12, d * 0.36, K.brass)
    for (const sz2 of [-1, 1]) box(sx * (w * 0.5 + 0.02), 0.05, sz2 * d * 0.16, 0.11, 0.18, 0.08, K.brassD)
  }
  for (const k of [-1, 1]) {
    box(k * w * 0.339, 0.05, 0, 0.177, h + 0.16, d + 0.22, strap)
    for (const j of [-1, 1]) {
      box(k * w * 0.339, b - 0.34, j * (d * 0.5 + 0.12), 0.26, 0.28, 0.1, '#ffd675')
      box(k * w * 0.339, b - 0.34, j * (d * 0.5 + 0.18), 0.12, 0.125, 0.026, strap)
    }
    box(0, -0.52, k * (d * 0.5 + 0.016), w * 0.52, 0.065, 0.028, '#ffea9e')
    const thickness = d * 0.5 + 0.018
    drops(x - k * v * thickness, y - 0.15, z + k * u * thickness, yaw, Math.min(1.43, w * 0.39))
  }
}

// Stencil-banded coopered freight barrels with brass hoops seated flush on the apron.
export function barrel(x, y, z, col, yaw = 0, lying = false) {
  const {put, box} = ctx,
    h = 1.28,
    r = 0.48
  if (!lying) {
    const cy = y + h * 0.5
    put('post', x, cy, z, r, h, r, col, 0, yaw)
    put('post', x, cy, z, r * 1.08, h * 0.44, r * 1.08, col, 0, yaw)
    put('post', x, cy, z, r * 1.11, 0.18, r * 1.11, '#392745', 0, yaw)
    for (const dy of [-0.42, -0.18, 0.18, 0.42])
      put(
        'post',
        x,
        cy + dy,
        z,
        r * (Math.abs(dy) < 0.3 ? 1.12 : 1.05),
        0.07,
        r * (Math.abs(dy) < 0.3 ? 1.12 : 1.05),
        Math.abs(dy) < 0.3 ? K.brassL : K.brassD,
        0,
        yaw,
      )
    put('post', x, y + h + 0.02, z, r * 0.92, 0.06, r * 0.92, '#261c38', 0, yaw)
    put('post', x + cos(yaw) * 0.18, y + h + 0.06, z + sin(yaw) * 0.18, 0.09, 0.06, 0.09, K.brass, 0, yaw)
    drops(x - sin(yaw) * (r * 1.12), cy, z + cos(yaw) * (r * 1.12), yaw, 0.42)
  } else {
    const q = q_(0, yaw, 0).multiply(q_(0, 0, Math.PI / 2)),
      cy = y + 0.58
    for (const s of [-0.34, 0.34]) box(x + cos(yaw) * s, y + 0.12, z + sin(yaw) * s, 0.18, 0.24, 0.96, '#7b422b', 0, yaw)
    put('post', x, cy, z, r, h, r, col, q)
    put('post', x, cy, z, r * 1.08, h * 0.44, r * 1.08, col, q)
    put('post', x, cy, z, r * 1.11, 0.18, r * 1.11, '#392745', q)
    for (const d of [-0.42, -0.18, 0.18, 0.42])
      put(
        'post',
        x + cos(yaw) * d,
        cy,
        z + sin(yaw) * d,
        r * (Math.abs(d) < 0.3 ? 1.12 : 1.05),
        0.07,
        r * (Math.abs(d) < 0.3 ? 1.12 : 1.05),
        Math.abs(d) < 0.3 ? K.brassL : K.brassD,
        q,
      )
  }
}

// Helper to dot sculpted berry-cup + luminous coral-peach suction pads along a tentacle curve.
export function suckers(pts, ss, rad) {
  const curve = new T.CatmullRomCurve3(
    pts.map(p => V(...p)),
    false,
    'centripetal',
  )
  for (const s of ss) {
    const p = curve.getPointAt(s),
      t = curve.getTangentAt(s),
      r = rad(s)
    const dn = new T.Vector3(0, -1, 0).addScaledVector(t, t.y)
    if (dn.lengthSq() < 0.01) dn.set(1, 0, 0)
    else dn.normalize()
    const c = [p.x + dn.x * r * 0.88, p.y + dn.y * r * 0.88, -(p.z + dn.z * r * 0.88)]
    const tip = [p.x + dn.x * (r * 0.98 + 0.07), p.y + dn.y * (r * 0.98 + 0.07), -(p.z + dn.z * (r * 0.98 + 0.07))]
    ctx.put('round', c[0], c[1], c[2], r * 0.44, r * 0.34, r * 0.44, '#8f1f52')
    ctx.put('round', tip[0], tip[1], tip[2], r * 0.3, r * 0.22, r * 0.3, '#ffd2be', 0, 0, 0, true)
  }
}

// Each long arm branches at the lifting bar. Its paired peach fingertips
// curl over the rim with braided cargo-sling harnesses, coral knuckle rings & suction pads.
export function carry(P, root, h, i) {
  const [x, y, z] = h.c,
    [w, b, d] = h.sz,
    u = cos(h.yaw),
    v = sin(h.yaw)
  const at = (dx, dy, dz) => [x + dx * u - dz * v, y + b / 2 + dy, z + dx * v + dz * u],
    knuckle = at(0, 0.57, 0)
  const path = [root, ...h.arc, knuckle]
  const berry = ramp('#c92d74', '#ff86a8', 0.68)
  const armR = s => 1.34 - 0.42 * s + 0.09 * sin(6 * tau * s + i)
  addTube(P.M, path, armR, berry, {seg: 10, step: 0.46})
  // Luminous coral-pink knuckle rings spaced along the working lifting arm + sculpted underside suction pads
  const armCurve = new T.CatmullRomCurve3(
    path.map(p => V(...p)),
    false,
    'centripetal',
  )
  for (const s of [0.26, 0.46, 0.66, 0.84]) {
    const p = armCurve.getPointAt(s),
      t = armCurve.getTangentAt(s),
      r = armR(s)
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), t)
    ctx.put('post', p.x, p.y, -p.z, r * 1.12, 0.18, r * 1.12, '#ff9db6', q)
    ctx.put('post', p.x, p.y, -p.z, r * 1.16, 0.08, r * 1.16, '#ffd2c6', q, 0, 0, true)
  }
  suckers(path, [0.32, 0.48, 0.64, 0.78], armR)
  ctx.put('round', ...knuckle, 0.83, 0.62, 0.8, '#ff8990')
  ctx.put('post', ...at(0, 0.36, 0), 0.58, 0.16, 0.58, '#ffd2c2', 0, 0, 0, true)
  // Vivid braided gold-and-plum cargo-sling harness linking the 4 upper brass crate corners to the knuckle shackle
  const shackle = at(0, 0.26, 0)
  ctx.put('round', ...shackle, 0.28, 0.28, 0.28, K.brassL)
  for (const kx of [-1, 1])
    for (const kz of [-1, 1]) {
      const corner = at(kx * (w * 0.48), -0.1, kz * (d * 0.48))
      const mid = shackle.map((val, idx) => val * 0.52 + corner[idx] * 0.48)
      ctx.beam(shackle, mid, 0.095, '#ffb838')
      ctx.beam(mid, corner, 0.095, '#5e2b60')
      ctx.put('round', ...mid, 0.13, 0.13, 0.13, K.brassL)
      ctx.put('round', ...corner, 0.16, 0.16, 0.16, K.brass)
    }
  for (const k of [-1, 1]) {
    const w2 = w * 0.5
    const pts = [
      knuckle,
      at(k * w2 * 0.68, 0.63, 0.05),
      at(k * (w2 + 0.12), 0.32, 0.04),
      at(k * (w2 + 0.29), -0.22, -0.04),
      at(k * (w2 + 0.19), -0.67, -0.09),
    ]
    const fR = s => 0.54 - 0.23 * s
    addTube(P.M, pts, fR, ramp('#fc6988', '#ffcc9e'), {seg: 8, step: 0.31})
    suckers(pts, [0.35, 0.6, 0.82], fR)
    ctx.put('round', ...pts[4], 0.31, 0.39, 0.46, '#ffc894')
    for (const f of [0.49, 0.78]) ctx.put('round', ...at(k * w2 * f, 0.27, d * 0.14), 0.3, 0.26, 0.28, '#ffdcac')
  }
}
let shadowTex

export function shadow(grp, x, z, rx, rz, yaw, y = 0.07, op = 0.5) {
  if (!shadowTex) {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 128
    const a = cv.getContext('2d'),
      g = a.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, 'rgba(14,10,34,1)')
    g.addColorStop(0.46, 'rgba(14,10,34,.92)')
    g.addColorStop(0.76, 'rgba(16,12,38,.48)')
    g.addColorStop(1, 'rgba(16,12,38,0)')
    a.fillStyle = g
    a.fillRect(0, 0, 128, 128)
    shadowTex = new T.CanvasTexture(cv)
    shadowTex.colorSpace = T.SRGBColorSpace
  }
  const m = new T.Mesh(
    new T.CircleGeometry(1, 28),
    new T.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: op,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
    }),
  )
  m.rotation.x = -Math.PI / 2
  m.scale.set(rx, rz, 1)
  m.name = 'shadow'
  const o = new T.Object3D()
  o.position.copy(V(x, y, z))
  o.rotation.y = yaw
  o.add(m)
  grp.add(o)
}
export const glowTex = () => {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 64
  const a = cv.getContext('2d'),
    g = a.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,200,120,.9)')
  g.addColorStop(0.4, 'rgba(255,170,80,.35)')
  g.addColorStop(1, 'rgba(255,150,60,0)')
  a.fillStyle = g
  a.fillRect(0, 0, 64, 64)
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  return t
}
export const PINKS = [['#d32f6c', '#ff9aae'], ['#f4468c', '#ffa6bc'], ['#ff3a78', '#ffb9ac'], ['#e02a78', '#ff9ccc']]
