import {loft, limb, eye, hand, shoe, cuff} from 'parts'
import {PI, sin, cos, sunlit, shaded} from 'kit'

const SKIN = '#4cb2eb'
const SKIN_LIGHT = sunlit(SKIN, 0.26)
const SKIN_DARK = shaded(SKIN, 0.24)
const GILL_TIP = '#a8f0ff'
const GILL_INNER = '#f28ca8'

const NAVY = '#2c2a6b'
const NAVY_LIGHT = sunlit(NAVY, 0.22)
const NAVY_DARK = shaded(NAVY, 0.28)
const GOLD = '#f2b832'
const GOLD_LIGHT = '#ffe07d'
const GOLD_DARK = shaded(GOLD, 0.25)
const BOOT = '#1d1b47'
const SOLE = '#14102b'
const MUG = '#e8683a'
const MUG_RIM = '#f7ebd2'
const COFFEE = '#3d2218'
const INK = '#1b1030'

export default b => {
  // Relaxed contrapposto legs — weight on +x leg, -x leg casually bent/stepped out
  // Weight-bearing right leg (+x): hip shifted slightly +x, straighter support
  limb(
    b,
    [
      [0.12, 0.88, 0.02],
      [0.115, 0.5, 0.0],
      [0.11, 0.13, 0.01],
    ],
    [0.088, 0.072, 0.058],
    {n: 7, c: [NAVY_DARK, NAVY]},
  )
  shoe(b, 0.11, 0, 0.01, {s: 0.96, c: BOOT, sole: SOLE, cuff: GOLD, turn: -0.14})

  // Relaxed left leg (-x): knee softly bent forward, foot stepped slightly out & forward
  limb(
    b,
    [
      [-0.08, 0.85, 0.02],
      [-0.145, 0.49, -0.07],
      [-0.165, 0.13, -0.04],
    ],
    [0.084, 0.07, 0.056],
    {n: 7, c: [NAVY_DARK, NAVY]},
  )
  shoe(b, -0.165, 0, -0.04, {s: 0.96, c: BOOT, sole: SOLE, cuff: GOLD, turn: 0.28})

  // Torso with gentle contrapposto hip shift (+x at hips, balanced back at shoulders)
  loft(
    b,
    [
      [0.82, 0.205, 0.155, 0.02, 0.035],
      [0.95, 0.21, 0.16, 0.015, 0.03],
      [1.1, 0.195, 0.15, 0.01, 0.01],
      [1.26, 0.225, 0.165, 0.0, -0.01],
      [1.38, 0.195, 0.145, 0.0, -0.015],
      [1.44, 0.11, 0.1, 0.01, -0.015],
    ],
    {n: 10, c: [GOLD_DARK, GOLD, NAVY_DARK, NAVY, NAVY_LIGHT]},
  )

  // Gold belt + front buckle + jacket back vent & radio pouch
  b.lathe(
    [
      [0.19, 0],
      [0.218, 0],
      [0.218, 0.048],
      [0.19, 0.048],
    ],
    0.02,
    1.01,
    0.012,
    {n: 10, c: GOLD, s: [1.0, 1, 0.8]},
  )
  b.box(0.068, 0.058, 0.028, 0.02, 1.034, -0.155, {c: GOLD_LIGHT})
  // Back jacket vent + belt clip radio pouch (designed back!)
  b.box(0.036, 0.26, 0.022, 0.0, 1.2, 0.165, {c: NAVY_DARK})
  b.box(0.095, 0.11, 0.055, 0.11, 1.0, 0.175, {c: NAVY_DARK, ry: 0.2})
  b.box(0.08, 0.025, 0.06, 0.11, 1.04, 0.178, {c: GOLD, ry: 0.2})
  b.cyl(0.008, 0.1, 0.14, 1.1, 0.18, {n: 5, c: INK})

  // Gold V-collar chevron on chest & shoulder epaulettes
  for (const s of [-1, 1]) {
    b.box(0.028, 0.15, 0.02, -0.01 + s * 0.048, 1.29, -0.162, {c: GOLD, rz: -s * 0.4})
    b.box(0.095, 0.025, 0.068, -0.01 + s * 0.17, 1.385, 0.0, {c: GOLD, rz: -s * 0.14})
  }

  // Sculpted left hip pocket flap (-x) where the left hand tucks in
  b.box(0.048, 0.11, 0.115, -0.195, 0.94, -0.02, {c: NAVY_LIGHT, rz: 0.15})
  b.box(0.052, 0.022, 0.12, -0.198, 0.995, -0.02, {c: GOLD, rz: 0.15})

  // Left arm (-x): casually bent at elbow, wrist & hand tucked into the side pocket!
  limb(
    b,
    [
      [-0.21, 1.33, 0.0],
      [-0.295, 1.14, 0.02],
      [-0.245, 0.99, -0.015],
      [-0.19, 0.93, -0.02],
    ],
    [0.056, 0.048, 0.042, 0.036],
    {n: 6, c: [NAVY, NAVY_LIGHT, NAVY_DARK]},
  )
  // Small peek of blue thumb hooking the pocket rim
  b.ball(0.022, -0.215, 0.975, -0.048, {c: SKIN_LIGHT, detail: 0, s: [0.85, 1.1, 0.9]})

  // Neck
  limb(
    b,
    [
      [-0.015, 1.42, 0.01],
      [-0.015, 1.5, 0.0],
    ],
    [0.074, 0.068],
    {n: 6, c: SKIN_DARK},
  )

  // Alien head: smooth rounded pear-amphibian head, slightly wider at cheeks
  loft(
    b,
    [
      [1.48, 0.14, 0.135, 0.0, -0.015],
      [1.56, 0.215, 0.195, -0.01, -0.015],
      [1.66, 0.22, 0.2, -0.01, -0.015],
      [1.75, 0.19, 0.18, 0.0, -0.015],
      [1.81, 0.135, 0.135, 0.01, -0.015],
    ],
    {n: 10, c: [SKIN_DARK, SKIN, SKIN, SKIN_LIGHT]},
  )

  // Layered gill frills fanning gracefully out from BOTH cheeks!
  for (const s of [-1, 1]) {
    const frills = [
      [1.56, 0.02, 0.12, -0.03, 0.07],
      [1.62, 0.01, 0.145, 0.01, 0.08],
      [1.68, 0.02, 0.125, 0.045, 0.075],
    ]
    for (const [y0, z0, dx, dy, dz] of frills) {
      limb(
        b,
        [
          [-0.015 + s * 0.19, y0, z0],
          [-0.015 + s * (0.19 + dx * 0.6), y0 + dy * 0.6, z0 + dz * 0.5],
          [-0.015 + s * (0.19 + dx), y0 + dy, z0 + dz],
        ],
        [0.03, 0.036, 0.012],
        {n: 5, c: [GILL_INNER, SKIN_LIGHT, GILL_TIP], flat: 0.35},
      )
    }
  }

  // Peaked crew cap perched slightly jauntily
  b.at(-0.015, 1.77, 0.005, 0, () => {
    loft(
      b,
      [
        [0, 0.185, 0.185, 0],
        [0.035, 0.192, 0.192, 0],
        [0.09, 0.225, 0.23, 0.012],
        [0.13, 0.19, 0.198, 0.012],
      ],
      {n: 8, c: [GOLD, NAVY, NAVY_LIGHT]},
    )
    b.box(0.28, 0.02, 0.165, 0, 0.014, -0.185, {c: NAVY_DARK, rx: 0.18})
    b.box(0.038, 0.038, 0.018, 0, 0.065, -0.205, {c: GOLD_LIGHT, rz: 0.78})
  })

  // Attentive listening eyes (soft, relaxed gaze sideways toward speaker)
  for (const s of [-1, 1]) {
    eye(b, -0.015 + s * 0.102, 1.66, -0.192, 0.05, {
      iris: '#b5ecff',
      rim: INK,
      turn: -s * 0.3,
      look: [-0.32, 0.04],
      lid: SKIN_DARK,
      shut: 0.28,
    })
  }
  // Small sipping mouth right behind the mug rim
  b.ball(0.018, -0.005, 1.565, -0.205, {c: INK, detail: 0, s: [1.1, 0.8, 0.5]})

  // Right arm (+x): raised comfortably to bring the mug to the mouth, with gold sleeve cuff
  limb(
    b,
    [
      [0.2, 1.33, 0.0],
      [0.275, 1.15, -0.08],
      [0.21, 1.33, -0.205],
      [0.14, 1.44, -0.245],
      [0.1, 1.5, -0.265],
    ],
    [0.056, 0.048, 0.045, 0.048, 0.036],
    {n: 6, c: [NAVY, NAVY_LIGHT, GOLD, SKIN]},
  )
  hand(b, 0.095, 1.505, -0.27, 1, {
    s: 0.78,
    c: SKIN,
    tip: SKIN_LIGHT,
    curl: 0.78,
    rx: -1.85,
    rz: 0.38,
  })

  // Warm break-room ceramic mug with cream stripe, tilted gently up toward mouth
  b.at(0.015, 1.515, -0.28, 0.15, () => {
    b.lathe(
      [
        [0, 0],
        [0.05, 0],
        [0.056, 0.045],
        [0.058, 0.085],
        [0.06, 0.118],
        [0.048, 0.118],
        [0.044, 0.095],
        [0, 0.095],
      ],
      0,
      -0.045,
      0,
      {n: 8, c: [MUG, MUG_RIM, MUG, COFFEE], rx: -0.34},
    )
    b.ring(0.036, 0.011, 0.06, 0.018, 0.0, {n: 8, m: 5, c: MUG, rx: -0.34})
  })
}
