// The doorway of SNIFFLE: a face with a cold. Built flat in its own frame: x across (near side to far side), y up, z out of the wall.
import {T, V, block, hull, turned, slab, tube, ball, warp, PI, TAU} from '../../../../style/pbr/kit.mjs'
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

export function door(s) {
  const d = {matrix: D}
  // ---- two tall worn slabs, wide at the foot, cut in a few uneven planes, each on one plain foot block
  for (const e of [-1, 1]) {
    const x = e * 0.735,
      pts = []
    // height, half width, front, and how far the two front corners are cut back
    for (const [y, half, front, l, r] of [[0.14, 0.19, 0.0, 0.035, 0.05], [0.72, 0.188, 0.04, 0.07, 0.025], [1.45, 0.178, 0.052, 0.025, 0.075], [2.45, 0.165, 0.04, 0.05, 0.03]]) {
      const u = e > 0 ? l : r,
        v = e > 0 ? r : l
      pts.push([x - half, y, -0.3], [x + half, y, -0.3], [x - half, y, front - u], [x - half + u, y, front], [x + half - v, y, front], [x + half, y, front - v])
    }
    s.add('stone', hull(pts), {...d, ...WARM})
    s.add('stone', block(0.46, 0.16, 0.44, 0.04), {...d, at: [x, 0.08, -0.13], ...WARM})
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
  // ---- the niche behind: closed, violet, folded at the back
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
  // ---- scrolls: a volute at each shoulder on a short stone bar
  for (const [x, side] of [[-1.2, -1], [1.0, 1]]) {
    const y = 2.55
    s.add('stone', slab(Array.from({length: 14}, (_, i) => [0.215 * Math.cos((i / 14) * TAU), 0.205 * Math.sin((i / 14) * TAU)]), 0.26, 0.04), {...d, at: [x, y, -0.25], ...WARM})
    s.add('stone', block(0.52, 0.11, 0.3, 0.035), {...d, at: [x - side * 0.1, 2.31, -0.12], turn: [0, 0, side * 0.08], ...RIB})
    s.add('stone', ball(0.035, 1), {...d, at: [x, y, 0.07], ...RIB})
    const pts = []
    for (let i = 0; i <= 34; i++) {
      const t = i / 34,
        a = -PI / 2 + t * 2.5 * PI,
        r = 0.175 * (1 - 0.7 * t)
      pts.push([x + side * r * Math.cos(a), y + r * Math.sin(a), 0.01 + 0.04 * t])
    }
    s.add('stone', tube(pts, t => 0.04 * (1 - 0.45 * t), {n: 6, steps: 34}), {...d, ...RIB})
  }
  fan(s)
  sign(s)
  nose(s)
}

/** One soft lobe of the scallop, pointing up from the hinge: round in section, its end a half circle. */
function lobe(R, wide) {
  const half = wide / 2,
    turnAt = R - half,
    // along: distance from the hinge, half width, height of the ridge
    rows = [[0.07, 0.035, -0.07], [0.27 * R, 0.3 * half + 0.01, -0.03], [0.5 * R, 0.62 * half, 0.02], [turnAt * 0.8, 0.9 * half, 0.06], [turnAt, half, 0.075], ...[35, 62, 84].map((deg, i) => [turnAt + half * Math.sin((deg * PI) / 180), half * Math.cos((deg * PI) / 180), 0.06 - 0.035 * i])],
    across = [-1, -0.86, -0.55, 0, 0.55, 0.86, 1],
    // the front is a half round; 0.14 from the ridge down to the edge
    front = rows.map(([r, h, z]) => across.map(u => [u * h, r, z - 0.14 * (1 - Math.sqrt(1 - u * u))])),
    pos = [],
    quad = (a, b, c, d) => pos.push(...a, ...b, ...c, ...a, ...c, ...d),
    back = p => [p[0], p[1], -0.25]
  for (let j = 0; j < rows.length - 1; j++) {
    for (let i = 0; i < 6; i++) quad(front[j][i], front[j][i + 1], front[j + 1][i + 1], front[j + 1][i])
    const [a, b, c, e] = [front[j][0], front[j + 1][0], front[j][6], front[j + 1][6]]
    quad(back(a), a, b, back(b))
    quad(c, back(c), back(e), e)
    quad(back(c), back(a), back(b), back(e))
  }
  for (const [row, flip] of [[front[0], false], [front.at(-1), true]])
    for (let i = 0; i < 6; i++) {
      const q = [back(row[i]), back(row[i + 1]), row[i + 1], row[i]]
      quad(...(flip ? q.reverse() : q))
    }
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}
/** The scallop: nine fat lobes in two halves, so it can draw breath. It leans after the sign, half as far. */
function fan(s) {
  const P = [-0.05, 2.6, 0]
  for (const [name, list] of [['fanL', [0, 1, 2, 3]], ['fanR', [4, 5, 6, 7, 8]]]) {
    doorPart(s, name, P).rotateZ(SIGN.tilt / 2)
    for (const i of list) {
      const th = ((i - 4) * 16 * PI) / 180,
        R = 1 / Math.hypot(Math.sin(th) / 1.0, Math.cos(th) / 1.12)
      s.add('stone', lobe(R, 0.3 - 0.008 * Math.abs(i - 4)), {into: name, at: [0, 0, i % 2 ? -0.035 : 0], turn: [0, 0, -th], smooth: 50, ...(i % 2 ? WARM : RIB)})
    }
  }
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
