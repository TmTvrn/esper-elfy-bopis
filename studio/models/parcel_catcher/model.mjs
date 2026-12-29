import {loft, limb, eye, carton} from 'parts'
import {PI, tau, sin, cos, mix, sunlit, shaded} from 'kit'

const TEAL = '#248983'
const TEAL_DARK = '#195e61'
const TEAL_LIGHT = '#3eb0a5'
const RIB_MINT = '#9be3ca'
const RIB_PINK = '#eb95ac'
const PETAL_OUT = '#d45a84'
const PETAL_IN = '#f5a3be'
const SUCKER = '#f5a8ba'
const MOUTH = '#261433'
const WOOD = '#a86b3a'
const WOOD_DARK = '#704222'
const WOOD_LIGHT = '#c9884c'
const STRAP = '#eb8434'
const LABEL = '#f7eedc'
const SOIL = '#2a2238'

// Build one gracefully curved, tapered catcher arm with flat oval suckers along its underside
function catcherArm(b, pts, radii, suckerColor) {
  limb(b, pts, radii, {n: 6, c: [TEAL_DARK, TEAL, TEAL, TEAL_LIGHT]})
  // Flat oval suckers positioned along the outer/under curve of the arm
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]
    const r = radii[i] * 0.82
    b.cyl(r, r * 0.34, p[0], p[1] - radii[i] * 0.85, p[2], {
      r2: r * 0.88,
      n: 6,
      s: [1.22, 1, 0.86],
      c: suckerColor,
    })
  }
}

export default b => {
  // 1. Slatted wooden crate standing cleanly on y = 0
  const cw = 1.24
  const ch = 0.44
  const cd = 0.92
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      b.chamfer(0.11, ch, 0.11, sx * (cw / 2 - 0.055), ch / 2, sz * (cd / 2 - 0.055), {r: 0.012, c: WOOD_DARK})
    }
  }
  b.box(cw - 0.08, 0.06, cd - 0.08, 0, 0.07, 0, {c: WOOD_DARK})
  b.box(cw - 0.14, 0.24, cd - 0.14, 0, 0.22, 0, {c: SOIL})

  for (const sy of [0.14, 0.33]) {
    for (const sz of [-1, 1]) {
      b.box(cw, 0.13, 0.045, 0, sy, sz * (cd / 2 - 0.02), {c: sy > 0.2 ? WOOD : shaded(WOOD, 0.12)})
    }
    for (const sx of [-1, 1]) {
      b.box(0.045, 0.13, cd - 0.06, sx * (cw / 2 - 0.02), sy, 0, {c: sy > 0.2 ? WOOD : shaded(WOOD, 0.12)})
    }
  }

  // Diagonal wooden wedge / brace across the top-left of the crate
  b.chamfer(0.76, 0.07, 0.14, -0.26, ch + 0.02, -0.18, {r: 0.01, ry: 0.32, rz: -0.08, c: WOOD_LIGHT})

  // Orange cargo strap wrapping over the right side of the crate
  b.box(0.085, ch + 0.04, 0.06, 0.32, ch / 2 + 0.01, -cd / 2 - 0.01, {c: STRAP})
  b.box(0.085, ch + 0.04, 0.06, 0.32, ch / 2 + 0.01, cd / 2 + 0.01, {c: STRAP})
  b.box(0.085, 0.05, cd + 0.04, 0.32, ch + 0.02, 0, {c: STRAP})

  // Shipping label with pink triangle on front (-z) of crate
  const lf = -cd / 2 - 0.026
  b.box(0.28, 0.18, 0.012, -0.26, 0.21, lf, {c: LABEL})
  b.tri([-0.32, 0.16, lf - 0.008], [-0.2, 0.16, lf - 0.008], [-0.26, 0.26, lf - 0.008], {c: PETAL_OUT})

  // Small dark root tendrils peeking under the crate on the floor
  for (const [sx, sz, tx, tz] of [
    [-0.55, -0.35, -0.82, -0.48],
    [0.54, -0.34, 0.8, -0.45],
    [-0.52, 0.36, -0.78, 0.5],
    [0.52, 0.36, 0.78, 0.48],
  ]) {
    limb(
      b,
      [
        [sx, 0.08, sz],
        [(sx + tx) * 0.5, 0.03, (sz + tz) * 0.5],
        [tx, 0.018, tz],
      ],
      [0.026, 0.02, 0.012],
      {n: 5, c: SOIL},
    )
  }

  // 2. Ribbed bulbous teal body rising from the crate
  const bodyRows = [
    [0.24, 0.4, 0.37, 0, 0],
    [0.48, 0.54, 0.5, 0, 0],
    [0.82, 0.59, 0.55, 0, 0],
    [1.14, 0.52, 0.49, 0, 0],
    [1.38, 0.35, 0.34, 0, 0],
    [1.48, 0.31, 0.3, 0, 0],
  ]
  loft(b, bodyRows, {n: 12, c: [TEAL_DARK, TEAL_DARK, TEAL, TEAL, TEAL_LIGHT]})

  // 8 sleek vertical ribs hugging the body surface
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * tau) / 8
    const sx = sin(a)
    const cz = -cos(a)
    const rCol = i % 2 === 0 ? RIB_MINT : RIB_PINK
    limb(
      b,
      [
        [sx * 0.44, 0.34, cz * 0.41],
        [sx * 0.585, 0.82, cz * 0.545],
        [sx * 0.515, 1.16, cz * 0.485],
        [sx * 0.34, 1.44, cz * 0.33],
      ],
      [0.024, 0.03, 0.028, 0.022],
      {n: 5, c: rCol},
    )
  }

  // Collar ring & crown of fleshy coral-pink petals at top
  b.ring(0.31, 0.052, 0, 1.45, 0, {rx: PI / 2, n: 12, m: 5, c: TEAL_LIGHT})
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    b.at(0, 1.46, 0, a, () => {
      b.slab(
        [
          [-0.09, 0],
          [0.09, 0],
          [0.11, 0.16],
          [0, 0.34],
          [-0.11, 0.16],
        ],
        0.045,
        0,
        0,
        -0.28,
        {rx: -0.34, c: i % 2 === 0 ? PETAL_OUT : PETAL_IN},
      )
    })
  }
  b.ball(0.17, 0, 1.54, 0, {s: [1, 0.7, 1], detail: 0, c: '#ffc966', glow: true})

  // 3. Expressive face on the front (-z) of the ribbed body: big curious eye + cheerful mouth
  // Recessed socket collar behind the eye
  b.ball(0.24, 0, 1.06, -0.46, {s: [1.18, 0.96, 0.55], detail: 1, c: TEAL_DARK})
  eye(b, 0, 1.06, -0.57, 0.19, {
    white: true,
    iris: '#ffbe42',
    lid: TEAL_LIGHT,
    shut: 0.24,
    look: [0, 0.06],
  })
  // Cheerful wide smiling mouth with plump coral lip rim
  limb(
    b,
    [
      [-0.24, 0.74, -0.47],
      [-0.12, 0.67, -0.55],
      [0, 0.65, -0.57],
      [0.12, 0.67, -0.55],
      [0.24, 0.74, -0.47],
    ],
    [0.036, 0.046, 0.05, 0.046, 0.036],
    {n: 5, c: PETAL_OUT},
  )
  limb(
    b,
    [
      [-0.2, 0.73, -0.5],
      [0, 0.67, -0.58],
      [0.2, 0.73, -0.5],
    ],
    [0.024, 0.034, 0.024],
    {n: 5, c: MOUTH},
  )

  // 4. Six gracefully curving, tapered arms with wide negative space, curled tips & flat oval suckers — each with a parcel
  // Arm 1: Upper-left front — swoops wide left then up around crimson parcel
  catcherArm(
    b,
    [
      [-0.36, 0.56, -0.24],
      [-0.72, 0.6, -0.36],
      [-0.98, 0.88, -0.38],
      [-0.98, 1.32, -0.34],
      [-0.86, 1.56, -0.32],
      [-0.64, 1.58, -0.42],
    ],
    [0.135, 0.105, 0.082, 0.066, 0.052, 0.038],
    SUCKER,
  )
  carton(b, -0.78, 1.5, -0.28, 0.34, 0.32, 0.32, {c: '#d94c6a', tape: '#f7e9d7', turn: 0.28})

  // Arm 2: Upper-right front — swoops wide right then up around warm kraft-amber parcel
  catcherArm(
    b,
    [
      [0.36, 0.58, -0.24],
      [0.72, 0.64, -0.38],
      [0.96, 0.94, -0.42],
      [0.94, 1.34, -0.4],
      [0.78, 1.54, -0.38],
      [0.54, 1.5, -0.48],
    ],
    [0.135, 0.105, 0.082, 0.066, 0.052, 0.038],
    SUCKER,
  )
  carton(b, 0.7, 1.42, -0.34, 0.36, 0.36, 0.34, {c: '#d48d46', tape: '#fff2d6', turn: -0.22})

  // Arm 3: Upper-right back — tall graceful arch holding violet-purple parcel
  catcherArm(
    b,
    [
      [0.34, 0.6, 0.28],
      [0.7, 0.72, 0.48],
      [0.96, 1.06, 0.52],
      [0.94, 1.46, 0.48],
      [0.76, 1.66, 0.42],
      [0.52, 1.64, 0.28],
    ],
    [0.13, 0.1, 0.078, 0.064, 0.05, 0.038],
    SUCKER,
  )
  carton(b, 0.72, 1.56, 0.44, 0.36, 0.36, 0.34, {c: '#6347a8', tape: '#ffd166', turn: 0.35})

  // Arm 4: Upper-left back — graceful arch holding sea-blue parcel
  catcherArm(
    b,
    [
      [-0.34, 0.58, 0.28],
      [-0.72, 0.68, 0.5],
      [-0.96, 1.0, 0.56],
      [-0.92, 1.34, 0.54],
      [-0.74, 1.5, 0.48],
      [-0.52, 1.46, 0.34],
    ],
    [0.13, 0.1, 0.078, 0.064, 0.05, 0.038],
    SUCKER,
  )
  carton(b, -0.72, 1.4, 0.5, 0.34, 0.3, 0.32, {c: '#2e7ba8', tape: '#f7d97e', turn: -0.3})

  // Arm 5: Wide sweeping left arm — big airy curl out to -1.28 m cradling a small coral parcel
  catcherArm(
    b,
    [
      [-0.42, 0.48, 0.02],
      [-0.84, 0.5, 0.08],
      [-1.18, 0.68, 0.04],
      [-1.3, 1.0, -0.04],
      [-1.24, 1.24, -0.08],
      [-1.08, 1.26, -0.06],
      [-1.04, 1.1, -0.02],
    ],
    [0.125, 0.095, 0.074, 0.058, 0.046, 0.038, 0.03],
    SUCKER,
  )
  carton(b, -1.14, 1.04, -0.04, 0.22, 0.2, 0.22, {c: '#eb7a44', tape: '#fff0d6', turn: 0.45})

  // Arm 6: Wide sweeping right arm — big airy curl out to +1.28 m cradling a small mint-gold parcel
  catcherArm(
    b,
    [
      [0.42, 0.48, 0.04],
      [0.84, 0.52, 0.1],
      [1.18, 0.7, 0.06],
      [1.3, 1.02, -0.02],
      [1.24, 1.26, -0.06],
      [1.08, 1.28, -0.04],
      [1.04, 1.12, 0.0],
    ],
    [0.125, 0.095, 0.074, 0.058, 0.046, 0.038, 0.03],
    SUCKER,
  )
  carton(b, 1.14, 1.06, -0.02, 0.22, 0.2, 0.22, {c: '#4fa87a', tape: '#ffe074', turn: -0.4})
}
