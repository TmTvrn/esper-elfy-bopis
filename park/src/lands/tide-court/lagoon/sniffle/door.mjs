// The doorway of SNIFFLE: a face with a cold. Built flat in its own frame: x across (near side to far side), y up, z out of the wall.
// See refs/door/wave-scroll.webp for the carved wave-curl shoulder brackets.
import {T, V, block, hull, turned, slab, tube, ball, warp, PI} from '../../../../style/pbr/kit.mjs'
import {emblem} from '../emblem.mjs'
import {WARM, RIB, DARK, PINK} from './looks.mjs'
import {LETTERS} from './letters.mjs'

export const D = new T.Matrix4().makeRotationY(1.38).setPosition(-4.17, 0, -8.0)
const Q = new T.Quaternion().setFromRotationMatrix(D)

export function doorPart(s, name, p = [0, 0, 0]) {
  const g = s.part(name, V(...p).applyMatrix4(D).toArray())
  g.quaternion.copy(Q)
  return g
}

// the sign: its middle line arches, 0.14 higher in the middle than at the ends. It hangs a little crooked: the far end is up.
export const SIGN = {y: 2.5, z: 0.07, tilt: (4 * PI) / 180}
const HALF = 1.0,
  signY = x => SIGN.y - 0.14 * (x / HALF) ** 2
const signOutline = (grow = 0) => {
  const top = [],
    bottom = [],
    n = 16
  for (let i = 0; i <= n; i++) {
    const x = -HALF + (2 * HALF * i) / n,
      // the board swells in the middle like a lens
      h = 0.28 - 0.08 * (x / HALF) ** 2 + grow
    top.push([x, signY(x) + h])
    bottom.unshift([x, signY(x) - h])
  }
  const end = e => [[e * (HALF + 0.07 + grow), signY(HALF) + e * 0.11], [e * (HALF + 0.035 + grow), signY(HALF)], [e * (HALF + 0.07 + grow), signY(HALF) - e * 0.11]]
  return [...top, ...end(1), ...bottom, ...end(-1)]
}

const JOINT = {a: '#8c5028', b: '#4e2814', c: '#b4703c', rough: 0.72, wear: 0.25}

/** Carved stone shoulder curl matching refs/door/wave-scroll.webp: grows up out of the post (0.22 m thick at root),
 *  bends outward only half as far, curls inward and down at the tip, with flat cut faces and a carved front groove. */
function waveCurl(side) {
  const left = [
    [-0.84, 2.08], // grows out of wall post below
    [-0.96, 2.26],
    [-1.12, 2.48], // bends outward (compact, half as far from sign)
    [-1.15, 2.66],
    [-1.06, 2.75], // arches over top
    [-0.94, 2.70],
    [-0.95, 2.57], // tip curls inward and down
  ]
  const scale = side < 0 ? 1 : 0.82,
    pts = side < 0 ? left : left.map(([x, y]) => [0.84 + (-x - 0.84) * scale, 2.08 + (y - 2.08) * scale]),
    curve = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, -0.13))),
    N = 26,
    hz = 0.095,
    bev = 0.015
  const samples = Array.from({length: N + 1}, (_, i) => {
    const t = i / N,
      pt = curve.getPoint(t),
      tan = curve.getTangent(t).normalize(),
      nrm = new T.Vector3(-tan.y * side, tan.x * side, 0).normalize(),
      hw = (0.11 * (1 - t) + 0.03 * t) * scale // 0.22 m thick at root -> 0.06 m at tip
    return {pt, nrm, hw}
  })
  // 10-corner chamfered cross-section with a carved groove along the front (+z) face
  const ring = ({pt, nrm, hw}) => {
    const b = Math.min(bev, hw * 0.4),
      g = hw * 0.34, // groove half-width
      gd = 0.024, // carved groove depth
      at = (dn, dz) => [pt.x + nrm.x * dn, pt.y + nrm.y * dn, pt.z + dz]
    return [
      at(-hw + b, -hz),
      at(hw - b, -hz),
      at(hw, -hz + b),
      at(hw, hz - b),
      at(hw - b, hz),
      at(g, hz),
      at(0, hz - gd), // carved front groove
      at(-g, hz),
      at(-hw + b, hz),
      at(-hw, hz - b),
      at(-hw, -hz + b),
    ]
  }
  const rings = samples.map(ring),
    M = rings[0].length,
    pos = []
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const nj = (j + 1) % M,
        [a, b, c, d] = [rings[i][j], rings[i + 1][j], rings[i + 1][nj], rings[i][nj]]
      if (side > 0) pos.push(...a, ...c, ...b, ...a, ...d, ...c)
      else pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
  }
  for (const end of [0, N]) {
    const c = samples[end].pt.toArray(),
      flip = (end === 0) !== (side < 0)
    for (let j = 0; j < M; j++) {
      const nj = (j + 1) % M,
        [p0, p1] = [rings[end][j], rings[end][nj]]
      if (flip) pos.push(...c, ...p0, ...p1)
      else pos.push(...c, ...p1, ...p0)
    }
  }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  return geo
}

/** One broad carved stone sunrise-ripple arch band (9 cm thick band, chamfered cut edge, flat cut ends). */
function sunriseArc(rx, ry, bandW, depth, zMid) {
  const N = 18,
    a0 = -0.12 * PI,
    a1 = 1.12 * PI,
    hw = bandW * 0.5,
    hz = depth * 0.5,
    bev = 0.014
  const rings = []
  for (let i = 0; i <= N; i++) {
    const a = a0 + (i / N) * (a1 - a0),
      [ca, sa] = [Math.cos(a), Math.sin(a)],
      px = -rx * ca,
      py = ry * sa,
      // outward normal of ellipse (px, py)
      nx = -ca / rx,
      ny = sa / ry,
      nl = Math.hypot(nx, ny) || 1,
      [ux, uy] = [nx / nl, ny / nl],
      at = (dn, dz) => [px + ux * dn, py + uy * dn, zMid + dz]
    rings.push([
      at(-hw + bev, -hz),
      at(hw - bev, -hz),
      at(hw, -hz + bev),
      at(hw, hz - bev),
      at(hw - bev, hz),
      at(-hw + bev, hz),
      at(-hw, hz - bev),
      at(-hw, -hz + bev),
    ])
  }
  const pos = []
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < 8; j++) {
      const nj = (j + 1) % 8,
        [a, b, c, d] = [rings[i][j], rings[i + 1][j], rings[i + 1][nj], rings[i][nj]]
      pos.push(...a, ...c, ...b, ...a, ...d, ...c)
    }
  }
  for (const end of [0, N]) {
    const a = end === 0 ? a0 : a1,
      c = [-rx * Math.cos(a), ry * Math.sin(a), zMid]
    for (let j = 0; j < 8; j++) {
      const nj = (j + 1) % 8,
        [p0, p1] = [rings[end][j], rings[end][nj]]
      if (end === 0) pos.push(...c, ...p0, ...p1)
      else pos.push(...c, ...p1, ...p0)
    }
  }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  return geo
}

export function door(s) {
  const d = {matrix: D}
  // ---- two heavy carved stone posts: 3 fat stacked stones with tight 1 cm joints over a solid darker-sandstone core
  for (const e of [-1, 1]) {
    const x = e * 0.735
    // solid darker-sandstone core inside each post, 2 cm smaller than the stones all around (zero see-through gaps)
    s.add('stone', block(0.35, 2.34, 0.33, 0.015), {...d, at: [x, 1.32, -0.095], ...JOINT})
    // three fat stacked sandstone blocks with tight 1 cm joints and rounded worn corners
    const stones = [
      [0.54, 0.76, 0.41, 0.37, 0.036, -0.095, false],
      [1.31, 0.76, 0.39, 0.38, 0.036, -0.09, true],
      [2.08, 0.76, 0.37, 0.36, 0.035, -0.1, false],
    ]
    for (const [cy, h, w, dep, bev, cz, alt] of stones) {
      s.add('stone', block(w, h, dep, bev), {...d, at: [x + e * (alt ? 0.008 : 0), cy, cz], ...(alt ? RIB : WARM)})
    }
    // heavy stone foot block + damp dark lower sock where it stands in the wet lagoon
    s.add('stone', block(0.46, 0.14, 0.44, 0.042), {...d, at: [x, 0.09, -0.13], ...WARM})
    s.add('ceramic', block(0.475, 0.055, 0.455, 0.018), {...d, at: [x, 0.028, -0.13], ...DARK})
    // carved ripple line along the inner front edge of each jamb
    const ripPts = Array.from({length: 19}, (_, i) => {
      const y = 0.2 + (i / 18) * 1.72
      return [e * (0.562 + 0.014 * Math.sin(y * 15 + e)), y, 0.075]
    })
    s.add('stone', tube(ripPts, 0.016, {n: 6, steps: 18}), {...d, ...RIB})
    // the cheek that runs back to the wall, closing the frame from the side
    s.add('stone', block(0.28, 2.66, 0.54, 0.02), {...d, at: [e * 0.72, 1.33, -0.56], ...WARM})
  }
  // ---- arch of nine blocks: springs at 1.90, its crown at 2.20
  const arch = (a, grow) => [-(0.55 + grow) * Math.cos(a), 1.88 + (0.32 + grow) * Math.sin(a)]
  for (let i = 0; i < 9; i++) {
    const a0 = (i / 9) * PI + 0.008,
      a1 = ((i + 1) / 9) * PI - 0.008,
      am = (a0 + a1) / 2,
      front = i % 2 ? 0.0 : 0.025,
      pts = []
    for (const [a, g] of [[a0, 0], [am, -0.004], [a1, 0], [a0, 0.19], [am, 0.2], [a1, 0.19]]) {
      const [x, y] = arch(a, g)
      pts.push([x, y, front - 0.018], [x, y, -0.3])
      const [x2, y2] = arch(a + (am - a) * 0.12, g + (g ? -0.02 : 0.02))
      pts.push([x2, y2, front])
    }
    if (i !== 4) s.add('stone', hull(pts), {...d, ...(i % 2 ? RIB : WARM)})
  }
  // the wall above the arch, behind the sign, back to the wall
  s.add('stone', slab([[-0.9, 1.93], [-0.6, 1.93], ...Array.from({length: 9}, (_, i) => arch(((i + 1) / 10) * PI, 0.14)), [0.6, 1.93], [0.9, 1.93], [0.9, 2.68], [-0.9, 2.68]], 0.68, 0.025), {...d, at: [0, 0, -0.78], ...WARM})
  // ---- the niche behind: closed, deep violet dusk, folded at the back
  const niche = (w, h, dep, p, bev = 0.015) => s.add('ceramic', block(w, h, dep, bev), {...d, at: p, ...DARK})
  for (const e of [-1, 1]) niche(0.08, 2.32, 0.86, [e * 0.61, 1.16, -0.62])
  niche(1.3, 0.08, 0.86, [0, 2.3, -0.62])
  niche(1.3, 2.32, 0.06, [0, 1.16, -1.05])
  niche(1.2, 0.02, 0.8, [0, 0.012, -0.64], 0.005)
  for (let i = 0; i < 6; i++) {
    const x = -0.5 + i * 0.2,
      h = 2.2
    s.add('ceramic', hull([[-0.1, 0, 0], [0.1, 0, 0], [0, 0, 0.13 + 0.03 * (i % 3)], [-0.1, h, 0], [0.1, h, 0], [0, h - 0.15, 0.09 + 0.03 * (i % 2)]]), {...d, at: [x, 0.02, -1.02], ...DARK})
  }
  // ---- threshold, worn low in the middle
  for (const [x, w] of [[-0.62, 0.56], [0, 0.66], [0.62, 0.56]]) s.add('stone', warp(block(w, 0.05, 0.5, 0.016), (px, py, pz) => [px, py > 0 && !x ? py - 0.014 * (1 - Math.abs(px / 0.33)) : py, pz]), {...d, at: [x, 0.02, -0.05], ...WARM})
  // ---- carved sandstone shoulder curls (growing up from the posts, curling inward and down, grooved front face)
  for (const side of [-1, 1]) s.add('stone', waveCurl(side), {...d, ...RIB})
  crest(s)
  sign(s)
  nose(s)
}

/** Proud carved crown standing on the upper edge of the SNIFFLE sign: 0.45 m drop in the middle + three broad ripple arcs behind it like a sunrise. */
function crest(s) {
  doorPart(s, 'crest', [-0.02, 2.74, 0.0]).rotateZ(SIGN.tilt / 2)
  // Center drop (0.45 m tall) from the shared lagoon emblem, standing proud in front
  const {drop} = emblem()
  drop.translate(0, -0.3, 0)
  s.add('stone', drop, {into: 'crest', at: [0, 0.04, 0.03], size: [0.82, 0.81, 1.5], ...RIB})
  // Three broad 9 cm sunrise ripple arcs fanning up and outward behind the drop, each wider, higher and further back, their feet behind the sign
  s.add('stone', sunriseArc(0.36, 0.36, 0.13, 0.2, -0.04), {into: 'crest', ...RIB})
  s.add('stone', sunriseArc(0.56, 0.5, 0.13, 0.2, -0.13), {into: 'crest', ...WARM})
  s.add('stone', sunriseArc(0.78, 0.64, 0.14, 0.2, -0.22), {into: 'crest', ...RIB})
}

function sign(s) {
  doorPart(s, 'sign', [0, SIGN.y, SIGN.z]).rotateZ(SIGN.tilt)
  const o = {into: 'sign'},
    mid = [0, -SIGN.y, 0]
  s.add('enamel', slab(signOutline(), 0.11, 0.012), {at: [0, -SIGN.y, -0.03], a: '#8a3010', b: '#3a2320', c: '#64200a', wear: 0.25, ...o})
  const edge = signOutline(0.012).map(([x, y]) => [x, y, 0.085])
  s.add('stone', tube([...edge, edge[0]], 0.055, {n: 8, straight: true}), {at: mid, smooth: 50, ...RIB, ...o})
  // knobs where the frame turns
  for (const e of [-1, 1]) {
    for (const k of [-1, 1]) s.add('stone', ball(0.062, 1), {at: [e * (HALF + 0.055), signY(HALF) - SIGN.y + k * 0.12, 0.08], ...RIB, ...o})
    s.add('stone', turned([[0.03, 0], [0.03, 0.012], [0.017, 0.026], [0, 0.029]], 8), {at: [e * 0.88, signY(0.88) - SIGN.y, 0.078], turn: [PI / 2, 0, 0], ...RIB, ...o})
  }
  // the letters, each set square to the arch
  const gap = 0.052,
    H = 0.29,
    word = [...'SNIFFLE'].map(c => LETTERS[c]),
    total = word.reduce((a, l) => a + l.w * H, gap * 6),
    k = 1.54 / total
  let x = -0.77
  for (const l of word) {
    const w = l.w * H * k,
      cx = x + w / 2,
      tilt = Math.atan((-0.28 * cx) / HALF ** 2),
      pts = l.pts.map(([u, v]) => [(u - l.w / 2) * H * k, (v - 0.5) * H])
    s.add('paintedWood', slab(pts, 0.04, 0.009), {at: [cx, signY(cx) - SIGN.y - 0.005, 0.072], turn: [0, 0, tilt], a: '#f6e4ba', b: '#c29a68', c: '#efd9a8', k: [0], wear: 0, ...o})
    x += w + gap * k
  }
}

/** The keystone is a small round nose. */
function nose(s) {
  const d = {matrix: D}
  s.add('stone', hull([[-0.1, 2.33, -0.3], [0.1, 2.33, -0.3], [-0.075, 2.13, -0.3], [0.075, 2.13, -0.3], [-0.08, 2.28, 0.03], [0.08, 2.28, 0.03], [-0.06, 2.11, 0.12], [0.06, 2.11, 0.12]]), {...d, ...RIB})
  s.add('stone', ball(0.095, 1), {...d, at: [0, 2.105, 0.14], size: [1, 0.82, 0.95], ...RIB})
  for (const e of [-1, 1]) s.add('stone', ball(0.05, 1), {...d, at: [e * 0.08, 2.09, 0.13], ...RIB})
  s.add('vinyl', ball(0.072, 2), {...d, at: [0, 2.085, 0.222], size: [1, 0.85, 0.82], ...PINK})
}
