// The Dirt Angel hover dirt bike and its rider in Cycles (x 15..23, z 70..82).
import {PI, word, rig, STEEL} from './toy-display-kit.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {DIRT_PR, angelPit, DIRT_X, DIRT_A, DIRT_S, DIRT_H} from './dirt-angel-pit.mjs'

const logoNum = (g, w, h) => {
  g.fillStyle = '#1c1a24'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#f6f3ec'
  g.fillRect(10, 10, w - 20, h - 20)
  g.strokeStyle = '#cfd5e2'
  g.lineWidth = 6
  g.strokeRect(14, 14, w - 28, h - 28)
  for (const [rx, ry] of [[28, 28], [w - 28, 28], [28, h - 28], [w - 28, h - 28]]) {
    g.fillStyle = '#8c94a8'
    g.beginPath()
    g.arc(rx, ry, 8, 0, PI * 2)
    g.fill()
  }
  word(g, '14', w * 0.5, h * 0.54, h * 0.74, '#17141d', '#f6f3ec', 4, 'italic 900')
}

export function dirtAngel(g) {
  const PINK = '#f23d9d',
    PKHI = '#ff86c8',
    DK = '#b81d72',
    CHECK = '#17141d',
    DARK = '#1d1c24',
    AQUA = '#54fce6',
    TEAL = '#1ea89e'
  const f = rig(17.3, 0, 74.0, 0, 1)
  const top = 0.34
  f.K('post', 0, 0.15, 0, 1.25 * DIRT_PR, 0.3, 1.25 * DIRT_PR, '#2b2236')
  f.K('post', 0, 0.31, 0, 1.29 * DIRT_PR, 0.03, 1.29 * DIRT_PR, '#8a1a5c')
  angelPit(g)
  const B = rig(DIRT_X, top, 74.0, DIRT_A, DIRT_S),
    {K, M, TU} = B
  const y = v => v + DIRT_H
  // two thick dark hover discs under nose and tail: black rim, silver deck, pink core and underglow
  for (const lx of [0.8, -0.8]) {
    K('post', lx, y(0.11), 0, 0.42, 0.17, 0.42, '#14111d')
    K('post', lx, y(0.205), 0, 0.35, 0.035, 0.35, '#c9c4da')
    K('post', lx, y(0.23), 0, 0.24, 0.025, 0.24, '#e62a80')
    K('post', lx, y(0.25), 0, 0.12, 0.04, 0.12, '#8f89a6')
    K('band', lx, y(0.11), 0, 0.425, 0.425, 0.2, '#ff4fa8', true, PI / 2)
    K('post', lx, y(0.01), 0, 0.35, 0.03, 0.35, '#ff66b8', true)
  }
  // twin chrome fork legs and a short swingarm, pink pivot caps
  for (const sx of [-1, 1]) {
    const z = sx * 0.17
    M([0.84, y(0.27), z], [0.6, y(0.7), z], 0.052, STEEL)
    M([0.68, y(0.27), z], [0.46, y(0.66), z], 0.052, '#aeb6ca')
    M([-0.8, y(0.27), z], [-0.32, y(0.46), z], 0.058, STEEL)
    M([-0.72, y(0.34), z], [-0.36, y(0.62), z], 0.034, '#aeb6ca')
    for (const [x, h, r] of [[0.76, 0.29, 0.095], [-0.77, 0.3, 0.085], [-0.32, 0.46, 0.06]]) {
      K('post', x, y(h), sx * 0.205, r, 0.06, r, '#c9c4da', false, PI / 2)
      K('post', x, y(h), sx * 0.243, r * 0.5, 0.02, r * 0.5, PINK, false, PI / 2)
    }
    K('post', -0.13, y(0.36), sx * 0.17, 0.15, 0.05, 0.15, '#c5ccdc', false, PI / 2)
    K('post', -0.13, y(0.36), sx * 0.2, 0.08, 0.03, 0.08, '#4e5467', false, PI / 2)
  }
  TU([[0.3, y(0.56), 0.19], [0.27, y(0.3), 0.2], [0.06, y(0.19), 0.2], [-0.28, y(0.2), 0.2]], 0.045, '#e28a3c', false, true)
  M([-0.28, y(0.2), 0.2], [-0.58, y(0.3), 0.2], 0.062, STEEL)
  // handlebars standing clear above the fairing
  M([0.28, y(0.94), 0], [0.2, y(1.09), 0], 0.042, STEEL)
  M([0.2, y(1.09), -0.38], [0.2, y(1.09), 0.38], 0.032, '#d9d5e6')
  for (const sx of [-1, 1]) {
    K('post', 0.2, y(1.09), sx * 0.35, 0.052, 0.16, 0.052, '#15121c', false, PI / 2)
    K('round', 0.2, y(1.09), sx * 0.45, 0.048, 0.048, 0.048, '#fff0f8')
  }
  // rider: seat of the saddle dip, chest rising forward, bent leg with its boot in front of the side panel.
  // A near-black sleeve behind each limb draws the outline against the bodywork.
  const suit = '#ff62b0',
    deep = '#d8267e',
    ink = '#190b1c',
    boot = '#f43d98',
    pipe = '#ffffff'
  K('round', -0.32, y(0.91), 0, 0.18, 0.14, 0.17, suit)
  M([-0.32, y(0.92), 0], [-0.1, y(1.14), 0], 0.135, suit)
  K('round', -0.09, y(1.15), 0, 0.15, 0.14, 0.17, suit)
  M([-0.07, y(1.2), 0], [0.02, y(1.3), 0], 0.07, ink)
  M([-0.3, y(0.91), 0], [-0.08, y(1.13), 0], 0.03, pipe, true)
  for (const s of [-1, 1]) {
    const p = (x, h, z) => [x, y(h), s * z]
    const limb = (a, b, r) => {
      M([a[0], a[1], a[2] - s * 0.05], [b[0], b[1], b[2] - s * 0.05], r + 0.026, ink)
      M(a, b, r, suit)
      K('round', ...b, r * 1.08, r * 1.08, r * 1.08, suit)
    }
    const sh = p(-0.08, 1.19, 0.21),
      el = p(-0.02, 0.99, 0.33),
      ha = p(0.17, 1.095, 0.34)
    K('round', ...sh, 0.092, 0.092, 0.092, suit)
    limb(sh, el, 0.068)
    limb(el, ha, 0.058)
    K('round', ...ha, 0.075, 0.068, 0.075, ink)
    M(p(-0.07, 1.19, 0.3), p(-0.015, 1.01, 0.395), 0.012, pipe, true)
    M(p(-0.015, 1.01, 0.4), p(0.12, 1.085, 0.4), 0.012, pipe, true)
    const hip = p(-0.32, 0.91, 0.19),
      knee = p(0.02, 0.84, 0.3),
      ankle = p(-0.22, 0.52, 0.31)
    limb(hip, knee, 0.092)
    limb(knee, ankle, 0.07)
    K('round', ...p(0.02, 0.84, 0.37), 0.072, 0.072, 0.04, deep)
    M(p(-0.29, 0.965, 0.27), p(0.02, 0.925, 0.36), 0.013, pipe, true)
    // tall boot: cuff, two buckles, flat dark sole on a peg
    M(p(-0.155, 0.64, 0.33), p(-0.235, 0.46, 0.33), 0.082, boot)
    K('round', ...p(-0.19, 0.43, 0.33), 0.135, 0.07, 0.075, boot)
    K('box', ...p(-0.18, 0.375, 0.33), 0.26, 0.04, 0.14, ink)
    for (const h of [0.51, 0.6]) {
      const x = -0.235 + 0.44 * (h - 0.46)
      K('box', ...p(x, h, 0.415), 0.13, 0.026, 0.02, pipe, true, 0, 0, -0.42)
    }
    M(p(-0.17, 0.345, 0.14), p(-0.17, 0.345, 0.38), 0.024, STEEL)
  }
  B.PL(g, 'num14', 256, 256, logoNum, 0.22, y(0.55), 0.232, 0.25, 0.2, PI / 2)
  // plinth lettering and the backdrop with the original logo
  ctx.sign('Dirt Angel', 17.3, 0.16, 74.0 - 1.28 * DIRT_PR - 0.02, 1.9, 0.2, '#2b2236', 0, '#ff9ccf')
  const bd = rig(15.55, 0, 74.0, 0, 1)
  bd.K('box', 0, 1.9, 0, 0.12, 3.8, 4.0, '#2b2236')
  bd.K('box', 0.07, 2.2, 0, 0.04, 1.75, 3.4, '#120c12')
  bd.K('post', 0.2, 1.1, -1.8, 0.08, 2.2, 0.08, STEEL)
}
