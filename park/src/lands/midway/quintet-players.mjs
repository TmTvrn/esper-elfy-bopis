// The five brass and enamel automatons of the Clockwork Quintet, each with its instrument.
import {cos, sin} from '../../core/scene-context.mjs'
import {mixPoints, addScaled} from '../../core/points.mjs'

export function buildMaestro(kit) {
  const {
    TAN,
    PINK,
    YEL,
    TEAL,
    CREAM,
    gold,
    sun,
    ink,
    bronze,
    ox,
    rose,
    white,
    berry,
    jade,
    lemon,
    Y,
    Z,
    sides,
    unit,
    quad,
    spin,
    bar,
    path,
    gem,
    star,
    halo,
    lamp,
    shell,
    jewel,
    key,
    dais,
    limb,
    grip,
    PI,
    tau,
  } = kit
  // Maestro. A pleated cape fans away from a ribbed concertina waist.
  {
    const U = 0.1,
      v = 2.85,
      P = (x, y, z = 0) => [U + x, y, v + z]
    dais(U, v, 0.75, 0.226)
    halo(P(0, 0.014), 1.15, TAN, Y, 0.26)
    halo(P(0, 0.03), 2.3, PINK, Y, 0.34)
    spin(
      P(0, 0.226),
      Y,
      [
        [0, 0.435, ink],
        [0.04, 0.418, bronze],
        [0.066, 0.412, sun],
        [0.1, 0.372, gold],
        [0.422, 0.214, bronze],
        [0.449, 0.242, gold],
        [0.48, 0.228, sun],
        [0.49, 0.168, ink],
        [0.724, 0.162, ink],
      ],
      16,
    )
    for (let i = 0; i < 14; i++) {
      const a = (i * tau) / 14
      gem(P(0.37 * cos(a), 0.343, 0.37 * sin(a)), 0.024, bronze, sun)
      bar(P(0.36 * cos(a), 0.27, 0.36 * sin(a)), P(0.225 * cos(a), 0.63, 0.225 * sin(a)), 0.012, bronze, 0.014, sun, 4)
      bar(P(0.157 * cos(a), 0.704, 0.157 * sin(a)), P(0.173 * cos(a), 0.965, 0.173 * sin(a)), 0.018, bronze, 0.02, sun, 4)
    }
    for (const s of sides) {
      for (let i = 0; i < 7; i++) {
        const tail = (j, t) => {
          const a = j * 0.36
          return P(
            s * (0.24 + (0.24 + 0.11 * cos(a)) * t) * cos(a * 0.86),
            1.43 - (0.55 + 0.29 * sin(0.5 + a)) * t,
            0.055 - 0.24 * sin(a) - t * 0.25 + (j % 2) * 0.052,
          )
        }
        quad(tail(i, 0), tail(i + 1, 0), tail(i + 1, 1), tail(i, 1), i % 2 ? rose : berry, i % 2 ? berry : ox)
        quad(tail(i, 0.94), tail(i + 1, 0.94), tail(i + 1, 1), tail(i, 1), bronze, sun)
      }
      path([P(s * 0.237, 1.42, 0.065), P(s * 0.402, 1.2, -0.05), P(s * 0.585, 0.745, -0.19)], 0.019, gold)
      path([P(s * 0.27, 1.34, 0.02), P(s * 0.36, 1.18, -0.06), P(s * 0.32, 1.06, -0.11), P(s * 0.45, 0.9, -0.14)], 0.012, sun)
    }
    spin(
      P(0, 0),
      Y,
      [
        [0.898, 0.205, bronze],
        [0.946, 0.212, sun],
        [1.046, 0.315, bronze],
        [1.223, 0.332, gold],
        [1.393, 0.244, '#ffce48'],
        [1.452, 0.142, sun],
        [1.463, 0.182, bronze],
        [1.541, 0.158, ink],
      ],
      13,
    )
    for (let i = 0; i < 8; i++) {
      const a = ((i - 0.5) * PI) / 7 - PI / 2
      if (Math.abs(a) < 1.25) gem(P(0.328 * sin(a), 1.21, 0.328 * cos(a)), 0.02, bronze, sun)
    }
    key(P(0, 1.184, -0.29), -1, 0.112)
    jewel(P(0, 1.205, 0.322), 0.162, rose)
    halo(P(0, 1.205, 0.39), 0.285, PINK)
    for (const s of sides) {
      for (let i = 0; i < 6; i++) {
        const x = 0.185 + 0.046 * i
        const a = P(s * x, 1.468, 0.062),
          b = P(s * (x + 0.062 + 0.016 * i), 1.238 + 0.024 * i, 0.218 - 0.026 * i)
        bar(a, b, 0.039, jade, 0.053, TEAL, 5, true)
        gem(b, 0.054, CREAM, white, 0.076, 0.036)
      }
      shell(P(s * 0.315, 1.458, 0.023), 0.198, 0.065, 0.17, gold, s * 0.25)
      shell(P(s * 0.317, 1.484, 0.024), 0.182, 0.05, 0.162, rose, s * 0.25)
    }
    star(P(0, 1.448, 0.212), 0.094, gold, sun)
    const rise = P(0.788, 1.825, 0.24)
    limb(P(0.32, 1.41), P(0.595, 1.54, 0.117), rise, rose, gold, 0.059)
    const tip = P(1.205, 2.305, 0.395)
    bar(mixPoints(rise, tip, -0.28), tip, 0.024, white, 0.011, sun)
    grip(rise, ink, 0.092)
    star(tip, 0.198, YEL, lemon, -0.18)
    halo(addScaled(tip, Z, -0.1), 0.3, TAN, Z, 0.3)

    const palm = P(-0.745, 1.635, 0.405)
    limb(P(-0.31, 1.407), P(-0.538, 1.488, 0.208), palm, rose, gold, 0.06)
    shell(palm, 0.13, 0.065, 0.095, CREAM, -0.36)
    for (let i = 0; i < 4; i++) {
      const a = addScaled(palm, [-0.072 + 0.048 * i, 0.018, 0.038 * i - 0.055])
      const b = addScaled(a, [-0.11 + i * 0.024, 0.052 + i * 0.018, 0.04])
      const d = addScaled(b, [0.008 + i * 0.022, 0.072, -0.024])
      bar(a, b, 0.031, gold, 0.029, white)
      bar(b, d, 0.029, white, 0.022, CREAM, 5, true)
      gem(b, 0.032, bronze, sun)
    }
    bar(addScaled(palm, [0.07, 0.01, 0.05]), addScaled(palm, [0.15, 0.08, 0.09]), 0.028, gold, 0.022, CREAM, 5, true)
    // Expressive glowing magenta cyclops head with brass collar, brow visor & ringmaster hat.
    shell(P(0, 1.702, 0.015), 0.294, 0.225, 0.252, ink)
    spin(P(0, 1.56, 0.03), Y, [[0, 0.19, bronze], [0.03, 0.22, gold], [0.055, 0.205, sun]], 12)
    spin(
      P(0, 1.692, 0.186),
      Z,
      [[-0.028, 0.222, bronze], [0.07, 0.232, gold], [0.082, 0.214, sun], [0.084, 0.18, ink], [0.094, 0.152, berry]],
      16,
    )
    gem(P(0, 1.692, 0.29), 0.165, '#e30c75', '#ff9ee8', 0.156, 0.068, 12)
    gem(P(0.044, 1.73, 0.352), 0.038, white)
    gem(P(-0.042, 1.65, 0.346), 0.02, sun)
    halo(P(0, 1.682, 0.355), 0.27, PINK, Z, 0.42)
    for (const s of sides) jewel(P(s * 0.236, 1.676, 0.118), 0.064, TAN)
    const brim = P(0, 1.842, 0.038),
      tilt = [-0.244, 1, -0.08]
    spin(
      brim,
      tilt,
      [[-0.028, 0.352, bronze], [0, 0.372, sun], [0.032, 0.36, gold], [0.046, 0.304, berry], [0.375, 0.058, rose], [0.408, 0.042, gold]],
      14,
    )
    for (const i of [-1, 0, 1])
      bar(P(i * 0.21, 1.88 + i * 0.05, 0.286 - 0.082 * Math.abs(i)), addScaled(brim, unit(tilt), 0.398), 0.017, gold, 0.008, sun, 4)
    star(P(-0.025, 2.008, 0.216), 0.122, gold, sun, 0.22)
    lamp(addScaled(brim, unit(tilt), 0.424), 0.088, PINK)
  }
}

export function buildPulseGardenPlayer(kit) {
  const {
    PINK,
    YEL,
    AQUA,
    VIO,
    CORAL,
    TURQ,
    TEAL,
    CREAM,
    gold,
    sun,
    ink,
    bronze,
    white,
    berry,
    jade,
    mint,
    navy,
    X,
    Y,
    Z,
    sides,
    plane,
    spin,
    bar,
    path,
    gem,
    star,
    halo,
    lamp,
    shell,
    shadowDisc,
    grin,
    brow,
    limb,
    grip,
    strike,
    optic,
    player,
    tau,
  } = kit
  // Pulse Garden. Faceted cyan crystal core wrapped in a true 3D helical spring, ten wired arcs, and a smiling jade keeper.
  {
    const p = [-2.92, 0, 1.84],
      P = plane(p)
    shadowDisc(p, 0.98, 0.94, 0.009, 16)
    halo(addScaled(p, Y, 0.015), 1.15, TURQ, Y, 0.26)
    spin(
      p,
      Y,
      [
        [0.012, 0.81, ink],
        [0.043, 0.818, gold],
        [0.057, 0.735, navy],
        [0.065, 0.435, jade],
        [0.204, 0.312, TEAL],
        [0.245, 0.176, jade],
        [0.284, 0.156, gold],
        [0.3, 0.096, mint],
        [1.816, 0.074, TURQ],
        [1.858, 0.108, mint],
      ],
      14,
    )
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8 - 0.08,
        q = P(0.699 * cos(a), 0.035, 0.699 * sin(a))
      shadowDisc(q, 0.2, 0.19, 0.01, 10)
      bar(P(0.36 * cos(a), 0.05, 0.36 * sin(a)), addScaled(q, Y, 0.025), 0.016, bronze, 0.016, gold, 4)
      spin(q, Y, [[0, 0.166, ink], [0.041, 0.165, gold], [0.061, 0.146, sun], [0.065, 0.13, berry], [0.089, 0.116, i ? CORAL : white]], 10)
      halo(addScaled(q, Y, 0.099), 0.23, i ? CORAL : PINK, Y, 0.6)
    }
    for (const h of [0.753, 1.386]) {
      gem(P(0, h), 0.184, TEAL, mint, 0.262, 0.184, 8)
      for (const s of sides) path([P(0, h - 0.264, 0.012), P(0.22 * s, h, 0.012), P(0, h + 0.264, 0.012)], 0.019, white)
      gem(P(0, h, 0.164), 0.074, AQUA, white, 0.168, 0.05)
      halo(P(0, h, 0.19), 0.28, AQUA, Z, 0.26)
    }
    // True 3D helical cyan-and-silver coil spring rising around the crystal spine.
    path(
      Array.from({length: 55}, (_, i) => {
        const t = i / 54,
          a = t * tau * 7.5
        return P(0.146 * cos(a), 0.295 + t * 1.51, 0.146 * sin(a))
      }),
      0.018,
      mint,
      5,
    )
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10 + 0.142,
        R = 0.689 + 0.12 * (i % 2)
      const pt = t => P(R * cos(a) * t, 1.789 + 0.583 * t - (0.788 + 0.25 * (i % 2)) * t * t, R * sin(a) * t)
      path(
        Array.from({length: 7}, (_, j) => pt(j / 6)),
        0.01,
        CREAM,
        4,
      )
      for (let j = 0; j < 5; j++) gem(pt(0.23 + 0.155 * j), 0.021 + 0.004 * j, j % 2 ? CORAL : CREAM)
      lamp(pt(1), 0.068, i % 2 ? '#ff7543' : '#ffb56d')
    }
    gem(P(0, 1.955), 0.115, VIO, mint, 0.158)
    // Keeper raised cleanly (+10cm head) so face clears both Pulse tree (artMidwayFront) and Taffy pod (artMidway).
    const shoulder = [-2.24, 1.06, 1.14],
      head = [-2.12, 1.46, 1.26]
    player(-2.36, 1.012, 0.459, [-2.365, 0.71, 1.07], shoulder, jade, TURQ, -1, 0.195)
    for (const s of sides)
      bar(addScaled(shoulder, [s * 0.05, -0.05, 0.15]), addScaled(shoulder, [s * 0.16, -0.22, 0.14]), 0.022, CREAM, 0.018, gold, 5)
    bar(shoulder, head, 0.068, ink, 0.074, gold)
    shell(head, 0.224, 0.266, 0.212, TEAL, -0.28)
    for (const s of sides) {
      const ep = addScaled(head, [s * 0.094, 0.045 - 0.026 * s, 0.166])
      optic(ep, 0.098, YEL, 0.065)
      brow(addScaled(ep, [0, 0.108, 0.03]), 0.082, -s * 0.22, gold)
      gem(addScaled(head, [s * 0.205, -0.01, 0.05]), 0.038, bronze, gold)
      const a = addScaled(head, [s * 0.06 + 0.045, 0.185, 0]),
        b = addScaled(a, [s * 0.065 + 0.055, 0.14, 0])
      bar(a, b, 0.012, gold)
      if (s < 0) star(b, 0.078)
      else lamp(b, 0.04, AQUA)
    }
    grin(addScaled(head, [0.012, -0.082, 0.186]), 0.118, 0.062, -0.24, gold, 4)
    for (const s of sides) gem(addScaled(head, [0.01 + s * 0.132, -0.064, 0.168]), 0.024, CORAL, PINK)
    const hand = [-2.02, 0.53, 1.56]
    limb(addScaled(shoulder, X, 0.18), [-2.0, 0.86, 1.34], hand, jade, CREAM, 0.038)
    strike(hand, P(0.699 * cos(0.08), 0.196, -0.699 * sin(0.08)), PINK, 0.072)
    limb(addScaled(shoulder, X, -0.18), [-2.62, 0.87, 1.32], [-2.52, 0.73, 1.38], TEAL, gold, 0.04)
    grip([-2.52, 0.73, 1.38])
  }
}

export function buildTaffyPlayer(kit) {
  const {
    LIME,
    COB,
    PINK,
    YEL,
    AQUA,
    VIO,
    CORAL,
    TURQ,
    fS,
    gold,
    sun,
    ink,
    bronze,
    rose,
    white,
    berry,
    navy,
    X,
    Y,
    Z,
    sides,
    plane,
    bar,
    path,
    gem,
    star,
    halo,
    shell,
    key,
    shadowDisc,
    grin,
    brow,
    limb,
    grip,
    optic,
    player,
    PI,
    tau,
  } = kit
  // Taffy Circuit. The player leans cheerfully out to the left of the tilted pod,
  // with clear face from front and side, pleated gold-trimmed skirt, and prominent wind-up key.
  {
    const P = plane([-1.059, 0.929, 1.853], X, [0, cos(0.4), -sin(0.4)], [0, sin(0.4), cos(0.4)])
    const shoulder = [-1.52, 1.2, 1.04],
      head = [-1.56, 1.56, 1.19]
    player(-1.42, 1.03, 0.465, [-1.44, 0.73, 1.03], shoulder, rose, CORAL, -1, 0.285)
    // Pleated gold-trimmed skirt ribs & prominent side wind-up key silhouette.
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8
      bar(
        [-1.44 + 0.15 * cos(a), 0.83, 1.03 + 0.15 * sin(a)],
        [-1.44 + 0.288 * cos(a), 0.66, 1.03 + 0.288 * sin(a)],
        0.013,
        gold,
        0.016,
        sun,
        4,
      )
    }
    key([-1.6, 0.96, 1.01], -1, 0.112)
    bar(shoulder, head, 0.074, bronze, 0.066, sun)
    shell(head, 0.278, 0.235, 0.22, rose, 0.15)
    for (const s of sides) {
      bar(addScaled(head, X, s * 0.214), addScaled(head, X, s * 0.308), 0.092, bronze, 0.074, gold, 9, true)
      gem(addScaled(head, X, s * 0.315), 0.038, TURQ, AQUA)
      const ep = addScaled(head, [0.025 + s * 0.104, 0.054 + s * 0.02, 0.176])
      optic(ep, 0.104 + s * 0.01, YEL, 0.11)
      brow(addScaled(ep, [0, 0.114, 0.03]), 0.082, s * 0.18, gold)
    }
    grin(addScaled(head, [0.018, -0.072, 0.198]), 0.112, 0.056, 0.14, gold, 4)
    for (const s of sides) gem(addScaled(head, [0.018 + s * 0.132, -0.056, 0.174]), 0.024, PINK, white)
    path([addScaled(head, Y, 0.185), addScaled(head, [-0.048, 0.31, 0]), addScaled(head, [0.026, 0.368, 0])], 0.018, gold)
    star(addScaled(head, [0.034, 0.386, 0]), 0.076)
    shadowDisc([-1.06, 0, 1.85], 0.62, 0.52, 0.009, 12)
    for (const [x, z] of [[-0.362, 0.24], [0.356, 0.24], [0, -0.327]]) {
      const foot = [-1.059 + x, 0.03, 1.853 + z]
      shadowDisc(foot, 0.13, 0.13, 0.01, 8)
      bar(foot, P(x * 0.33, -0.25, -0.02), 0.036, bronze, 0.023, sun)
      bar(foot, addScaled(foot, Y, 0.07), 0.057, ink, 0.046, gold, 6, true)
    }
    halo([-1.06, 0.017, 1.86], 0.78, PINK, Y, 0.45)
    const pl = fS.plane(-1.059, 0.929, 1.853, -0.4)
    const plate = (a, b, d, w, h, t, c) => pl.p('box', a, b, d, w, h, t, c, 0, true)
    plate(0, 0, 0, 0.896, 0.794, 0.23, berry)
    plate(0, 0, 0.108, 0.868, 0.766, 0.061, CORAL)
    plate(0, 0.109, 0.15, 0.823, 0.46, 0.048, VIO)
    plate(0, 0.109, 0.179, 0.761, 0.403, 0.029, navy)
    for (const sx of sides) for (const sy of sides) gem(P(sx * 0.41, sy * 0.355, 0.142), 0.024, gold, sun)
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        plate((i - 2) * 0.142, 0.001 + j * 0.115, 0.201, 0.114, 0.087, 0.018, j <= [0, 2, 1, 0, 2][i] ? [TURQ, PINK, YEL][j] : '#472254')
      }
    for (const s of sides) plate(-0.201, -0.232, 0.182, s < 0 ? 0.234 : 0.091, s > 0 ? 0.234 : 0.091, 0.082, LIME)
    const dial = P(0.193, -0.222, 0.228)
    bar(P(0.193, -0.222, 0.148), dial, 0.125, gold, 0.116, COB, 10, true)
    gem(addScaled(dial, Z, 0.02), 0.072, COB, AQUA, 0.042)
    const knob = P(-0.184, 0.255, 0.24)
    bar(P(-0.184, 0.255, 0.191), knob, 0.065, navy, 0.061, COB, 8, true)
    const hand = addScaled(knob, Y, 0.057)
    limb(addScaled(shoulder, X, -0.171), [-1.74, 1.26, 1.5], hand, rose, gold, 0.043)
    grip(hand)
    const hand2 = P(0.227, -0.208, 0.289)
    limb(addScaled(shoulder, X, 0.168), [-0.5, 1.19, 1.98], hand2, CORAL, gold, 0.042)
    grip(hand2)
    const bead = t => P(0.435 + 0.46 * t, -0.159 - 0.276 * sin(t * PI), 0.047)
    path(
      Array.from({length: 9}, (_, i) => bead(i / 8)),
      0.015,
      sun,
    )
    for (let i = 0; i < 4; i++) gem(bead([0.09, 0.25, 0.429, 0.79][i]), 0.066, [AQUA, YEL, PINK, VIO][i])
  }
}

export function buildRiftPlayer(kit) {
  const {
    LIME,
    AMETH,
    PINK,
    VIO,
    fS,
    gold,
    sun,
    ink,
    bronze,
    navy,
    violet,
    lemon,
    X,
    Y,
    sides,
    unit,
    plane,
    basis,
    spin,
    bar,
    path,
    band,
    gem,
    star,
    halo,
    block,
    jewel,
    shadowDisc,
    grin,
    limb,
    strike,
    player,
    PI,
  } = kit
  // RIFT percussion. Retro-violet synth head with golden grille-grin, sprung crown star, and faceted crystal boulder drums.
  {
    const x = 1.533,
      head = [x, 1.52, 1.19],
      sh = [x, 1.17, 1.09]
    player(x, 1.012, 0.512, [x, 0.7, 1.056], sh, violet, VIO, 1, 0.228)
    bar(sh, head, 0.099, ink, 0.096, ink)
    for (let i = 0; i < 4; i++) band(addScaled(sh, Y, 0.038 + i * 0.049), Y, 0.138, 0.055, gold)
    block(head, 0.586, 0.356, 0.408, violet, -0.075)
    // Beveled brass head trim & wide mechanical synth grille-grin below the lime visor.
    for (const s of sides) {
      bar(addScaled(head, [s * 0.285, -0.17, 0.208]), addScaled(head, [s * 0.285, 0.17, 0.208]), 0.018, bronze, 0.018, gold, 5)
      bar(addScaled(head, [-0.285, s * 0.174, 0.208]), addScaled(head, [0.285, s * 0.174, 0.208]), 0.018, gold, 0.018, sun, 5)
    }
    block(addScaled(head, [0, 0.058, 0.22]), 0.618, 0.154, 0.064, ink, -0.075)
    for (const s of sides) {
      block(addScaled(head, [0.138 * s, 0.06 - s * 0.01, 0.262]), 0.212, 0.06, 0.042, LIME, 0.15 * s)
      block(addScaled(head, [0.134 * s, 0.114 - 0.01 * s, 0.276]), 0.282, 0.038, 0.07, gold, 0.185 * s)
      jewel(addScaled(head, [0.268 * s, -0.074, 0.218]), 0.04, VIO)
    }
    grin(addScaled(head, [0, -0.072, 0.22]), 0.185, 0.052, -0.075, gold, 5)
    spin(addScaled(head, Y, 0.175), Y, [[0, 0.15, violet], [0.045, 0.12, gold]], 8)
    path(
      Array.from({length: 13}, (_, i) => addScaled(head, [0.044 * cos(i * 1.45), 0.205 + 0.011 * i, 0.044 * sin(i * 1.45)])),
      0.012,
      sun,
      4,
    )
    star(addScaled(head, Y, 0.388), 0.112, gold, sun)
    const a = [1.02, 1.27, 1.61],
      b = [2.09, 1.42, 1.44]
    limb(addScaled(sh, X, -0.21), [0.93, 1.43, 1.31], a, violet, gold, 0.056)
    limb(addScaled(sh, X, 0.21), [1.95, 1.09, 1.27], b, violet, gold, 0.059)
    strike(a, [1.11, 1.7, 1.72], LIME, 0.098)
    strike(b, [1.95, 1.82, 1.49], PINK, 0.114)
    shadowDisc([x, 0, 1.72], 0.98, 0.64, 0.009, 14)
    fS.part('stone', x, 0.201, 1.685, 0.751, 0.302, 0.464, '#b98d78')
    for (const s of sides) {
      fS.part('stone', x + s * 0.458, 0.188, 1.73, 0.227, 0.207, 0.282, '#8d6a86')
      gem([x + s * 0.54, 0.19, 1.98], 0.22, '#86627f', '#d9b59a', 0.2, 0.18, 5)
    }
    gem([x, 0.18, 2.08], 0.26, '#9a7480', '#e8c6a0', 0.22, 0.16, 6)
    halo([x, 0.021, 1.775], 0.96, LIME, Y, 0.48)
    for (const n of [-1, 0, 1]) {
      const r = n ? 0.244 : 0.378,
        o = [x + n * 0.58, n ? 0.565 : 0.73, 1.756],
        ax = unit([n * 0.106, 0.591, 1])
      spin(
        o,
        ax,
        [
          [-0.34, r * 0.8, navy],
          [-0.27, r * 1.1, violet],
          [-0.07, r * 1.17, AMETH],
          [-0.02, r * 1.17, gold],
          [0.006, r * 1.08, '#7a2fc4'],
          [0.04, r * 1.02, '#b25cff'],
          [0.045, r * 0.84, sun],
          [0.05, r * 0.78, '#258d64'],
        ],
        14,
      )
      for (let k = 0; k < 4; k++) band(addScaled(o, ax, 0.056), ax, r * (0.7 - k * 0.165), 0.016, k % 2 ? '#8bdb3e' : LIME, 14)
      gem(addScaled(o, ax, 0.066), r * 0.11, LIME, lemon)
      const P = plane(o, ...basis(ax))
      for (let i = 0; i < 6; i++) {
        const ang = (i * PI) / 3
        bar(
          P(r * 0.94 * cos(ang), r * 0.94 * sin(ang), -0.22),
          P(r * 0.98 * cos(ang), r * 0.98 * sin(ang), -0.02),
          0.015,
          bronze,
          0.017,
          gold,
          4,
        )
        gem(P(r * cos(ang), r * sin(ang), -0.052), 0.034, gold, sun)
      }
    }
  }
}

export function buildEchoMixPlayer(kit) {
  const {
    COB,
    TAN,
    YEL,
    AQUA,
    CORAL,
    CREAM,
    gold,
    sun,
    bronze,
    rose,
    white,
    berry,
    navy,
    lemon,
    X,
    Y,
    Z,
    sides,
    unit,
    quad,
    plane,
    basis,
    spin,
    bar,
    path,
    band,
    gem,
    star,
    halo,
    shell,
    jewel,
    cog,
    shadowDisc,
    grin,
    brow,
    limb,
    grip,
    optic,
    player,
    PI,
  } = kit
  // Echo Mix. Player raised/left and horn bell angled east so face is 100% unobstructed from both artMidwayFront and artMidway!
  {
    const head = [2.52, 1.64, 1.44],
      sh = [2.54, 1.24, 1.32]
    player(2.52, 1.32, 0.51, [2.53, 0.76, 1.32], sh, navy, COB, 1, 0.235)
    // Uniform brass shoulder pauldrons & double-breasted buttons.
    for (const s of sides) {
      shell(addScaled(sh, [s * 0.22, 0.02, 0.01]), 0.11, 0.06, 0.11, gold, s * 0.22)
      gem(addScaled(sh, [s * 0.075, -0.16, 0.18]), 0.022, gold, sun)
      gem(addScaled(sh, [s * 0.075, -0.27, 0.18]), 0.022, gold, sun)
    }
    bar(sh, head, 0.095, bronze, 0.082, gold)
    shell(head, 0.228, 0.295, 0.218, navy, -0.14)
    band(addScaled(head, [0, 0.145, 0.02]), Y, 0.21, 0.028, gold, 12)
    for (const s of sides) {
      const ep = addScaled(head, [s * 0.086, 0.032 + 0.014 * s, 0.186])
      optic(ep, 0.088, YEL, 0.09)
      brow(addScaled(ep, [0, 0.098, 0.028]), 0.074, -s * 0.16, gold)
      gem(addScaled(head, [s * 0.218, -0.01, 0.02]), 0.042, bronze, gold)
    }
    grin(addScaled(head, [0.01, -0.074, 0.202]), 0.115, 0.058, -0.12, gold, 4)
    gem(addScaled(head, [-0.175, 0.212, -0.02]), 0.082, COB, AQUA, 0.152)
    bar(addScaled(head, Y, 0.232), addScaled(head, [-0.068, 0.372, 0]), 0.014, gold)
    star(addScaled(head, [-0.076, 0.395, 0]), 0.09, gold, sun)
    const o = [3.12, 0.95, 1.98],
      P = plane(o)
    shadowDisc([3.12, 0, 1.98], 0.44, 0.42, 0.009, 12)
    cog([3.12, 0.022, 1.98], 0.32, 12, Y, 0.055)
    spin(P(0, -0.92), Y, [[0, 0.245, bronze], [0.05, 0.24, gold], [0.08, 0.085, bronze], [0.35, 0.062, gold], [0.41, 0.152, sun]], 10)
    const arc = t => P(0.56 * sin(t), -0.53 * cos(t), -0.07)
    path(
      Array.from({length: 15}, (_, i) => arc((i - 7) * 0.243)),
      0.048,
      gold,
      7,
    )
    for (const s of sides) {
      const p = arc(1.68 * s)
      bar(addScaled(p, X, -0.175 * s), addScaled(p, X, 0.064 * s), 0.08, bronze, 0.07, gold, 8, true)
      jewel(addScaled(p, Z, 0.056), 0.07, AQUA)
    }
    const hL = arc(-1.18),
      hR = arc(0.98)
    limb(addScaled(sh, X, -0.2), [2.48, 1.02, 1.68], hL, navy, CREAM, 0.064)
    grip(hL, CREAM, 0.096)
    limb(addScaled(sh, X, 0.2), [2.96, 0.94, 1.72], hR, navy, CREAM, 0.064)
    grip(hR, CREAM, 0.096)
    const whorl = t => {
      const r = 0.445 * Math.exp(-0.176 * t)
      return P(0.997 * r * cos(t + 0.367), r * sin(t + 0.367), 0.012)
    }
    for (let i = 0; i < 19; i++) {
      const a = i * 0.439,
        b = a + 0.461,
        r = 0.15 * Math.exp(-0.127 * a) + 0.025
      bar(whorl(a), whorl(b), r, i % 2 ? '#dfa7bd' : '#ffce95', r * 0.938, white, 9, true)
      const p = addScaled(whorl(a), Z, r),
        q = addScaled(whorl(b), Z, r * 0.94)
      bar(p, q, 0.036, i < 10 ? COB : TAN, 0.035, i < 10 ? AQUA : sun, 6)
    }
    halo(P(0, 0, 0.22), 0.34, AQUA, Z, 0.24)
    spin(o, Z, [[0.108, 0.154, navy], [0.179, 0.148, '#adc4ef'], [0.205, 0.103, white], [0.212, 0.084, '#6877a6']], 12)
    gem(P(0, 0, 0.224), 0.058, AQUA, white)
    const neck = P(0.41, 0.16),
      axis = unit([0.24, 0.54, 0.8]),
      B = plane(neck, ...basis(axis))
    spin(neck, axis, [[0, 0.158, bronze], [0.2, 0.145, sun], [0.305, 0.192, berry]], 12)
    const bell = (i, r, z) => B(r * cos((i * PI) / 8), r * sin((i * PI) / 8), z + 0.038 * (i % 2))
    for (let i = 0; i < 16; i++) {
      const j = (i + 1) % 16
      quad(bell(i, 0.16, 0.245), bell(j, 0.16, 0.245), bell(j, 0.398, 0.62), bell(i, 0.398, 0.62), berry, i % 2 ? CORAL : rose)
      quad(bell(i, 0.398, 0.62), bell(j, 0.398, 0.62), bell(j, 0.364, 0.63), bell(i, 0.364, 0.63), gold, sun)
      quad(bell(i, 0.364, 0.63), bell(j, 0.364, 0.63), bell(j, 0.156, 0.315), bell(i, 0.156, 0.315), i % 2 ? CORAL : rose, lemon)
    }
    gem(B(0, 0, 0.31), 0.14, TAN, lemon)
    halo(B(0, 0, 0.47), 0.34, TAN, axis, 0.42)
  }
}
