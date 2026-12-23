// Shared by the Freight Basin parts: its site and levels, colours, seeded random numbers, painted batches and small fittings.
// startBasin() binds the scene builders; the other files read them as live bindings.
import {randomAt} from '../../core/random.mjs'
import {sin, cos, ctx, V} from '../../core/scene-context.mjs'
import * as T from 'three'
import {tau} from '../../core/math.mjs'

// Mirrors ANCHOR.basin in build-steps.mjs (build-steps imports this module). Keep the two in step.
export const [X0, Z0, BW, BD] = [-150, 80, 36, 32],
  X1 = X0 + BW,
  Z1 = Z0 + BD
export const [HX, HZ] = [-132, 96],
  [LX, LZ] = [11.5, 22.5]
// The ground boxes top out at y -0.10; WY is the water surface and QY the quay deck.
export const WY = -0.6,
  QY = 0,
  DIP = -0.06
export const ST = ['#353651', '#50426d', '#614d77', '#7f6685', '#947e98'],
  SAND = '#eab98d'
export const TIM = ['#7a4d3e', '#9a6446', '#be8565', '#e3bd8a'],
  CORAL = '#ff7583',
  MINT = '#4cd6c5',
  AMB = '#ffb845',
  CREAM = '#fff1c4'
export const LEAF = [['#245656', '#2f8f86', '#75d9b4'], ['#3a3f7a', '#5a58a8', '#b79ae0'], ['#8a3f66', '#d05f84', '#ffb0a8']]
export let put,
  box,
  pad,
  beam,
  tube,
  sign,
  k = 0
export const H = (v, n = 3) => ((Math.floor(v) % n) + n) % n
export const R = () => randomAt(++k + 907)
export const OFX = -106.4,
  OFZ = 97.5,
  LHX = -125.7,
  LHZ = Z1 + 2
export const pick = a => a[Math.floor(R() * a.length)]
export const lean = (m, a) => [-m * sin(a), -m * cos(a)]
const grp = n => ctx.groups[n] || ctx.group(n)
export const mesh = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
  const o = new T.Mesh(geo, mat)
  o.position.copy(V(x, y, z))
  o.rotation.set(rx, ry, rz)
  grp('Basin').add(o)
  return o
}
// Baked enamel panels, fabric and ripples share two draws. All coordinates are plan metres.
export const GOLD = '#ffbd39',
  SUN = '#ffe580',
  BRONZE = '#b5602b',
  INK = '#291f46',
  PLUM = '#5a3b76',
  BLUE = '#146182',
  TEAL = '#08ceca'
export let tint, fire

export function startBasin() {
  ;({put, box, pad, beam, tube, sign} = ctx)
  k = 0
}

// While the basin is drawn, put() makes the low-sided parts; the two batches hold the painted faces.
export function openBatches() {
  tint = surfaces('Harbour enamel')
  fire = surfaces('Glints and beacons', true)
  put = reduced
}

export function closeBatches() {
  tint.flush()
  fire.flush()
  put = ctx.put
}

function surfaces(name, lit = false) {
  const pos = [],
    col = [],
    idx = []
  function panel(pts, ink) {
    const base = pos.length / 3
    for (let i = 0; i < pts.length; i++) {
      const [x, y, z] = pts[i],
        c = new T.Color(Array.isArray(ink) ? ink[i] : ink)
      pos.push(x, y, -z)
      col.push(c.r, c.g, c.b)
      if (i >= 2) idx.push(base, base + i - 1, base + i)
    }
  }
  panel.flush = () => {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const material = {vertexColors: true, side: T.DoubleSide}
    const m = lit
      ? new T.MeshBasicMaterial(material)
      : new T.MeshStandardMaterial({...material, flatShading: true, roughness: 0.77, emissive: '#0c0920'})
    const node = mesh(geo, m, 0, 0, 0)
    node.name = name
  }
  return panel
}
export const polar = (x, y, z, a, r, d = r) => [x + cos(a) * r, y, z + sin(a) * d]

export function turn(x, y, z, rows, n = 8, paint = tint, phase = 0) {
  for (let j = 1; j < rows.length; j++) {
    const [h, r, lo, d = r] = rows[j - 1],
      [h1, r1, hi, d1 = r1] = rows[j]
    for (let i = 0; i < n; i++) {
      const a = phase + (tau * i) / n,
        b = a + tau / n
      const p = [polar(x, y + h, z, a, r, d), polar(x, y + h, z, b, r, d), polar(x, y + h1, z, b, r1, d1), polar(x, y + h1, z, a, r1, d1)]
      if (!r) paint(p.slice(1), [lo, hi, hi])
      else if (!r1) paint(p.slice(0, 3), [lo, lo, hi])
      else paint(p, [lo, lo, hi, hi])
    }
  }
}

export function band(x, y, z, r, w, c, vertical = false, ry = 0) {
  const point = (a, b) => (vertical ? [x + b * cos(a) * cos(ry), y + b * sin(a), z + b * cos(a) * sin(ry)] : polar(x, y, z, a, b))
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14,
      b = a + tau / 14
    tint([point(a, r - w), point(a, r + w), point(b, r + w), point(b, r - w)], c)
  }
}
export const ring = (x, y, z, r, ry = 0) => band(x, y, z, r, 0.036, AMB, true, ry)

export function shade(x, y, z, r, d, c = '#443451') {
  const edge = Array.from({length: 10}, (_, i) => polar(x, y, z, (i * tau) / 10, r, d))
  tint(edge, c)
}

export function jewel(x, y, z, r, h, c, lit = true) {
  turn(x, y, z, [[-h, 0, lit ? SUN : BRONZE], [0, r, c], [h * 0.52, r * 0.7, c], [h, 0, CREAM]], 5, lit ? fire : tint)
}

// Zero-draw-call faceted tube swept into tint/fire for ropes, rails, bridge arches and stalks.
export function sculptTube(pts, rfn, cfn, seg = 6, smooth = true, draw = tint) {
  const curve = smooth ? new T.CatmullRomCurve3(pts.map(p => V(...p))) : new T.CurvePath()
  if (!smooth) for (let i = 1; i < pts.length; i++) curve.add(new T.LineCurve3(V(...pts[i - 1]), V(...pts[i])))
  const steps = Math.max(4, smooth ? pts.length * 4 : pts.length * 2),
    rings = []
  let nrm = null
  for (let i = 0; i <= steps; i++) {
    const s = i / steps,
      p = curve.getPointAt(s),
      t = curve.getTangentAt(s)
    if (!nrm) {
      const ref = Math.abs(t.y) > 0.92 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)
      nrm = ref.sub(t.clone().multiplyScalar(ref.dot(t))).normalize()
    } else nrm = nrm.sub(t.clone().multiplyScalar(nrm.dot(t))).normalize()
    const b = new T.Vector3().crossVectors(t, nrm),
      r = typeof rfn === 'function' ? rfn(s) : rfn,
      ring = []
    for (let k = 0; k < seg; k++) {
      const a = (k * tau) / seg,
        o = nrm.clone().multiplyScalar(cos(a) * r).addScaledVector(b, sin(a) * r)
      const c = typeof cfn === 'function' ? cfn(s, k, o.y / (r || 1)) : cfn
      ring.push([[p.x + o.x, p.y + o.y, -(p.z + o.z)], c])
    }
    rings.push(ring)
  }
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < seg; k++) {
      const k1 = (k + 1) % seg,
        [p0, c0] = rings[i - 1][k],
        [p1, c1] = rings[i - 1][k1],
        [p2, c2] = rings[i][k1],
        [p3, c3] = rings[i][k]
      draw([p0, p1, p2, p3], [c0, c1, c2, c3])
    }
}

// Chunky spiral mooring rope coil seated flush on deck.
export function ropeCoil(x, y, z, rOuter = 0.36, turns = 3.5, rTube = 0.042, colA = '#ffd469', colB = '#c77c30') {
  shade(x, y + 0.006, z, rOuter + 0.06, rOuter + 0.06, '#322347')
  for (let layer = 0; layer < 2; layer++) {
    const pts = [],
      n = Math.round(turns * 14),
      r0 = layer ? 0.11 : 0.09,
      r1 = layer ? rOuter * 0.76 : rOuter
    for (let i = 0; i <= n; i++) {
      const s = i / n,
        a = s * turns * tau + layer * 0.8,
        r = r0 + (r1 - r0) * s
      pts.push([x + cos(a) * r, y + rTube * (0.85 + layer * 1.35) + 0.006 * sin(a * 3), z + sin(a) * r])
    }
    sculptTube(
      pts,
      rTube,
      (s, k, ny) => ((Math.floor(s * turns * 12) + k) % 2 ? (ny > 0 ? colA : colB) : ny > 0 ? '#ffea9e' : '#a86424'),
      5,
      true,
    )
  }
}

// Bulged low-poly wooden harbor barrel with brass hoops.
export function barrel(x, y, z, r = 0.28, h = 0.68, body = '#8c4e3c', hoop = GOLD, lid = '#c99062') {
  shade(x, y + 0.008, z, r * 1.16, r * 1.16, '#342449')
  const dk = '#5a312c',
    md = '#a56348'
  turn(
    x,
    y,
    z,
    [
      [0, 0, dk],
      [0, r * 0.84, dk],
      [0.08 * h, r * 0.92, body],
      [0.13 * h, r * 0.96, hoop],
      [0.19 * h, r * 0.96, BRONZE],
      [0.48 * h, r * 1.04, md],
      [0.54 * h, r * 1.06, hoop],
      [0.6 * h, r * 1.04, body],
      [0.84 * h, r * 0.93, hoop],
      [0.9 * h, r * 0.88, dk],
      [h, r * 0.86, body],
      [h, r * 0.75, dk],
      [0.94 * h, r * 0.74, lid],
      [0.94 * h, 0, lid],
    ],
    9,
  )
}

// Low sculpted plum-and-brass harbor lantern bollard.
export function lanternBollard(x, y, z, glowCol = MINT) {
  shade(x, y + 0.008, z, 0.32, 0.32, '#342449')
  turn(
    x,
    y,
    z,
    [
      [0, 0.24, INK],
      [0.11, 0.22, BRONZE],
      [0.16, 0.18, GOLD],
      [0.22, 0.14, PLUM],
      [0.56, 0.13, PLUM],
      [0.62, 0.19, BRONZE],
      [0.67, 0.2, GOLD],
      [0.69, 0.15, INK],
    ],
    8,
  )
  turn(x, y, z, [[0.69, 0.12, glowCol], [0.84, 0.145, '#fffbd6'], [0.96, 0.12, glowCol]], 6, fire)
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4 + tau / 8
    beam([x + 0.145 * cos(a), y + 0.67, z + 0.145 * sin(a)], [x + 0.145 * cos(a), y + 0.99, z + 0.145 * sin(a)], 0.022, BRONZE)
  }
  turn(x, y, z, [[0.97, 0.21, GOLD], [1.02, 0.23, CORAL], [1.14, 0.14, CORAL], [1.19, 0, SUN]], 8)
}

// Small markers use five-sided cut glass instead of full UV spheres.
function reduced(kind, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, lit = false) {
  if (kind === 'seed' && w <= 0.26) return jewel(x, y, z, w, h, c, lit)
  if (kind === 'band' && rx === Math.PI / 2) return band(x, y, z, w, Math.max(0.028, 0.033 * d), c)
  if (kind === 'dome' && w <= 0.8 && !rx && !rz) {
    turn(x, y, z, [[0, 0, c], [0, w, c, d], [h * 0.72, w * 0.75, c, d * 0.75], [h, 0, c]], 8, lit ? fire : tint)
    return
  }
  ctx.put(kind, x, y, z, w, h, d, c, rx, ry, rz, lit)
}

// Sloped slab: runs along z (axis 'z', rising toward +z when y1>y0) or along x. Centre line at c, width w across.
export function slab(axis, a0, a1, c, w, y0, y1, th, col) {
  const len = Math.hypot(a1 - a0, y1 - y0),
    ang = Math.atan2(y1 - y0, a1 - a0),
    m = (a0 + a1) / 2,
    my = (y0 + y1) / 2 - (th / 2) * Math.cos(ang)
  if (axis === 'z') box(c, my, m, w, th, len, col, ang, 0, 0)
  else box(m, my, c, len, th, w, col, 0, 0, ang)
}

export function cleat(x, y, z, ry = 0) {
  // compact marine horn cleat seated flush on deck
  box(x, y + 0.02, z, 0.24, 0.04, 0.14, '#2b3048', 0, ry)
  box(x, y + 0.065, z, 0.14, 0.06, 0.08, '#3b3358', 0, ry)
  box(x, y + 0.105, z, 0.4, 0.045, 0.09, AMB, 0, ry)
}
