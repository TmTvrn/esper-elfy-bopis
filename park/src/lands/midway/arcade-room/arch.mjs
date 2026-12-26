// Foreground pink wishbone star arch on its carved purple pedestal, plus the brass photo-kiosk inside it.
import {Set3, block, slab, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {star, gem} from '../../../style/pbr/parts.mjs'
import {
  GOLD,
  RICH_GOLD,
  OLD_GOLD,
  ARCH_PINK,
  ARCH_PURP,
  DARK_WOOD,
  BULB,
  NEON_CYAN,
  NEON_GOLD,
  TICKET,
  CAB_MAG,
  CAB_BLUE,
} from './looks.mjs'

export const ready = true

// East arch sits at the near end of the arcade row: x = -1.95, z = -2.85, spanning along z.
const AX = -1.95
const AZ = -2.85

function wishbonePath(side) {
  // Taller, slightly wider sculptural wishbone curve matching target.webp (apex y=3.26, star at 3.44!)
  return [
    [0, 0.44, side * 0.68],
    [0, 1.15, side * 0.78],
    [0, 1.92, side * 0.80],
    [0, 2.58, side * 0.64],
    [0, 3.04, side * 0.36],
    [0, 3.26, side * 0.04],
  ]
}

function buildArch(s, cx, cz, withKiosk) {
  // Carved purple pedestal base with stepped brass plinth & cornice
  s.add('brass', block(0.80, 0.08, 1.98, 0.018), {at: [cx, 0.04, cz], ...OLD_GOLD})
  s.add('paintedWood', block(0.72, 0.38, 1.88, 0.025), {at: [cx, 0.25, cz], ...ARCH_PURP})
  s.add('brass', block(0.78, 0.05, 1.94, 0.014), {at: [cx, 0.45, cz], ...GOLD})

  // Corner brass moldings on the pedestal
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      s.add('brass', block(0.06, 0.38, 0.06, 0.01), {at: [cx + sx * 0.35, 0.25, cz + sz * 0.93], ...GOLD})
    }
  }

  // Winged-star brass medallion on the camera-facing (+x) and far (-x) sides of the pedestal
  for (const [ox, oz, ry] of [
    [0.375, 0, PI / 2],
    [-0.375, 0, -PI / 2],
  ]) {
    s.add('brass', ring(0.15, 0.024, {n: 16, m: 6}), {at: [cx + ox, 0.25, cz + oz], turn: [0, ry, 0], smooth: 45, ...RICH_GOLD})
    s.add('lamp', star(0.12, 0.052, 0.028, 5), {at: [cx + ox + Math.sign(ox) * 0.01, 0.25, cz + oz], turn: [0, ry, 0], ...NEON_GOLD})
    for (const sw of [-1, 1]) {
      const wing = slab(
        [
          [0, 0.065],
          [sw * 0.38, 0.12],
          [sw * 0.46, 0.03],
          [sw * 0.34, -0.04],
          [sw * 0.40, -0.10],
          [sw * 0.18, -0.075],
          [0, -0.055],
        ],
        0.028,
        0.006,
      )
      s.add('brass', wing, {at: [cx + ox - Math.sign(ox) * 0.01, 0.25, cz + oz + sw * 0.16], turn: [0, ry, 0], ...GOLD})
    }
  }

  // Brass shoe collars where the two pink arch legs meet the pedestal
  for (const side of [-1, 1]) {
    s.add('brass', turned([[0.23, 0], [0.22, 0.06], [0.18, 0.12], [0.17, 0.16]], 12), {
      at: [cx, 0.46, cz + side * 0.68],
      smooth: 40,
      ...RICH_GOLD,
    })
  }

  // Main pink faceted wishbone arch legs
  for (const side of [-1, 1]) {
    const pts = wishbonePath(side).map(([x, y, z]) => [cx + x, y, cz + z])
    s.add('paintedWood', tube(pts, t => 0.16 - 0.025 * t, {n: 8, steps: 26}), {smooth: 22, ...ARCH_PINK})
    // Brass edge trim rails along front and back faces of arch
    for (const ox of [-0.145, 0.145]) {
      const railPts = pts.map(([x, y, z]) => [x + ox, y, z])
      s.add('brass', tube(railPts, 0.024, {n: 6, steps: 22}), {smooth: 40, ...GOLD})
    }
    // Mid-height decorative brass collar band
    s.add('brass', turned([[0.19, 0], [0.19, 0.09], [0.175, 0.11]], 10), {
      at: [cx, 2.12, cz + side * 0.74],
      turn: [side * -0.22, 0, 0],
      smooth: 35,
      ...RICH_GOLD,
    })
    // Diamond star ornament on the outer flank of each leg
    s.add('brass', gem(0.095, 0.17, 0.17, 4, 0.02), {
      at: [cx + 0.145, 1.28, cz + side * 0.82],
      size: [0.4, 1, 0.85],
      ...RICH_GOLD,
    })
    s.add('lamp', gem(0.058, 0.105, 0.105, 4, 0.01), {
      at: [cx + 0.17, 1.28, cz + side * 0.82],
      ...NEON_GOLD,
    })

    // Row of warm glowing marquee bulbs along the inner face of the arch leg
    const bulbCoords = [
      [0.72, 0.61],
      [1.02, 0.66],
      [1.32, 0.68],
      [1.62, 0.68],
      [1.92, 0.66],
      [2.22, 0.61],
      [2.52, 0.52],
      [2.80, 0.39],
      [3.04, 0.20],
    ]
    for (const [by, bz] of bulbCoords) {
      for (const ox of [-0.075, 0.075]) {
        s.add('brass', turned([[0.036, 0], [0.036, 0.02], [0.028, 0.03]], 8), {
          at: [cx + ox, by, cz + side * bz],
          turn: [side * -PI / 2, 0, 0],
          smooth: 40,
          ...OLD_GOLD,
        })
        s.add('lamp', ball(0.035, 1), {at: [cx + ox, by, cz + side * (bz - 0.028)], smooth: 60, ...BULB})
      }
    }
  }

  // Glowing cyan 5-pointed star apex in a chunky gold brass frame
  s.add('brass', star(0.50, 0.24, 0.12, 5), {at: [cx, 3.42, cz], turn: [0, PI / 2, 0], ...RICH_GOLD})
  s.add('lamp', star(0.39, 0.18, 0.145, 5), {at: [cx, 3.42, cz], turn: [0, PI / 2, 0], ...NEON_CYAN})

  // Trim brass photo-kiosk standing inside the foreground arch
  if (withKiosk) {
    const kx = cx + 0.04
    const kz = cz - 0.16
    s.add(
      'brass',
      turned(
        [
          [0.21, 0],
          [0.20, 0.05],
          [0.12, 0.11],
          [0.08, 0.20],
          [0.07, 0.52],
          [0.11, 0.58],
          [0.13, 0.62],
        ],
        12,
      ),
      {at: [kx, 0.47, kz], smooth: 45, ...OLD_GOLD},
    )
    // Camera box housing (dark wood + brass trim) facing +x toward viewer
    s.add('wood', block(0.24, 0.58, 0.38, 0.02), {at: [kx, 1.38, kz], ...DARK_WOOD})
    s.add('brass', block(0.26, 0.045, 0.40, 0.01), {at: [kx, 1.68, kz], ...GOLD})
    s.add('brass', block(0.26, 0.045, 0.40, 0.01), {at: [kx, 1.08, kz], ...GOLD})
    // Top flash dome + lens barrel
    s.add('brass', turned([[0.13, 0], [0.13, 0.07], [0.10, 0.10]], 14), {
      at: [kx + 0.11, 1.52, kz],
      turn: [0, 0, -PI / 2],
      smooth: 45,
      ...RICH_GOLD,
    })
    s.add('lamp', ball(0.085, 2), {at: [kx + 0.155, 1.52, kz], smooth: 60, ...BULB})
    // Framed photo print card on lower half of kiosk
    s.add('brass', block(0.036, 0.29, 0.26, 0.008), {at: [kx + 0.12, 1.24, kz], ...GOLD})
    s.add('paper', block(0.02, 0.24, 0.21, 0.004), {at: [kx + 0.135, 1.24, kz], ...TICKET})
    s.add('enamel', ball(0.038, 1), {at: [kx + 0.145, 1.25, kz - 0.045], smooth: 60, ...CAB_MAG})
    s.add('enamel', ball(0.038, 1), {at: [kx + 0.145, 1.24, kz + 0.045], smooth: 60, ...CAB_BLUE})
  }
}

export function build() {
  const s = new Set3('arch')
  buildArch(s, AX, AZ, true)
  buildArch(s, -9.70, AZ, false)
  return {group: s.finish(), tick: () => {}}
}
