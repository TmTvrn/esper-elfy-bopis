// The Turbo Puff racer (Pitlane Puff) in Crawler Canyon.
import {PI, rig, slab, STEEL, GUN, INK, canyonMark} from './toy-display-kit.mjs'
import {cos, sin, ctx} from '../../core/scene-context.mjs'
import puffMark from '../../../../art-source/shelf-atlas/display-lab/studies/claude/vendor-production/derivatives/game/faces/retail__turbo-slug-pocket-racer/mark.webp?inline'

const puffBurst = (g, w, h) => {
  g.fillStyle = '#c4151c'
  g.fillRect(0, 0, w, h)
  g.fillStyle = '#ffe9b8'
  g.beginPath()
  for (let i = 0; i < 28; i++) {
    const t = (i * PI) / 14,
      r = i % 2 ? 0.32 : 0.49
    g.lineTo(w * (0.5 + cos(t) * r), h * (0.5 + sin(t) * r))
  }
  g.fill()
}

// ===== R2 · Turbo Puff, Pitlane Puff ==================================================================================
export function turboPuff(g, face) {
  const OR = '#ff8a1c',
    RED = '#d4202a',
    CREAM = '#fff0d0'
  const f = rig(28.8, 0, 78.3, 0, 1)
  const top = slab(f, -0.54, 0, 3.66, 1.68, 0.28, '#2d1f2a', '#ffd9a0', '#ff7a3a')
  // Warm honey-wood pit-lane deck planks & dark steel corner bumper blocks (matches 03.png slatted pit deck).
  for (let i = 0; i < 6; i++) {
    const pz = -0.71 + i * 0.284
    const p0 = f.W(-2.29, top + 0.006, pz),
      p1 = f.W(1.21, top + 0.006, pz),
      p2 = f.W(1.21, top + 0.006, pz + 0.244),
      p3 = f.W(-2.29, top + 0.006, pz + 0.244)
    face(
      [p0, p1, p2, p3],
      i % 2 ? '#d6833e' : '#e4964c',
      i % 2 ? '#f2ad62' : '#ffbe74',
      i % 2 ? '#f2ad62' : '#ffbe74',
      i % 2 ? '#c67334' : '#d88642',
    )
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      f.K('box', -0.54 + sx * 1.84, 0.15, sz * 0.84, 0.12, 0.3, 0.12, '#1b1622')
      f.K('seed', -0.54 + sx * 1.84, 0.3, sz * 0.84, 0.028, 0.028, 0.028, STEEL)
    }
  const B = rig(28.8, top, 78.3, -0.125, 1.3),
    {K, M, W} = B
  const wheels = [-0.557, 0.519]
  // Tangerine flanks taper under the nose. A three-plane chamfer catches the sunset above the bolt.
  const sections = [
    [-0.872, 0.286, 0.748],
    [-0.604, 0.384, 0.826],
    [-0.286, 0.37, 0.761],
    [0.162, 0.367, 0.76],
    [0.49, 0.398, 0.857],
    [0.745, 0.326, 0.803],
    [0.917, 0.265, 0.654],
  ]
  for (let j = 1; j < sections.length; j++) {
    const flank = ([x, r, y], s) =>
      [[x, 0.279, r * 0.71 * s], [x, 0.411, r * s], [x, y - 0.082, r * s], [x, y, r * 0.78 * s], [x, y, 0]].map(p => W(...p))
    const tones = [
      ['#773033', '#ac3222', '#df4617', '#c03413'],
      ['#b83713', '#dc4815', '#ff9725', '#fb751a'],
      ['#ff981d', '#ffa425', '#ffe092', '#ffc95c'],
      ['#ff9b1b', '#ffbf39', '#ff9b1b', '#ff9d24'],
    ]
    for (const s of [-1, 1]) {
      const p = flank(sections[j - 1], s),
        q = flank(sections[j], s)
      for (let k = 0; k < 4; k++) face([p[k], q[k], q[k + 1], p[k + 1]], ...tones[k])
      if (j === 1) face([...p, W(sections[0][0], 0.279, 0)], '#8c2426', '#b32c16', '#d34d1a', '#ffae34', '#ff8021', '#772031')
      if (j === sections.length - 1)
        face([...q, W(sections[j][0], 0.279, 0)], '#953437', '#d84b16', '#ff7f14', '#ffaf44', '#ff8b21', '#b52f1a')
    }
  }
  // Sculpted hood air scoop ridge & chamfered nose cowl.
  K('round', 0.76, 0.56, 0, 0.174, 0.226, 0.337, OR)
  K('box', 0.54, 0.875, 0, 0.34, 0.055, 0.2, '#ffad32', false, 0, 0, -0.14)
  K('box', 0.68, 0.855, 0, 0.04, 0.045, 0.15, '#261928', false, 0, 0, -0.14)
  K('box', -0.019, 0.322, 0, 1.524, 0.118, 0.56, '#893129')
  for (const wx of wheels) M([wx, 0.336, -0.42], [wx, 0.336, 0.42], 0.056, GUN)
  // Ribbed bucket, padded safety hoop and a tilted steering yoke.
  K('box', -0.084, 0.768, 0, 0.395, 0.094, 0.395, INK)
  K('box', -0.285, 0.9, 0, 0.103, 0.347, 0.432, GUN, false, 0, 0, 0.181)
  for (let i = -2; i <= 2; i++) K('round', -0.235, 0.908, i * 0.074, 0.057, 0.167, 0.043, '#473646', false, 0, 0, 0.181)
  M([-0.376, 1.206, -0.202], [-0.376, 1.206, 0.202], 0.038, OR)
  M([0.339, 0.75, 0], [0.24, 0.967, 0], 0.035, GUN)
  M([0.24, 0.967, -0.14], [0.24, 0.967, 0.14], 0.026, '#da4435')
  for (const sx of [-1, 1]) {
    M([-0.33, 0.745, sx * 0.247], [-0.376, 1.206, sx * 0.202], 0.038, OR)
    M([0.177, 0.936, sx * 0.145], [0.32, 1.01, sx * 0.145], 0.046, INK)
    M([0.32, 1.01, sx * 0.145], [0.326, 1.016, 0], 0.029, GUN)
    const zap = [[-0.322, 0.396], [0.023, 0.574], [-0.137, 0.577], [0.203, 0.725], [0.34, 0.738], [0.019, 0.62], [0.169, 0.614]]
    const bolt = (...ids) =>
      face(
        ids.map(i => W(...zap[i], sx * 0.396)),
        '#ffe199',
        '#fff9db',
        '#ffedc3',
      )
    bolt(0, 1, 6)
    bolt(1, 2, 5)
    bolt(1, 5, 6)
    bolt(2, 3, 5)
    bolt(3, 4, 5)
    // Cast fenders and knobby tyres with inset six-point turbine hubs.
    for (const wx of wheels) {
      K('round', wx, 0.651, sx * 0.381, 0.353, 0.155, 0.194, OR)
      K('post', wx, 0.336, sx * 0.425, 0.314, 0.219, 0.314, '#211927', false, PI / 2)
      K('post', wx, 0.336, sx * 0.542, 0.214, 0.036, 0.214, '#613548', false, PI / 2)
      const polar = (t, r, d) => W(wx + r * cos(t), 0.336 + r * sin(t), sx * d)
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6,
          b = a + PI / 6
        K(
          'box',
          wx + 0.313 * cos(a),
          0.336 + 0.313 * sin(a),
          sx * 0.427,
          0.046,
          0.125,
          0.231,
          i % 2 ? '#403144' : '#312537',
          false,
          0,
          0,
          a,
        )
        face(
          [polar(a, 0.209, 0.566), polar(b, 0.209, 0.566), polar(b, 0.168, 0.567), polar(a, 0.168, 0.567)],
          '#fbd18b',
          '#fff6cb',
          '#ad7359',
          '#df9664',
        )
        face(
          [polar(a, i % 2 ? 0.084 : 0.171, 0.578), polar(b, i % 2 ? 0.171 : 0.084, 0.578), polar(a, 0, 0.594)],
          i % 2 ? '#ffd778' : '#ff9a20',
          i % 2 ? '#f66b16' : '#fff49a',
          '#f83b17',
        )
      }
      K('stone', wx, 0.336, sx * 0.597, 0.062, 0.062, 0.028, RED)
    }
    // Expressive alien pit-buggy face: stacked twin glowing amber headlamp pods per side + protective cowls.
    for (const [hy, hr] of [[0.625, 0.084], [0.515, 0.072]]) {
      K('post', 0.912, hy, sx * 0.178, hr, 0.062, hr, GUN, false, 0, 0, PI / 2)
      K('post', 0.948, hy, sx * 0.178, hr * 0.78, 0.024, hr * 0.78, '#ffdf77', true, 0, 0, PI / 2)
      K('seed', 0.96, hy + 0.01, sx * 0.178, hr * 0.34, hr * 0.34, hr * 0.22, '#fff9e0', true)
    }
    // Sculpted twin curved chrome exhaust header pipes snaking from the flank into the snail turbo.
    M([-0.22, 0.46, sx * 0.36], [-0.46, 0.54, sx * 0.42], 0.03, STEEL)
    M([-0.46, 0.54, sx * 0.42], [-0.66, 0.74, sx * 0.37], 0.032, '#c97b42')
    M([-0.66, 0.74, sx * 0.37], [-0.72, 0.88, sx * 0.28], 0.03, STEEL)
    M([-0.34, 0.42, sx * 0.35], [-0.56, 0.52, sx * 0.43], 0.024, '#9da5b8')
    M([-0.56, 0.52, sx * 0.43], [-0.74, 0.74, sx * 0.36], 0.026, '#c97b42')
    K('post', -0.46, 0.54, sx * 0.42, 0.042, 0.038, 0.042, '#e76622', false, 0, 0, 0.55)
    K('post', -0.66, 0.74, sx * 0.37, 0.044, 0.036, 0.044, '#e76622', false, 0, 0, 0.85)
  }
  // Cheeky sculpted front bumper smile, central radiator mesh & chrome bumperette rivets.
  K('box', 0.855, 0.436, 0, 0.132, 0.081, 0.664, '#923429')
  K('box', 0.92, 0.438, 0, 0.045, 0.068, 0.46, '#251b2a')
  for (let i = -2; i <= 2; i++) K('box', 0.942, 0.438, i * 0.078, 0.014, 0.052, 0.024, '#ffad32')
  for (const sx of [-1, 1]) K('seed', 0.92, 0.438, sx * 0.28, 0.026, 0.026, 0.026, STEEL)
  // the turbo: a silver snail housing, red fan face on both sides, a red collar, wastegate cap, then the swirled cream exhaust cone
  K('post', -0.7, 0.928, 0, 0.271, 0.56, 0.271, STEEL, false, PI / 2)
  K('post', -0.7, 1.22, 0, 0.085, 0.08, 0.085, RED) // anodized red turbo wastegate cap
  K('post', -0.7, 1.27, 0, 0.052, 0.03, 0.052, '#ffad32')
  for (const sx of [-1, 1]) {
    K('post', -0.7, 0.928, sx * 0.305, 0.276, 0.068, 0.276, '#e76622', false, PI / 2)
    K('post', -0.7, 0.928, sx * 0.344, 0.223, 0.032, 0.223, '#691633', false, PI / 2)
    const fan = (a, r, d) => W(-0.7 + r * cos(a), 0.928 + r * sin(a), sx * d)
    for (let i = 0; i < 10; i++) {
      const a = (i * PI) / 5
      face([fan(a, 0.035, 0.398), fan(a + 0.143, 0.218, 0.364), fan(a + 0.388, 0.218, 0.365)], '#ffc770', '#e12e18', '#ff7450')
    }
    K('round', -0.7, 0.928, sx * 0.393, 0.067, 0.067, 0.052, STEEL)
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3
      K('seed', -0.7 + cos(a) * 0.26, 0.928 + sin(a) * 0.26, sx * 0.336, 0.016, 0.016, 0.016, STEEL) // riveted turbo shroud bolts
    }
  }
  K('post', -0.99, 0.93, 0, 0.177, 0.193, 0.177, RED, false, 0, 0, PI / 2)
  for (let i = 0; i < 6; i++) {
    const r = 0.229 - i * 0.034
    K(
      'round',
      -1.127 - i * 0.121,
      0.93 + 0.018 * sin(i * 2),
      0.02 * cos(i * 2),
      0.135 - i * 0.013,
      r,
      r,
      i % 2 ? CREAM : '#ffdfad',
      false,
      i * 0.7,
      0,
      -0.28,
    )
    K('band', -1.1 - i * 0.121, 0.93 + 0.016 * sin(i * 2), 0.018 * cos(i * 2), r * 0.92, r * 0.92, 0.14, '#d99559', false, 0, PI / 2, -0.22)
  }
  K('stone', -1.79, 0.932, 0, 0.048, 0.042, 0.042, CREAM)
  // header: a red burst board behind the toy with flames, facing the aisle
  const bd = rig(28.37, 0, 80.5, 0, 1)
  bd.K('box', 0, 2.01, 0, 3.14, 3.774, 0.1, '#88122c')
  bd.K('box', 0, 2.01, -0.06, 3.0, 3.62, 0.03, '#c4151c')
  bd.PL(g, 'turbopuff', 512, 384, puffBurst, 0, 2.67, -0.12, 2.95, 2.22, -PI / 2)
  canyonMark(g, bd, puffMark, 2.67, -0.146, 2.91, 1)
  for (const s of [-1, 1]) {
    bd.K('box', s * 1.511, 2.891, -0.089, 0.021, 1.818, 0.018, '#ff6141', true)
    f.K('box', -0.54 + s * 1.65, 0.18, -0.85, 0.059, 0.146, 0.018, '#ffad32', true)
    // Symmetrical sculpted 3D flame wedges framing both lower corners of the crimson Turbo Puff backdrop.
    for (let i = 0; i < 5; i++) {
      bd.K(
        'tri',
        s * (-1.32 + i * 0.15),
        0.54 + i * 0.08,
        -0.092,
        0.32,
        0.76 - i * 0.09,
        0.035,
        i % 2 ? '#ffc23a' : '#ff8a1c',
        false,
        0,
        0,
        (s * PI) / 2.4,
      )
    }
  }
  bd.K('box', 0, 3.832, -0.076, 2.929, 0.025, 0.035, '#ff8057', true)
  for (const sx of [-1, 1]) bd.K('post', sx * 1.55, 0.9, -0.2, 0.07, 1.8, 0.07, '#2d1f2a')
  ctx.sign('Turbo Puff  ·  Pitlane', 28.3, 0.184, 77.4, 2.4, 0.18, '#2d1f2a', 0, '#ffd9a0')
}
