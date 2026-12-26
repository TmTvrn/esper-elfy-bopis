import {loft, limb, eye, leaf} from 'parts'

const SOOT_DARK = '#2e1e45'
const SOOT_MID = '#4b356b'
const SOOT_TOP = '#684e8e'
const SOOT_TIP = '#8469ab'
const EYE_YELLOW = '#ffeb73'
const LEAF_MAIN = '#86de52'
const LEAF_LIGHT = '#a9eb70'
const LEAF_DARK = '#459136'
const STEM = '#427d32'

export default b => {
  b.at(0, -0.14, 0, 0, () => {
    // 1. Plump slightly uneven soot core (lowest point at y = 0 -> -0.14 world)
    loft(
      b,
      [
        [0.0, 0.14, 0.13, 0.0, 0.0],
        [0.09, 0.24, 0.22, 0.01, -0.01],
        [0.24, 0.27, 0.24, 0.0, 0.01],
        [0.39, 0.23, 0.21, -0.01, 0.0],
        [0.47, 0.12, 0.12, 0.0, 0.0],
      ],
      {n: 8, c: [SOOT_DARK, SOOT_MID, SOOT_MID, SOOT_TOP]},
    )

    // 2. Uneven tufted body made of 17 large leaf-shaped soot locks (compact depth <= 0.58 m)
    const locks = [
      // Crown & brow tufts
      [0, 0.43, -0.08, -0.08, 0.56, -0.2, 0.09, SOOT_TOP],
      [0.08, 0.44, -0.04, 0.22, 0.57, -0.13, 0.085, SOOT_TIP],
      [-0.12, 0.41, 0.02, -0.28, 0.53, 0.04, 0.095, SOOT_MID],
      [0.14, 0.41, 0.06, 0.3, 0.51, 0.11, 0.09, SOOT_TOP],
      [0, 0.45, 0.08, -0.04, 0.58, 0.18, 0.095, SOOT_TIP],
      // Side & cheek shaggy locks
      [-0.22, 0.31, -0.06, -0.36, 0.38, -0.12, 0.095, SOOT_TOP],
      [0.22, 0.3, -0.05, 0.36, 0.37, -0.11, 0.09, SOOT_MID],
      [-0.24, 0.18, 0.02, -0.37, 0.16, 0.04, 0.09, SOOT_DARK],
      [0.24, 0.19, 0.04, 0.36, 0.15, 0.07, 0.09, SOOT_DARK],
      // Rich tufted back locks (designed back, kept within depth limit!)
      [-0.14, 0.34, 0.16, -0.25, 0.44, 0.28, 0.095, SOOT_TOP],
      [0.14, 0.35, 0.16, 0.25, 0.45, 0.27, 0.09, SOOT_TIP],
      [0, 0.28, 0.19, 0.02, 0.35, 0.31, 0.1, SOOT_MID],
      [-0.16, 0.18, 0.17, -0.26, 0.18, 0.29, 0.09, SOOT_DARK],
      [0.16, 0.17, 0.17, 0.26, 0.17, 0.28, 0.09, SOOT_DARK],
      [0, 0.12, 0.18, -0.02, 0.1, 0.29, 0.085, SOOT_DARK],
      // Lower skirt tufts near grass
      [-0.14, 0.09, -0.15, -0.23, 0.04, -0.23, 0.075, SOOT_DARK],
      [0.15, 0.09, -0.14, 0.24, 0.05, -0.22, 0.075, SOOT_DARK],
    ]
    for (const [rx, ry, rz, tx, ty, tz, w, col] of locks) {
      leaf(b, [rx, ry, rz], [tx, ty, tz], w, {c: col, back: SOOT_DARK, sag: 0.34})
    }

    // 3. Two big yellow eyes of noticeably different size — tucked flush on the front
    eye(b, -0.1, 0.25, -0.225, 0.096, {
      iris: EYE_YELLOW,
      rim: SOOT_DARK,
      turn: 0.18,
      look: [0.12, 0.06],
    })
    eye(b, 0.105, 0.27, -0.222, 0.066, {
      iris: EYE_YELLOW,
      rim: SOOT_DARK,
      turn: -0.22,
      look: [-0.08, 0.04],
    })

    // 4. Short expressive arms — left reaching out playfully, right holding the leaf parasol stem
    limb(
      b,
      [
        [-0.22, 0.2, -0.02],
        [-0.33, 0.26, -0.05],
        [-0.39, 0.32, -0.07],
      ],
      [0.044, 0.032, 0.026],
      {n: 4, c: [SOOT_MID, SOOT_TIP]},
    )
    b.ball(0.042, -0.4, 0.33, -0.07, {gem: true, c: SOOT_TIP})

    limb(
      b,
      [
        [0.22, 0.21, -0.02],
        [0.32, 0.28, -0.04],
        [0.34, 0.38, -0.02],
      ],
      [0.044, 0.032, 0.026],
      {n: 4, c: [SOOT_MID, SOOT_TIP]},
    )
    b.ball(0.042, 0.34, 0.39, -0.02, {gem: true, c: SOOT_TIP})

    // 5. Real folded broadleaf held overhead like a parasol!
    limb(
      b,
      [
        [0.35, 0.28, -0.02],
        [0.34, 0.43, -0.01],
        [0.25, 0.58, 0.0],
        [0.12, 0.65, 0.01],
      ],
      [0.018, 0.018, 0.015, 0.014],
      {n: 4, c: STEM},
    )
    // Broad folded leaf canopy arching cleanly over Sootling's head
    leaf(b, [0.16, 0.64, 0.01], [-0.28, 0.66, -0.04], 0.19, {c: LEAF_MAIN, back: LEAF_DARK, sag: 0.52})
    leaf(b, [0.14, 0.64, 0.01], [-0.14, 0.6, 0.21], 0.14, {c: LEAF_LIGHT, back: LEAF_DARK, sag: 0.45})
    leaf(b, [0.14, 0.64, 0.01], [-0.12, 0.61, -0.21], 0.13, {c: LEAF_LIGHT, back: LEAF_DARK, sag: 0.45})
  })
}
