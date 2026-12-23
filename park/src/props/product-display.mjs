// A face frame places boxes, plates and pictures on one face of a display; pedestals and metal standoffs go with it.
import * as T from 'three'
import {V, ctx, cos, sin} from '../core/scene-context.mjs'
import {turnY, turnZ, turnX} from '../core/quaternions.mjs'
import {requestRedraw} from '../core/redraw.mjs'
import {PI} from '../core/math.mjs'
let GROUP = 'curio2' // the last digit is the floor, which the deck cut of the viewer reads
export const displayGroup = () => ctx.groups[GROUP]

export function useDisplayGroup(name) {
  GROUP = name
  ctx.group(name)
}
const mats = new Map()

function canvasMat(key, cw, ch, draw) {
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
const loader = new T.TextureLoader(),
  texs = new Map()
export const tex = url => {
  if (!texs.has(url)) {
    const t = loader.load(url, requestRedraw)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    texs.set(url, t)
  }
  return texs.get(url)
}

export function frame(cx, fy, cz, th) {
  const {put, sign} = ctx
  const ry = th + PI / 2,
    tx = -sin(th),
    tz = cos(th),
    nx = cos(th),
    nz = sin(th)
  const at = (u, h, v) => [cx + u * tx + v * nx, fy + h, cz + u * tz + v * nz]
  const part = (k, u, h, v, w, hh, d, c, roll = 0, tilt = 0, lit = false) => {
    const [X, Y, Z] = at(u, h, v)
    if (!roll && !tilt) put(k, X, Y, Z, w, hh, d, c, 0, ry, 0, lit)
    else put(k, X, Y, Z, w, hh, d, c, turnY(ry).multiply(turnZ(roll)).multiply(turnX(tilt)), 0, 0, lit)
  }
  const box = (u, h, v, w, hh, d, c, roll = 0, lit = false) => part('box', u, h, v, w, hh, d, c, roll, 0, lit)
  const ball = (u, h, v, w, hh, d, c, lit = false, kind = 'seed', roll = 0) => part(kind, u, h, v, w, hh, d, c, roll, 0, lit)
  const disc = (u, h, v, r, t, c, lit = false) => part('post', u, h, v, r, t, r, c, 0, PI / 2, lit) // round plate facing the viewer
  const rod = (u, h, v, r, len, c, lit = false) => part('post', u, h, v, r, len, r, c, PI / 2, 0, lit) // cylinder lying along u
  const col = (u, h0, v, r, len, c, lit = false) => part('post', u, h0 + len / 2, v, r, len, r, c, 0, 0, lit) // upright, h0 is the bottom
  const ring = (u, h, v, R, thick, c, lit = false, tilt = 0, roll = 0) => part('band', u, h, v, R, R, thick, c, roll, tilt, lit)
  // two=true makes a double-faced plate: the lettering is drawn once per face on a front-side-only material, so the back reads correctly instead of mirrored.
  const plate = (key, cw, ch, draw, u, h, v, w, hh, two = false) => {
    if (two) {
      const m = canvasMat(key, cw, ch, draw).clone()
      m.side = T.FrontSide
      for (const s of [1, -1]) {
        const [X, Y, Z] = at(u, h, v + s * 0.004),
          o = new T.Mesh(new T.PlaneGeometry(w, hh), m)
        o.position.copy(V(X, Y, Z))
        o.rotation.y = ry + (s > 0 ? 0 : PI)
        ctx.groups[GROUP].add(o)
      }
      return
    }
    const [X, Y, Z] = at(u, h, v),
      o = new T.Mesh(new T.PlaneGeometry(w, hh), canvasMat(key, cw, ch, draw))
    o.position.copy(V(X, Y, Z))
    o.rotation.y = ry
    ctx.groups[GROUP].add(o)
  }
  const label = (str, u, h, v, w, hh, bg = '#241338', fg = '#ffe4b8') => sign(str, ...at(u, h, v), w, hh, bg, ry, fg)
  // a smooth tube through local points (u,h,v)
  const tube = (pts, r, c) =>
    ctx.tube(
      pts.map(p => at(...p)),
      r,
      c,
      false,
      true,
    )
  // textured plane from an inlined image (N30-N53 preview): natural aspect from the width, flat, unlit
  const img = (url, asp, u, h, v, w) => {
    const [X, Y, Z] = at(u, h, v),
      o = new T.Mesh(new T.PlaneGeometry(w, w / asp), new T.MeshBasicMaterial({map: tex(url)}))
    o.position.copy(V(X, Y, Z))
    o.rotation.y = ry
    ctx.groups[GROUP].add(o)
  }
  const imgA = (url, asp, u, h, v, w) => {
    const [X, Y, Z] = at(u, h, v),
      o = new T.Mesh(new T.PlaneGeometry(w, w / asp), new T.MeshBasicMaterial({map: tex(url), transparent: true, alphaTest: 0.5}))
    o.position.copy(V(X, Y, Z))
    o.rotation.y = ry
    ctx.groups[GROUP].add(o)
  }
  return {at, part, box, ball, disc, rod, col, ring, plate, img, imgA, label, tube, ry}
}

// Opal Atelier pedestal: dark body, pale top slab, a lit trim strip and a name plate on the front.
export function ped(f, w, d, body, trim, name, hp = 0.5) {
  f.box(0, hp / 2, 0, w, hp, d, body)
  f.box(0, hp + 0.03, 0, w + 0.08, 0.06, d + 0.08, '#f4e6d0')
  f.box(0, 0.09, d / 2 + 0.012, w - 0.1, 0.05, 0.01, trim, 0, true)
  if (name) f.label(name, 0, hp * 0.52, d / 2 + 0.014, Math.min(w - 0.3, 1.9), 0.26)
}
export const FY = 12.08,
  SOUTH = -PI / 2,
  NORTH = PI / 2
// N05c helpers: crisp physical standoffs (6-14 mm) and tapered riser stanchions in any face frame f.
export const SILVER = '#d2d9df',
  STEEL = '#8a95a1',
  GOLD = '#d9a63a',
  GOLD2 = '#b98425',
  PLUM_BACK = '#241330',
  PLUM_DEEP = '#170d20',
  SHADOW = '#0e0914'

export function standoff(f, u, h, vBack, gap = 0.01, r = 0.012, rim = SILVER) {
  f.disc(u, h, vBack + 0.0015, r * 1.45, 0.003, rim) // flanged washer on backing
  f.disc(u, h, vBack + gap * 0.5, r, gap, SHADOW) // dark standoff post creating physical shadow gap
  f.disc(u, h, vBack + gap - 0.0015, r * 1.25, 0.003, rim) // front collar under mounted piece
}

export function riser(f, u, h0, h1, v, r = 0.016, col = SILVER, footCol = GOLD2) {
  const foot = 0.016,
    cap = 0.018,
    shaft = Math.max(0.02, h1 - h0 - foot - cap)
  f.col(u, h0, v, r * 1.55, foot, footCol) // stepped base foot
  f.part('flute', u, h0 + foot + shaft / 2, v, r, shaft, r, col) // tapered fluted shaft
  f.part('flute', u, h1 - cap / 2, v, r * 1.12, cap, r * 1.12, footCol, PI) // flared upper capital
}
