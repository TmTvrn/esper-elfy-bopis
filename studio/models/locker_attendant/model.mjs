import {loft, limb, eye, hand, shoe} from 'parts'
import {PI, sin, cos, sunlit, shaded} from 'kit'

const SKIN = '#9c8ee8'
const SKIN_LIGHT = '#c9bfff'
const SKIN_DARK = '#6f60bd'
const QUILL_TIP = '#e3dcff'
const GLASSES = '#c8f03e'
const COAT = '#2e2f75'
const COAT_LIGHT = sunlit(COAT, 0.2)
const COAT_DARK = shaded(COAT, 0.28)
const TRIM = '#eb8630'
const PATCH = '#e39642'
const PATCH_DARK = shaded(PATCH, 0.2)
const PANTS = '#262761'
const BOOT = '#e07a30'
const SOLE = '#1b1030'
const GOLD = '#f5c63b'
const COPPER = '#d97a43'
const SILVER = '#9ed6e3'
const INK = '#1b1030'

export default b => {
  // Compact sturdy standing legs in a gentle welcoming stance, boots on y = 0
  // Right leg (+x)
  limb(
    b,
    [
      [0.105, 0.62, 0.0],
      [0.115, 0.36, -0.015],
      [0.11, 0.11, 0.0],
    ],
    [0.078, 0.068, 0.056],
    {n: 7, c: [PANTS, COAT]},
  )
  shoe(b, 0.11, 0, 0.0, {s: 0.88, c: BOOT, sole: SOLE, cuff: TRIM, turn: -0.15})

  // Left leg (-x), stepped slightly forward
  limb(
    b,
    [
      [-0.105, 0.62, 0.0],
      [-0.12, 0.36, -0.035],
      [-0.12, 0.11, -0.03],
    ],
    [0.078, 0.068, 0.056],
    {n: 7, c: [PANTS, COAT]},
  )
  shoe(b, -0.12, 0, -0.03, {s: 0.88, c: BOOT, sole: SOLE, cuff: TRIM, turn: 0.18})

  // Cozy attendant utility coat (rounded pear-tailored silhouette, distinct from crew uniforms!)
  loft(
    b,
    [
      [0.54, 0.225, 0.18, 0.01],
      [0.64, 0.23, 0.185, 0.005],
      [0.8, 0.215, 0.17, 0.0],
      [0.97, 0.2, 0.155, 0.0],
      [1.06, 0.135, 0.12, 0.0],
    ],
    {n: 10, c: [TRIM, COAT_DARK, COAT, COAT_LIGHT]},
  )
  // Coat orange rolled collar + front button placket + 3 brass buttons
  b.lathe(
    [
      [0.105, 0],
      [0.15, 0],
      [0.155, 0.045],
      [0.11, 0.045],
    ],
    0,
    1.03,
    0,
    {n: 8, c: TRIM},
  )
  b.box(0.04, 0.42, 0.024, 0, 0.8, -0.168, {c: COAT_DARK})
  for (let i = 0; i < 3; i++) {
    b.ball(0.017, 0, 0.68 + i * 0.12, -0.182, {c: GOLD, detail: 0})
  }
  // Designed back: coat half-belt strap with 2 buttons + lower coat vent + locker tag
  b.box(0.24, 0.052, 0.028, 0, 0.74, 0.172, {c: TRIM})
  for (const s of [-1, 1]) {
    b.ball(0.016, s * 0.095, 0.74, 0.19, {c: GOLD, detail: 0})
  }
  b.box(0.032, 0.19, 0.022, 0, 0.63, 0.182, {c: COAT_DARK})

  // Short neck
  limb(
    b,
    [
      [0, 1.05, 0.0],
      [0, 1.13, -0.01],
    ],
    [0.072, 0.068],
    {n: 6, c: SKIN_DARK},
  )

  // Alien head: sleek angular-rounded teardrop skull (totally unique outline!)
  loft(
    b,
    [
      [1.1, 0.125, 0.12, -0.01],
      [1.19, 0.19, 0.185, -0.015],
      [1.29, 0.2, 0.195, -0.01],
      [1.38, 0.165, 0.17, 0.0],
      [1.43, 0.1, 0.11, 0.01],
    ],
    {n: 10, c: [SKIN_DARK, SKIN, SKIN, SKIN_LIGHT]},
  )

  // SWEPT CREST OF THREE QUILLS sweeping smoothly backward from crown (ZERO upright rabbit ears!)
  const quills = [
    [0, 1.4, -0.02, 0, 1.47, 0.11, 0, 1.44, 0.24, 0.044, 0.012],
    [-0.075, 1.38, 0.0, -0.14, 1.44, 0.11, -0.18, 1.39, 0.22, 0.036, 0.01],
    [0.075, 1.38, 0.0, 0.14, 1.44, 0.11, 0.18, 1.39, 0.22, 0.036, 0.01],
  ]
  for (const [x0, y0, z0, x1, y1, z1, x2, y2, z2, r0, r2] of quills) {
    limb(
      b,
      [
        [x0, y0, z0],
        [x1, y1, z1],
        [x2, y2, z2],
      ],
      [r0, r0 * 0.88, r2],
      {n: 5, c: [SKIN_DARK, SKIN, QUILL_TIP], flat: 0.65},
    )
  }

  // Warm helpful eyes behind iconic ROUND LIME GLASSES
  for (const s of [-1, 1]) {
    eye(b, s * 0.078, 1.27, -0.188, 0.042, {
      iris: '#fff2b2',
      rim: INK,
      turn: -s * 0.18,
      look: [0, 0.05],
    })
    b.ring(0.064, 0.012, s * 0.078, 1.27, -0.215, {n: 10, m: 5, c: GLASSES, ry: -s * 0.12})
    b.box(0.014, 0.014, 0.19, s * 0.15, 1.275, -0.12, {c: GLASSES, ry: -s * 0.18})
  }
  b.box(0.042, 0.014, 0.014, 0, 1.275, -0.218, {c: GLASSES})

  // Friendly warm smile
  b.bar(
    [
      [-0.048, 1.185, -0.192],
      [0, 1.17, -0.202],
      [0.048, 1.185, -0.192],
    ],
    0.01,
    {n: 4, c: INK},
  )

  // Left arm (-x): bent warmly forward with ONE OPEN HAND (welcoming gesture) + PATCHED ELBOW!
  limb(
    b,
    [
      [-0.2, 0.96, 0.0],
      [-0.28, 0.82, 0.01],
      [-0.24, 0.78, -0.14],
      [-0.2, 0.8, -0.23],
    ],
    [0.055, 0.05, 0.046, 0.038],
    {n: 6, c: [COAT, COAT_LIGHT, TRIM]},
  )
  b.ball(0.052, -0.295, 0.815, 0.025, {c: PATCH, detail: 0, s: [0.85, 1.28, 0.95], rx: 0.4})
  hand(b, -0.195, 0.8, -0.24, -1, {
    s: 0.82,
    c: SKIN,
    tip: SKIN_LIGHT,
    curl: 0.12,
    rx: -1.45,
    rz: 0.18,
  })

  // Right arm (+x): holding up a RING OF KEYS + PATCHED ELBOW!
  limb(
    b,
    [
      [0.2, 0.96, 0.0],
      [0.28, 0.82, 0.01],
      [0.25, 0.83, -0.14],
      [0.21, 0.88, -0.22],
    ],
    [0.055, 0.05, 0.046, 0.038],
    {n: 6, c: [COAT, COAT_LIGHT, TRIM]},
  )
  b.ball(0.052, 0.295, 0.815, 0.025, {c: PATCH, detail: 0, s: [0.85, 1.28, 0.95], rx: 0.4})
  hand(b, 0.205, 0.885, -0.23, 1, {
    s: 0.8,
    c: SKIN,
    tip: SKIN_LIGHT,
    curl: 0.72,
    rx: -1.6,
    rz: -0.25,
  })

  // RING OF KEYS hanging clearly from the right hand (+x)!
  b.at(0.205, 0.83, -0.265, 0.25, () => {
    b.ring(0.042, 0.008, 0, 0, 0, {n: 8, m: 5, c: GOLD})
    const keys = [
      [-0.022, -0.075, -0.006, 0.22, GOLD],
      [0.0, -0.088, 0.0, 0.0, SILVER],
      [0.024, -0.072, 0.006, -0.24, COPPER],
    ]
    for (const [kx, ky, kz, krz, kc] of keys) {
      b.at(kx, ky, kz, 0, () => {
        b.box(0.012, 0.075, 0.008, 0, 0, 0, {c: kc, rz: krz})
        b.box(0.026, 0.016, 0.008, 0.012, -0.028, 0, {c: kc, rz: krz})
      })
    }
  })
}
