import {loft, limb, eye, hand, shoe} from 'parts'
import {sunlit, shaded} from 'kit'

const SKIN = '#ad6fd9'
const SKIN_LIGHT = sunlit(SKIN, 0.24)
const SKIN_DARK = shaded(SKIN, 0.22)
const TUNIC = '#167d75'
const TUNIC_DARK = shaded(TUNIC, 0.24)
const TUNIC_LIGHT = sunlit(TUNIC, 0.18)
const APRON = '#f6ecd7'
const APRON_SHADE = shaded(APRON, 0.14)
const APRON_TRIM = '#e88b35'
const COLLAR = '#f29230'
const COLLAR_TOP = '#ffc95c'
const LEAF_A = '#58c948'
const LEAF_B = '#82e657'
const LEAF_DARK = '#328c3b'
const WOOD = '#b8763e'
const WOOD_DARK = shaded(WOOD, 0.22)
const SHOE_C = '#255c63'
const SOLE = '#1b1030'
const INK = '#1b1030'

export default b => {
  // Seated lower body & round belly (seat height y ~ 0.48)
  loft(
    b,
    [
      [0.46, 0.2, 0.19, 0.08],
      [0.55, 0.255, 0.235, 0.05],
      [0.69, 0.272, 0.252, 0.02],
      [0.85, 0.24, 0.21, 0.03],
      [0.98, 0.195, 0.165, 0.05],
      [1.06, 0.13, 0.12, 0.06],
    ],
    {n: 10, c: [TUNIC_DARK, TUNIC, TUNIC, TUNIC_LIGHT, TUNIC]},
  )

  // Cook's apron: sculpted front belly skirt & bib (cleanly outside belly, no z-fighting)
  loft(
    b,
    [
      [0.51, 0.21, 0.09, -0.145],
      [0.61, 0.248, 0.105, -0.17],
      [0.73, 0.252, 0.1, -0.172],
      [0.83, 0.21, 0.08, -0.158],
    ],
    {n: 8, c: [APRON_SHADE, APRON, APRON]},
  )
  // Apron upper bib + pocket + trim
  b.box(0.22, 0.19, 0.048, 0, 0.91, -0.168, {c: APRON, rx: -0.18})
  b.box(0.18, 0.11, 0.036, 0, 0.67, -0.262, {c: APRON_TRIM, rx: 0.12})
  b.box(0.19, 0.022, 0.04, 0, 0.725, -0.26, {c: COLLAR_TOP, rx: 0.12})

  // Apron waist tie band around torso
  b.lathe(
    [
      [0.248, 0],
      [0.278, 0],
      [0.278, 0.038],
      [0.248, 0.038],
    ],
    0,
    0.75,
    0.02,
    {n: 8, c: APRON_TRIM, s: [0.98, 1, 0.94]},
  )
  // Designed back: bow knot + loops + trailing ties + crossed back straps
  b.ball(0.034, 0, 0.77, 0.268, {c: APRON_TRIM, detail: 0})
  for (const s of [-1, 1]) {
    b.box(0.088, 0.05, 0.03, s * 0.066, 0.78, 0.28, {c: APRON, ry: s * 0.28, rz: s * 0.16})
    limb(
      b,
      [
        [s * 0.02, 0.75, 0.27],
        [s * 0.055, 0.65, 0.285],
        [s * 0.072, 0.55, 0.275],
      ],
      [0.018, 0.02, 0.012],
      {n: 4, c: APRON, flat: 0.4},
    )
    limb(
      b,
      [
        [s * 0.095, 1.01, 0.145],
        [0, 0.89, 0.235],
        [-s * 0.11, 0.77, 0.245],
      ],
      [0.016, 0.016, 0.016],
      {n: 4, c: APRON_SHADE, flat: 0.4},
    )
  }

  // Thick warm orange-gold collar capelet over shoulders
  loft(
    b,
    [
      [0.98, 0.27, 0.235, 0.03],
      [1.04, 0.28, 0.24, 0.03],
      [1.1, 0.205, 0.18, 0.04],
      [1.14, 0.13, 0.12, 0.045],
    ],
    {n: 8, c: [COLLAR, COLLAR, COLLAR_TOP]},
  )

  // Seated legs (rounded thighs, bent knees, shins, integrated white sock cuffs & soft shoes on y = 0)
  for (const s of [-1, 1]) {
    const xHip = s * 0.12
    const xKnee = s * 0.145
    const xAnkle = s * 0.135
    limb(
      b,
      [
        [xHip, 0.54, 0.04],
        [xKnee, 0.52, -0.24],
        [xAnkle, 0.43, -0.31],
        [xAnkle, 0.15, -0.31],
        [xAnkle, 0.1, -0.31],
      ],
      [0.088, 0.072, 0.064, 0.056, 0.054],
      {n: 6, c: [TUNIC_DARK, TUNIC, TUNIC_DARK, APRON]},
    )
    shoe(b, xAnkle, 0, -0.31, {s: 0.95, c: SHOE_C, sole: SOLE, cuff: TUNIC_LIGHT, turn: -s * 0.14})
  }

  // Short neck
  limb(
    b,
    [
      [0, 1.1, 0.045],
      [0, 1.19, 0.035],
    ],
    [0.095, 0.088],
    {n: 6, c: SKIN_DARK},
  )

  // Violet head: plump alien gourd/bulb silhouette, wide cheeks
  loft(
    b,
    [
      [1.16, 0.15, 0.14, 0.03],
      [1.24, 0.235, 0.215, 0.01],
      [1.34, 0.265, 0.235, 0.0],
      [1.45, 0.245, 0.22, 0.01],
      [1.53, 0.17, 0.16, 0.02],
      [1.57, 0.08, 0.08, 0.03],
    ],
    {n: 10, c: [SKIN_DARK, SKIN, SKIN, SKIN_LIGHT, SKIN_LIGHT]},
  )

  // Small alien cheek/ear buds on sides of head
  for (const s of [-1, 1]) {
    limb(
      b,
      [
        [s * 0.24, 1.34, 0.04],
        [s * 0.3, 1.36, 0.08],
        [s * 0.285, 1.31, 0.13],
      ],
      [0.036, 0.03, 0.018],
      {n: 5, c: [SKIN_DARK, SKIN_LIGHT], flat: 0.65},
    )
  }

  // Expressive warm face (wider-set eyes with gentle lids)
  for (const s of [-1, 1]) {
    eye(b, s * 0.125, 1.34, -0.195, 0.054, {
      iris: '#ffd45a',
      rim: INK,
      turn: -s * 0.36,
      look: [0, 0.08],
      lid: SKIN_DARK,
      shut: 0.15,
    })
    b.ball(0.034, s * 0.17, 1.265, -0.17, {c: '#e87fa8', detail: 0, s: [1.15, 0.65, 0.5]})
  }
  // Happy curved smile
  b.bar(
    [
      [-0.07, 1.265, -0.22],
      [-0.025, 1.24, -0.232],
      [0.025, 1.24, -0.232],
      [0.07, 1.265, -0.22],
    ],
    0.012,
    {n: 4, c: INK},
  )

  // Green calyx crown rooted solidly in top of head
  loft(
    b,
    [
      [1.54, 0.09, 0.09, 0.03],
      [1.6, 0.062, 0.062, 0.04],
      [1.64, 0.038, 0.038, 0.05],
    ],
    {n: 6, c: [LEAF_DARK, LEAF_A]},
  )

  // Three long sweeping leaves growing from the crown
  limb(
    b,
    [
      [0, 1.6, 0.04],
      [0, 1.74, 0.07],
      [0, 1.86, 0.17],
      [0, 1.91, 0.31],
    ],
    [0.03, 0.068, 0.058, 0.012],
    {n: 5, c: [LEAF_DARK, LEAF_A, LEAF_B], flat: 0.24},
  )
  for (const s of [-1, 1]) {
    limb(
      b,
      [
        [s * 0.02, 1.59, 0.04],
        [s * 0.1, 1.72, 0.09],
        [s * 0.19, 1.82, 0.19],
        [s * 0.25, 1.84, 0.32],
      ],
      [0.026, 0.06, 0.05, 0.01],
      {n: 5, c: [LEAF_DARK, LEAF_A, LEAF_B], flat: 0.22},
    )
  }

  // Left arm (-x): upper sleeve + rolled cuff + violet forearm + spoon
  limb(
    b,
    [
      [-0.21, 0.96, 0.03],
      [-0.3, 0.85, -0.05],
      [-0.325, 0.825, -0.09],
      [-0.34, 0.84, -0.125],
    ],
    [0.065, 0.058, 0.072, 0.068],
    {n: 6, c: [TUNIC, TUNIC_LIGHT, APRON]},
  )
  limb(
    b,
    [
      [-0.335, 0.835, -0.115],
      [-0.355, 0.95, -0.22],
      [-0.315, 1.08, -0.28],
    ],
    [0.046, 0.04, 0.036],
    {n: 6, c: [SKIN_DARK, SKIN]},
  )
  hand(b, -0.315, 1.09, -0.28, -1, {s: 0.88, c: SKIN, tip: SKIN_LIGHT, curl: 0.78, rx: -2.2, rz: 0.25})

  // Wooden tasting spoon held in left hand
  b.at(-0.315, 1.13, -0.31, 0.18, () => {
    limb(
      b,
      [
        [0, -0.14, 0.02],
        [0, 0.02, 0],
        [0, 0.18, -0.02],
      ],
      [0.013, 0.016, 0.015],
      {n: 5, c: [WOOD_DARK, WOOD]},
    )
    loft(
      b,
      [
        [0.17, 0.02, 0.016, -0.02],
        [0.23, 0.055, 0.032, -0.025],
        [0.29, 0.056, 0.03, -0.028],
        [0.32, 0.028, 0.018, -0.028],
      ],
      {n: 6, c: [WOOD, sunlit(WOOD, 0.15)]},
    )
  })

  // Right arm (+x): rolled sleeve + relaxed forearm & hand
  limb(
    b,
    [
      [0.21, 0.96, 0.03],
      [0.3, 0.85, -0.05],
      [0.32, 0.82, -0.095],
      [0.315, 0.805, -0.135],
    ],
    [0.065, 0.058, 0.072, 0.068],
    {n: 6, c: [TUNIC, TUNIC_LIGHT, APRON]},
  )
  limb(
    b,
    [
      [0.315, 0.81, -0.125],
      [0.29, 0.77, -0.24],
      [0.22, 0.79, -0.33],
    ],
    [0.046, 0.04, 0.036],
    {n: 6, c: [SKIN_DARK, SKIN]},
  )
  hand(b, 0.21, 0.79, -0.34, 1, {s: 0.88, c: SKIN, tip: SKIN_LIGHT, curl: 0.4, rx: -1.45, rz: -0.3})
}
