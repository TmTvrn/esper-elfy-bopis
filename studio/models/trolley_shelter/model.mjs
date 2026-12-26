// Set 26 · Trolley shelter — striped vaulted roof with silver ribs & gutters, violet-footed dark green posts, silver rails, front sign frame, warm lamp, and two rows of nested trolleys.
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const GREEN_DARK = '#1b645c'
const GREEN_DEEP = '#134a44'
const CREAM_STRIPE = '#f5ebd0'
const VIOLET_FOOT = '#56406e'
const SILVER = '#cfd6dc'
const SILVER_DARK = '#8b96a0'
const LAMP_WARM = '#ffefa8'
const HANDLE_ROSE = '#e27490'
const TIRE_DARK = '#2a3038'

// Striped vaulted barrel roof with 4 alternating green/cream bays & curved underside (CCW outward!)
function vaultedRoof(b) {
  const quad = (p0, p1, p2, p3, c) => {
    b.tri(p0, p1, p2, {c})
    b.tri(p0, p2, p3, {c})
  }
  const zs = [-2.52, -1.26, 0.0, 1.26, 2.52]
  const segs = 8
  const rX = 1.32, yBase = 2.18, yRise = 0.54, th = 0.06
  const ringPts = (z, radOff) => {
    const out = []
    for (let i = 0; i <= segs; i++) {
      const a = PI - (i / segs) * PI // PI (-x) to 0 (+x)
      out.push([cos(a) * (rX + radOff), yBase + sin(a) * (yRise + radOff), z])
    }
    return out
  }
  for (let bay = 0; bay < 4; bay++) {
    const col = bay % 2 === 0 ? GREEN_DARK : CREAM_STRIPE
    const under = bay % 2 === 0 ? GREEN_DEEP : shaded(CREAM_STRIPE, 0.14)
    const t0 = ringPts(zs[bay], 0), t1 = ringPts(zs[bay + 1], 0)
    const b0 = ringPts(zs[bay], -th), b1 = ringPts(zs[bay + 1], -th)
    for (let i = 0; i < segs; i++) {
      // Top outer vault (+Y normal: x increases i->i+1, z increases t0->t1)
      quad(t0[i], t0[i + 1], t1[i + 1], t1[i], col)
      // Underside vault (-Y normal)
      quad(b0[i], b1[i], b1[i + 1], b0[i + 1], under)
    }
  }
  // 5 curved silver structural ribs between bays + front/back arches
  for (const z of zs) {
    const pts = ringPts(z, 0.015)
    for (let i = 0; i < segs; i++) {
      const p = pts[i], q = pts[i + 1]
      const mx = (p[0] + q[0]) * 0.5, my = (p[1] + q[1]) * 0.5
      const ang = Math.atan2(q[1] - p[1], q[0] - p[0])
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.02
      b.box(len, 0.06, 0.06, mx, my, z, {rz: ang, c: SILVER})
    }
  }
  // Silver rain gutters running along both eaves
  for (const s of [-1, 1]) {
    b.box(0.08, 0.09, 5.08, s * 1.31, yBase - 0.02, 0, {c: SILVER_DARK})
  }
}

// Clean, solid, unmistakable trolley shape (lean ~132 tris each so 6 nested trolleys fit easily!)
function trolley(b, x, z) {
  b.at(x, 0, z, 0, () => {
    // Lower silver chassis frame + 4 dark wheels resting on y = 0
    b.box(0.46, 0.04, 0.68, 0, 0.14, 0, {c: SILVER_DARK})
    for (const sx of [-0.2, 0.2]) {
      for (const sz of [-0.26, 0.26]) {
        b.cyl(0.06, 0.04, sx, 0.06, sz, {n: 6, rz: PI / 2, c: TIRE_DARK})
      }
      // Rear push-frame uprights
      b.box(0.035, 0.78, 0.035, sx, 0.53, 0.32, {c: SILVER})
    }
    // Solid dark-green cargo basket with silver rim lip
    b.box(0.48, 0.36, 0.6, 0, 0.54, -0.02, {c: [GREEN_DEEP, GREEN_DARK]})
    b.box(0.52, 0.045, 0.64, 0, 0.73, -0.02, {c: SILVER})
    // Chunky rose push-handle bar
    b.cyl(0.028, 0.48, 0, 0.92, 0.32, {n: 6, rz: PI / 2, c: HANDLE_ROSE})
  })
}

export default b => {
  // 1. Six dark-green posts planted in sculpted violet feet
  for (const sx of [-1.22, 1.22]) {
    for (const sz of [-2.22, 0, 2.22]) {
      b.box(0.18, 0.14, 0.18, sx, 0.07, sz, {c: VIOLET_FOOT})
      b.cyl(0.055, 2.08, sx, 1.15, sz, {n: 6, c: [GREEN_DEEP, GREEN_DARK]})
    }
    // Side silver bumper rails
    b.box(0.05, 0.06, 4.5, sx, 0.86, 0, {c: SILVER})
  }
  // Center violet-silver floor divider curb between the two trolley lanes
  b.box(0.1, 0.08, 3.6, 0, 0.04, 0.1, {c: VIOLET_FOOT})

  // 2. Striped vaulted roof with ribs & gutters
  vaultedRoof(b)

  // 3. Warm overhead lamp bar suspended from the vaulted roof underside by 2 silver hanger rods
  b.box(1.9, 0.06, 0.1, 0, 2.24, -1.85, {c: LAMP_WARM, glow: true})
  for (const sx of [-0.6, 0.6]) {
    b.box(0.036, 0.36, 0.036, sx, 2.44, -1.85, {c: SILVER_DARK})
  }

  // 4. Front sign frame perched above the vault entrance (reaches y = 3.12m!)
  const sz = -2.36
  b.box(0.92, 0.32, 0.08, 0, 2.9, sz, {c: SILVER})
  b.box(0.8, 0.22, 0.1, 0, 2.9, sz, {c: GREEN_DARK})
  b.box(0.62, 0.08, 0.115, 0, 2.9, sz, {c: LAMP_WARM, glow: true})
  b.cyl(0.035, 0.18, 0, 2.74, sz, {n: 6, c: SILVER_DARK})
  b.box(0.08, 0.08, 0.08, 0, 3.1, sz, {rz: PI / 4, c: SILVER})

  // 5. Two neat rows of 3 nested trolleys sharing one clear solid shape
  for (const tx of [-0.56, 0.56]) {
    for (const tz of [-0.72, -0.22, 0.28]) {
      trolley(b, tx, tz)
    }
  }
}
