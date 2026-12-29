// Sweeping rainbow glass neon cables with brass collars and the glowing PULSE ARCADE marquee sign above the cabinets.
import {Set3, block, slab, turned, tube, ring, PI} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  GOLD,
  RICH_GOLD,
  OLD_GOLD,
  SIGN_NAVY,
  NEON_PINK,
  NEON_ORA,
  NEON_GOLD,
  NEON_CYAN,
  NEON_BLUE,
  CREAM_TEXT,
} from './looks.mjs'

export const ready = true

const X0 = -9.65
const X1 = -1.95
const Z_CENTER = -2.85

function pillOutline(w, h) {
  const r = h / 2
  const hw = w / 2 - r
  const pts = []
  const segs = 10
  for (let i = 0; i <= segs; i++) {
    const a = -PI / 2 + (PI * i) / segs
    pts.push([hw + r * Math.cos(a), r * Math.sin(a)])
  }
  for (let i = 0; i <= segs; i++) {
    const a = PI / 2 + (PI * i) / segs
    pts.push([-hw + r * Math.cos(a), r * Math.sin(a)])
  }
  return pts
}

export function build() {
  const s = new Set3('signage')

  // Five sweeping rainbow glass neon tubes arching between the two wishbone arches
  const cables = [
    {look: NEON_PINK, y: 2.74, z: -2.28, amp: 0.14},
    {look: NEON_ORA, y: 2.60, z: -2.30, amp: 0.14},
    {look: NEON_GOLD, y: 2.46, z: -2.32, amp: 0.14},
    {look: NEON_CYAN, y: 2.32, z: -2.34, amp: 0.14},
    {look: NEON_BLUE, y: 2.18, z: -2.36, amp: 0.14},
  ]

  for (const c of cables) {
    const pts = []
    for (let k = 0; k <= 10; k++) {
      const u = k / 10
      const x = X0 + (X1 - X0) * u
      // Gentle S-curve wave like target.webp: dips slightly near far cabinets, sweeps up into foreground arch
      const wave = -0.32 * Math.sin(u * PI * 1.15) + 0.18 * u
      pts.push([x, c.y + wave, c.z])
    }
    s.add('lamp', tube(pts, 0.036, {n: 8, steps: 28}), {smooth: 50, ...c.look})
  }

  // Brass mounting collars clamping the 5 rainbow cables at three intervals
  for (const u of [0.22, 0.56, 0.84]) {
    const x = X0 + (X1 - X0) * u
    const wave = -0.32 * Math.sin(u * PI * 1.15) + 0.18 * u
    s.add('brass', block(0.14, 0.68, 0.16, 0.022), {at: [x, 2.46 + wave, -2.32], ...GOLD})
    // Vertical brass support strut down to cabinet ridge
    s.add('brass', turned([[0.028, 0], [0.028, 0.50]], 8), {at: [x, 1.98, -2.36], smooth: 40, ...OLD_GOLD})
  }

  // Large PULSE ARCADE pill-shaped marquee sign floating above the rainbow cables, facing +z toward viewer
  const signX = -4.25
  const signY = 3.16
  const signZ = -2.28
  const signW = 4.65
  const signH = 0.64

  // Dark navy enamel pill backing slab
  s.add('enamel', slab(pillOutline(signW, signH), 0.10, 0.02), {
    at: [signX, signY, signZ - 0.05],
    ...SIGN_NAVY,
  })
  // Brass outer trim bezel
  const rimPts = pillOutline(signW + 0.06, signH + 0.06).map(([px, py]) => [signX + px, signY + py, signZ + 0.04])
  rimPts.push(rimPts[0])
  s.add('brass', tube(rimPts, 0.034, {n: 8, steps: 42, closed: true}), {smooth: 45, ...RICH_GOLD})

  // Cyan neon outline tube inset inside the brass rim
  const neonPts = pillOutline(signW - 0.10, signH - 0.10).map(([px, py]) => [signX + px, signY + py, signZ + 0.065])
  neonPts.push(neonPts[0])
  s.add('lamp', tube(neonPts, 0.018, {n: 6, steps: 42, closed: true}), {smooth: 45, ...NEON_CYAN})

  // Crisp 3D glowing gold lettering: PULSE ARCADE
  const title = lettering('PULSE ARCADE', 0.34, 0.045, {thick: 0.22, thin: 0.11, gap: 0.10, lean: 0.06})
  const fit = Math.min(1, 3.45 / (title.wide || 1))
  s.add('lamp', title.geo, {
    at: [signX - 0.18, signY - 0.16, signZ + 0.055],
    size: [fit, 1, 1],
    ...NEON_GOLD,
  })

  // Decorative starburst on the right end & tiny sparkles on the left end of the PULSE ARCADE sign
  s.add('lamp', star(0.24, 0.065, 0.03, 8), {at: [signX + 1.88, signY, signZ + 0.07], ...NEON_GOLD})
  s.add('lamp', star(0.11, 0.035, 0.02, 4), {at: [signX - 2.02, signY - 0.10, signZ + 0.07], ...NEON_CYAN})
  s.add('lamp', star(0.08, 0.028, 0.02, 4), {at: [signX - 1.88, signY + 0.14, signZ + 0.07], ...NEON_GOLD})

  // Overhead brass hanger rods connecting sign to tent ridge
  for (const ox of [-1.6, 1.6]) {
    s.add('brass', turned([[0.022, 0], [0.022, 1.1]], 8), {at: [signX + ox, signY + 0.34, signZ], smooth: 40, ...OLD_GOLD})
  }

  return {group: s.finish(), tick: () => {}}
}
