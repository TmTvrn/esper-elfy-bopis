import {loft, limb, eye, leaf} from 'parts'
import {PI, sunlit} from 'kit'

const HULL_TOP = '#8fe0cc'
const HULL_MID = '#58b3a4'
const HULL_KEEL = '#347a75'
const DECK_TOP = '#7ec754'
const DECK_RIM = '#539e46'
const DECK_UNDER = '#38703b'
const FIN_CORAL = '#f0796e'
const FIN_EDGE = '#c44d4d'
const TAIL_PINK = '#f39ab0'
const BLOSSOM = '#f7c2d2'
const MOUTH_LIP = '#eb7b78'
const MOUTH_IN = '#2d1838'

export default b => {
  b.at(0, -0.22, 0, 0, () => {
    // 1. Hull-shaped body: boat-like fore-to-aft (-z prow, +z stern), lowest point at y = 0 (-0.22 world)
    loft(
      b,
      [
        [0.0, 0.28, 0.42, 0.02],
        [0.14, 0.48, 0.62, -0.02],
        [0.34, 0.54, 0.68, -0.04],
        [0.52, 0.46, 0.58, -0.02],
      ],
      {n: 8, c: [HULL_KEEL, HULL_MID, HULL_TOP], top: false},
    )

    // Puckered coral prow-mouth at the front (-z)
    b.ball(0.095, 0, 0.28, -0.66, {s: [1.15, 0.85, 0.72], detail: 0, c: MOUTH_LIP})
    b.ball(0.05, 0, 0.28, -0.71, {s: [1.0, 0.65, 0.5], gem: true, c: MOUTH_IN})

    // 2. Leaf deck overhanging the hull like a lily-pad canopy
    loft(
      b,
      [
        [0.48, 0.5, 0.58, -0.02],
        [0.55, 0.68, 0.74, -0.02],
        [0.65, 0.54, 0.6, -0.01],
        [0.71, 0.2, 0.24, 0.0],
      ],
      {n: 8, c: [DECK_UNDER, DECK_RIM, DECK_TOP], foot: false},
    )
    // Leaf deck midrib vein ridge
    limb(
      b,
      [
        [0, 0.6, -0.68],
        [0, 0.72, -0.06],
        [0, 0.59, 0.66],
      ],
      [0.03, 0.044, 0.03],
      {n: 4, c: sunlit(DECK_TOP, 0.16)},
    )
    // Crown blossom petals on top of the leaf deck
    for (const [tx, ty, tz, col] of [
      [-0.16, 0.92, -0.05, BLOSSOM],
      [0.0, 0.96, 0.08, TAIL_PINK],
      [0.16, 0.91, -0.03, BLOSSOM],
    ]) {
      leaf(b, [0, 0.7, 0.02], [tx, ty, tz], 0.065, {c: col, sag: 0.2})
    }

    // 3. Eye stalks with thick flared roots and expressive hooded lids
    for (const s of [-1, 1]) {
      const sx = s * 0.24
      limb(
        b,
        [
          [sx * 0.9, 0.44, -0.44],
          [sx * 1.02, 0.67, -0.47],
          [sx * 1.08, 0.87, -0.45],
        ],
        [0.095, 0.064, 0.054],
        {n: 4, c: [HULL_KEEL, HULL_MID]},
      )
      // Eye globe flush behind the eye() disc
      b.ball(0.132, sx * 1.1, 0.9, -0.45, {detail: 0, c: '#f6eedb'})
      eye(b, sx * 1.1, 0.9, -0.535, 0.112, {
        white: true,
        iris: '#2a5a6e',
        lid: DECK_RIM,
        shut: 0.34,
        turn: -s * 0.18,
        look: [0, 0.05],
      })
    }

    // 4. Symmetrical side paddle fins with sculpted leading-edge rim
    for (const s of [-1, 1]) {
      b.at(s * 0.45, 0.24, 0.06, s > 0 ? 0 : PI, () => {
        b.slab(
          [
            [0, -0.055],
            [0.39, -0.09],
            [0.42, 0.04],
            [0, 0.055],
          ],
          0.04,
          0,
          0,
          0,
          {rx: PI / 2 - 0.15, c: FIN_CORAL},
        )
      })
      limb(
        b,
        [
          [s * 0.45, 0.25, -0.02],
          [s * 0.87, 0.22, 0.03],
        ],
        [0.04, 0.022],
        {n: 4, c: FIN_EDGE},
      )
    }

    // 5. Curled tail as a boat rudder at the stern (+z)
    limb(
      b,
      [
        [0, 0.28, 0.56],
        [0, 0.36, 0.88],
        [0, 0.68, 0.92],
        [0, 0.74, 0.76],
      ],
      [0.088, 0.06, 0.042, 0.028],
      {n: 4, c: [HULL_MID, TAIL_PINK, FIN_CORAL]},
    )
    b.slab(
      [
        [-0.04, -0.14],
        [0.34, -0.2],
        [0.4, 0.14],
        [-0.04, 0.14],
      ],
      0.036,
      0,
      0.39,
      0.72,
      {ry: PI / 2, c: TAIL_PINK},
    )
  })
}
