// Shared tools of the small toy displays: canvas plates, image textures and a wall frame to place a display with.
import * as T from 'three'
import {V, ctx, cos, sin} from '../core/scene-context.mjs'
import {roundedRectPath} from '../core/canvas.mjs'
import {requestRedraw} from '../core/redraw.mjs'

const PI = Math.PI
const LV = ctx.D.levels
export const F0 = LV['0'] + 0.08,
  F2 = LV['2'] + 0.08
export const E = PI / 2,
  W = -PI / 2
const S = 0,
  N = PI // plate angles: faces east, south, north, west

// ---- canvas plates -------------------------------------------------------------------------------------------------
const mats = new Map()

export function canvasMat(key, cw, ch, draw, alpha = true) {
  if (!mats.has(key)) {
    const cv = document.createElement('canvas')
    cv.width = cw
    cv.height = ch
    draw(cv.getContext('2d'), cw, ch)
    const t = new T.CanvasTexture(cv)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    mats.set(
      key,
      new T.MeshBasicMaterial({
        map: t,
        transparent: alpha,
        alphaTest: alpha ? 0.04 : 0,
        side: T.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    )
  }
  return mats.get(key)
}
// Image textures, cached by address; a late decode asks for one more frame.
const loader = new T.TextureLoader(),
  texes = new Map()

export function texture(url) {
  if (!texes.has(url)) {
    const t = loader.load(url, requestRedraw)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    texes.set(url, t)
  }
  return texes.get(url)
}
export const FONT = '"Arial Rounded MT Bold","Trebuchet MS",Verdana,sans-serif'
export const BLACK = '"Arial Black","Trebuchet MS",Verdana,sans-serif'

export function star(a, cx, cy, r, r2, pts = 5, rot = -PI / 2) {
  a.beginPath()
  for (let i = 0; i < pts * 2; i++) {
    const rad = i % 2 ? r2 : r,
      an = rot + (i * PI) / pts
    a.lineTo(cx + rad * cos(an), cy + rad * sin(an))
  }
  a.closePath()
}

export function bolt(a, x, y, s, c, o = '#14101e') {
  a.beginPath()
  a.moveTo(x + 0.1 * s, y - 0.5 * s)
  a.lineTo(x - 0.28 * s, y + 0.06 * s)
  a.lineTo(x - 0.02 * s, y + 0.06 * s)
  a.lineTo(x - 0.14 * s, y + 0.52 * s)
  a.lineTo(x + 0.3 * s, y - 0.1 * s)
  a.lineTo(x + 0.04 * s, y - 0.1 * s)
  a.closePath()
  a.fillStyle = c
  a.fill()
  if (o) {
    a.lineWidth = s * 0.07
    a.strokeStyle = o
    a.lineJoin = 'round'
    a.stroke()
  }
}

// small plates and headers -----------------------------------------------------------------------------------------
export function header(a, W, H, txt, fg, bg, rim, sub) {
  a.fillStyle = bg
  roundedRectPath(a, 0, 0, W, H, H * 0.18)
  a.fill()
  a.lineWidth = H * 0.07
  a.strokeStyle = rim
  a.stroke()
  a.fillStyle = fg
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.font = `900 ${H * (sub ? 0.5 : 0.62)}px ${BLACK}`
  a.fillText(txt, W * 0.5, H * (sub ? 0.38 : 0.52), W * 0.9)
  if (sub) {
    a.font = `700 ${H * 0.22}px ${FONT}`
    a.fillStyle = rim
    a.fillText(sub, W * 0.5, H * 0.76, W * 0.9)
  }
}

// The drawing tools one run of displays shares. lvl() picks the group; a display that does not call it draws into the last one.
export function createDisplayKit() {
  const {put, box, beam, tube} = ctx
  const geoCone = new T.ConeGeometry(1, 1, 16, 1, true)
  const glow = (c, o = 0.3) => new T.MeshBasicMaterial({color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide})
  let G
  const lvl = k => {
    G = ctx.group(k)
    return G
  }
  // A cone from base centre (a) up to its apex (b), open ended: used for light beams.
  const cone = (a, b, r, mat) => {
    const u = V(...b).sub(V(...a)),
      q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), u.clone().normalize())
    const m = new T.Mesh(geoCone, mat)
    m.position.copy(V(...a.map((v, i) => (v + b[i]) / 2)))
    m.scale.set(r, u.length(), r)
    m.quaternion.copy(q)
    G.add(m)
    return m
  }
  const plate = (key, cw, ch, draw, x, y, z, w, h, angle) => {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), canvasMat(key, cw, ch, draw))
    o.position.copy(V(x, y, z))
    o.rotation.y = angle
    G.add(o)
    return o
  }
  const imgPlane = (url, x, y, z, w, h, angle) => {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: texture(url), side: T.FrontSide}))
    o.position.copy(V(x, y, z))
    o.rotation.y = angle
    G.add(o)
    return o
  }
  const flat = (key, cw, ch, draw, x, y, z, w, h, spin = 0) => {
    const o = new T.Mesh(new T.PlaneGeometry(w, h), canvasMat(key, cw, ch, draw))
    o.position.copy(V(x, y, z))
    o.rotation.set(-PI / 2, 0, spin)
    G.add(o)
    return o
  }
  // A display frame: local a runs to the viewer's right along the wall, d runs out from the wall, y is height above the floor fy.
  function disp(ox, oz, face, fy) {
    const sw = face === 'E' || face === 'W'
    const X = (a, d) => (face === 'E' ? ox + d : face === 'W' ? ox - d : face === 'N' ? ox - a : ox + a)
    const Z = (a, d) => (face === 'E' ? oz + a : face === 'W' ? oz - a : face === 'N' ? oz + d : oz - d)
    const ang = {E, W, N, S}[face]
    return {
      X,
      Z,
      ang,
      fy,
      b: (a, d, y, wa, wd, h, c, lit = false) => box(X(a, d), fy + y + h / 2, Z(a, d), sw ? wd : wa, h, sw ? wa : wd, c, 0, 0, 0, lit),
      p: (a, d, y, r, h, c, lit = false) => put('post', X(a, d), fy + y + h / 2, Z(a, d), r, h, r, c, 0, 0, 0, lit), // upright cylinder from y up
      s: (kind, a, d, y, rx, ry, rz, c, lit = false, rot = [0, 0, 0]) =>
        put(kind, X(a, d), fy + y, Z(a, d), sw ? rz : rx, ry, sw ? rx : rz, c, rot[0], rot[1], rot[2], lit),
      bm: (a0, d0, y0, a1, d1, y1, r, c, lit = false) => beam([X(a0, d0), fy + y0, Z(a0, d0)], [X(a1, d1), fy + y1, Z(a1, d1)], r, c, lit),
      w: (a, d, y) => [X(a, d), fy + y, Z(a, d)],
      pl: (key, cw, ch, draw, a, d, y, w, h) => plate(key, cw, ch, draw, X(a, d), fy + y, Z(a, d), w, h, ang),
      pl2: (url, a, d, y, w, h) => imgPlane(url, X(a, d), fy + y, Z(a, d), w, h, ang),
      fl: (key, cw, ch, draw, a, d, y, w, h, spin = 0) => flat(key, cw, ch, draw, X(a, d), fy + y, Z(a, d), w, h, spin),
      tb: (pts, r, c, lit, smooth) =>
        tube(
          pts.map(([a, d, y]) => [X(a, d), fy + y, Z(a, d)]),
          r,
          c,
          lit,
          smooth,
        ),
      cn: (a0, d0, y0, a1, d1, y1, r, mat) => cone([X(a0, d0), fy + y0, Z(a0, d0)], [X(a1, d1), fy + y1, Z(a1, d1)], r, mat),
    }
  }
  return {
    disp,
    lvl,
    get group() {
      return G
    },
  }
}
