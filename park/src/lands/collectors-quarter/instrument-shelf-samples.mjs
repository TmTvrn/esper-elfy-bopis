// Miniature instruments and wearable samples on the island shelf of the Listening Room.
import {cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'

export function buildInstrumentShelfSamples(kit) {
  const {
    put,
    frame,
    FL,
    tau,
    LIME,
    AMETH,
    COB,
    TAN,
    PINK,
    YEL,
    AQUA,
    CORAL,
    pt,
    join,
    turned,
    wire,
    gold,
    silver,
    inkPulse,
    brassPulse,
    ivoryPulse,
    sequence,
    press,
    phones,
    headSet,
    PI,
  } = kit
  // on the rear pick side and fit the wearable samples to the pack fronts.
  {
    const f = frame(-13, FL, 70, -PI / 2)
    f.part('box', 0, 0.134, 0, 2.8, 0.066, 0.74, '#5b3457')
    f.part('box', 0, 0.165, 0, 2.78, 0.014, 0.731, '#ad7393')
    f.part('box', 0, 0.925, 0.38, 2.7, 0.014, 0.022, '#ffdf98', 0, 0, true)
    const packs = ['#e84653', '#392998', '#ec7549', '#117673', '#a62868', '#51327c', '#fd8f2e']
    const stripe = (u, y, z, w, c, t) => {
      const path = [[-0.49, 0.03], [-0.23, 0.026], [0.12, 0.068], [0.3, 0.083], [0.49, 0.076]]
      const edge = d => path.map(([a, b]) => pt(f.at(u + a * w, y + b + d, z), c))
      join(edge(t), edge(t + 0.015), false)
    }
    // Alternating graphic spines and moulded fronts below the rail.
    for (let i = 0; i < 7; i++) {
      const u = (i - 3) * 0.375,
        h = 0.357 + 0.075 * randomAt(i),
        id = i >> 1
      const c = packs[i],
        trim = phones[id][0]
      f.part('box', u, 0.172 + 0.5 * h, 0, 0.339, h, 0.493, c)
      f.part('box', u, 0.172 + h, 0, 0.34, 0.025, 0.497, trim)
      for (const side of [-1, 1]) {
        const B = frame(...f.at(u, 0.172, side * 0.25), side === 1 ? -PI / 2 : PI / 2)
        if (i % 2 === 0) {
          headSet((x, y, z) => B.at(x, y + 0.117, z + 0.009), id, 0.762, true)
          B.part('box', 0, 0.027, 0.008, 0.29, 0.026, 0.008, trim)
        } else {
          for (let j = 0; j < 5; j++) {
            const height = [0.089, 0.154, 0.119, 0.175, 0.097][j]
            B.part('box', (j - 2) * 0.049, 0.164 + height / 2, 0, 0.026, height, 0.009, ivoryPulse, 0, 0, true)
          }
        }
      }
      if (i % 2) {
        stripe(u, 0.174, 0.253, 0.338, trim, 0)
        stripe(u, 0.174, 0.253, 0.338, '#ffdb81', 0.03)
      }
    }
    for (const side of [-1, 1]) {
      f.part('box', 0, 0.948, side * 0.44, 2.97, 0.084, 0.026, '#57264d')
      f.part('box', 0, 0.986, side * 0.445, 2.97, 0.013, 0.025, '#ffb66d')
      f.part('box', 0, 0.131, side * 0.396, 2.85, 0.084, 0.06, '#4c214a')
      for (let i = 0; i < 4; i++) f.part('box', side * (1.336 - 0.046 * i), 0.135, 0.431, 0.024, 0.048, 0.008, brassPulse, 0, 0, true)
    }
    // Original pitch centres and heights of the scheduled front packs.
    for (const [i, u] of [-1.2875, -0.9725, -0.62, -0.25, 0.15, 0.55, 0.95].entries()) {
      const id = Math.max(0, i - 3),
        w = i < 3 ? 0.288 : 0.341,
        h = i < 2 ? 0.28 : i === 2 ? 0.512 : 0.435
      const [band, cup, shine, pad] = phones[id]
      const bg = i < 3 ? packs[i] : pad
      f.part('box', u, 1.012 + h / 2, 0.449, w, h, 0.013, bg)
      f.part('box', u, 1.011 + h, 0.453, w, 0.012, 0.012, band, 0, 0, true)
      f.part('box', u - w * 0.47, 1.01 + h / 2, 0.456, 0.016, h, 0.008, shine)
      if (i < 3) {
        stripe(u, 1.023, 0.46, w, '#fff28d', 0)
        stripe(u, 1.023, 0.46, w, band, 0.031)
        for (let j = 0; j < 4; j++)
          f.part('box', u - 0.075 + j * 0.044, 1 + h * 0.668, 0.46, 0.021, h * [0.2, 0.32, 0.15, 0.255][j], 0.008, '#ffec86', 0, 0, true)
        continue
      }
      const y = id === 3 ? 1.133 : 1.144
      const P = (x, h, v) => f.at(u + x, y + h, 0.488 + v)
      f.part('box', u, 1.021, 0.451, 0.275, 0.034, 0.117, '#472641')
      f.part('box', u, 1.042, 0.462, 0.23, 0.012, 0.091, brassPulse)
      if (id === 3) {
        f.part('box', u, 1.143, 0.464, 0.296, 0.228, 0.054, '#663579', 0, -0.17)
        f.part('box', u, 1.071, 0.497, 0.305, 0.063, 0.145, cup)
      } else wire([P(0, -0.098, -0.014), P(0, 0.235, -0.014)], 0.012, gold)
      headSet(P, id, 0.807)
      const tag = u + 0.126
      wire([P(0.094, -0.048, 0.04), f.at(tag, 1.011, 0.523), f.at(tag + 0.016, 0.969, 0.528)], 0.005, gold)
      f.part('box', tag, 0.957, 0.531, 0.068, 0.094, 0.01, band, 0.21, 0, true)
      for (let j = -1; j <= 1; j++) f.part('box', tag + j * 0.014, 0.957, 0.538, 0.006, j ? 0.024 : 0.049, 0.005, inkPulse)
    }
    const tie = sequence(22, i => f.at(-1.213 + 0.186 * cos(i * 0.299), 0.916 + 0.037 * sin(i * 0.598), 0.467 + 0.011 * sin(i * 0.299)))
    wire(tie, 0.009, ['#871334', '#ff4e80', '#fff2bb', '#e62f67'])
    f.part('box', -1.208, 0.914, 0.471, 0.037, 0.088, 0.032, brassPulse)
    // The harp and globe are visible through the side of the rack.
    // Tiny bowed harp in the free strip behind the rightmost pack (sculpted soundbox + tuning pegs + aqua orb).
    const harp = (u, h) => f.at(1.19 + u, 1 + h, -0.22)
    f.part('box', 1.19, 1.028, -0.22, 0.36, 0.058, 0.28, '#422a4e')
    f.part('box', 1.19, 1.064, -0.22, 0.31, 0.03, 0.23, '#8d4f42')
    wire([harp(-0.05, 0.07), harp(-0.228, 0.388), harp(0.02, 0.475), harp(0.165, 0.524), harp(0.06, 0.07)], 0.022, gold)
    for (let i = 0; i < 6; i++) {
      const u = -0.184 + i * 0.061
      wire([harp(u, 0.396 + i * 0.023), harp(u * 0.32, 0.077)], 0.006, i % 2 ? silver : gold)
      f.part('stone', 1.19 + u, 1.41 + i * 0.023, -0.22, 0.014, 0.014, 0.014, '#ffdf78')
    }
    f.part('round', 1.355, 1.524, -0.22, 0.044, 0.044, 0.044, AQUA, 0, 0, true)
    // 1) Mini Orbital Chime Astrolabe Globe beside the harp
    {
      const u = 0.76,
        v = -0.26
      f.part('post', u, 1.022, v, 0.1, 0.044, 0.1, '#4d305c')
      f.part('post', u, 1.052, v, 0.068, 0.018, 0.068, '#e5a244')
      f.part('post', u, 1.115, v, 0.018, 0.11, 0.018, '#c88438')
      turned(...f.at(u, 1.21, v), 10, [
        [0, -0.085, '#19486a'],
        [0.075, -0.04, '#2a7ca6'],
        [0.085, 0.02, '#48c4d8'],
        [0.05, 0.075, '#a8f8ff'],
        [0, 0.085, '#e0ffff'],
      ])
      f.part('band', u, 1.21, v, 0.125, 0.125, 0.24, '#f0b84a', 0.38, 0.42)
      f.part('band', u, 1.21, v, 0.11, 0.11, 0.22, '#ffe184', -0.52, 0.8)
      f.part('stone', u + 0.105, 1.26, v + 0.03, 0.024, 0.024, 0.024, CORAL, 0, 0, true)
    }
  }
  // The remaining instruments present their controls to the north aisle.
  {
    const f = frame(-13, FL, 70, PI / 2)
    // 2) Miniature Candy Desktop Synth Keyboard
    {
      const u = -0.18,
        v = 0.28
      f.part('box', u, 1.045, v, 0.52, 0.09, 0.22, '#472c5e')
      f.part('box', u, 1.095, v, 0.5, 0.02, 0.2, '#f2e5d4')
      f.part('box', u, 1.155, v - 0.055, 0.46, 0.11, 0.09, '#6d4588')
      f.part('box', u, 1.16, v - 0.008, 0.36, 0.06, 0.014, '#1a1430')
      for (let i = 0; i < 6; i++)
        f.part(
          'box',
          u - 0.12 + i * 0.048,
          1.152,
          v - 0.002,
          0.024,
          0.018 + 0.028 * (i % 3 ? 1 : 0.4),
          0.01,
          i % 2 ? AQUA : YEL,
          0,
          0,
          true,
        )
      // Miniature sculpted white & plum piano keys along the front step
      for (let i = 0; i < 9; i++) f.part('box', u - 0.2 + i * 0.05, 1.106, v + 0.048, 0.042, 0.018, 0.082, '#fff8eb')
      for (const i of [0, 1, 3, 4, 5, 7]) f.part('box', u - 0.175 + i * 0.05, 1.118, v + 0.026, 0.024, 0.022, 0.048, '#2c1b40')
      // Arched golden harmonic crown & twin candy rotary knobs
      wire(
        [
          f.at(u - 0.13, 1.205, v - 0.055),
          f.at(u - 0.07, 1.285, v - 0.055),
          f.at(u, 1.315, v - 0.055),
          f.at(u + 0.07, 1.285, v - 0.055),
          f.at(u + 0.13, 1.205, v - 0.055),
        ],
        0.014,
        gold,
      )
      f.part('stone', u, 1.315, v - 0.055, 0.026, 0.026, 0.026, CORAL, 0, 0, true)
      f.part('post', u - 0.19, 1.16, v - 0.002, 0.022, 0.024, 0.022, PINK, 0, PI / 2)
      f.part('post', u + 0.19, 1.16, v - 0.002, 0.022, 0.024, 0.022, LIME, 0, PI / 2)
    }
    // 3) Brushed-brass rack of 5 Mini Translucent Sound-Vials
    {
      const u = 0.38,
        v = 0.3
      f.part('box', u, 1.022, v, 0.34, 0.044, 0.11, '#4a2f56')
      f.part('box', u, 1.046, v, 0.32, 0.012, 0.095, '#e2a046')
      const vCols = [CORAL, YEL, AQUA, AMETH, LIME]
      for (let i = 0; i < 5; i++) {
        const vu = u - 0.12 + i * 0.06,
          vh = 0.085 + 0.025 * (i % 3)
        f.part('post', vu, 1.052 + vh / 2, v, 0.022, vh, 0.022, vCols[i], 0, 0, true)
        f.part('post', vu, 1.052 + vh + 0.01, v, 0.026, 0.018, 0.026, '#f0b84e')
        f.part('stone', vu, 1.052 + vh + 0.024, v, 0.016, 0.014, 0.016, '#fff5d2')
      }
    }
    // 4) Pocket Rhythm Pod Duo & Colorful Wave Display Card
    {
      const u = 0.82,
        v = 0.3
      // Coral-mint pocket rhythm pod tilted on a tiny stand
      f.part('box', u - 0.11, 1.02, v, 0.12, 0.04, 0.09, '#3a2548')
      const p1 = f.plane(u - 0.11, 1.09, v, -0.35)
      p1.p('box', 0, 0, 0, 0.11, 0.12, 0.032, '#ff7e5c')
      p1.p('half', 0, 0.06, 0, 0.11, 0.045, 0.032, '#ff9878')
      p1.p('post', 0, 0.03, 0.02, 0.032, 0.012, 0.032, '#131024', 0, false, PI / 2)
      press(p1.P, 0, 0.03, 9, [[0.036, 0.024, AQUA], [0.029, 0.026, '#302042'], [0, 0.026, inkPulse]])
      p1.p('box', -0.024, -0.028, 0.02, 0.024, 0.024, 0.012, LIME, 0, true)
      p1.p('stone', 0.028, -0.028, 0.02, 0.016, 0.016, 0.012, YEL, 0, true)
      // Cobalt-tangerine mini spiral pod beside it
      f.part('box', u + 0.04, 1.02, v, 0.11, 0.04, 0.09, '#3a2548')
      const p2 = f.plane(u + 0.04, 1.085, v, -0.38)
      p2.p('post', 0, 0, 0, 0.056, 0.03, 0.056, '#eee5f6', 0, false, PI / 2)
      press(p2.P, 0, 0, 10, [[0.044, 0.023, COB], [0.034, 0.024, ivoryPulse], [0.026, 0.026, TAN], [0, 0.029, TAN]])
      p2.p('stone', 0, 0, 0.026, 0.014, 0.014, 0.014, '#fff4c2', 0, true)
      // Colorful geometric wave display card
      const wc = f.plane(u + 0.17, 1.068, v + 0.02, -0.24)
      wc.p('box', 0, 0, 0, 0.11, 0.115, 0.014, '#251b3d')
      wc.p('box', 0, 0.028, 0.009, 0.082, 0.02, 0.006, PINK, 0, true)
      wc.p('box', 0, 0, 0.009, 0.082, 0.018, 0.006, YEL, 0, true)
      wc.p('box', 0, -0.026, 0.009, 0.082, 0.016, 0.006, AQUA, 0, true)
    }
    // 5) Playful Alien Acoustic Chime-Sprite Figurine on a brass disc plinth
    {
      const u = 1.24,
        v = 0.3
      f.part('post', u, 1.018, v, 0.082, 0.036, 0.082, '#462a52')
      f.part('post', u, 1.04, v, 0.074, 0.012, 0.074, '#e8a846')
      turned(...f.at(u, 1.115, v), 8, [
        [0.048, -0.068, '#1d5e66'],
        [0.068, -0.018, '#68ba2e'],
        [0.062, 0.042, '#d4f03a'],
        [0.024, 0.074, '#f8ff9e'],
        [0, 0.076, '#d4f03a'],
      ])
      for (let k = 0; k < 5; k++) {
        const a = (k * tau) / 5
        put('stone', ...f.at(u + cos(a) * 0.058, 1.062, v + sin(a) * 0.058), 0.038, 0.014, 0.02, k % 2 ? '#2cc4b6' : '#6ef2d6', 0, a, 0.3)
      }
      f.part('round', u, 1.132, v + 0.062, 0.02, 0.023, 0.016, '#1a0d26')
      f.part('stone', u + 0.006, 1.14, v + 0.076, 0.007, 0.007, 0.007, '#fffbe4', 0, 0, true)
      wire([f.at(u, 1.185, v), f.at(u, 1.23, v)], 0.007, gold)
      wire(
        [f.at(u - 0.03, 1.28, v), f.at(u - 0.024, 1.236, v), f.at(u, 1.224, v), f.at(u + 0.024, 1.236, v), f.at(u + 0.03, 1.28, v)],
        0.007,
        gold,
      )
      f.part('stone', u + 0.06, 1.095, v + 0.048, 0.024, 0.024, 0.024, CORAL, 0, 0, true)
    }
  }
  // =====================================================================================================
  // Warmer golden light and hand-made company. Everything here is baked batch geometry or a handful of puts.
}
