import {limb} from 'parts'
import {PI, tau, sin, cos} from 'kit'

const LEAD = '#3a2238'
const LEAD_HI = '#593757'
const LEAD_DK = '#211221'
const RED = '#e82428'
const RED_DK = '#b81620'
const BLUE = '#2258eb'
const BLUE_DK = '#1538a8'
const AMBER = '#f7a414'
const YELLOW = '#ffe038'
const ORANGE = '#f05e14'
const PUPIL = '#1c0f1e'

// Helper: draws a stained-glass pane on BOTH front and back of a slab
function pane2D(b, pts, zFront, zBack, c) {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length
  // Ensure pts are ordered CCW in XY (positive signed area)
  let area = 0
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[(i + 1) % pts.length]
    area += p[0] * q[1] - q[0] * p[1]
  }
  const ordered = area >= 0 ? pts : [...pts].reverse()
  const midF = [cx, cy, zFront]
  const midB = [cx, cy, zBack]
  for (let i = 0; i < ordered.length; i++) {
    const p = ordered[i], q = ordered[(i + 1) % ordered.length]
    // Front facing -z (becomes +z in WebGL, so CCW in XY is outward)
    b.tri(midF, [p[0], p[1], zFront], [q[0], q[1], zFront], {c, glow: true})
    // Back facing +z (becomes -z in WebGL, so CW in XY is outward)
    b.tri(midB, [q[0], q[1], zBack], [p[0], p[1], zBack], {c, glow: true})
  }
}

function leadStrip(b, p, q, z, r = 0.011) {
  limb(b, [[p[0], p[1], z], [q[0], q[1], z]], [r, r], {n: 4, c: LEAD_HI})
}

export default b => {
  // Core gothic rocket hull frame (solid dark lead body with depth)
  const hullPts = [
    [0, 1.58], [0.14, 1.44], [0.22, 1.24], [0.21, 0.96],
    [0.14, 0.56], [0.09, 0.38], [0, 0.30],
    [-0.09, 0.38], [-0.14, 0.56], [-0.21, 0.96],
    [-0.22, 1.24], [-0.14, 1.44],
  ]
  b.slab(hullPts, 0.16, 0, 0, 0, {c: [LEAD_DK, LEAD], bevel: 0.012})

  // Side stained-glass accent strips on the left/right edges of the upper hull
  for (const s of [-1, 1]) {
    b.box(0.016, 0.16, 0.09, s * 0.222, 1.12, 0, {c: AMBER, glow: true})
    b.box(0.016, 0.12, 0.08, s * 0.195, 1.33, 0, {c: RED, glow: true, rz: s * 0.36})
  }

  // Front & back stained-glass panes on the upper gothic nose cone (y: 1.22..1.55)
  const zF = -0.096, zB = 0.096
  pane2D(b, [[0, 1.54], [0.09, 1.42], [0, 1.37]], zF, zB, AMBER)
  pane2D(b, [[0, 1.54], [0, 1.37], [-0.09, 1.42]], zF, zB, YELLOW)
  pane2D(b, [[0, 1.37], [0.09, 1.42], [0.17, 1.28], [0.10, 1.26]], zF, zB, BLUE)
  pane2D(b, [[0, 1.37], [-0.10, 1.26], [-0.17, 1.28], [-0.09, 1.42]], zF, zB, BLUE)
  pane2D(b, [[0.09, 1.42], [0.19, 1.25], [0.17, 1.28]], zF, zB, RED)
  pane2D(b, [[-0.09, 1.42], [-0.17, 1.28], [-0.19, 1.25]], zF, zB, RED)

  // Raised lead dividers on nose cone (front & back)
  for (const z of [zF - 0.005, zB + 0.005]) {
    leadStrip(b, [0, 1.56], [0, 1.35], z, 0.010)
    leadStrip(b, [0, 1.37], [0.11, 1.43], z, 0.009)
    leadStrip(b, [0, 1.37], [-0.11, 1.43], z, 0.009)
  }

  // Lower rocket body stained-glass panes (y: 0.33..0.92)
  pane2D(b, [[0, 0.89], [0.06, 0.78], [0, 0.68], [-0.06, 0.78]], zF, zB, YELLOW)
  pane2D(b, [[0, 0.68], [0.07, 0.56], [0, 0.45], [-0.07, 0.56]], zF, zB, AMBER)
  pane2D(b, [[0, 0.45], [0.07, 0.56], [0.08, 0.40], [0, 0.33]], zF, zB, RED)
  pane2D(b, [[0, 0.45], [0, 0.33], [-0.08, 0.40], [-0.07, 0.56]], zF, zB, RED)
  for (const s of [-1, 1]) {
    const p1 = s > 0
      ? [[0.06, 0.78], [0.16, 0.86], [0.13, 0.64], [0.07, 0.56]]
      : [[-0.06, 0.78], [-0.07, 0.56], [-0.13, 0.64], [-0.16, 0.86]]
    pane2D(b, p1, zF, zB, BLUE)
    const p2 = s > 0
      ? [[0.13, 0.64], [0.15, 0.78], [0.12, 0.46], [0.08, 0.40]]
      : [[-0.13, 0.64], [-0.08, 0.40], [-0.12, 0.46], [-0.15, 0.78]]
    pane2D(b, p2, zF, zB, RED)
    const p3 = s > 0
      ? [[0.06, 0.78], [0.12, 0.90], [0.17, 0.88], [0.15, 0.76]]
      : [[-0.06, 0.78], [-0.15, 0.76], [-0.17, 0.88], [-0.12, 0.90]]
    pane2D(b, p3, zF, zB, ORANGE)
  }

  // Raised lead dividers on lower body (front & back)
  for (const z of [zF - 0.005, zB + 0.005]) {
    leadStrip(b, [0, 0.89], [0, 0.32], z, 0.010)
    leadStrip(b, [0, 0.68], [0.15, 0.84], z, 0.009)
    leadStrip(b, [0, 0.68], [-0.15, 0.84], z, 0.009)
    leadStrip(b, [0, 0.45], [0.13, 0.64], z, 0.009)
    leadStrip(b, [0, 0.45], [-0.13, 0.64], z, 0.009)
  }

  // Prominent circular rose window with glowing eye (front & back) centered at y = 1.09
  const eyeY = 1.09
  const roseColors = [RED, BLUE, AMBER, RED, BLUE, AMBER, RED, BLUE, AMBER, BLUE]
  for (const side of [-1, 1]) {
    const rz = side * 0.108
    // Outer raised lead ring
    b.ring(0.205, 0.018, 0, eyeY, rz, {n: 14, m: 4, c: LEAD_HI})
    // Inner eye surround lead ring
    b.ring(0.115, 0.013, 0, eyeY, rz + side * 0.006, {n: 12, m: 4, c: LEAD})
    // 10 glowing petals around the rose window
    for (let i = 0; i < 10; i++) {
      const a0 = (i * tau) / 10
      const a1 = ((i + 1) * tau) / 10
      const rIn = 0.115, rOut = 0.195
      const p0 = [cos(a0) * rIn, eyeY + sin(a0) * rIn, rz]
      const p1 = [cos(a1) * rIn, eyeY + sin(a1) * rIn, rz]
      const p2 = [cos(a1) * rOut, eyeY + sin(a1) * rOut, rz]
      const p3 = [cos(a0) * rOut, eyeY + sin(a0) * rOut, rz]
      const c = roseColors[i]
      if (side < 0) {
        b.tri(p0, p3, p2, {c, glow: true}).tri(p0, p2, p1, {c, glow: true})
      } else {
        b.tri(p0, p2, p3, {c, glow: true}).tri(p0, p1, p2, {c, glow: true})
      }
      // Radial lead spoke
      leadStrip(b, [p0[0], p0[1]], [p3[0], p3[1]], rz + side * 0.004, 0.007)
    }
    // Glowing golden almond eye + vertical dark slit pupil
    const ez = rz + side * 0.012
    const eyePts = [
      [0.105, eyeY], [0.055, eyeY + 0.055], [0, eyeY + 0.072],
      [-0.055, eyeY + 0.055], [-0.105, eyeY], [-0.055, eyeY - 0.055],
      [0, eyeY - 0.072], [0.055, eyeY - 0.055],
    ]
    const mid = [0, eyeY, ez]
    for (let i = 0; i < eyePts.length; i++) {
      const a = eyePts[i], d = eyePts[(i + 1) % eyePts.length]
      const ec = i % 2 === 0 ? YELLOW : AMBER
      if (side < 0) {
        b.tri(mid, [a[0], a[1], ez], [d[0], d[1], ez], {c: ec, glow: true})
      } else {
        b.tri(mid, [d[0], d[1], ez], [a[0], a[1], ez], {c: ec, glow: true})
      }
    }
    // Vertical diamond slit pupil
    const pz = ez + side * 0.008
    const pTop = [0, eyeY + 0.058, pz], pBot = [0, eyeY - 0.058, pz]
    const pL = [-0.022, eyeY, pz], pR = [0.022, eyeY, pz]
    if (side < 0) {
      b.tri(pTop, pL, pBot, {c: PUPIL}).tri(pTop, pBot, pR, {c: PUPIL})
    } else {
      b.tri(pTop, pBot, pL, {c: PUPIL}).tri(pTop, pR, pBot, {c: PUPIL})
    }
  }

  // Two swept stained-glass wings (-x and +x) with raised dark lead frames and glowing panes
  for (const s of [-1, 1]) {
    const wPts = [
      [s * 0.18, 0.94],
      [s * 0.30, 0.96],
      [s * 0.44, 0.62],
      [s * 0.42, 0.24],
      [s * 0.31, 0.54],
      [s * 0.24, 0.48],
      [s * 0.16, 0.74],
    ]
    b.slab(s > 0 ? wPts : [...wPts].reverse(), 0.055, 0, 0, 0.02, {c: LEAD, bevel: 0.008})
    const wf = -0.018, wb = 0.058
    const makePane = (pts, col) => pane2D(b, s > 0 ? pts : [...pts].reverse(), wf, wb, col)
    makePane([[s * 0.20, 0.91], [s * 0.29, 0.92], [s * 0.35, 0.72], [s * 0.23, 0.72]], RED)
    makePane([[s * 0.23, 0.72], [s * 0.35, 0.72], [s * 0.41, 0.56], [s * 0.29, 0.54]], BLUE)
    makePane([[s * 0.29, 0.54], [s * 0.41, 0.56], [s * 0.40, 0.30], [s * 0.33, 0.46]], AMBER)
    makePane([[s * 0.18, 0.86], [s * 0.23, 0.72], [s * 0.24, 0.52], [s * 0.18, 0.74]], YELLOW)
    for (const wz of [wf - 0.005, wb + 0.005]) {
      leadStrip(b, [s * 0.29, 0.94], [s * 0.23, 0.72], wz, 0.009)
      leadStrip(b, [s * 0.23, 0.72], [s * 0.35, 0.72], wz, 0.009)
      leadStrip(b, [s * 0.35, 0.72], [s * 0.29, 0.54], wz, 0.009)
      leadStrip(b, [s * 0.29, 0.54], [s * 0.41, 0.56], wz, 0.009)
    }
  }

  // Loose stained-glass shards below in place of rocket flames (connected via thin dark lead filaments so nothing floats; bottom shard touches y = 0!)
  const shards = [
    // [x, y, w, h, c, connectTo]
    [0.0, 0.055, 0.036, 0.11, BLUE, [0.02, 0.16]],
    [-0.06, 0.14, 0.044, 0.12, RED, [-0.03, 0.26]],
    [0.07, 0.19, 0.052, 0.13, AMBER, [0.04, 0.32]],
    [-0.12, 0.26, 0.038, 0.10, ORANGE, [-0.07, 0.36]],
    [0.14, 0.30, 0.034, 0.09, RED, [0.08, 0.38]],
    [-0.03, 0.26, 0.038, 0.09, YELLOW, [0.0, 0.33]],
  ]
  for (const [sx, sy, sw, sh, sc, to] of shards) {
    // Thin lead filament anchoring shard
    limb(b, [[sx, sy + sh * 0.35, 0], [to[0], to[1], 0]], [0.0045, 0.0045], {n: 4, c: LEAD_DK})
    // Shard lead frame + glowing crystal diamond
    b.ball(sw, sx, sy, 0, {c: LEAD, gem: true, s: [1.0, sh / (sw * 2), 0.75]})
    b.ball(sw * 0.78, sx, sy, -0.008, {c: sc, glow: true, gem: true, s: [0.95, (sh * 0.85) / (sw * 2), 0.55]})
    b.ball(sw * 0.78, sx, sy, 0.008, {c: sc, glow: true, gem: true, s: [0.95, (sh * 0.85) / (sw * 2), 0.55]})
  }
}
