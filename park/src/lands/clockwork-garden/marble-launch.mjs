// The chime post launch of the marble run and the glass phial at its return end.
import {cos, sin} from '../../core/scene-context.mjs'

export function buildMarbleLaunch(kit) {
  const {
    sign,
    aura,
    quad,
    lathe,
    line,
    rod,
    blade,
    gem,
    block,
    hoop,
    face,
    orb,
    bloom,
    CX,
    CZ,
    jewel,
    ring,
    PI,
    BR,
    BR2,
    PLUM2,
    TEAL,
    CORAL,
    Y,
    TAU,
    gold,
    hot,
    ivory,
    wine,
    plus,
    sample,
  } = kit
  const mast = (u, h, v = 0) => [CX + v, h, CZ + u]
  lathe(
    mast(0, 0),
    [
      [0, 0.394],
      [0.07, 0.409, gold],
      [0.105, 0.371, hot],
      [0.16, 0.326, BR2],
      [0.57, 0.212, '#1b8e93'],
      [0.616, 0.255, gold],
      [0.686, 0.242, hot],
      [0.72, 0.107, BR2],
      [2.48, 0.086, gold],
      [2.55, 0.13, hot],
      [2.586, 0, gold],
    ],
    14,
  )
  // Scalloped brass gear-flange foot & corkscrew ratchet collar
  for (let i = 0; i < 14; i++) {
    const a = (i * TAU) / 14
    const r = (s, h) => mast(s * cos(a), h, s * sin(a))
    rod(r(0.33, 0.135), r(0.216, 0.578), 0.014, gold)
    blade(r(0.34, 0.119), r(0.32, 0.289), 0.055, hot, [sin(a), 0, cos(a)])
    gem(r(0.425, 0.055), 0.038, 0.05, 0.038, gold)
  }
  ring(mast(0, 0.96), 0.24, 0.045, hot, 16)
  for (let i = 0; i < 11; i++) block(CX + 0.091, 0.755 + 0.159 * i, CZ, 0.07, 0.06, 0.14, i % 2 ? hot : BR)
  jewel(mast(0, 2.603), 0.117, hot)
  const rack = face([-33.55, 1.74, 39.978])
  rod(mast(0, 1.66), rack(0.1, -0.05), 0.048)
  lathe(rack(0, 0), [[-0.075, 0.31], [-0.042, 0.36, gold], [0, 0.36, hot], [0.024, 0, wine]], 12)
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.131,
      lo = -0.85 + 0.051 * i
    rod(rack(x, -0.06, 0.188), rack(x, -0.29, 0.188), 0.011)
    const t = ['#51cafa', '#bce841', '#ffd334', '#ff535a', '#e86cff'][i]
    lathe(rack(x, lo, 0.188), [[0, 0.046], [0.035, 0.052, hot], [-0.3 - lo, 0.052, t, 1.62], [-0.267 - lo, 0.054, gold]], 7)
    rod(rack(x, lo + 0.055, 0.239), rack(x, -0.327, 0.239), 0.008, t)
    rod(rack(x + 0.018, lo + 0.07, 0.244), rack(x + 0.018, -0.33, 0.244), 0.006, ivory)
    jewel(rack(x, -0.275, 0.188), 0.032, hot)
    jewel(rack(x, lo + 0.02, 0.188), 0.028, gold)
  }
  rod(mast(0, 0.633, 0.12), rack(-0.172, -1.06, 0.32), 0.02)
  line(
    sample(30, t => rack(-0.172 - 0.153 * t + 0.043 * cos(t * TAU * 5), -1.06 + 0.384 * t, 0.32 + 0.04 * sin(t * TAU * 5))),
    0.015,
    hot,
  )
  jewel(rack(-0.335, -0.64, 0.32), 0.101, '#ff433c')
  for (const r of [0.112, 0.17]) hoop((u, v) => rack(0.131 + u, -0.532 + v, 0.257), r, 0.009, ivory)
  block(CX, 0.287, CZ - 0.304, 0.51, 0.145, 0.057, PLUM2)
  sign('One note', CX, Y(0.287), CZ - 0.338, 0.505, 0.13, '#2a1c3c', 0, '#ffdf94')
  for (const r of [0.257, 0.386]) {
    line(
      sample(40, t => mast(r * sin(3 * PI * t), 1 + 1.442 * t, r * cos(3 * PI * t))),
      0.029,
      hot,
      5,
    )
  }
  for (let i = 0; i <= 12; i++)
    rod(mast(0, 1 + 0.12 * i), mast(0.39 * sin((i * PI) / 4), 1 + 0.12 * i, 0.39 * cos((i * PI) / 4)), 0.018, BR2)
  lathe(mast(0, 0.99, 0.31), [[-0.122, 0.033], [-0.047, 0.152, TEAL], [0, 0.158, hot]], 10)
  orb(mast(0, 1.089, 0.31), 0.112, '#25ebdc', ivory)

  // Phial holds the orange gather over a trumpet at the return end.
  {
    const f = (u, h, d = 0) => rack(u, h + 0.03, d)
    for (const s of [-1, 1]) {
      const feet = f(0.137 * s, 0.034, 0.015)
      line([feet, f(0.109 * s, 0.245, -0.042 * s), f(0.017, 0.47, 0)], 0.05, '#67f9e6', 6)
      gem(feet, 0.094, 0.04, 0.087, TEAL)
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 8
      const tip = f(0.384 * cos(a), 0.27 + 0.13 * sin(a), -0.24 * sin(a) - 0.075)
      blade(f(0, 0.862, -0.031), tip, 0.114, i % 2 ? '#a0405b' : '#712746')
      if (i % 2 === 0) rod(f(0.14 * cos(a), 0.83, -0.03), tip, 0.008, gold)
    }
    lathe(
      f(0, 0),
      [
        [0.33, 0.072],
        [0.47, 0.145, TEAL],
        [0.574, 0.104, '#52f6ed'],
        [0.631, 0.123, BR],
        [0.831, 0.155, TEAL],
        [0.898, 0.165, wine],
        [0.94, 0.062, hot],
        [1.09, 0.056, TEAL],
      ],
      9,
    )
    // A single scalloped cloak, with gold binding on the raised folds.
    const cape = (i, t) => {
      const a = (i * PI) / 12
      return f(
        (0.153 + 0.296 * t) * cos(a) - 0.09 * t,
        0.884 - t * (0.56 + 0.055 * cos(i * PI)),
        -0.04 - (0.122 + t * 0.226) * sin(a) - t * 0.044 * cos(i * PI),
      )
    }
    for (let i = 0; i < 12; i++) {
      quad(cape(i, 0), cape(i + 1, 0), cape(i + 1, 1), cape(i, 1), i % 2 ? '#792b48' : '#a54850', 0.54, 0.34, 0.78, 1.04)
      rod(cape(i, 1), cape(i + 1, 1), 0.012, gold)
    }
    orb(f(0, 1.284), 0.301, '#16839b', '#ff463f')
    for (const s of [-1, 1]) {
      gem(f(0.125 * s, 1.24, 0.263), 0.054, 0.079, 0.068, '#132841')
      jewel(f(0.126 * s, 1.265, 0.319), 0.021, ivory)
      const elbow = s === 1 ? f(0.283, 0.754) : f(-0.316, 0.699),
        hand = s === 1 ? f(0.446, 1.081) : f(-0.123, 0.49, 0.115)
      line([f(0.13 * s, 0.818), elbow, hand], 0.039, TEAL, 5)
      jewel(elbow, 0.05, hot)
      jewel(hand, 0.072, '#633963')
    }
    for (let i = 0; i < 3; i++) rod(f(i * 0.044, 0.49, 0.163), f(0.041 + i * 0.044, 0.718, 0.124), 0.021, [gold, CORAL, '#6abaff'][i])
    rod(f(0.091, 1.114, 0.156), f(0.966, 1.075, 0.031), 0.021, hot)
    gem(f(0.978, 1.064, 0.021), 0.082, 0.071, 0.132, '#ff650d')
    // Glowing molten glass drips falling into the trumpet throat
    for (const [dy, r] of [[0.02, 0.034], [-0.065, 0.024], [-0.135, 0.018]])
      jewel(f(0.98, 1.0 + dy, 0.025), r, dy > 0 ? ivory : '#ffaa33')
    const funnel = f(0.985, 0.624)
    bloom(funnel, 0.418, 10)
    orb(f(0.976, 0.945), 0.13, '#ff6a12', hot)
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        r = 0.1 + 0.045 * (i % 3)
      gem(f(0.98 + r * cos(a) * 1.5, 1.12 + 0.055 * i, 0.04 + r * sin(a)), 0.03, 0.055, 0.03, i % 3 ? hot : i % 2 ? ivory : CORAL)
    }
    for (const i of [-1, 0, 1]) gem(f(0.98 + 0.134 * i, 0.969 - 0.042 * i * i), 0.026, 0.06, 0.026, hot)
    aura.halo((u, v) => f(0.98 + u, 1.05 + v, 0.05), 0.36, '#ff8c28', 0.34, 12)
    aura.halo((u, v) => f(0.985 + u, 0.78 + v, 0.08), 0.52, '#ff7426', 0.28, 14)
    rod(mast(0, 2.39), plus(funnel, [0, -0.214, 0]), 0.055)
  }
}
