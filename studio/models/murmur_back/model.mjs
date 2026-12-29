import {loft, limb, tuft} from 'parts'
import {PI, sin, cos, mix, sunlit} from 'kit'

// Shared Murmur palette (matches murmur_head)
const SKIN_TOP = '#3b93b8'
const SKIN_MID = '#2e74a3'
const SKIN_DEEP = '#2a427c'
const SKIN_DARK = '#1e2f5c'
const FIN_OUT = '#e8686d'
const FIN_IN = '#f6a7b0'
const FIN_RIB = '#b84252'
const MOSS_A = '#4e964b'
const MOSS_B = '#72b859'
const MOSS_D = '#2e6b42'
const GLOW_SPOT = '#8cf6ff'
const GLOW_ORB = '#ffe074'
const WOOD = '#7a4f34'
const WOOD_DARK = '#4d3020'

// Build one elongated arching back rise that ends flat at y = yBase
function backRise(b, cx, cz, halfW, halfL, height, yaw, yBase) {
  b.at(cx, yBase, cz, yaw, () => {
    const rows = [
      [0.0, halfW * 1.0, halfL * 1.0, 0, 0],
      [height * 0.25, halfW * 0.98, halfL * 0.98, 0, 0],
      [height * 0.52, halfW * 0.88, halfL * 0.9, 0, 0],
      [height * 0.76, halfW * 0.68, halfL * 0.74, 0, 0],
      [height * 0.92, halfW * 0.4, halfL * 0.48, 0, 0],
      [height * 1.0, halfW * 0.16, halfL * 0.22, 0, 0],
    ]
    loft(b, rows, {
      n: 12,
      c: [SKIN_DEEP, mix(SKIN_DEEP, SKIN_MID, 0.55), SKIN_MID, SKIN_TOP, sunlit(SKIN_TOP, 0.14)],
      foot: true,
    })

    // Continuous sculpted dorsal spine ridge along the top of the rise
    limb(
      b,
      [
        [0, height * 0.52, -halfL * 0.82],
        [0, height * 0.94, -halfL * 0.36],
        [0, height * 1.01, 0],
        [0, height * 0.94, halfL * 0.36],
        [0, height * 0.52, halfL * 0.82],
      ],
      [0.14, 0.22, 0.24, 0.22, 0.14],
      {n: 5, c: SKIN_DARK, flat: 0.65},
    )

    // Flank glowing spots along both sides
    for (const s of [-1, 1]) {
      for (const fz of [-0.46, 0.0, 0.46]) {
        const ySpot = height * (0.52 - Math.abs(fz) * 0.16)
        const xSpot = s * halfW * (0.88 - Math.abs(fz) * 0.18)
        const zSpot = fz * halfL
        b.ball(0.15, xSpot, ySpot, zSpot, {s: [0.55, 1, 1], gem: true, c: SKIN_DARK})
        b.ball(0.12, xSpot + s * 0.04, ySpot, zSpot, {s: [0.55, 1, 1], detail: 0, c: GLOW_SPOT, glow: true})
      }
    }
  })
}

// Swept dorsal fin blade continuing murmur_head's crest (tilted backward along +z)
function crestBlade(b, x, y, z, size, yaw, alt) {
  b.at(x, y, z, yaw, () => {
    b.ball(0.18 * size, 0, 0, 0, {s: [0.55, 0.85, 1.45], detail: 0, c: SKIN_DARK})
    b.slab(
      [
        [-0.36 * size, -0.08],
        [-0.08 * size, 0.32 * size],
        [0.44 * size, 0.72 * size],
        [0.52 * size, 0.48 * size],
        [0.34 * size, -0.08],
      ],
      0.085 * size,
      0,
      0,
      0,
      {ry: PI / 2, c: alt ? FIN_OUT : mix(FIN_OUT, FIN_IN, 0.38)},
    )
    limb(
      b,
      [
        [0, 0, -0.1 * size],
        [0, 0.62 * size, 0.42 * size],
      ],
      [0.045 * size, 0.022 * size],
      {n: 5, c: FIN_RIB},
    )
  })
}

export default b => {
  const yBase = -2.94
  // Positioned behind murmur_head's origin to match before.bin placement in the lake
  const OX = 2.6
  const OZ = 7.85

  // Three rises of one undulating back curving gently in X-Z
  const rises = [
    {cx: OX - 1.45, cz: OZ - 3.2, w: 1.85, l: 2.15, h: 3.25, yaw: -0.28},
    {cx: OX + 0.15, cz: OZ + 0.25, w: 1.62, l: 1.95, h: 2.8, yaw: -0.24},
    {cx: OX + 1.55, cz: OZ + 3.45, w: 1.22, l: 1.58, h: 2.05, yaw: -0.26},
  ]

  // 1. Main three rises (flat at waterline yBase)
  for (const r of rises) {
    backRise(b, r.cx, r.cz, r.w, r.l, r.h, r.yaw, yBase)
  }

  // 2. Low joining saddles right above the waterline so all three rises read as one continuous spine
  const saddles = [
    {cx: OX - 0.65, cz: OZ - 1.48, w: 1.08, l: 1.12, h: 1.05, yaw: -0.26},
    {cx: OX + 0.88, cz: OZ + 1.92, w: 0.85, l: 0.96, h: 0.82, yaw: -0.25},
  ]
  for (const sd of saddles) {
    b.at(sd.cx, yBase, sd.cz, sd.yaw, () => {
      loft(
        b,
        [
          [0, sd.w, sd.l, 0, 0],
          [sd.h * 0.6, sd.w * 0.82, sd.l * 0.88, 0, 0],
          [sd.h, sd.w * 0.42, sd.l * 0.54, 0, 0],
        ],
        {n: 8, c: [SKIN_DEEP, SKIN_MID]},
      )
    })
  }

  // 3. Dorsal crest continuing from the neck along all three rises
  // Front rise: 3 bold swept blades
  const r0 = rises[0]
  for (let i = 0; i < 3; i++) {
    const f = -0.46 + i * 0.46
    const y = yBase + r0.h * (0.98 - f * f * 0.55)
    const x = r0.cx + sin(r0.yaw) * (f * r0.l)
    const z = r0.cz + cos(r0.yaw) * (f * r0.l)
    crestBlade(b, x, y - 0.08, z, 1.08 - Math.abs(f) * 0.22, r0.yaw, i % 2 === 0)
  }
  // Middle rise: 2 blades fore and aft of the moss/lantern
  const r1 = rises[1]
  for (const [f, sz, alt] of [
    [-0.56, 0.88, true],
    [0.56, 0.84, false],
  ]) {
    const y = yBase + r1.h * (0.98 - f * f * 0.55)
    const x = r1.cx + sin(r1.yaw) * (f * r1.l)
    const z = r1.cz + cos(r1.yaw) * (f * r1.l)
    crestBlade(b, x, y - 0.06, z, sz, r1.yaw, alt)
  }
  // Rear rise: 3 tapering blades
  const r2 = rises[2]
  for (let i = 0; i < 3; i++) {
    const f = -0.44 + i * 0.44
    const y = yBase + r2.h * (0.98 - f * f * 0.55)
    const x = r2.cx + sin(r2.yaw) * (f * r2.l)
    const z = r2.cz + cos(r2.yaw) * (f * r2.l)
    crestBlade(b, x, y - 0.05, z, 0.78 - i * 0.14, r2.yaw, i % 2 === 0)
  }

  // 4. Moss blanket & small glowing lantern perched on the middle rise
  const mx = r1.cx
  const my = yBase + r1.h
  const mz = r1.cz
  b.at(mx, my - 0.24, mz, r1.yaw, () => {
    // Layered moss cushion hugging the crest of the middle rise
    loft(
      b,
      [
        [0.0, 1.05, 1.12, 0, 0],
        [0.18, 0.92, 0.98, 0, 0],
        [0.34, 0.62, 0.68, 0, 0],
      ],
      {n: 10, c: [MOSS_D, MOSS_A, MOSS_B]},
    )
    // Little fern tufts around the moss edge
    tuft(b, -0.55, 0.18, -0.25, {count: 5, long: 0.45, wide: 0.11, lean: 0.58, c: [MOSS_A, MOSS_B], seed: 1})
    tuft(b, 0.52, 0.18, 0.32, {count: 5, long: 0.42, wide: 0.1, lean: 0.6, c: [MOSS_D, MOSS_B], seed: 2})

    // Small driftwood post hook holding a warm lakeside lantern
    limb(
      b,
      [
        [0.28, 0.22, 0.18],
        [0.3, 0.85, 0.14],
        [0.14, 1.28, -0.02],
        [-0.16, 1.22, -0.2],
      ],
      [0.08, 0.065, 0.052, 0.042],
      {n: 6, c: [WOOD_DARK, WOOD, WOOD]},
    )
    // Lantern hanging at (-0.16, 0.84, -0.20)
    const lx = -0.16
    const ly = 0.84
    const lz = -0.2
    b.cyl(0.02, 0.18, lx, ly + 0.3, lz, {n: 5, c: WOOD_DARK})
    b.lathe(
      [
        [0.24, 0],
        [0.18, 0.09],
        [0.04, 0.16],
        [0, 0.17],
      ],
      lx,
      ly + 0.15,
      lz,
      {n: 8, c: WOOD_DARK},
    )
    // Warm glowing lantern globe
    loft(
      b,
      [
        [ly - 0.18, 0.13, 0.13, lz, lx],
        [ly - 0.04, 0.23, 0.23, lz, lx],
        [ly + 0.09, 0.22, 0.22, lz, lx],
        [ly + 0.16, 0.13, 0.13, lz, lx],
      ],
      {n: 8, c: [sunlit(GLOW_ORB, 0.1), GLOW_ORB, sunlit(GLOW_ORB, 0.2)], glow: true},
    )
    b.cyl(0.15, 0.06, lx, ly - 0.2, lz, {r2: 0.12, n: 8, c: WOOD_DARK})
  })
}
