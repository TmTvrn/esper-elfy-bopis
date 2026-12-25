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

/** Carved stone wave-curl bracket (3/4 turn, 0.20 m deep from z -0.25 to -0.05, 0.20 wide at root to 0.06 at tip, clean open air inside). */
function waveCurl(side) {
  const left = [
    [-0.75, 2.3],
    [-1.0, 2.33],
    [-1.25, 2.42],
    [-1.36, 2.58],
    [-1.28, 2.74],
    [-1.12, 2.74],
    [-1.08, 2.62],
  ]
  const scale = side < 0 ? 1 : 0.85,
    pts = side < 0 ? left : left.map(([x, y]) => [0.75 + (-x - 0.75) * scale, 2.3 + (y - 2.3) * scale]),
    curve = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, -0.15))),
    N = 24,
    hz = 0.1, // z -0.25 to -0.05 (0.20 m deep)
    bev = 0.018
  const samples = Array.from({length: N + 1}, (_, i) => {
    const t = i / N,
      pt = curve.getPoint(t),
      tan = curve.getTangent(t).normalize(),
      // outward normal in XY plane
      nrm = new T.Vector3(-tan.y * side, tan.x * side, 0).normalize(),
      hw = (0.1 * (1 - t) + 0.03 * t) * scale
    return {pt, nrm, hw}
  })
  // 8-corner chamfered rectangular profile around each spine sample: [normalFrac, zOff]
  const ring = ({pt, nrm, hw}) => {
    const b = Math.min(bev, hw * 0.45),
      at = (dn, dz) => [pt.x + nrm.x * dn, pt.y + nrm.y * dn, pt.z + dz]
    return [
      at(-hw + b, -hz),
      at(hw - b, -hz),
      at(hw, -hz + b),
      at(hw, hz - b),
      at(hw - b, hz),
      at(-hw + b, hz),
      at(-hw, hz - b),
      at(-hw, -hz + b),
    ]
  }
  const rings = samples.map(ring),
    pos = []
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < 8; j++) {
      const nj = (j + 1) % 8,
        [a, b, c, d] = [rings[i][j], rings[i + 1][j], rings[i + 1][nj], rings[i][nj]]
      if (side > 0) pos.push(...a, ...c, ...b, ...a, ...d, ...c)
      else pos.push(...a, ...b, ...c, ...a, ...c, ...d)
    }
  }
  // cap root and curled tip
  for (const end of [0, N]) {
    const c = samples[end].pt.toArray(),
      flip = (end === 0) !== (side < 0)
    for (let j = 0; j < 8; j++) {
      const nj = (j + 1) % 8,
        [p0, p1] = [rings[end][j], rings[end][nj]]
      if (flip) pos.push(...c, ...p0, ...p1)
      else pos.push(...c, ...p1, ...p0)
    }
  }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  return geo
}

export function door(s) {
  const d = {matrix: D}
  // ---- two heavy carved stone posts: 3 fat stacked stones each with deep joints, rounded worn corners, damp dark foot, inner ripple line
  for (const e of [-1, 1]) {
    const x = e * 0.735
    // recessed mortar core behind the deep stone joints
    s.add('ceramic', block(0.32, 2.34, 0.28, 0.015), {...d, at: [x, 1.33, -0.17], ...DARK})
    // three fat stacked sandstone blocks with deep 3 cm joints and rounded worn corners
    const stones = [
      [0.52, 0.73, 0.41, 0.37, 0.048, -0.095, false],
      [1.29, 0.73, 0.39, 0.38, 0.048, -0.09, true],
      [2.07, 0.74, 0.37, 0.36, 0.046, -0.1, false],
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
  // ---- carved wave-curl shoulder brackets (replaces snail scrolls: no disk, no button, no bar)
  for (const side of [-1, 1]) s.add('stone', waveCurl(side), {...d, ...RIB})
  crest(s)
  sign(s)
  nose(s)
}

/** The shared lagoon emblem (fat drop in three ripples) crowning the doorway from y 2.58 to 3.25. */
function crest(s) {
  doorPart(s, 'crest', [-0.04, 2.6, -0.02]).rotateZ(SIGN.tilt / 2)
  const {drop, ripples} = emblem(),
    size = [0.78, 0.78, 1.56] // 0.78 scale, twice as deep
  s.add('stone', drop, {into: 'crest', size, ...RIB})
  s.add('stone', ripples, {into: 'crest', size, ...WARM})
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
