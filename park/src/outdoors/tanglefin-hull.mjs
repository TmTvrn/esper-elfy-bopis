// The Tanglefin hull and everything bolted to it: strakes, ports, flippers, paddle wheel, bridge, deckhand, eyes and the lookout.
import {K, HE, sheet, faceQ, surf, ramp, top, q_, enamel} from './tanglefin-kit.mjs'
import {sin, cos} from '../core/scene-context.mjs'
import * as T from 'three'
import {tanglefinBand} from './painted-finishes.mjs'
import {tau} from '../core/math.mjs'

// Sweep a rolled hoop over the two intersecting lobes. The tapered sidewalls
// follow the actual hull at each station, including the join below the bow.
function harness(P, x, width, brass) {
  const profile = [
    [-0.62, -0.08, K.keel],
    [-0.58, 0.12, K.brassD],
    [-0.42, 0.25, K.brass],
    [0.4, 0.26, '#ffd663'],
    [0.58, 0.12, K.brassD],
    [0.62, -0.08, K.keel],
  ]
  const edge = (x, a, d) => {
    let r = 0
    for (const {c, r: [rx, ry, rz]} of HE) {
      const f = (x - c[0]) / rx,
        A = (sin(a) / ry) ** 2 + (cos(a) / rz) ** 2,
        B = (sin(a) * c[1]) / ry ** 2
      const D = B * B + A * (1 - f * f - (c[1] / ry) ** 2)
      if (D > 0) r = Math.max(r, (B + Math.sqrt(D)) / A)
    }
    return [x, (r + d) * sin(a), (r + d) * cos(a)]
  }
  sheet(
    P,
    28,
    5,
    (u, v, j) => {
      const [dx, d, c] = profile[j]
      return [edge(x + dx * width, tau * u, d), brass ? c : j === 2 || j === 3 ? '#42b09c' : '#10424a']
    },
    true,
  )
  if (brass)
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.25) * tau) / 16,
        q = faceQ([0, sin(a), cos(a)])
      P.put('post', edge(x, a, 0.25), [0.36, 0.15, 0.36], '#9e4b1c', q)
      P.put('post', edge(x, a, 0.37), [0.26, 0.17, 0.26], '#ffd764', q)
    }
  else
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) * tau) / 12,
        q = faceQ([0, sin(a), cos(a)])
      P.put('post', edge(x, a, 0.24), [0.22, 0.12, 0.22], '#16545a', q)
      P.put('post', edge(x, a, 0.32), [0.15, 0.11, 0.15], K.tealB, q)
    }
}

// Longitudinal riveted brass chine strakes linking the main hoops along both hull flanks.
function strakes(P) {
  for (const side of [-1, 1]) {
    const prof = [[-0.24, -0.04, K.keel], [-0.16, 0.11, K.brassD], [0, 0.19, K.brassL], [0.16, 0.11, K.brassD], [0.24, -0.04, K.keel]]
    const pts = []
    for (let i = 0; i <= 20; i++) {
      const u = i / 20,
        x = -11.2 + u * 19.2,
        y = -1.28 + 0.18 * sin(u * Math.PI) - 0.32 * u
      const s = surf(x, y, side)
      if (s) pts.push([x, y, s])
    }
    if (pts.length > 3) {
      sheet(P, pts.length - 1, 4, (u, v, j) => {
        const idx = Math.min(pts.length - 1, Math.round(u * (pts.length - 1))),
          [x, y, s] = pts[idx],
          [dy, d, c] = prof[j]
        return [[x + s.n[0] * d, y + dy + s.n[1] * d, s.z + s.n[2] * d], c]
      })
      for (const idx of [2, 6, 10, 14, 18]) {
        const [x, y, s] = pts[Math.min(pts.length - 1, idx)],
          q = faceQ(s.n)
        P.put('post', [x + s.n[0] * 0.2, y + s.n[1] * 0.2, s.z + s.n[2] * 0.2], [0.22, 0.12, 0.22], K.brassD, q)
        P.put('post', [x + s.n[0] * 0.28, y + s.n[1] * 0.28, s.z + s.n[2] * 0.28], [0.15, 0.1, 0.15], K.brassL, q)
      }
    }
  }
}

function port(P, x, y, side, r, core = true) {
  const s = surf(x, y, side)
  if (!s) return
  const at = d => [x + s.n[0] * d, y + s.n[1] * d, s.z + s.n[2] * d]
  const n = core ? [s.n[0] - 0.24, s.n[1] * 0.55, s.n[2]] : s.n,
    nq = faceQ(n)
  const disk = (d, k, w, col, lit = false) => P.put('post', at(d), [k * r, w, k * r], col, nq, lit)
  if (!core) {
    disk(0.06, 1.38, 0.28, '#162a3a')
    disk(0.14, 1.22, 0.28, K.brassD)
    disk(0.26, 0.82, 0.14, '#ffbe3b', true)
    disk(0.31, 0.46, 0.08, '#fff0a0', true)
    return
  }
  disk(0.13, 1.26, 0.94, '#162a3a')
  disk(0.54, 1.2, 0.56, '#ad5923')
  disk(0.76, 1.1, 0.34, K.brass)
  disk(0.915, 0.88, 0.13, '#9e4b1a')
  disk(0.98, 0.79, 0.09, '#ffb525', true)
  disk(1.03, 0.58, 0.06, '#ffec8c', true)
  // Specular glass crescent glint + 8 brass bezel rivets around the porthole rim
  const glint = new T.Vector3(-0.22 * r, 0, side * 0.24 * r).applyQuaternion(nq),
    g0 = at(1.055)
  P.put('round', [g0[0] + glint.x, g0[1] + glint.y, g0[2] - glint.z], [0.2 * r, 0.13 * r, 0.13 * r], '#fffbe0', nq, true)
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * tau) / 8,
      rv = new T.Vector3(cos(a) * 1.08 * r, 0, sin(a) * 1.08 * r).applyQuaternion(nq),
      b0 = at(0.89)
    P.put('post', [b0[0] + rv.x, b0[1] + rv.y, b0[2] - rv.z], [0.11 * r, 0.12 * r, 0.11 * r], K.brassL, nq)
  }
  // Sculpted curving brass-and-copper eyebrow visor hood overhanging the glass
  const hoodPts = (t, d, k) => {
    const ang = t * Math.PI * 0.52,
      v = new T.Vector3(sin(ang) * k * r, 0, side * cos(ang) * k * r).applyQuaternion(nq),
      b0 = at(d)
    return [b0[0] + v.x, b0[1] + v.y, b0[2] - v.z]
  }
  const hProf = [
    [0.52, 1.18, '#153d47'],
    [0.88, 1.27, '#9e4d20'],
    [1.24, 1.25, K.brass],
    [1.32, 1.12, K.brassL],
    [1.16, 1.02, '#7c391b'],
    [0.82, 1.04, '#2b1e2c'],
  ]
  sheet(P, 10, 5, (u, v, j) => {
    const t = u * 2 - 1,
      arch = 1 - 0.18 * t * t,
      [d, k, c] = hProf[j]
    return [hoodPts(t, 0.52 + (d - 0.52) * arch, k), c]
  })
  for (const k of [-1, 1]) P.put('round', hoodPts(k * 0.86, 0.94, 1.16), [0.14 * r, 0.14 * r, 0.14 * r], K.iron)
}

function flipper(P, side, droop) {
  const tip = (u, v) => {
    const bend = sin(v * Math.PI),
      w = (5.6 + 2.2 * bend) * (1 - v ** 2.3) + 0.25
    return [
      -2.3 - 3 * v + u * w,
      -2.24 + droop * v * 6 + 0.63 * bend + 0.34 * (1 - u * u) * (1 - v) + (droop < 0 ? 3.3 * v * v : 0),
      side * (4.05 + 10.8 * v),
    ]
  }
  const underside = ramp('#1a6a55', '#5fd68a'),
    top = ramp('#146052', '#7ae89a')
  for (const k of [-1, 1])
    sheet(P, 12, 10, (t, v) => {
      const u = t * 2 - 1,
        p = tip(u, v)
      p[1] += k * 0.22 * (1 - u * u) * (1 - v)
      return [p, (k < 0 ? underside : top)(Math.max(0, 1 - Math.abs(u) ** 4 - v ** 6))]
    })
  for (let i = -4; i <= 4; i++) {
    const ptsB = Array.from({length: 7}, (_, j) => {
      const p = tip(i / 4, j / 6)
      p[1] -= 0.2 * (1 - (i / 4) ** 2) * (1 - j / 6)
      return p
    })
    P.tube(
      ptsB,
      s => (Math.abs(i) === 4 ? 0.24 : 0.13) * (1 - 0.78 * s),
      Math.abs(i) === 4 ? ramp('#ab5336', '#ffd76d') : ramp('#135043', '#2f9d68'),
      {seg: 5, step: 1.15},
    )
    if (i % 2 === 0) {
      const ptsT = Array.from({length: 7}, (_, j) => {
        const p = tip(i / 4, j / 6)
        p[1] += 0.21 * (1 - (i / 4) ** 2) * (1 - j / 6)
        return p
      })
      P.tube(
        ptsT,
        s => (Math.abs(i) === 4 ? 0.16 : 0.11) * (1 - 0.75 * s),
        Math.abs(i) === 4 ? ramp('#b96034', '#ffe680') : ramp('#137678', '#9df7c6'),
        {seg: 5, step: 1.25},
      )
    }
  }
  // Narrow painted rim round the whole fin, leading edge to tip to trailing edge.
  const rim = Array.from({length: 25}, (_, j) => {
    const t = j / 12 - 1
    return tip(t < 0 ? -1 : 1, 1 - Math.abs(t))
  })
  P.tube(
    rim,
    () => 0.38,
    () => new T.Color('#fff3c4'),
    {seg: 6, step: 0.7},
  )
  P.rims.push(rim)
  // Armored brass-trimmed shoulder cuff where the flipper sockets into the hull
  const sh = [-2.3, -2.24, side * 4.15],
    sq = q_((side * Math.PI) / 2, 0, 0)
  P.put('post', sh, [2.2, 0.9, 1.25], K.hullD, sq)
  P.put('band', [-2.3, -2.24, side * 4.42], [1.95, 1.12, 24], K.brass, [0, 0, 0])
  for (const dx of [-1.4, 0, 1.4]) P.put('round', [-2.3 + dx, -1.72, side * 4.36], [0.18, 0.18, 0.18], K.brassL)
}

// The paddle shaft sits diagonally across the stern so both the slipway
// and the apron see through its spokes. All dimensions refer to that shaft.
function paddle(P) {
  const a = -0.85,
    R = 3.56,
    Ri = 1.92,
    angle = q_(0, a, 0)
  const loc = (x, y, z) => [-11.7 + x * cos(a) - z * sin(a), 8.25 + y, 1.85 + x * sin(a) + z * cos(a)]
  const spoke = (t, r, z) => loc(cos(t) * r, sin(t) * r, z)
  const axle = angle.clone().multiply(q_(Math.PI / 2))
  for (const side of [-1, 1]) {
    const z = side * 1.18
    sheet(
      P,
      32,
      4,
      (u, v, j) => {
        const [r, d, c] = [
          [R - 0.29, -0.13, '#9d3f23'],
          [R, -0.13, '#ed8022'],
          [R + 0.07, 0.1, '#ffb325'],
          [R - 0.26, 0.14, '#ff7922'],
          [R - 0.29, -0.13, '#a23d1d'],
        ][j]
        return [spoke(tau * u, r, z + side * d), c]
      },
      true,
    )
    // Inner concentric brass stiffening ring linking the 10 spokes
    sheet(
      P,
      24,
      3,
      (u, v, j) => {
        const [r, d, c] = [
          [Ri - 0.14, -0.09, K.brassD],
          [Ri + 0.08, -0.06, K.brass],
          [Ri + 0.08, 0.09, K.brassL],
          [Ri - 0.14, 0.09, K.brassD],
        ][j]
        return [spoke(tau * u, r, z + side * d), c]
      },
      true,
    )
    for (let i = 0; i < 10; i++) {
      const t = ((i + 0.15) * tau) / 10
      P.beam(spoke(t - 0.27, 0.7, z), spoke(t, 3.4, z), 0.125, '#f9972b')
      P.put('round', spoke(t, R - 0.12, z + side * 0.16), [0.18, 0.18, 0.18], K.brassL)
      P.put('round', spoke(t - 0.14, Ri, z + side * 0.12), [0.14, 0.14, 0.14], K.brassL)
      if (side < 0) {
        const q = angle.clone().multiply(q_(0, 0, t - 0.32))
        P.put('box', spoke(t, 2.85, 0), [1.25, 0.25, 2.26], '#126563', q)
        P.put('box', spoke(t + 0.04, 2.45, 0), [0.22, 0.32, 2.22], '#103744', q)
        P.put('box', spoke(t - 0.055, 3.34, 0), [0.32, 0.38, 2.32], '#52d8b8', q)
        for (const s2 of [-1, 1]) P.put('box', spoke(t - 0.02, 3.04, s2 * 1.04), [0.42, 0.36, 0.18], K.brass, q)
      }
    }
    for (const d of [-1, 1]) {
      const foot = loc(d * 1.95, 0, side * 1.7)
      foot[0] = Math.max(-12.3, foot[0])
      foot[2] = Math.min(foot[2], surf(foot[0], 0.4).z * 0.81)
      foot[1] = top(foot[0], foot[2]) - 0.1
      P.beam(loc(0, 0, side * 1.68), foot, 0.29, K.iron)
      P.put('post', foot, [0.49, 0.55, 0.49], K.brassD)
      P.put('post', [foot[0], foot[1] + 0.24, foot[2]], [0.34, 0.14, 0.34], K.brass)
    }
    // Horizontal A-frame cross-tie brace
    P.beam(loc(-1.05, -1.65, side * 1.68), loc(1.05, -1.65, side * 1.68), 0.14, K.brassD)
    P.put('post', loc(0, 0, 1.45 * side), [0.9, 0.65, 0.9], K.brassD, axle)
    P.put('post', loc(0, 0, 1.81 * side), [0.72, 0.21, 0.72], K.brass, axle)
    P.put('post', loc(0, 0, 2 * side), [0.28, 0.38, 0.28], K.iron, axle)
    for (let i = 0; i < 4; i++) {
      const b = (i * Math.PI) / 2 + 0.4
      P.put('round', spoke(b, 0.52, 1.92 * side), [0.11, 0.11, 0.11], K.brassL)
    }
  }
  P.put('post', loc(0, 0, 0), [0.51, 3.35, 0.51], K.brass, axle)
}

function bridge(P, X, y) {
  // Two rails around the bridge, with a ladder down the port side and brass cleats.
  for (let i = 0; i < 14; i++) {
    const t = (i / 14) * tau,
      at = (a, h) => [X + 3.62 * cos(a), y + h, 3.62 * sin(a)]
    P.beam(at(t, 0), at(t, 1.02), 0.07, K.brassD)
    for (const h of [0.4, 1]) P.beam(at(t, h), at(t + tau / 14, h), 0.065, K.brass)
    if (i % 3 === 0) P.put('round', at(t, 1.08), [0.11, 0.11, 0.11], K.brassL)
  }
  for (const dx of [-0.36, 0.36]) P.beam([X + dx, y - 3.2, -3.65], [X + dx, y + 1, -3.65], 0.085, K.brass)
  for (let i = 0; i < 9; i++) P.beam([X - 0.36, y - 3 + i * 0.43, -3.65], [X + 0.36, y - 3 + i * 0.43, -3.65], 0.073, K.brass)
  // Brass binnacle & miniature ship's helm on the forward-starboard gallery
  P.put('post', [X + 2.35, y + 0.45, -2.25], [0.22, 0.85, 0.22], K.brassD)
  P.put('round', [X + 2.35, y + 0.95, -2.25], [0.24, 0.24, 0.24], K.brass)
  P.put('round', [X + 2.35, y + 0.98, -2.25], [0.14, 0.14, 0.14], K.amber, 0, true)
  // Small pennant mast on the far wing with golden finial and swallowtail pennant
  const x = -6.25,
    z = 2.1
  P.put('post', [x, 4.4, z], [0.28, 0.7, 0.28], K.brassD)
  P.beam([x, 4, z], [x, 14.2, z], 0.09, K.iron)
  P.beam([x, 13.6, z], [x - 0.25, 7.2, z + 0.2], 0.03, K.brass)
  P.put('round', [x, 14.27, z], [0.22, 0.24, 0.22], K.brassL, 0, true)
  sheet(P, 6, 1, (u, v) => {
    const tail = 1 - 0.78 * u,
      sway = 0.28 * sin(u * tau)
    return [[x - 2.85 * u, 13.45 + (v - 0.5) * 1.72 * tail, z + 2.45 * u + sway], v ? '#ff9878' : '#ef2852']
  })
  // Tiny companion crewmate peeking over the starboard bridge rail facing the apron
  deckhand(P, X - 1.65, y + 0.05, -2.68)
}

function deckhand(P, bx, by, bz) {
  const at = (u, h, d = 0) => [bx + u, by + h, bz + d]
  // Teal mini-hatchling deckhand in a golden safety vest waving down from the gallery
  P.beam(at(-0.18, 0.08, 0), at(-0.16, 0.55, 0), 0.1, '#33265c')
  P.beam(at(0.18, 0.08, 0), at(0.16, 0.55, 0), 0.1, '#33265c')
  P.put('flute', at(0, 0.82, 0), [0.34, 0.62, 0.28], '#ffb424')
  P.put('post', at(0, 0.66, 0), [0.33, 0.09, 0.28], '#fff7be')
  P.put('round', at(0, 1.38, 0), [0.4, 0.36, 0.36], '#44dec9')
  // Swept dorsal finlets on back of head
  for (let k = 0; k < 3; k++)
    P.put('round', at(0.28 + 0.08 * k, 1.42 + 0.11 * k, 0.14), [0.22, 0.09, 0.1], k % 2 ? '#44dec9' : '#1b7e8e', [0, 0, -0.3])
  // Expressive twin eyes facing camera (-x, -z) with bright catchlights
  for (const dz of [-0.14, 0.14]) {
    P.put('round', at(-0.28, 1.42, -0.18 + dz), [0.11, 0.13, 0.09], '#231b3a')
    P.put('round', at(-0.35, 1.46, -0.21 + dz), [0.045, 0.045, 0.035], '#fffce0', 0, true)
  }
  // Little striped nautical cap
  P.put('post', at(0.02, 1.72, 0), [0.28, 0.16, 0.28], '#ef3057')
  P.put('post', at(-0.06, 1.65, -0.06), [0.33, 0.06, 0.33], K.brass)
  // One hand gripping rail, one arm raised waving
  P.beam(at(0.22, 0.98, -0.1), at(0.36, 0.92, -0.42), 0.085, '#1b7e8e')
  P.put('round', at(0.36, 0.92, -0.44), [0.11, 0.11, 0.11], '#44dec9')
  P.beam(at(-0.22, 1.02, -0.06), at(-0.58, 1.52, -0.24), 0.085, '#1b7e8e')
  P.put('round', at(-0.62, 1.58, -0.26), [0.12, 0.13, 0.11], '#44dec9')
}

function eye(P, c, r, look, iris = K.orange, rim = null) {
  const l = Math.hypot(...look),
    d = look.map(v => v / l)
  if (rim) {
    P.put(
      'round',
      c.map((v, i) => v - d[i] * r * 0.18),
      [r * 1.16, r * 1.16, r * 1.16],
      rim[0],
    )
    P.put(
      'round',
      c.map((v, i) => v + d[i] * r * 0.05),
      [r * 1.08, r * 1.08, r * 1.08],
      rim[1],
      0,
      !!rim[2],
    )
  }
  P.put('round', c, [r, r, r], K.cream)
  P.put(
    'round',
    c.map((v, i) => v + d[i] * r * 0.55),
    [r * 0.62, r * 0.62, r * 0.62],
    iris,
  )
  P.put(
    'round',
    c.map((v, i) => v + d[i] * r * 0.92),
    [r * 0.32, r * 0.32, r * 0.32],
    K.dark,
  )
  P.put(
    'round',
    [c[0] + d[0] * r * 0.98, c[1] + d[1] * r * 0.98 + r * 0.24, c[2] + d[2] * r * 0.98],
    [r * 0.15, r * 0.15, r * 0.15],
    '#fffee8',
    0,
    true,
  )
}

export function hull(P, o = {}) {
  const {finDroop = -0.3, steam = true, look = [1, -0.4, 0.2]} = o
  // Enamel gradients stay attached to these same hull profiles in all three poses.
  for (const [i, {c, r}] of HE.entries()) enamel(P, c, r, '#165256', i ? '#1d8a78' : '#1a9472', i ? '#55c8ac' : '#74e0a6')
  enamel(P, [-2.5, -2.9, 0], [9, 2.8, 5.3], '#17414c', '#1d6260', '#3a9a74')
  P.put('box', [-1, -5, 0], [17, 0.5, 1.6], K.keel)
  P.put('box', [1, -5.29, 0], [12, 0.33, 1.32], '#223047')
  for (const x of [-8.5, -5.5, -2.5, 0.5, 3.5, 6.2]) {
    P.put('box', [x, -5.06, 0], [0.55, 0.46, 1.76], K.brassD)
    P.put('box', [x, -5.24, 0], [0.36, 0.2, 1.5], K.brass)
  }
  enamel(P, [-13.05, 0.2, 0], [2.74, 2.42, 2.5], '#173641', '#206c61', '#60c59c', 16)
  for (const x of [-11.6, -7.53, -2.86, 1.83, 6.35]) harness(P, x, x === -11.6 ? 1.05 : 0.73, true)
  for (const x of [-9.55, 8.72]) harness(P, x, 0.58, false)
  strakes(P)
  // Expressive forward dorsal spine crests between chimneys and windshield brow
  for (let i = 0; i < 4; i++) {
    const fx = 3.15 + i * 0.78,
      fy = top(fx, 0) - 0.08,
      h = 1.18 - 0.18 * i
    P.put('post', [fx, fy + 0.06, 0], [0.24, 0.22, 0.28], K.brassD)
    P.put('tri', [fx - 0.08, fy + 0.12, 0], [0.72, h, 0.18], i % 2 ? K.tealB : K.hullL, [0, 0, 0.35])
    P.put('tri', [fx + 0.06, fy + 0.14, 0], [0.46, h * 0.78, 0.24], K.hullD, [0, 0, 0.35])
  }
  // Ornate paired lateral tail-finlets fanning off the stern knuckle (well above Pose 2 waterline)
  for (const side of [-1, 1]) {
    const tf = (u, v) => {
      const w = (1.45 + 0.35 * sin(v * Math.PI)) * (1 - v ** 2.1)
      return [-12.6 - 2.55 * v + u * w, -0.28 + 0.48 * v + 0.16 * sin(v * Math.PI), side * (2.15 + 2.55 * v)]
    }
    const tCol = ramp('#115457', '#89f2be')
    for (const k of [-1, 1])
      sheet(P, 6, 5, (t, v) => {
        const u = t * 2 - 1,
          p = tf(u, v)
        p[1] += k * 0.09 * (1 - u * u) * (1 - v)
        return [p, tCol(Math.max(0, 1 - Math.abs(u) ** 3 - v ** 4))]
      })
    for (const r of [-1, 0, 1])
      P.tube(
        Array.from({length: 5}, (_, j) => tf(r * 0.75, j / 4)),
        s => 0.09 * (1 - 0.7 * s),
        ramp('#123242', '#48c5a0'),
        {seg: 5, step: 0.9},
      )
  }
  // bow collar: a wide flared throat tipped down, ringed with bands and lipped in pink
  const A = [cos(0.3), -sin(0.3), 0],
    M = [12, -1.6, 0],
    cq = q_(0, 0, Math.PI / 2 - 0.3),
    R0 = 3.6
  const at = t => [M[0] - A[0] * t, M[1] - A[1] * t, 0]
  P.put('flute', at(2.5), [R0, 5, R0], K.hullD, cq)
  const ringQ = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(A[0], A[1], 0))
  for (const [i, t] of [0.5, 1.7, 2.9, 4.1].entries()) {
    const r = R0 - (t / 5) * R0 * 0.38
    P.put('band', at(t), [r * 1.04, r * 1.04, i % 2 ? 30 : 18], i % 2 ? K.hullL : K.brass, ringQ)
  }
  P.put('post', at(0.25), [R0 * 0.92, 0.5, R0 * 0.92], K.maw, faceQ(A))
  P.put('band', M, [R0 * 1.01, R0 * 1.01, 34], K.pink, ringQ)
  // windshield visor, brow and amber panes
  P.put('box', [7.0, 3.2, 0], [2.6, 1.4, 5.6], K.hullD, [0, 0, -0.42])
  P.put('box', [6.8, 3.95, 0], [2.9, 0.28, 5.9], K.brassD, [0, 0, -0.42])
  P.put('box', [6.9, 4.08, 0], [2.6, 0.12, 5.7], K.brass, [0, 0, -0.42])
  for (let i = -2; i <= 2; i++) P.put('box', [8.15, 3.0, i * 1.05], [0.3, 0.9, 0.82], K.amber, [0, 0, -0.42], true)
  // flank windows: three big rounds on a diagonal, two rows of portholes
  for (const side of [-1, 1]) {
    port(P, -5, 1.6, side, 1.45)
    port(P, -0.6, 0.9, side, 1.7)
    port(P, 4, 0.3, side, 1.45)
    for (let x = -11; x <= 8; x += 2.2) port(P, x, -2, side, 0.42, false)
    for (let x = -10; x <= 7; x += 2.5) if (Math.abs(x + 0.6) > 3) port(P, x, 3.3, side, 0.34, false)
  }
  // Cantilevered saddles sit just above the brows and grip each melon
  // with a broad leather cinch & brass buckle. The undersides fall into plum shadow.
  for (const side of [-1, 1]) {
    for (const [x, y, r] of [[-8.15, 3.61, 2.02], [-3.48, 4.52, 2.1], [1.12, 4.25, 1.83], [5.32, 3.22, 1.54]]) {
      const z = side * (surf(x, y - 1.1)?.z || 3.32)
      P.put('round', [x, y - 0.58 * r, z], [1.02 * r, 0.37 * r, 0.76 * r], '#4a2c33')
      P.put('box', [x, y - 0.74 * r, z], [0.42 * r, 0.24 * r, 1.1 * r], K.brassD)
      enamel(P, [x, y, z], [1.18 * r, 0.89 * r, 0.88 * r], '#8a364d', '#ff9175', '#ffe9b8', 16)
      sheet(
        P,
        16,
        3,
        (u, v, j) => {
          const [dx, k, c] = [[-0.26, 0.87, '#804022'], [-0.23, 0.915, '#f3a044'], [0.22, 0.915, '#da7b2e'], [0.26, 0.87, '#643022']][j]
          return [[x + dx * r, y + k * r * sin(tau * u), z + k * r * cos(tau * u)], c]
        },
        true,
      )
      // Brass cinch buckle and twin clasp pins on the outer upper saddle
      P.put('box', [x, y + 0.82 * r, z + side * 0.42 * r], [0.62 * r, 0.2 * r, 0.46 * r], K.brass, [side * 0.45, 0, 0])
      P.put('box', [x, y + 0.85 * r, z + side * 0.44 * r], [0.34 * r, 0.16 * r, 0.24 * r], '#5e2f1e', [side * 0.45, 0, 0])
    }
    flipper(P, side, finDroop)
  }
  // belly cargo hatch, framed brass coaming, protective grate and work lamp
  P.put('box', [1.5, -4.6, 0], [5.2, 0.35, 3.2], K.keel)
  P.put('box', [1.5, -4.78, 0], [4.4, 0.18, 2.55], K.brassD)
  P.put('box', [1.5, -4.82, 0], [3.6, 0.2, 2], K.amber, 0, true)
  for (const dx of [-1.1, 0, 1.1]) P.put('box', [1.5 + dx, -4.93, 0], [0.14, 0.09, 2.15], K.iron)
  // spired cabin: plinth, three drums, cornices, mullioned windows, ribbed dome and rotating lantern
  const X = -2.2,
    Y = top(X) - 0.2,
    tiers = [[4.1, 0.7, K.hullD], [3.3, 2.5, K.hull], [3.75, 0.34, K.brass], [2.5, 2.1, K.hull], [2.95, 0.3, K.brass], [1.7, 1.5, K.hullL]]
  let y = Y
  const lv = []
  for (const [r, h, c] of tiers) {
    P.put('post', [X, y + h / 2, 0], [r, h, r], c)
    lv.push(y)
    y += h
  }
  P.put('band', [X, lv[2] - 0.06, 0], [3.58, 3.58, 20], K.brassD, [Math.PI / 2, 0, 0])
  P.put('band', [X, lv[4] - 0.05, 0], [2.78, 2.78, 18], K.brassD, [Math.PI / 2, 0, 0])
  for (let a = 0; a < 8; a++) {
    const t = (a / 8) * tau + 0.2
    P.put('box', [X + 3.24 * cos(t), lv[1] + 1.28, 3.24 * sin(t)], [0.34, 1.55, 1.66], K.amber, [0, t, 0], true)
    P.put('box', [X + 3.38 * cos(t), lv[1] + 1.28, 3.38 * sin(t)], [0.14, 1.62, 0.14], K.brassD, [0, t, 0])
    if (a % 2 === 0) {
      P.put('box', [X + 2.52 * cos(t + 0.4), lv[3] + 1.1, 2.52 * sin(t + 0.4)], [0.28, 1.25, 1.28], K.glow, [0, t + 0.4, 0], true)
      P.put('box', [X + 2.64 * cos(t + 0.4), lv[3] + 1.1, 2.64 * sin(t + 0.4)], [0.12, 1.32, 0.12], K.brassD, [0, t + 0.4, 0])
    }
  }
  for (let a = 0; a < 6; a++) {
    const t = (a / 6) * tau
    P.put('box', [X + 3.95 * cos(t), lv[2] + 0.52, 3.95 * sin(t)], [0.55, 0.45, 0.55], K.brass, [0, Math.PI / 2 + t, 0])
    P.put('box', [X + 1.69 * cos(t + 0.5), lv[5] + 0.75, 1.69 * sin(t + 0.5)], [0.17, 1.13, 1.06], K.amber, [0, t + 0.5, 0], true)
    P.put('box', [X + 1.77 * cos(t + 0.5), lv[5] + 0.75, 1.77 * sin(t + 0.5)], [0.1, 1.18, 0.1], K.brassD, [0, t + 0.5, 0])
  }
  P.put('spire', [X, y + 1.9, 0], [2.4, 3.8, 2.4], '#de5e23')
  P.put('flute', [X, y + 0.67, 0], [2.52, 1.36, 2.52], K.orange)
  P.put('band', [X, y + 0.3, 0], [1.95, 1.95, 26], K.brass, [Math.PI / 2, 0, 0])
  for (let a = 0; a < 8; a++) {
    const t = (a / 8) * tau
    P.beam([X + 2.42 * cos(t), y + 0.18, 2.42 * sin(t)], [X + 0.26 * cos(t), y + 3.65, 0.26 * sin(t)], 0.085, K.brass)
  }
  P.put('spire', [X, y + 4.9, 0], [0.3, 2.8, 0.3], K.brassD)
  // Rotating brass-caged lookout lantern crowning the cabin spire
  P.put('post', [X, y + 6.02, 0], [0.66, 0.16, 0.66], K.brassD)
  P.put('post', [X, y + 6.12, 0], [0.54, 0.12, 0.54], K.brassL)
  P.put('round', [X, y + 6.52, 0], [0.46, 0.48, 0.46], K.amber, 0, true)
  P.put('round', [X, y + 6.52, 0], [0.28, 0.3, 0.28], '#fff6c2', 0, true)
  P.put('box', [X + 0.32, y + 6.52, 0.18], [0.24, 0.56, 0.58], K.brassD, [0, 0.45, 0])
  for (let a = 0; a < 4; a++) {
    const t = (a * Math.PI) / 2 + 0.4
    P.beam([X + 0.46 * cos(t), y + 6.14, 0.46 * sin(t)], [X + 0.42 * cos(t), y + 6.9, 0.42 * sin(t)], 0.055, K.brass)
  }
  P.put('spire', [X, y + 7.18, 0], [0.52, 0.58, 0.52], K.orange)
  P.put('round', [X, y + 7.5, 0], [0.14, 0.14, 0.14], K.brassL, 0, true)
  // chimneys with double brass collars, flared cowls and faceted low-poly steam puffs
  for (const [x, z, h] of [[1.72, 1.52, 5.9], [2.48, 0.11, 5.56], [1.98, -1.52, 6.56]]) {
    const b = top(x, z) - 0.3
    P.put('post', [x, b + h / 2, z], [0.42, h, 0.42], K.iron, [0, 0, 0.1])
    P.put('flute', [x - 0.2, b + h + 0.1, z], [0.72, 0.7, 0.72], K.iron, [Math.PI, 0, 0.1])
    P.put('post', [x - 0.22, b + h + 0.4, z], [0.46, 0.08, 0.46], K.dark, [0, 0, 0.1])
    P.put('band', [x - 0.1, b + h * 0.55, z], [0.46, 0.46, 10], K.brass, [Math.PI / 2, 0, 0.1])
    P.put('band', [x - 0.18, b + h - 0.12, z], [0.54, 0.54, 10], K.brassL, [Math.PI / 2, 0, 0.1])
    if (steam)
      for (let i = 0; i < 4; i++) {
        const px = x + 0.52 + i * 1.32,
          py = b + h + 1.34 + i * 1.04,
          pz = z - 0.82 * i,
          sc = 0.66 + i * 0.34
        P.put('stone', [px, py, pz], [sc, sc * 0.95, sc * 0.92], i === 0 ? '#d6c2e6' : i === 1 ? '#efe6f4' : '#fffcfe', [
          i * 0.7,
          i * 0.5,
          i * 0.3,
        ])
        if (i > 0) P.put('round', [px + 0.32, py + 0.26, pz - 0.18], [sc * 0.55, sc * 0.52, sc * 0.54], '#ffffff')
      }
  }
  // eye stalks (merged tubes) with brass root sockets and articulated rings
  const orange = ramp(K.orangeD, K.orange)
  for (const [root, mid, end, r, iris] of [
    [[9.8, 2.6, 1.9], [[11.2, 5.1, 2.5], [13.4, 6.6, 3.6], [14.8, 6.5, 4.8], [15.3, 5.1, 5.2]], [15.3, 4.3, 5.3], 1.15, K.orange],
    [[1.2, 3.9, -2.8], [[1.4, 6.4, -3.6], [2.1, 8.6, -4.2], [2.9, 9.7, -3.6]], [3.1, 10.0, -3.5], 0.9, K.pink2],
    [[-4.3, 3, 3.8], [[-4.6, 5.2, 4.9], [-3.9, 7.2, 5.4]], [-3.8, 7.6, 5.4], 0.62, K.orange],
  ]) {
    P.put('post', root, [0.48, 0.42, 0.48], K.brassD)
    P.put('round', [root[0], root[1] + 0.2, root[2]], [0.38, 0.28, 0.38], K.brass)
    const pts = [root, ...mid]
    P.tube(pts, s => 0.32 - 0.04 * (1.15 - r) - 0.1 * s, orange)
    for (const p of mid.slice(0, 2)) P.put('round', p, [0.34, 0.26, 0.34], K.copper)
    eye(P, end, r, look, iris, [K.orangeD, K.brass, false])
  }
  // A staggered pair of amber lens stalks. Their lit domes point astern with brass bezel cups.
  for (const [i, y] of [1.62, 4.48].entries()) {
    const x = -19.5 - i * 0.5,
      z = 5.45 + i * 1.97,
      root = [-10, 1.05, 2.45 - i * 3.2]
    const pts = [root, [-12.1, 1.21 + i * 0.7, 3.13], [-15.73, y - 0.2, z - 0.8], [x + 1, y + 0.32, z], [x, y, z]]
    P.put('post', root, [0.65, 0.55, 0.65], K.brassD, [0, 0, Math.PI / 2])
    P.tube(pts, s => 0.46 - 0.18 * s, ramp('#813431', '#ff872a'))
    for (const [k, cp] of pts.slice(1, 4).entries())
      P.put('round', cp, [0.42 - 0.05 * k, 0.44 - 0.05 * k, 0.44 - 0.05 * k], k % 2 ? K.brass : K.copper)
    P.put('round', [x + 0.26, y, z + 0.08], [1.06, 1.04, 1.04], K.brassD)
    P.put('round', [x, y, z], [1.03, 0.96, 0.96], K.orangeD)
    P.put('round', [x - 0.56, y, z - 0.16], [0.88, 0.8, 0.8], K.amber, 0, true)
    P.put('round', [x - 1.08, y + 0.12, z - 0.34], [0.42, 0.48, 0.46], K.glow, 0, true)
    P.put('round', [x - 1.26, y + 0.28, z - 0.4], [0.18, 0.2, 0.2], '#fffbe4', 0, true)
  }
  tanglefinBand(P, surf)
  paddle(P)
  bridge(P, X, lv[2] + 0.14)
  lookout(P)
}

// ---- the lookout: an original 3-eyed alien hatchling on a spring neck, tripod legs, nautical vest & pennant ----
// CRITICAL: Keep all three golden-ringed hatchling eyes completely exposed and unobstructed from bohTanglefinHover!
function lookout(P) {
  const S = 1.48,
    bx = -6.2,
    bz = -0.1,
    by = 7.3
  P.put('post', [bx, by - 0.16, bz], [1.87, 0.38, 1.87], K.iron)
  P.put('band', [bx, by + 0.02, bz], [1.88, 1.88, 18], K.brass, [Math.PI / 2, 0, 0])
  P.put('post', [bx, by - 1.2, bz], [0.65, 2.4, 0.65], K.hullD)
  P.put('band', [bx, by - 0.6, bz], [0.72, 0.72, 14], K.brassD, [Math.PI / 2, 0, 0])
  const at = (x, y, z = 0) => [bx + x * S, by + y * S, bz + z * S]
  const pp = (kind, l, s, c, rot, lit) =>
    P.put(
      kind,
      l,
      s.map(v => v * S),
      c,
      rot,
      lit,
    )
  for (let i = 0; i < 3; i++) {
    const t = (i / 3) * tau + 0.5,
      fx = cos(t) * 1.05,
      fz = sin(t) * 1.05
    P.beam(at(0, 1, 0), at(fx, 0.1, fz), 0.11 * S, '#271f42')
    pp('round', at(fx, 0.1, fz), [0.32, 0.17, 0.32], K.brass)
  }
  // Deep indigo nautical vest & golden belt contrasting sharply against the sky over warm tangerine torso
  pp('round', at(0, 1.55), [0.68, 0.78, 0.68], '#271d42')
  pp('round', at(0.24, 1.44), [0.46, 0.54, 0.48], K.orange)
  pp('round', at(0.36, 1.38), [0.3, 0.38, 0.34], K.cream)
  pp('post', at(0.02, 1.22), [0.68, 0.16, 0.68], K.brass)
  pp('round', at(-0.42, 1.22, -0.18), [0.18, 0.18, 0.12], K.brassL)
  for (let i = 0; i < 7; i++)
    pp('post', at(0.05 * i * i * 0.18, 2.1 + i * 0.2), [i % 2 ? 0.22 : 0.32, 0.14, i % 2 ? 0.22 : 0.32], i % 2 ? K.pink2 : '#2f224f')
  pp('round', at(0.4, 3.7), [0.64, 0.56, 0.62], '#281e44')
  // All three exposed hatchling eyes in a clear horizontal triad facing the camera (-x, -z)
  for (const [x, y, z] of [[-0.18, 4.19, 0.72], [0.44, 4.45, 0.08], [0.82, 4.15, -0.74]]) {
    P.beam(at(0.4, 3.8, 0), at(x - 0.15, y - 0.1, z), 0.07 * S, '#281e44')
    eye(P, at(x, y, z), 0.4 * S, [-1, -0.2, -0.35], K.amber, ['#231738', '#ffd24a', true])
  }
  // Swept colorful dorsal crest tucked cleanly BEHIND the head (+x) so all three eyes remain 100% unobstructed
  for (const [i, rx] of [-0.9, -0.45, 0, 0.45, 0.9].entries())
    pp('tri', at(0.98, 3.88, rx * 0.46), [0.48, 0.96, 0.1], i % 2 ? K.tealB : K.pink, q_(rx * 0.45, 0, -0.55))
  // Antenna rooted behind the center eye so its wire never crosses the three-eye silhouette
  P.beam(at(0.72, 3.95, 0), at(0.92, 5.35, 0), 0.045 * S, K.brassD)
  pp('round', at(0.94, 5.48, 0), [0.22, 0.22, 0.22], K.amber, 0, true)
  // Port arm raising a bright coral signal pennant
  P.tube([at(0.3, 1.9, 0.6), at(0.8, 2.2, 0.95), at(1.1, 2.6, 0.9)], s => (0.11 - 0.03 * s) * S, ramp('#2a1f47', K.orange))
  P.beam(at(1.1, 1.5, 0.9), at(1.1, 3.7, 0.9), 0.045 * S, K.brass)
  pp('tri', at(1.1, 3.2, 0.9), [0.62, 1.02, 0.05], '#ff5a79', [0, 0, -Math.PI / 2])
  // Starboard arm waving a glowing amber signal lantern well below Eye 2
  P.tube([at(0.1, 1.88, -0.58), at(-0.18, 2.16, -0.92), at(-0.28, 2.5, -0.98)], s => (0.1 - 0.03 * s) * S, ramp('#2a1f47', K.orange))
  pp('post', at(-0.28, 2.22, -0.98), [0.18, 0.26, 0.18], K.brassD)
  pp('round', at(-0.28, 2.22, -0.98), [0.14, 0.16, 0.14], '#ffe68a', 0, true)
}
