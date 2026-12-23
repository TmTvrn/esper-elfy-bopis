// Three ribbed listening shells with headphones at the front glass of the Listening Room.
import {cos, sin} from '../../core/scene-context.mjs'

export function buildListeningShells(kit) {
  const {put, FL, tau, LIME, AMETH, COB, TAN, PINK, YEL, AQUA, VIO, CORAL, plate, carved, turned, wire, pool, PI} = kit
  // Hoops taper to a closed back panel; each carries a felt bench, a hook with headphones at cart height, and the product's colours.
  // x centres -17.0, -13.4, -9.8; open front z 61.6, back panel z 63.1; aisles between shells 1.9 m, 1.7 m to the Rift plinth.
  // =====================================================================================================
  function shell(cx, accent, accent2, name, emblem) {
    const ZF = 61.6
    for (let i = 0; i < 6; i++) {
      const t = i / 5,
        W = 1.8 * (1 - 0.32 * t * t),
        H = 2.0 * (1 - 0.34 * t * t)
      // Keep the same rib radii above the floor. Full toruses here used to
      // project their lower halves through the Fossil Dig ceiling.
      const arch = Array.from({length: 21}, (_, k) => {
        const a = (k * PI) / 20
        return [cx + W * 0.5 * cos(a), FL + 0.024 + (H - 0.024) * sin(a), ZF + i * 0.27]
      })
      const c = i === 0 ? accent : i % 2 ? '#f0e0c6' : '#d98f6a'
      wire(arch, 0.048, [c, i ? '#ffc696' : accent2, '#ffefd9', c, '#814459'])
      for (const s of [-1, 1]) put('box', cx + s * W * 0.5, FL + 0.06, ZF + i * 0.27, 0.12, 0.09, 0.13, '#b9774c')
    }
    put('half', cx, FL, ZF + 1.5, 1.2, 1.3, 0.1, '#5a3a5c')
    put('half', cx, FL, ZF + 1.44, 1.0, 1.1, 0.03, '#7a5078')
    // bench and felt mat
    put('round', cx, FL + 0.27, ZF + 0.9, 0.55, 0.22, 0.36, accent2)
    put('box', cx, FL + 0.012, ZF - 0.55, 1.5, 0.02, 0.95, accent, 0, 0, 0, false)
    put('box', cx, FL + 0.024, ZF - 0.55, 1.36, 0.012, 0.81, accent2)
    // hook, headphones: leaf cups on one band, at 1.15 m
    put('post', cx, FL + 1.12, ZF + 1.36, 0.025, 0.12, 0.025, '#e9b76a', PI / 2)
    put('band', cx, FL + 1.25, ZF + 1.28, 0.15, 0.17, 0.9, '#2b2036')
    for (const s of [-1, 1]) put('seed', cx + s * 0.15, FL + 1.2, ZF + 1.28, 0.055, 0.085, 0.05, accent, 0, 0, 0, true)
    plate(cx, FL + 0.72, ZF + 1.418, 0.8, 0.16, 0, 'shell-' + name, carved(name.toUpperCase(), '#5a3a5c', '#ffe3a0', '#2b1a2e'))
    // outside back: the product emblem in light
    emblem(cx, ZF + 1.57)
  }
  // emblems on the backs of the shells (seen from inside the room), lit
  const embTaffy = (cx, z) => {
    for (const [dx, dy, c] of [[-0.3, 0, PINK], [0, 0.15, YEL], [0.3, 0, AQUA]])
      put('seed', cx + dx, FL + 0.95 + dy, z, 0.13, 0.13, 0.05, c, 0, 0, 0, true)
    put('band', cx, FL + 0.98, z, 0.48, 0.28, 0.05, VIO, 0, 0, 0, true)
  }
  const embRift = (cx, z) => {
    for (const [dx, s] of [[-0.34, 0.17], [0, 0.24], [0.34, 0.17]]) {
      put('dome', cx + dx, FL + 0.8, z, s, s * 0.5, s, '#58b043', -PI / 2, 0, 0)
      put('band', cx + dx, FL + 0.8, z - 0.01, s, s, 0.4, LIME, 0, 0, 0, true)
    }
  }
  const embEcho = (cx, z) => {
    for (let i = 0; i < 14; i++) {
      const th = 0.2 + i * 0.5,
        r = 0.3 * Math.exp(-0.17 * th)
      put(
        'seed',
        cx + r * cos(th),
        FL + 1.0 + r * sin(th),
        z,
        0.04 + 0.35 * r * 0.5,
        0.04 + 0.35 * r * 0.5,
        0.04,
        i < 8 ? COB : TAN,
        0,
        0,
        0,
        true,
      )
    }
  }
  shell(-17.0, PINK, '#ff9ccf', 'Taffy Circuit', embTaffy)
  shell(-13.4, LIME, '#9a6bd8', 'Rift', embRift)
  shell(-9.8, COB, TAN, 'Echo Mix', embEcho)

  // =====================================================================================================
  // Noise Parade keys, reworked: seven flush bloom pads wind from the front glass to the Taffy Circuit pod (no piano). Pad radius 0.3.
  // =====================================================================================================
  {
    const PAD = [
      [-15.2, 60.9, CORAL],
      [-16.0, 63.2, YEL],
      [-16.8, 65.5, LIME],
      [-17.1, 67.8, AQUA],
      [-16.8, 70.1, COB],
      [-16.4, 72.4, AMETH],
      [-16.3, 74.7, PINK],
    ]
    PAD.forEach(([x, z, c], i) => {
      pool(x, FL + 0.016, z, 0.46, 0.46, c, 0.32, 12)
      turned(x, FL + 0.012, z, 12, [[0.325, 0, '#5d2a49'], [0.312, 0.018, '#e89c46'], [0.296, 0.024, '#ffe39b'], [0.275, 0.02, '#4a2f4f']])
      put('post', x, FL + 0.016, z, 0.29, 0.024, 0.29, '#f3e7cf')
      put('post', x, FL + 0.032, z, 0.23, 0.012, 0.23, '#4a2f4f')
      for (let k = 0; k < 6; k++) {
        const a = (k * tau) / 6 + i * 0.5
        put('seed', x + 0.15 * cos(a), FL + 0.046, z + 0.15 * sin(a), 0.088, 0.024, 0.054, c, 0, a, 0, true)
      }
      put('seed', x, FL + 0.052, z, 0.068, 0.032, 0.068, '#fff4c2', 0, 0, 0, true)
      if (i < PAD.length - 1) {
        const [x2, z2] = PAD[i + 1]
        for (const t of [0.38, 0.5, 0.62]) put('seed', x + (x2 - x) * t, FL + 0.03, z + (z2 - z) * t, 0.034, 0.014, 0.034, c, 0, 0, 0, true)
      }
    })
  }

  // =====================================================================================================
}
