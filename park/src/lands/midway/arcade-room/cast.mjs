// Expressive alien guests playing at Pulse Arcade (zero humans!):
// 1. Teal alien in wide-brimmed violet sunhat & cream poncho at GEAR LOOP / TIDE HOP
// 2. Small magenta-cloaked alien kid with antennae reaching up to TIDE HOP
// 3. Yellow alien guest peeking from behind the foreground wishbone arch
// 4. Two teal-cloaked background alien guests further down the arcade row
import {Set3, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {
  GOLD,
  RICH_GOLD,
  OAK,
  DARK_WOOD,
  VELVET_PURP,
  CAB_MAG,
  CAB_BLUE,
  CAB_GOLD,
  CAB_VIO,
  SIGN_NAVY,
  BALL_WHITE,
  STRIPE_CREAM,
  CREAM_TEXT,
} from './looks.mjs'

export const ready = true

const SKIN_TEAL = {a: '#38a8a4', b: '#104448', c: '#6ce0d8', wear: 0.15}
const SKIN_YEL = {a: '#e0b838', b: '#68480a', c: '#ffe078', wear: 0.15}
const PONCHO_CREAM = {a: '#dfc8a4', b: '#6e5638', c: '#f4e4c8', k: [0.45]}
const CLOAK_MAG = {a: '#a82256', b: '#3c081e', c: '#e04882', k: [0.75]}
const CLOAK_TEAL = {a: '#1e6e7c', b: '#0a2a34', c: '#48a6b4', k: [0.65]}
const CLOAK_YEL = {a: '#c89220', b: '#4c3208', c: '#f0c048', k: [0.65]}
const PANTS_NAVY = {a: '#2c3658', b: '#0e1224', c: '#4c5a84', k: [0.5]}

function addEyes(s, hx, hy, hz, facingRy, spread = 0.08, r = 0.052) {
  // Big charming alien eyes facing along local +z rotated by facingRy
  const c = Math.cos(facingRy)
  const sn = Math.sin(facingRy)
  const fwd = d => [hx + sn * d, hy, hz + c * d]
  const right = d => [c * d, 0, -sn * d]
  for (const side of [-1, 1]) {
    const [fx, fy, fz] = fwd(0.145)
    const [rx, , rz] = right(side * spread)
    s.add('enamel', ball(r, 1), {at: [fx + rx, fy, fz + rz], smooth: 70, ...BALL_WHITE})
    const [px, py, pz] = fwd(0.185)
    s.add('enamel', ball(r * 0.52, 1), {at: [px + rx * 0.92, py, pz + rz * 0.92], smooth: 70, ...SIGN_NAVY})
    const [gx, gy, gz] = fwd(0.205)
    s.add('lamp', ball(r * 0.18, 1), {at: [gx + rx * 0.85, gy + r * 0.22, gz + rz * 0.85], ...CREAM_TEXT})
  }
}

function buildTealHatGuest(s) {
  // Stands facing TIDE HOP / GEAR LOOP: x = -4.95, z = -1.30, facing -z (ry = PI)
  const x = -4.95
  const z = -1.30
  const ry = PI + 0.25

  // Boots & dark trousers
  for (const side of [-1, 1]) {
    s.add('wood', block(0.13, 0.11, 0.22, 0.03), {at: [x + side * 0.11, 0.055, z], turn: [0, ry, 0], smooth: 50, ...DARK_WOOD})
    s.add('cloth', turned([[0.075, 0], [0.085, 0.52]], 10), {at: [x + side * 0.11, 0.10, z], smooth: 70, ...PANTS_NAVY})
  }

  // Cream poncho/cape with gold hem
  s.add(
    'cloth',
    turned(
      [
        [0.34, 0],
        [0.31, 0.18],
        [0.24, 0.44],
        [0.14, 0.62],
      ],
      14,
    ),
    {at: [x, 0.58, z], smooth: 80, ...PONCHO_CREAM},
  )
  s.add('brass', ring(0.33, 0.018, {n: 18, m: 6}), {at: [x, 0.60, z], turn: [PI / 2, 0, 0], smooth: 50, ...GOLD})

  // Leather satchel slung on hip
  s.add('wood', block(0.12, 0.24, 0.22, 0.03), {at: [x + 0.26, 0.68, z + 0.06], turn: [0, 0.2, -0.15], smooth: 50, ...OAK})

  // Arms reaching forward toward the arcade controls
  for (const side of [-1, 1]) {
    s.add(
      'skin',
      tube(
        [
          [x + side * 0.20, 1.04, z],
          [x + side * 0.16, 0.96, z - 0.28],
        ],
        0.048,
        {n: 8},
      ),
      {smooth: 75, ...SKIN_TEAL},
    )
    s.add('skin', ball(0.052, 1), {at: [x + side * 0.16, 0.96, z - 0.30], smooth: 75, ...SKIN_TEAL})
  }

  // Teal alien head + big expressive eyes
  s.add('skin', ball(0.18, 2), {at: [x, 1.32, z], size: [1.0, 1.12, 1.0], smooth: 80, ...SKIN_TEAL})
  addEyes(s, x, 1.35, z, ry, 0.08, 0.055)

  // Wide-brimmed violet sunhat with gold hatband
  s.add('velvet', turned([[0.38, 0], [0.36, 0.03], [0.22, 0.07], [0.19, 0.20], [0.10, 0.27], [0, 0.28]], 16), {
    at: [x, 1.44, z],
    turn: [-0.08, 0, 0.06],
    smooth: 75,
    ...VELVET_PURP,
  })
  s.add('brass', ring(0.205, 0.022, {n: 16, m: 6}), {
    at: [x, 1.50, z],
    turn: [PI / 2 - 0.08, 0, 0.06],
    smooth: 50,
    ...RICH_GOLD,
  })
}

function buildSmallMagentaKid(s) {
  // Small magenta-cloaked alien kid reaching up eagerly at TIDE HOP: x = -4.22, z = -1.48, facing -z
  const x = -4.22
  const z = -1.48
  const ry = PI - 0.15

  // Tiny boots
  for (const side of [-1, 1]) {
    s.add('wood', block(0.09, 0.08, 0.14, 0.02), {at: [x + side * 0.075, 0.04, z], smooth: 50, ...DARK_WOOD})
  }

  // Flared magenta hooded cloak with gold hem trim
  s.add(
    'velvet',
    turned(
      [
        [0.25, 0],
        [0.23, 0.18],
        [0.18, 0.44],
        [0.13, 0.62],
      ],
      14,
    ),
    {at: [x, 0.10, z], smooth: 80, ...CLOAK_MAG},
  )
  s.add('brass', ring(0.245, 0.015, {n: 16, m: 5}), {at: [x, 0.12, z], turn: [PI / 2, 0, 0], smooth: 50, ...GOLD})

  // Little teal alien head inside magenta hood + two cute antennae poking out the top!
  s.add('skin', ball(0.135, 2), {at: [x, 0.80, z - 0.02], smooth: 80, ...SKIN_TEAL})
  s.add('velvet', ball(0.16, 2), {at: [x, 0.81, z + 0.03], size: [1.05, 1.1, 0.95], smooth: 80, ...CLOAK_MAG})
  addEyes(s, x, 0.82, z - 0.02, ry, 0.06, 0.042)

  for (const side of [-1, 1]) {
    s.add(
      'velvet',
      tube(
        [
          [x + side * 0.05, 0.94, z + 0.02],
          [x + side * 0.10, 1.07, z + 0.04],
        ],
        0.018,
        {n: 6},
      ),
      {smooth: 60, ...CLOAK_MAG},
    )
    s.add('velvet', ball(0.028, 1), {at: [x + side * 0.10, 1.08, z + 0.04], smooth: 70, ...CLOAK_MAG})
  }

  // Right teal hand reaching up onto the Tide Hop control deck!
  s.add(
    'skin',
    tube(
      [
        [x + 0.12, 0.66, z - 0.04],
        [x + 0.14, 0.88, z - 0.28],
      ],
      0.036,
      {n: 8},
    ),
    {smooth: 75, ...SKIN_TEAL},
  )
  s.add('skin', ball(0.042, 1), {at: [x + 0.14, 0.90, z - 0.30], smooth: 75, ...SKIN_TEAL})
}

function buildYellowPeeker(s) {
  // Yellow alien guest standing just behind/beside the foreground wishbone arch: x = -2.42, z = -3.35, looking toward camera/arch
  const x = -2.42
  const z = -3.35
  const ry = 1.25

  // Yellow hooded coat
  s.add('cloth', turned([[0.28, 0], [0.25, 0.35], [0.20, 0.78], [0.14, 0.98]], 14), {at: [x, 0.08, z], smooth: 80, ...CLOAK_YEL})
  // Teal scarf collar
  s.add('cloth', ring(0.16, 0.048, {n: 14, m: 6}), {at: [x, 1.04, z], turn: [PI / 2, 0, 0], smooth: 70, ...CLOAK_TEAL})
  // Yellow alien head with big side-view eye & cute crest horn
  s.add('skin', ball(0.175, 2), {at: [x, 1.22, z], size: [1.0, 1.1, 1.0], smooth: 80, ...SKIN_YEL})
  s.add('skin', tube([[x, 1.37, z], [x - 0.05, 1.50, z]], 0.032, {n: 6}), {smooth: 70, ...SKIN_YEL})
  addEyes(s, x, 1.24, z, ry, 0.075, 0.055)
}

function buildBackgroundGuests(s) {
  // Two teal-cloaked alien guests further down the arcade row near STAR SKIFF / GOO RUSH
  for (const [gx, gz, hScale] of [
    [-6.65, -1.42, 0.95],
    [-7.45, -1.35, 0.88],
  ]) {
    s.add('cloth', turned([[0.24 * hScale, 0], [0.22 * hScale, 0.45 * hScale], [0.16 * hScale, 0.95 * hScale]], 12), {
      at: [gx, 0.06, gz],
      smooth: 75,
      ...CLOAK_TEAL,
    })
    s.add('brass', ring(0.23 * hScale, 0.015, {n: 14, m: 5}), {at: [gx, 0.14, gz], turn: [PI / 2, 0, 0], smooth: 45, ...GOLD})
    s.add('skin', ball(0.145 * hScale, 1), {at: [gx, 1.12 * hScale, gz], smooth: 75, ...SKIN_TEAL})
    s.add('skin', tube([[gx, 1.24 * hScale, gz], [gx, 1.38 * hScale, gz]], 0.022, {n: 6}), {smooth: 60, ...SKIN_TEAL})
  }
}

export function build() {
  const s = new Set3('cast')
  buildTealHatGuest(s)
  buildSmallMagentaKid(s)
  buildYellowPeeker(s)
  buildBackgroundGuests(s)
  return {group: s.finish(), tick: () => {}}
}
