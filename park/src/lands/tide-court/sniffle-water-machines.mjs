// The bubble columns, lever, screw-driven workers, buttons, splash crown, gauge and pier visitors of the Sniffle cabinet.
import {cos, sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

export function buildSniffleWaterMachines({
  mist,
  blue,
  aqua,
  sides,
  seeThrough,
  pipe,
  bead,
  white,
  brass,
  spin,
  copper,
  gold,
  sun,
  cream,
  cherry,
  dapple,
  face,
  box,
  berry,
  sparkle,
  brown,
  plum,
  shell,
  pink,
  ink,
  arc,
  pi,
  useBatch,
  guest,
  disc,
  violet,
  drop,
}) {
  // Twin flanking glass bubble-tube columns: brass caps, swirling aqua water gradients, rising pearl bubbles & return hoses.
  const hose = [mist, blue, 0x056b9d, 0x0954a0, aqua, 0x5efded]
  for (const s of sides) {
    const x = 0.975 * s,
      z = 0.093
    const path = (
      s < 0
        ? [
            [1.712, 0.824, -0.15],
            [1.48, 0.824, -0.15],
            [1.39, 0.873, -0.15],
            [1.35, 1.04, -0.15],
            [1.34, 1.47, -0.12],
            [1.29, 1.616, -0.1],
            [1.2, 1.695, -0.07],
            [0.782, 1.695, -0.07],
          ]
        : [
            [1.12, 0.788, -0.233],
            [1.136, 1.012, -0.233],
            [1.237, 1.174, -0.212],
            [1.341, 1.26, -0.175],
            [1.4, 1.401, -0.122],
            [1.354, 1.57, -0.07],
            [1.224, 1.695, -0.07],
            [0.782, 1.695, -0.07],
          ]
    ).map(([u, y, z]) => [s * u, y, z])
    seeThrough(() => pipe(path, 0.074, mist, 7))
    pipe(path, 0.047, hose, 6)
    for (let bi = 1; bi < path.length - 1; bi++) {
      const [a, y, d] = path[bi]
      bead(a, y + 0.008, d + 0.048, 0.017, 0.021, 0.016, mist, white, 6)
      bead(a - s * 0.026, y - 0.018, d + 0.045, 0.011, 0.013, 0.011, aqua, mist, 5)
    }
    pipe(
      [[x, 2.505, z], [x, 2.605, z], [s * 0.914, 2.652, z], [s * 0.832, 2.652, z], [s * 0.761, 2.556, z], [s * 0.761, 2.176, z]],
      0.03,
      brass,
    )
    for (const h of [1.306, 1.706, 2.1])
      pipe([[s * 0.74, h, 0.035], [x, h, 0.08]], 0.054, brass)
    for (const [y, r] of [[1.167, 0.134], [1.463, 0.172], [1.595, 0.064], [1.792, 0.182], [2.482, 0.184]]) {
      spin(x, y, z, [[-0.042, 0.8 * r, 0.8 * r, copper], [-0.022, r, r, gold], [0.019, r, r, sun], [0.032, 0.82 * r, 0.82 * r, copper]], 10)
    }
    // Ornate stepped brass cap & dome finial crowning each glass bubble tube.
    spin(x, 2.505, z, [[0, 0.165, 0.165, gold], [0.028, 0.138, 0.138, sun], [0.054, 0.082, 0.082, copper], [0.075, 0.046, 0.046, gold]], 10)
    for (let r = 0; r < 6; r++) {
      const a = (tau * r) / 6
      bead(x + 0.155 * cos(a), 2.486, z + 0.155 * sin(a), 0.013, 0.013, 0.013, sun, cream, 5)
    }
    // Tapered brass funnel + miniature pressure gauge dial on the waist spigot.
    spin(x, 0, z, [[1.606, 0.038, 0.038, copper], [1.699, 0.064, 0.064, sun], [1.78, 0.154, 0.154, gold]], 10)
    bead(x, 1.695, z + 0.082, 0.042, 0.042, 0.018, copper, gold, 8)
    bead(x, 1.695, z + 0.096, 0.031, 0.031, 0.008, cream, white, 8)
    pipe([[x, 1.695, z + 0.104], [x + s * 0.02, 1.712, z + 0.104]], 0.004, cherry, 4)
    seeThrough(() =>
      spin(
        x,
        0,
        z,
        [
          [1.176, 0.11, 0.11, mist],
          [1.455, 0.152, 0.152, aqua],
          [1.481, 0, 0, aqua],
          [1.8, 0.152, 0.152, mist],
          [2.48, 0.152, 0.152, mist],
        ],
        10,
      ),
    )
    for (const [a, b] of [[1.218, 1.419], [1.831, 2.45]]) {
      pipe([[x - 0.094, a, z + 0.088], [x - 0.105, b, z + 0.104]], 0.009, white, 4)
      dapple(() =>
        face(
          [[x - 0.112, a, z + 0.106], [x - 0.076, a, z + 0.128], [x - 0.084, b, z + 0.128], [x - 0.118, b, z + 0.106]],
          [aqua, white, mist, aqua],
        ),
      )
      for (let j = 0; j < (a > 1.4 ? 8 : 3); j++)
        box(x + 0.063, a + 0.06 + j * 0.068, z + 0.142, j % 2 ? 0.081 : 0.049, 0.011, 0.008, cream)
    }
    // Lower catch-cup swirling aqua water gradient & rising pearl bubbles.
    spin(x, 0, z, [[1.182, 0.088, 0.088, 0x0e62a8], [1.26, 0.106, 0.106, blue], [1.345, 0.12, 0.12, aqua], [1.372, 0, 0, mist]], 10)
    pipe([[x, 1.599, z], [x, 1.339, z]], 0.023, hose)
    for (let j = 0; j < 8; j++) {
      const a = j * 2.35 + s,
        h = 1.22 + (j / 8) * 0.21
      bead(
        x + 0.078 * cos(a),
        h,
        z + 0.078 * sin(a),
        0.015 + 0.007 * (j % 3),
        0.018 + 0.007 * (j % 3),
        0.015 + 0.007 * (j % 3),
        j % 2 ? mist : aqua,
        white,
        6,
      )
    }
    // Upper bubble-tube swirling aqua-to-turquoise gradient, helical swirl ribbon, rising pearl bubbles & jewel float.
    const y = s < 0 ? 2.215 : 1.975
    spin(
      x,
      0,
      z,
      [
        [1.814, 0.128, 0.128, 0x0c5c9e],
        [1.814 + (y - 1.85) * 0.55, 0.128, 0.128, 0x19b8d8],
        [y - 0.05, 0.128, 0.128, 0x5bf7ee],
        [y - 0.036, 0, 0, mist],
      ],
      10,
    )
    const helix = Array.from({length: 13}, (_, k) => {
      const t = k / 12,
        a = t * tau * 1.45 * s + 0.4
      return [x + 0.108 * cos(a), 1.84 + t * (y - 1.88), z + 0.108 * sin(a)]
    })
    seeThrough(() => pipe(helix, 0.016, [aqua, mist, 0x64f2ff, white], 5))
    for (let b = 0; b < 10; b++) {
      const a = b * 1.95 * s + 0.6,
        by = 1.85 + b * 0.056
      const br = 0.012 + 0.008 * (b % 3)
      bead(x + 0.086 * cos(a), by, z + 0.086 * sin(a), br, br * 1.12, br, b % 3 ? mist : 0x7cfcff, white, 6)
    }
    bead(x, y, z, 0.128, 0.132, 0.128, s < 0 ? berry : 0xee671e, s < 0 ? 0xff5ac4 : sun, 8)
    sparkle(x - 0.067, y + 0.05, z + 0.124, 0.044, white)
  }
  // Counterweighted lever above the valve box in the gap to the left.
  box(-1.036, 0.235, 0.058, 0.462, 0.423, 0.468, brown, berry)
  box(-1.036, 0.443, 0.056, 0.494, 0.038, 0.476, gold, sun)
  box(-1.036, 0.23, 0.299, 0.386, 0.333, 0.025, plum, cherry)
  shell(-1.036, 0.121, 0.325, 0.21, 0xe5a8ef)
  const lever = [-0.877, 1.016, 0.227]
  pipe([[-0.922, 0.465, 0.195], lever], 0.024, brass)
  bead(...lever, 0.06, 0.063, 0.06, cherry, pink, 8)
  // Two screw-driven workers. The round one leans over the existing mango ring.
  for (const right of [false, true]) {
    const x = right ? 1.085 : -1.116,
      y = right ? 0.849 : 0.464,
      z = right ? -0.126 : 0.129
    const skin = right ? 0xffa722 : 0xf4515c,
      hi = right ? 0xffef54 : 0xff9493
    for (let k = -1; k <= 1; k++) {
      const u = x + k * 0.073,
        d = z + (k ? 0.011 : -0.052)
      bead(u, y + 0.021, d, 0.04, 0.023, 0.039, copper, gold)
      pipe(
        Array.from({length: 12}, (_, i) => [u + 0.022 * cos(i * 1.6), y + 0.025 + i * 0.011, d + 0.022 * sin(i * 1.6)]),
        0.009,
        brass,
        4,
      )
    }
    spin(x, y, z, [
      [0.114, 0.143, 0.114, berry],
      [0.141, 0.15, 0.118, hi],
      [0.159, 0.127, 0.106, skin],
      [0.31, 0.078, 0.078, hi, 0.037],
      [0.326, 0, 0, hi, 0.037],
    ])
    const hx = x + 0.058,
      hy = y + 0.348
    bead(hx, hy, z, 0.133, 0.13, 0.132, skin, hi, 8)
    if (!right)
      spin(hx, hy, z, [[0.03, 0.151, 0.144, skin], [0.108, 0.112, 0.113, hi, -0.036], [0.199, 0, 0, pink, -0.192]], 7)
    bead(hx + 0.053, hy, z + 0.09, 0.091, 0.076, 0.061, ink, plum)
    for (const s of sides) {
      bead(hx + 0.055 + s * 0.036, hy + 0.01, z + 0.145, 0.013, 0.023, 0.009, gold, sun)
      const tip = [hx + (right ? s * 0.065 : -0.128), hy + (right ? 0.179 : 0.202), z + s * 0.049]
      pipe([[hx, hy + 0.08, z], tip], 0.01, brass)
      bead(...tip, 0.022, 0.024, 0.022, gold, sun)
      const hand = right ? [1.266 + s * 0.029, 0.887, -0.135 + s * 0.033] : [-0.882, 0.946 + s * 0.034, 0.218 + s * 0.018]
      pipe([[hx, y + 0.259, z + s * 0.08], [x + 0.113, y + (right ? 0.137 : 0.328), z + s * 0.127], hand], 0.031, skin)
      bead(...hand, 0.042, 0.039, 0.037, hi, cream)
      pipe(arc(x - 0.175, y + 0.251 + s * 0.04, z, 0.039, 0.039, 0, tau, 7), 0.01, brass, 4)
    }
    pipe([[x - 0.06, y + 0.25, z], [x - 0.142, y + 0.25, z]], 0.013, brass)
  }
  // The three original inflatable buttons seat over the new plungers with gleaming brass collars.
  for (const [x, c] of [[1.29, 0xffad18], [1.64, 0x227be8], [1.99, 0xc64ef6]]) {
    spin(
      x,
      0,
      -0.169,
      [
        [0.806, 0.106, 0.106, copper],
        [0.818, 0.102, 0.102, gold],
        [0.825, 0.088, 0.088, ink],
        [0.854, 0.089, 0.089, c],
        [0.874, 0, 0, cream],
      ],
      10,
    )
  }
  // Crown splash arcing up from the pressed yellow button toward the umbrella canopy.
  for (let j = 0; j < 9; j++) {
    const a = (tau * j) / 9,
      t = 0.22 + 0.12 * sin(j * 2.48) + (j % 3 === 0 ? 0.11 : 0)
    const tip = [1.32 + 0.19 * cos(a), 0.885 + t, -0.149 + 0.125 * sin(a)]
    pipe([[1.303, 0.862, -0.156], [1.327 + 0.095 * cos(a), 0.925, -0.149 + 0.085 * sin(a)], tip], 0.013, hose, 4)
    bead(...tip, 0.017, 0.03, 0.018, aqua, mist)
    if (j % 2 === 0) sparkle(tip[0], tip[1] + 0.04, tip[2] + 0.02, 0.024, white)
  }
  const route = arc(2.074, 0.897, -0.342, 0.339, 0.343, 0.04, 2.95, 13)
  pipe(route, 0.024, hose, 5)
  seeThrough(() => pipe(route, 0.044, mist, 6))
  bead(...route[3], 0.04, 0.041, 0.039, gold, sun)
  // Rainbow pressure gauge with gilded brass outer bezel arch and bold red-zone needle.
  pipe(arc(1.77, 0.883, -0.296, 0.246, 0.246, 0.16, 2.96, 12), 0.016, brass)
  for (let j = 0; j < 7; j++) {
    const a = 0.22 + 0.386 * j
    const at = (a, r) => [1.77 + cos(a) * r, 0.883 + sin(a) * r, -0.303]
    face(
      [at(a, 0.151), at(a + 0.367, 0.151), at(a + 0.367, 0.233), at(a, 0.233)],
      [ink, ink, [cherry, pink, gold, sun, 0xceff54, 0x76ec96, aqua][j], white],
    )
  }
  pipe([[1.77, 0.875, -0.288], [1.958, 1.018, -0.288]], 0.014, cherry)
  bead(1.77, 0.889, -0.28, 0.038, 0.038, 0.029, gold, sun)
  box(1.75, 0.716, 0.193, 1.657, 0.029, 0.023, copper, sun)
  box(1.75, 0.741, 0.178, 1.665, 0.025, 0.033, 0x433b95, 0x897cff)
  box(1.75, 0.692, 0.195, 1.64, 0.014, 0.014, 0x64df2c, 0xb8ff4a)
  // Recessed art either side of the Puddlepuff legend, behind the knee space, plus corner brass rosettes.
  for (const s of sides) {
    box(1.75 + s * 0.784, 0.336, 0.079, 0.052, 0.67, 0.024, 0x162058, 0x4261c3)
    shell(1.75 + s * 0.782, 0.472, 0.098, 0.088, pink)
    bead(1.75 + s * 0.79, 0.722, 0.206, 0.028, 0.028, 0.018, gold, sun, 6)
    pipe(arc(1.75 + s * 0.71, 0.66, 0.194, 0.046, 0.032, 0, pi, 6), 0.009, brass)
  }
  // Caregiver & distant sunlit-pier park visitors belong to people0.
  useBatch(guest)
  const ux = 2.532,
    uz = 0.314
  disc(ux, 0.009, uz, 0.174, 0.151, 0x1c1739, 0x2b585d)
  for (const s of sides) {
    const x = ux + s * 0.074,
      z = uz + s * 0.056
    spin(
      x,
      0,
      z,
      [
        [0.028, 0.056, 0.068, 0x201541],
        [0.104, 0.056, 0.072, 0x4443af],
        [0.327, 0.066, 0.071, 0x333789],
        [0.336, 0.072, 0.072, 0x9b9de6],
        [0.345, 0.06, 0.067, ink],
        [0.43, 0.054, 0.056, cherry],
        [0.617, 0.078, 0.081, 0xc55049],
      ],
      8,
    )
    bead(x - 0.031, 0.064, z + 0.029, 0.093, 0.061, 0.078, 0x292060, 0x6660d0)
    pipe([[x - 0.042, 0.11, z + 0.052], [x - 0.046, 0.29, z + 0.052]], 0.008, 0x95b8ff, 4)
  }
  spin(
    ux,
    0,
    uz,
    [
      [0.492, 0.169, 0.146, 0x203f59],
      [0.527, 0.185, 0.157, 0x87dbbd],
      [0.57, 0.176, 0.15, 0xd2ffc1],
      [0.966, 0.117, 0.114, 0x45bfad],
      [1.147, 0.149, 0.133, 0x95eec2, -0.034],
      [1.21, 0.061, 0.07, cream, -0.056],
      [1.351, 0.053, 0.047, cherry, -0.091],
    ],
    10,
  )
  for (const s of sides) {
    face(
      [[ux - 0.077, 1.04, uz + 0.125], [ux - 0.077 + s * 0.09, 1.185, uz + 0.096], [ux - 0.079, 1.228, uz + 0.069]],
      [0x278f93, cream, sun],
    )
  }
  const grip = [2.23, 1.047, 0.302]
  pipe([[2.393, 1.142, 0.293], [2.333, 0.963, 0.293], grip], 0.055, 0x75d7ac, 7)
  pipe([[2.621, 1.127, 0.359], [2.656, 0.935, 0.439], [2.427, 1.008, 0.454]], 0.067, 0x75d7ac, 7)
  for (const [x, y, z] of [[2.325, 0.982, 0.299], [2.527, 0.98, 0.45]]) {
    bead(x, y, z, 0.079, 0.074, 0.071, 0x6ea384, cream)
  }
  // Folded towel with two woven stripes over the nearer wrist.
  spin(2.484, 0, 0.477, [
    [0.656, 0.087, 0.053, cream],
    [0.681, 0.087, 0.053, violet],
    [0.698, 0.084, 0.052, cream],
    [0.72, 0.083, 0.049, violet],
    [0.742, 0.084, 0.05, cream],
    [0.953, 0.067, 0.041, 0xffdfac],
    [1.06, 0.071, 0.051, cream],
    [1.074, 0, 0, sun],
  ])
  bead(2.385, 1.026, 0.448, 0.065, 0.068, 0.046, cherry, 0xff815d)
  const hx = 2.374,
    hy = 1.402
  for (let j = -2; j <= 2; j++) {
    const a = 0.524 * j + 0.46,
      r = 0.354 - 0.029 * Math.abs(j)
    const point = (u, v, w) => [hx + u * cos(a) + v * sin(a), hy - u * sin(a) + v * cos(a), uz + w]
    const outline = [[0, 0], [-0.102, r * 0.629], [-0.09, r * 0.89], [-0.041, r], [0.048, r], [0.095, r * 0.876], [0.107, r * 0.643]]
    for (let i = 0; i < outline.length; i++) {
      const p = point(...outline[i], 0),
        q = point(...outline[(i + 1) % outline.length], 0)
      face([p, q, point(0, r * 0.69, 0.086)], [0xffa276, 0xff7452, i < 3 ? 0xffc49c : 0xf75248])
      face([p, q, point(0, r * 0.66, -0.079)], [pink, berry, cherry])
    }
  }
  bead(hx, hy, uz, 0.161, 0.174, 0.135, berry, 0xff6b4b, 9)
  bead(hx - 0.062, hy - 0.019, uz + 0.081, 0.127, 0.118, 0.096, ink, 0x3d142e, 9)
  for (const s of sides) bead(hx - 0.106 + s * 0.047, hy - 0.029 - s * 0.012, uz + 0.165 + s * 0.016, 0.023, 0.04, 0.017, gold, sun)
  // Brass crook actually passes through the mitt, up to a glowing pleated citrus-yellow canopy.
  const cap = [1.553, 1.793, -0.003]
  pipe(
    [
      [2.213, 0.917, 0.311],
      [2.249, 0.884, 0.317],
      [2.308, 0.892, 0.339],
      [2.328, 0.932, 0.342],
      grip,
      [2.043, 1.445, 0.143],
      [1.925, 1.626, 0.058],
      cap,
    ],
    0.014,
    brass,
  )
  bead(...grip, 0.058, 0.066, 0.054, cherry, 0xff765b)
  for (let j = -1; j <= 1; j++) bead(2.204, 1.048 + j * 0.026, 0.343, 0.039, 0.018, 0.016, berry, 0xff7954)
  const canopy = (a, r, h) => [cap[0] + r * cos(a), cap[1] + h + r * 0.222 * cos(a), cap[2] + r * sin(a)]
  for (let i = 0; i < 10; i++) {
    const a = (tau * i) / 10,
      b = (tau * (i + 1)) / 10
    const p = canopy(a, 0.468, -0.245),
      q = canopy(b, 0.468, -0.245),
      v = canopy((a + b) / 2, 0.454, -0.196)
    const u = canopy(a, 0.305, -0.093),
      w = canopy(b, 0.305, -0.093)
    face([cap, u, w], [cream, i % 2 ? 0xffcc22 : 0xffe43a, sun])
    face([u, p, v], [sun, 0xf49c24, gold])
    face([u, w, v], [cream, 0xfff266, 0xffc214])
    face([w, v, q], [sun, gold, 0xec8b18])
    pipe([cap, u, p, v, q], 0.006, cream, 4)
    if (i % 2 === 0) {
      drop(p[0], p[1] - 0.067, p[2], 0.024)
      drop(p[0], p[1] - 0.16 - (i % 4) * 0.04, p[2], 0.016, aqua, white)
    }
  }
  // Splash droplets bouncing off the top of the yellow umbrella canopy.
  for (const [dx, dy, dz] of [[-0.14, 0.04, 0.12], [-0.02, 0.08, 0.18], [0.11, 0.05, 0.09], [-0.22, -0.03, 0.04]]) {
    bead(cap[0] + dx, cap[1] + dy, cap[2] + dz, 0.016, 0.024, 0.016, aqua, white, 5)
  }
  bead(...cap, 0.045, 0.055, 0.043, gold, sun)
  // Miniature colorful alien park visitors strolling along the distant sunlit lagoon pier.
  for (const [px, coat, head, h] of [
    [-3.68, 0xff6b96, 0x7ce6ff, 0.175],
    [-3.42, 0x64d6ff, 0xffdf6c, 0.15],
    [-2.82, 0xffc842, 0xc898ff, 0.165],
    [-1.58, 0x8df096, 0xff9ec4, 0.16],
    [-1.08, 0xb484ff, 0xffee88, 0.17],
    [1.06, 0xff825e, 0x8af6ff, 0.165],
    [1.96, 0x5ec8ff, 0xff96c8, 0.155],
  ]) {
    const py = 1.655,
      pz = -0.256
    spin(px, py, pz, [[0, 0.028, 0.018, ink], [0.045, 0.034, 0.022, coat], [0.105, 0.024, 0.018, coat], [0.115, 0, 0, cream]], 6)
    bead(px, py + h * 0.76, pz, 0.029, 0.031, 0.02, head, white, 6)
    pipe([[px, py + h * 0.92, pz], [px + 0.014, py + h * 1.12, pz]], 0.004, gold, 4)
  }
  return {hose}
}
