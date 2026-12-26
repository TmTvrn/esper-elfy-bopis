// Pulse Arcade shell: glossy dark violet terrazzo floor with inlaid glowing stars, neon floor curves, confetti,
// striped violet-and-rose patchwork tent ceiling with ropes and diamond fairy lights, right-side red velvet awning & bunting,
// and warm nocturnal fairground backdrop walls enclosing the Midway pavilion.
import {Set3, block, slab, tube, rope, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {star, gem, sheet, fringe} from '../../../style/pbr/parts.mjs'
import {
  GOLD,
  RICH_GOLD,
  OLD_GOLD,
  DARK_WOOD,
  TERRAZZO,
  TENT_VIO,
  TENT_ROSE,
  AWNING_RED,
  ARCH_PURP,
  SIGN_NAVY,
  BULB,
  BULB_SOFT,
  NEON_CYAN,
  NEON_GOLD,
  NEON_PINK,
  NEON_ORA,
  ROPE_LOOK,
  TICKET,
  CAB_MAG,
  CAB_BLUE,
  CAB_GOLD,
  CAB_ORA,
  CAB_LIME,
  CAB_VIO,
} from './looks.mjs'

export const ready = true

function buildFloor(s) {
  // Glossy dark violet-indigo terrazzo floor spanning the entire arcade hall & aisle
  s.add('stone', block(20.5, 0.14, 15.0, 0.015), {at: [-7.0, -0.07, -2.5], ...TERRAZZO})

  // Sleek glowing inlaid neon floor curves/arcs (signature Midway terrazzo inlay)
  const arcs = [
    {cx: -3.5, cz: -0.35, r: 1.05, a0: -0.3, a1: 2.1, look: NEON_ORA},
    {cx: -5.4, cz: -0.45, r: 0.95, a0: 0.2, a1: 2.5, look: NEON_CYAN},
    {cx: -2.2, cz: -0.85, r: 0.85, a0: -0.5, a1: 1.7, look: NEON_GOLD},
    {cx: -7.2, cz: -0.20, r: 1.15, a0: -0.2, a1: 1.9, look: NEON_PINK},
  ]
  for (const a of arcs) {
    const pts = []
    for (let i = 0; i <= 14; i++) {
      const ang = a.a0 + ((a.a1 - a.a0) * i) / 14
      pts.push([a.cx + a.r * Math.cos(ang), 0.006, a.cz + a.r * Math.sin(ang)])
    }
    s.add('lamp', tube(pts, 0.016, {n: 6, steps: 20}), {size: [1, 0.3, 1], smooth: 40, ...a.look})
  }

  // Glowing terrazzo star inlays on the floor
  const floorStars = [
    [-2.15, -1.25, 0.22, NEON_CYAN],
    [-3.75, 0.28, 0.13, NEON_GOLD],
    [-2.80, 0.52, 0.11, NEON_PINK],
    [-4.85, -0.10, 0.14, NEON_GOLD],
    [-6.10, 0.35, 0.15, NEON_CYAN],
    [-1.45, -1.95, 0.16, NEON_GOLD],
    [-3.15, -1.70, 0.12, NEON_ORA],
  ]
  for (const [fx, fz, r, look] of floorStars) {
    s.add('lamp', star(r, r * 0.44, 0.01, 5), {at: [fx, 0.006, fz], turn: [-PI / 2, 0, fx * 0.7], ...look})
  }

  // Scattered colorful confetti flecks & dropped golden tickets across the floor
  const confColors = ['#ff52b2', '#42ecff', '#ffd84c', '#ff8a34', '#62f078', '#b878ff']
  for (let i = 0; i < 42; i++) {
    const t = (i * 1.6180339) % 1
    const fx = -1.2 - ((i * 2.37) % 8.4)
    const fz = -2.0 + t * 3.1
    const sz = 0.030 + (i % 3) * 0.012
    s.add('enamel', block(sz, 0.005, sz * 1.3, 0.001), {
      at: [fx, 0.004, fz],
      turn: [0, i * 0.9, 0],
      a: '#ffffff',
      b: '#555555',
      tint: confColors[i % confColors.length],
    })
  }
  for (const [tx, tz, ry] of [
    [-3.4, 0.15, 0.4],
    [-4.2, -0.35, -0.7],
    [-2.6, -0.55, 1.1],
  ]) {
    s.add('paper', block(0.11, 0.005, 0.055, 0.001), {at: [tx, 0.005, tz], turn: [0, ry, 0], ...TICKET})
  }
}

function buildTentCeiling(s) {
  // Sweeping striped violet-and-rose patchwork circus tent canopy overhead
  const cx = -5.2
  const cz = -1.2
  const apexY = 5.45
  const rimY = 3.50
  const R = 9.8
  const gores = 16

  for (let i = 0; i < gores; i++) {
    const a0 = (i / gores) * TAU
    const a1 = ((i + 1) / gores) * TAU
    const look = i % 2 === 0 ? TENT_VIO : TENT_ROSE
    const gore = sheet(
      (u, v) => {
        const a = a0 + (a1 - a0) * u
        const r = 0.35 + (R - 0.35) * v
        const y = apexY - (apexY - rimY) * Math.pow(v, 0.78) - 0.22 * Math.sin(v * PI)
        return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)]
      },
      3,
      5,
    )
    s.add('cloth', gore, {smooth: 60, ...look})

    const ribPts = []
    for (let k = 0; k <= 6; k++) {
      const v = k / 6
      const r = 0.35 + (R - 0.35) * v
      const y = apexY - (apexY - rimY) * Math.pow(v, 0.78) - 0.22 * Math.sin(v * PI) - 0.03
      ribPts.push([cx + r * Math.cos(a0), y, cz + r * Math.sin(a0)])
    }
    s.add('rope', tube(ribPts, 0.034, {n: 6, steps: 14}), {...ROPE_LOOK})
  }

  s.add('brass', ring(0.42, 0.06, {n: 16, m: 6}), {at: [cx, apexY - 0.04, cz], turn: [PI / 2, 0, 0], smooth: 45, ...RICH_GOLD})

  // Stitched fabric patches on visible tent gores
  const patches = [
    [-4.8, 4.42, 0.75, 0.25, 0.3, CAB_MAG],
    [-6.6, 4.30, -0.15, -0.2, 0.1, CAB_BLUE],
    [-3.6, 4.20, -0.45, 0.15, -0.2, CAB_GOLD],
  ]
  for (const [px, py, pz, rx, rz, look] of patches) {
    s.add('cloth', block(0.56, 0.03, 0.44, 0.008), {at: [px, py, pz], turn: [rx, 0.4, rz], ...look})
  }

  // Festoon ropes & hanging diamond-shaped glowing fairy lights
  const strings = [
    [[-1.4, 3.72, 1.35], [-5.6, 3.82, -1.85], 0.52, 8],
    [[-2.2, 3.82, 1.80], [-8.4, 3.75, -0.90], 0.58, 10],
    [[-1.5, 3.92, -1.10], [-7.8, 3.90, -2.90], 0.48, 9],
    [[-3.5, 4.15, 2.20], [-9.8, 3.68, 0.80], 0.55, 9],
  ]
  const gemLooks = [BULB, NEON_CYAN, NEON_PINK, NEON_GOLD]
  let idx = 0
  for (const [p0, p1, sag, count] of strings) {
    s.add('rope', rope(p0, p1, sag, 0.015), {...ROPE_LOOK})
    for (let k = 1; k < count; k++) {
      const t = k / count
      const lx = p0[0] + (p1[0] - p0[0]) * t
      const lz = p0[2] + (p1[2] - p0[2]) * t
      const ly = p0[1] + (p1[1] - p0[1]) * t - sag * Math.sin(t * PI) - 0.12
      s.add('lamp', gem(0.062, 0.10, 0.10, 4, 0.01), {at: [lx, ly, lz], ...gemLooks[idx++ % gemLooks.length]})
    }
  }
}

function buildRightAwningAndNocturnalBackdrop(s) {
  // Nocturnal twilight fairground enclosure walls (blocks daylight sky bleed on right D11-D12 and far-left D4-E4!)
  // Right pavilion back wall behind the golden Midway stage
  s.add('paintedWood', block(14.0, 5.8, 0.3, 0.02), {at: [-6.5, 2.7, -8.8], ...ARCH_PURP})
  // Far-back wall behind the High-Score Board & distant gallery
  s.add('paintedWood', block(0.3, 5.8, 15.0, 0.02), {at: [-14.2, 2.7, -1.5], ...SIGN_NAVY})

  // Warm glowing fairground gallery arches & amber bulb garlands on the far-left background wall (D4-E4)
  for (let i = 0; i < 4; i++) {
    const gz = 0.6 + i * 1.45
    s.add('wood', block(0.24, 2.6, 0.22, 0.02), {at: [-13.8, 1.3, gz], ...DARK_WOOD})
    s.add('brass', ring(0.58, 0.05, {n: 14, m: 5, arc: PI}), {at: [-13.8, 2.45, gz + 0.72], turn: [0, PI / 2, 0], smooth: 40, ...GOLD})
    for (let b = 0; b < 5; b++) {
      const a = (PI * (b + 0.5)) / 5
      s.add('lamp', ball(0.036, 1), {
        at: [-13.7, 2.45 + 0.56 * Math.sin(a), gz + 0.72 + 0.56 * Math.cos(a)],
        smooth: 50,
        ...BULB_SOFT,
      })
    }
    // Warm distant booth glow inside each gallery arch
    s.add('lamp', block(0.08, 1.2, 0.85, 0.02), {at: [-13.95, 1.25, gz + 0.72], ...BULB_SOFT})
  }
  // Distant red fairground awning umbrella in the left-mid gallery (between Moon Hoops and High-Score Wall)
  s.add('velvet', sheet((u, v) => [-8.8 + 1.4 * Math.cos(u * TAU) * v, 2.45 - 0.45 * v, 1.9 + 1.4 * Math.sin(u * TAU) * v], 10, 2), {
    smooth: 40,
    ...AWNING_RED,
  })
  s.add('brass', tube([[-8.8, 0, 1.9], [-8.8, 2.45, 1.9]], 0.04, {n: 6}), {...OLD_GOLD})

  // Far-right background red velvet scalloped awning with gold fringe and colorful carnival bunting
  const az = -6.6
  const xStart = -1.6
  const xEnd = -10.0
  const swags = 7
  const sw = (xStart - xEnd) / swags

  for (let i = 0; i < swags; i++) {
    const x0 = xEnd + i * sw
    const x1 = x0 + sw
    const xm = (x0 + x1) / 2
    const canopy = sheet(
      (u, v) => [
        x0 + (x1 - x0) * u,
        3.55 - 0.45 * v - 0.14 * Math.sin(u * PI) * v,
        az - 1.3 + 1.3 * v,
      ],
      4,
      3,
    )
    s.add('velvet', canopy, {smooth: 60, ...AWNING_RED})
    const hemPts = [
      [x0, 3.10, az],
      [xm, 2.96, az],
      [x1, 3.10, az],
    ]
    s.add('cloth', fringe(hemPts, 0.14, 0.045), {a: '#d8a63c', b: '#5a3208', c: '#ffe088'})
  }

  // Warm bulb string running under the right red awning
  for (let i = 0; i < 14; i++) {
    const bx = xEnd + 0.3 + (i / 13) * (xStart - xEnd - 0.6)
    s.add('lamp', ball(0.04, 1), {at: [bx, 2.86, az - 0.2], smooth: 50, ...BULB})
  }

  // Colorful triangular bunting flags strung across the background Midway stage
  const b0 = [-1.6, 2.68, -5.8]
  const b1 = [-9.8, 2.68, -6.2]
  s.add('rope', rope(b0, b1, 0.32, 0.012), {...ROPE_LOOK})
  const flagLooks = [CAB_MAG, CAB_GOLD, CAB_BLUE, CAB_ORA, CAB_LIME, CAB_VIO]
  const flags = 14
  for (let i = 1; i < flags; i++) {
    const t = i / flags
    const fx = b0[0] + (b1[0] - b0[0]) * t
    const fz = b0[2] + (b1[2] - b0[2]) * t
    const fy = b0[1] + (b1[1] - b0[1]) * t - 0.32 * Math.sin(t * PI)
    const pennant = slab(
      [
        [-0.14, 0],
        [0.14, 0],
        [0, -0.28],
      ],
      0.014,
      0.003,
    )
    s.add('cloth', pennant, {at: [fx, fy, fz], ...flagLooks[i % flagLooks.length]})
  }

  // Golden Midway stage pavilion, counter & glowing sunburst wheel in right background (D11-F12)
  s.add('wood', block(7.2, 0.96, 0.78, 0.02), {at: [-4.6, 0.48, -6.5], ...GOLD})
  s.add('brass', block(7.3, 0.09, 0.84, 0.014), {at: [-4.6, 0.98, -6.5], ...RICH_GOLD})
  // Warm golden stage backdrop arch panel
  s.add('paintedWood', block(4.4, 2.8, 0.22, 0.02), {at: [-4.6, 1.9, -7.8], ...AWNING_RED})
  s.add('brass', ring(1.38, 0.085, {n: 20, m: 6, arc: PI}), {at: [-4.6, 1.50, -7.6], smooth: 45, ...RICH_GOLD})
  for (let b = 0; b < 11; b++) {
    const a = (PI * (b + 0.5)) / 11
    s.add('lamp', ball(0.048, 1), {at: [-4.6 + 1.34 * Math.cos(a), 1.50 + 1.34 * Math.sin(a), -7.5], smooth: 50, ...BULB})
  }
  // Glowing golden sunburst wheel
  s.add('brass', ring(0.72, 0.06, {n: 20, m: 6}), {at: [-4.6, 1.88, -7.55], smooth: 45, ...RICH_GOLD})
  s.add('lamp', star(0.60, 0.24, 0.045, 12), {at: [-4.6, 1.88, -7.52], ...NEON_GOLD})
  // Warm glowing stage footlight strip along the stage counter
  for (let i = 0; i < 8; i++) {
    s.add('lamp', ball(0.042, 1), {at: [-7.2 + i * 0.72, 1.05, -6.12], smooth: 50, ...BULB})
  }
}

export function build() {
  const s = new Set3('shell')
  buildFloor(s)
  buildTentCeiling(s)
  buildRightAwningAndNocturnalBackdrop(s)
  return {group: s.finish(), tick: () => {}}
}
