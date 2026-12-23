// Drawing tools of the Underway streets: boxes and pipes at crew-level height, a wall-facing frame and canvas sign plates.
import {ctx, V} from '../../core/scene-context.mjs'
import {Y0, PI, NAVY, WARM} from './sectors-and-lanes.mjs'
import * as T from 'three'

// the plan paints its lane pads up to 0.115 m; our paint sits on top of them
let cur
export const grp = k => {
  cur = ctx.group(k)
  return cur
}
// Absolute box: plan extents, heights above the Underway floor.
export const bx = (x0, x1, z0, z1, h0, h1, c, lit = false) =>
  ctx.put('box', (x0 + x1) / 2, Y0 + (h0 + h1) / 2, (z0 + z1) / 2, x1 - x0, h1 - h0, z1 - z0, c, 0, 0, 0, lit)
export const pipe = (a, b, r, c, lit = false) => ctx.beam([a[0], Y0 + a[1], a[2]], [b[0], Y0 + b[1], b[2]], r, c, lit)
const QY = new T.Vector3(0, 1, 0),
  QX = new T.Vector3(1, 0, 0)
// A frame sits at plan (x,z), looking along `face` (the direction its front points). u runs to the viewer's right, v out
// of the face, h up. Boxes are centred; heights are above the Underway floor.
const ROT = {S: 0, N: PI, E: PI / 2, W: -PI / 2}

export function F(x, z, face) {
  const f = ROT[face],
    c = Math.cos(f),
    s = Math.sin(f)
  const loc = (u, v) => [x + c * u + s * v, z + s * u - c * v]
  const disc = new T.Quaternion().setFromAxisAngle(QY, f).multiply(new T.Quaternion().setFromAxisAngle(QX, PI / 2))
  const o = {
    f,
    loc,
    x,
    z,
    face,
    b: (u, h, v, w, hh, d, col, lit = false) => {
      const [X, Z] = loc(u, v)
      ctx.put('box', X, Y0 + h, Z, w, hh, d, col, 0, f, 0, lit)
    },
    k: (kind, u, h, v, w, hh, d, col, lit = false, rx = 0, rz = 0) => {
      const [X, Z] = loc(u, v)
      ctx.put(kind, X, Y0 + h, Z, w, hh, d, col, rx, f, rz, lit)
    },
    // Disc facing out of the face; r radius, d thickness.
    d: (u, h, v, r, d, col, lit = false) => {
      const [X, Z] = loc(u, v)
      ctx.put('post', X, Y0 + h, Z, r, d, r, col, disc, 0, 0, lit)
    },
    ball: (u, h, v, r, col, lit = false) => {
      const [X, Z] = loc(u, v)
      ctx.put('seed', X, Y0 + h, Z, r, r, r, col, 0, 0, 0, lit)
    },
    cyl: (u, h, v, r, hh, col, lit = false) => {
      const [X, Z] = loc(u, v)
      ctx.put('post', X, Y0 + h, Z, r, hh, r, col, 0, 0, 0, lit)
    },
    // Wheel or roller whose axis runs along u.
    wheel: (u, h, v, r, wd, col) => {
      const [X, Z] = loc(u, v)
      ctx.put('post', X, Y0 + h, Z, r, wd, r, col, 0, f, PI / 2)
    },
  }
  return o
}
// ---- Text plates and badges (canvas, sign-style) ------------------------------------------------------------------
const mats = new Map()

function plateMat(str, w, h, bg, fg, shape, double) {
  const key = [str, w, h, bg, fg, shape, double].join('|')
  if (!mats.has(key)) {
    const K = 170,
      cw = Math.max(64, Math.round(w * K)),
      ch = Math.max(64, Math.round(h * K))
    const cv = document.createElement('canvas')
    cv.width = cw
    cv.height = ch
    const a = cv.getContext('2d')
    a.fillStyle = bg
    a.fillRect(0, 0, cw, ch)
    if (shape) {
      // Badge: the sector's shape language carries the number.
      a.fillStyle = fg
      a.strokeStyle = '#fff6dc'
      a.lineWidth = ch * 0.05
      const cx = cw / 2,
        cy = ch / 2,
        r = Math.min(cw, ch) * 0.42
      a.beginPath()
      if (shape === 'round') a.arc(cx, cy, r, 0, PI * 2)
      else if (shape === 'square') a.rect(cx - r * 0.9, cy - r * 0.9, r * 1.8, r * 1.8)
      else {
        a.moveTo(cx, cy - r * 1.05)
        a.lineTo(cx + r * 1.0, cy + r * 0.8)
        a.lineTo(cx - r * 1.0, cy + r * 0.8)
        a.closePath()
      }
      a.fill()
      a.stroke()
      a.fillStyle = bg
      a.font = 'bold ' + Math.round(ch * (shape === 'pointed' ? 0.4 : 0.52)) + 'px sans-serif'
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillText(str, cx, cy + (shape === 'pointed' ? ch * 0.1 : ch * 0.03))
    } else {
      a.fillStyle = fg
      a.fillRect(ch * 0.1, ch * 0.1, ch * 0.06, ch * 0.8)
      a.fillRect(cw - ch * 0.16, ch * 0.1, ch * 0.06, ch * 0.8)
      a.font = 'bold ' + Math.round(ch * 0.5) + 'px sans-serif'
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillText(str.toUpperCase(), cw / 2, ch * 0.54, cw * 0.86)
    }
    const t = new T.CanvasTexture(cv)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    mats.set(key, new T.MeshBasicMaterial({map: t, side: double ? T.DoubleSide : T.FrontSide}))
  }
  return mats.get(key)
}

// Plate in a frame: u,h,v are its centre; faces the frame's front.
export function plate(fr, str, u, h, v, w, hh, bg = NAVY, fg = WARM, shape = null, double = false) {
  const o = new T.Mesh(new T.PlaneGeometry(w, hh), plateMat(str, w, hh, bg, fg, shape, double))
  const [X, Z] = fr.loc(u, v)
  o.position.copy(V(X, Y0 + h, Z))
  o.rotation.y = fr.f
  cur.add(o)
  return o
}
