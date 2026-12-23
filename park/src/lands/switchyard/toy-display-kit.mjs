// What every toy vehicle display shares: the local frame of a tilted toy (rig), plinths, printed plates and logo lettering.
import {ctx, cos, sin, V} from '../../core/scene-context.mjs'
import * as T from 'three'
import {canvasMaterials} from '../../core/canvas-material.mjs'
import {requestRedraw} from '../../core/redraw.mjs'

export const PI = Math.PI,
  INK = '#14121c',
  STEEL = '#cfd5e2',
  GUN = '#2c2b36'

// A frame in the toy's own metres: lx forward, lz to the left, y up. s scales it, o.pitch / o.roll tilt the whole toy about (0, o.py, 0).
export function rig(cx, y0, cz, a = 0, s = 1, o = {}) {
  const {put, beam, tube, sign} = ctx,
    c = cos(a),
    n = sin(a),
    py = o.py || 0,
    mz = o.mirror ? -1 : 1 // mirror: author with the front at +lz, show it facing -lz
  const qy = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a)
  const qt = new T.Quaternion().setFromEuler(new T.Euler(o.roll || 0, 0, o.pitch || 0))
  const tilt = !!(o.roll || o.pitch)
  const P = (lx, lz) => [cx + (lx * c - lz * n) * s, cz + (lx * n + lz * c) * s]
  // local point -> plan x, height, plan z, after the whole-toy tilt
  const W = (lx, y, lz) => {
    const v = new T.Vector3(lx, y - py, -lz * mz)
    if (tilt) v.applyQuaternion(qt)
    const [X, Z] = P(v.x, -v.z)
    return [X, y0 + (py + v.y) * s, Z]
  }
  const K = (kind, lx, y, lz, w, h, d, col, lit = false, rx = 0, ry = 0, rz = 0) => {
    const [X, Y, Z] = W(lx, y, lz)
    put(
      kind,
      X,
      Y,
      Z,
      w * s,
      h * s,
      d * s,
      col,
      qy.clone().multiply(qt).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx * mz, ry * mz, rz))),
      0,
      0,
      lit,
    )
  }
  const M = (p, q, r, col, lit = false) => {
    const A = W(...p),
      B = W(...q)
    beam(A, B, r * s, col, lit)
  }
  const TU = (pts, r, col, lit = false, smooth = true) =>
    tube(
      pts.map(p => W(...p)),
      r * s,
      col,
      lit,
      smooth,
    )
  // A sign facing local direction f (0 = forward, PI/2 = to the left).
  const S = (str, lx, y, lz, w, h, bg, fg, f = 0) => {
    const [X, Y, Z] = W(lx, y, lz),
      t = a + f * mz
    sign(str, X, Y, Z, w * s, h * s, bg, Math.atan2(cos(t), -sin(t)), fg)
  }
  // A canvas plate (multi-colour logos). g is the group it joins.
  const PL = (g, key, cw, ch, draw, lx, y, lz, w, h, f = 0, tilt = 0) => {
    const [X, Y, Z] = W(lx, y, lz),
      t = a + f * mz
    const o = new T.Mesh(new T.PlaneGeometry(w * s, h * s), plateMat(key, cw, ch, draw))
    o.position.copy(V(X, Y, Z))
    o.rotation.y = Math.atan2(cos(t), -sin(t))
    if (tilt) o.rotateZ(tilt)
    g.add(o)
  }
  return {K, M, TU, S, PL, P, W}
}
// ---- canvas plates: logos with more than one colour, cached like sign() does -----------------------------------------------
const plateMat = canvasMaterials()
export const FONT = '"Trebuchet MS","Arial Black",Verdana,sans-serif'

export function word(g, str, x, y, size, fill, stroke, lw, style = 'italic 900') {
  g.font = `${style} ${size}px ${FONT}`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.lineWidth = lw
  g.strokeStyle = stroke
  g.strokeText(str, x, y)
  g.fillStyle = fill
  g.fillText(str, x, y)
}

export function star(g, x, y, r, col, pts = 4, inner = 0.35) {
  g.fillStyle = col
  g.beginPath()
  for (let i = 0; i < pts * 2; i++) {
    const rr = i % 2 ? r * inner : r,
      t = -PI / 2 + (i * PI) / pts
    g.lineTo(x + cos(t) * rr, y + sin(t) * rr)
  }
  g.closePath()
  g.fill()
}
const matTexLoader = new T.TextureLoader()

export function matTex(url, {srgb = true, wrapS = T.RepeatWrapping, wrapT = T.RepeatWrapping} = {}) {
  const t = matTexLoader.load(url, requestRedraw)
  t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace
  t.wrapS = wrapS
  t.wrapT = wrapT
  t.anisotropy = 4
  return t
}

export function canyonMark(group, board, url, y, depth, width, aspect = 2) {
  const map = new T.TextureLoader().load(url, requestRedraw)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const plate = new T.Mesh(new T.PlaneGeometry(width, width / aspect), new T.MeshBasicMaterial({map, alphaTest: 0.42}))
  plate.position.copy(V(...board.W(0, y, depth)))
  group.add(plate)
}

// A round display plinth: body, a trim band on top, and a lit ring. y is the floor. Returns the top height.
export function drum(f, r, h, body, trim, glow) {
  const {K} = f
  K('post', 0, h / 2, 0, r, h, r, body)
  K('post', 0, h + 0.01, 0, r + 0.04, 0.03, r + 0.04, trim)
  K('band', 0, h + 0.04, 0, r - 0.12, r - 0.12, r - 0.12, glow, true, PI / 2)
  K('band', 0, h + 0.04, 0, r - 0.2, r - 0.2, r - 0.2, glow, true, PI / 2)
  return h + 0.04
}

// A rectangular plinth.
export function slab(f, lx, lz, w, d, h, body, trim, glow) {
  const {K} = f
  K('box', lx, h / 2, lz, w, h, d, body)
  K('box', lx, h + 0.012, lz, w + 0.08, 0.025, d + 0.08, trim)
  K('box', lx, h + 0.03, lz, w - 0.2, 0.012, d - 0.2, glow, true)
  return h + 0.04
}

export function ringOf(f, cx, cy, cz, rad, n, col, tiltX = 0, tiltZ = 0, r = 0.03, lit = false) {
  const {K} = f
  for (let i = 0; i < n; i++) {
    const t = (i * 2 * PI) / n
    let x = cos(t) * rad,
      y = 0,
      z = sin(t) * rad
    const y1 = y * cos(tiltX) - z * sin(tiltX),
      z1 = y * sin(tiltX) + z * cos(tiltX)
    const x2 = x * cos(tiltZ) - y1 * sin(tiltZ),
      y2 = x * sin(tiltZ) + y1 * cos(tiltZ)
    K('seed', cx + x2, cy + y2, cz + z1, r, r, r, col, lit)
  }
}
