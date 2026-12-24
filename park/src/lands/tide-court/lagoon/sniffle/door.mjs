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

// the sign: its middle line arches, 0.14 higher in the middle than at the ends
const HALF = 1.0,
  signY = x => 2.47 - 0.14 * (x / HALF) ** 2
const signOutline = (grow = 0) => {
  const top = [],
    bottom = [],
    n = 16
  for (let i = 0; i <= n; i++) {
    const x = -HALF + (2 * HALF * i) / n,
      // the board swells toward both ends, like the cheeks of the shell
      h = 0.19 + 0.04 * Math.abs(x / HALF) ** 6 + grow
    top.push([x, signY(x) + h])
    bottom.unshift([x, signY(x) - h])
  }
  const end = e => [[e * (HALF + 0.07 + grow), signY(HALF) + e * 0.11], [e * (HALF + 0.035 + grow), signY(HALF)], [e * (HALF + 0.07 + grow), signY(HALF) - e * 0.11]]
  return [...top, ...end(1), ...bottom, ...end(-1)]
}

export function door(s) {
  const d = {matrix: D}
  // ---- the two pilasters: stepped foot, shaft with two raised fillets and a band, double cap
  for (const e of [-1, 1]) {
    const x = e * 0.72
    const put = (w, h, dep, y, z = -0.15, bev = 0.03, look = WARM) => s.add('stone', block(w, h, dep, bev), {...d, at: [x, y, z], ...look})
    put(0.44, 0.13, 0.42, 0.065)
    put(0.39, 0.09, 0.38, 0.17, -0.15, 0.025)
    put(0.31, 1.62, 0.3, 1.02)
    for (const f of [-0.075, 0.075]) s.add('stone', block(0.07, 1.52, 0.04, 0.017), {...d, at: [x + f, 1.03, 0.005], ...RIB})
    put(0.37, 0.09, 0.37, 1.36, -0.15, 0.025, RIB)
    put(0.36, 0.08, 0.36, 1.86, -0.15, 0.025)
    put(0.43, 0.13, 0.42, 1.965)
    put(0.34, 0.62, 0.32, 2.33, -0.16)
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

/** The scallop: nine fat folds in two halves, so it can draw breath. */
function fan(s) {
  const P = [-0.05, 2.6, 0]
  for (const [name, list] of [['fanL', [0, 1, 2, 3]], ['fanR', [4, 5, 6, 7, 8]]]) {
    doorPart(s, name, P)
    for (const i of list) {
      const th = ((i - 4) * 19.6 * PI) / 180,
        R = 1 / Math.hypot(Math.sin(th) / 0.95, Math.cos(th) / 0.9),
        lift = i % 2 ? -0.03 : 0.02,
        pts = []
      // cross sections from the hinge to the rounded lip: angle half width, ridge height
      for (const [f, half, zr, ze] of [[0.06, 8, -0.09, -0.14], [0.45, 9.4, -0.01, -0.17], [0.76, 10.4, 0.075, -0.14], [0.93, 9.3, 0.085, -0.12], [1.0, 4.5, 0.035, -0.13]]) {
        const r = f * R
        for (const [u, z] of [[-1, ze], [-0.55, (zr + ze) / 2 + 0.035], [0, zr], [0.55, (zr + ze) / 2 + 0.035], [1, ze]]) {
          const a = th + (u * half * PI) / 180,
            rr = r * (1 - (f > 0.9 ? 0.05 * u * u : 0))
          pts.push([rr * Math.sin(a), rr * Math.cos(a), z + lift])
          if (u === -1 || u === 1 || u === 0) pts.push([rr * Math.sin(a), rr * Math.cos(a), -0.25])
        }
      }
      s.add('stone', hull(pts), {into: name, ...RIB})
    }
  }
}

function sign(s) {
  doorPart(s, 'sign')
  const o = {into: 'sign'}
  s.add('enamel', slab(signOutline(), 0.11, 0.012), {at: [0, 0, -0.03], a: '#a62c06', b: '#3a2320', c: '#7c1c04', wear: 0.25, ...o})
  const edge = signOutline(0.012).map(([x, y]) => [x, y, 0.085])
  s.add('stone', tube([...edge, edge[0]], 0.042, {n: 6, straight: true}), {...RIB, ...o})
  // knobs where the frame turns, and a clasp over the top
  for (const e of [-1, 1]) {
    for (const k of [-1, 1]) s.add('stone', ball(0.048, 1), {at: [e * (HALF + 0.06), signY(HALF) + k * 0.135, 0.08], ...RIB, ...o})
    s.add('stone', turned([[0.028, 0], [0.028, 0.012], [0.016, 0.024], [0, 0.027]], 8), {at: [e * 0.89, signY(0.89), 0.078], turn: [PI / 2, 0, 0], ...RIB, ...o})
  }
  s.add('stone', hull([[-0.13, 2.66, 0.04], [0.13, 2.66, 0.04], [-0.07, 2.76, 0.04], [0.07, 2.76, 0.04], [-0.1, 2.68, 0.13], [0.1, 2.68, 0.13], [0, 2.75, 0.13], [0, 2.62, 0.11]]), {...RIB, ...o})
  // the letters, each set square to the arch
  const gap = 0.052,
    H = 0.25,
    word = [...'SNIFFLE'].map(c => LETTERS[c]),
    total = word.reduce((a, l) => a + l.w * H, gap * 6),
    k = 1.42 / total
  let x = -0.71
  for (const l of word) {
    const w = l.w * H * k,
      cx = x + w / 2,
      tilt = Math.atan((-0.28 * cx) / HALF ** 2),
      pts = l.pts.map(([u, v]) => [(u - l.w / 2) * H * k, (v - 0.5) * H])
    s.add('paintedWood', slab(pts, 0.04, 0.009), {at: [cx, signY(cx) - 0.005, 0.072], turn: [0, 0, tilt], a: '#f6e4ba', b: '#c29a68', c: '#efd9a8', k: [0], wear: 0, ...o})
    x += w + gap * k
  }
}

/** The keystone is a small round nose. */
function nose(s) {
  const d = {matrix: D}
  s.add('stone', hull([[-0.1, 2.35, -0.3], [0.1, 2.35, -0.3], [-0.08, 2.19, -0.3], [0.08, 2.19, -0.3], [-0.085, 2.32, 0.03], [0.085, 2.32, 0.03], [-0.065, 2.2, 0.05], [0.065, 2.2, 0.05]]), {...d, ...RIB})
  s.add('stone', ball(0.095, 1), {...d, at: [0, 2.215, 0.075], size: [1, 0.82, 0.95], ...RIB})
  for (const e of [-1, 1]) s.add('stone', ball(0.05, 1), {...d, at: [e * 0.08, 2.195, 0.065], ...RIB})
  s.add('vinyl', ball(0.056, 2), {...d, at: [0, 2.19, 0.152], size: [1, 0.85, 0.82], ...PINK})
}
