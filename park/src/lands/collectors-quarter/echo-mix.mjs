// Echo Mix: a palm-sized spiral shell with one dial, on its station in the Listening Room.
import {cos, sin} from '../../core/scene-context.mjs'

export function buildEchoMix(kit) {
  const {
    put,
    sign,
    frame,
    Y1,
    LIME,
    AMETH,
    COB,
    TAN,
    PINK,
    YEL,
    AQUA,
    CORAL,
    plate,
    spiralInk,
    spiralShell,
    pt,
    join,
    turned,
    wire,
    gold,
    silver,
    pool,
    inkPulse,
    brassPulse,
    ivoryPulse,
    sequence,
    press,
    headSet,
    sampleShelf,
    PI,
  } = kit
  // Station at (-9.7, 70.0), facing south. Plinth 1.1 x 0.8 m (x -10.25..-9.15, z 69.6..70.4), 1.25 m east of the island L2/I.
  // =====================================================================================================
  {
    const f = frame(-9.7, Y1, 70.0, -PI / 2)
    const CH = '#232634'
    sampleShelf(f, 1.1, 0.8, 0.8)
    f.part('box', 0, 0.808, 0, 1.14, 0.032, 0.84, '#f8f4fc')
    sign('Echo Mix', ...f.at(0.158, 0.698, 0.415), 0.608, 0.092, '#e1dcec', f.ry, '#232634')
    // card and sculpted wave shoulder
    f.part('box', 0, 1.3, -0.33, 1.1, 1.0, 0.04, '#1b1d28')
    const WAVE = [0.04, 0.1, 0.05, 0.14, 0.08, 0.03, 0.09, 0.15, 0.06, 0.11, 0.04]
    WAVE.forEach((hh, i) => {
      const u = -0.5 + i * 0.1
      f.part('box', u, 1.8 + hh / 2, -0.33, 0.1, hh, 0.04, '#1b1d28')
      f.part('box', u, 1.8 + hh + 0.006, -0.31, 0.1, 0.016, 0.014, u < 0 ? COB : TAN, 0, 0, true)
    })
    f.part('box', 0, 1.74, -0.305, 0.2, 0.05, 0.012, '#3a3f52')
    plate(...f.at(0, 1.58, -0.308), 0.96, 0.26, f.ry, 'echo-head', (a, cw, ch) => {
      a.fillStyle = CH
      a.fillRect(0, 0, cw, ch)
      spiralInk(a, ch * 0.52, ch * 0.5, ch * 0.34, ch * 0.075)
      a.fillStyle = '#fff2ce'
      a.font = `900 ${Math.round(ch * 0.64)}px sans-serif`
      a.textAlign = 'left'
      a.textBaseline = 'middle'
      a.fillText('ECHO MIX', ch * 1.06, ch * 0.52, cw - ch * 1.15)
    })
    // clear blister: a pale rounded frame round the shell
    for (const [u, h, w, hh] of [[0, 0.84, 0.7, 0.025], [0, 1.4, 0.7, 0.025], [-0.35, 1.12, 0.025, 0.58], [0.35, 1.12, 0.025, 0.58]])
      f.part('box', u, h, -0.27, w, hh, 0.03, '#bfe6f2')
    for (const [u, h] of [[-0.33, 0.86], [0.33, 0.86], [-0.33, 1.38], [0.33, 1.38]])
      f.part('seed', u, h, -0.27, 0.045, 0.045, 0.03, '#bfe6f2')
    // the shell, leaning back, in a low cradle
    f.part('post', 0, 0.835, -0.12, 0.2, 0.04, 0.2, '#8d99a8')
    const d = f.plane(0, 1.1, -0.14, -0.3)
    spiralShell(d, 0, 0, 0.03, 1.15)
    // A tilted synth bank below the original shell (exact count: 8 color-coded pads).
    // Beveled side cheeks, glowing jog-dial bezel, recessed meter, coiled patch lead and sculpted alien headphones.
    const deck = f.plane(-0.035, 0.939, 0.177, -0.876)
    deck.p('box', 0, 0, 0, 0.67, 0.345, 0.068, '#6c4c6e')
    for (const s of [-1, 1]) deck.p('box', s * 0.344, 0, 0.008, 0.026, 0.356, 0.082, '#462d4e')
    deck.p('box', 0, 0, 0.036, 0.64, 0.316, 0.012, '#1e1b35')
    // Silver rotary jog-dial with glowing aqua collar and brass indicator cap
    deck.p('post', -0.197, 0.005, 0.057, 0.086, 0.055, 0.086, '#98a0ae', 0, false, PI / 2)
    deck.p('post', -0.197, 0.005, 0.09, 0.067, 0.018, 0.067, '#e4e7e5', 0, false, PI / 2)
    deck.p('box', -0.197, 0.045, 0.105, 0.014, 0.041, 0.01, '#ff8a1f', 0, true)
    const pads = [PINK, COB, YEL, AQUA, CORAL, LIME, TAN, AMETH]
    for (let i = 0; i < 8; i++) {
      const a = -0.044 + 0.094 * (i % 4),
        b = -0.087 + 0.087 * (i >> 2)
      deck.p('box', a, b, 0.051, 0.083, 0.075, 0.036, pads[i])
      deck.p('box', a, b, 0.071, 0.075, 0.059, 0.008, pads[i], 0, true)
    }
    deck.p('box', 0.045, 0.092, 0.044, 0.255, 0.074, 0.012, '#121024')
    for (let i = 0; i < 5; i++)
      deck.p('box', -0.047 + i * 0.044, 0.088, 0.053, 0.027, 0.033 + i * 0.012, 0.011, i < 3 ? AQUA : TAN, 0, true)
    // Coiled/looped neon patch cable with gold jack collars
    deck.p('post', 0.233, 0.088, 0.06, 0.02, 0.03, 0.02, '#e2a23c', 0, false, PI / 2)
    wire(
      [
        deck.P(0.233, 0.088, 0.071),
        f.at(0.25, 1.08, 0.11),
        f.at(0.3, 1.17, 0.08),
        f.at(0.42, 1.24, 0.02),
        f.at(0.45, 1.16, -0.17),
        f.at(0.42, 1.1, -0.292),
      ],
      0.015,
      ['#fcd039', '#d6ff38', '#ffffc2', '#d58528'],
    )
    // Both earpieces hang from the original bridge, outside the shell.
    for (const side of [-1, 1]) {
      const u = side * 0.343
      wire([f.at(u, 1.398, -0.27), f.at(u, 1.398, -0.064), f.at(u, 1.428, -0.055)], 0.018, gold)
      const pair = frame(...f.at(u, 1.126, -0.114), side < 0 ? -1.91 : -1.64)
      headSet(pair.at, side < 0 ? 4 : 5, 0.84)
      const curl = sequence(25, i =>
        f.at(u + side * 0.101 + 0.023 * cos(i * 1.09), 1.052 - (0.193 * i) / 24, -0.097 + 0.022 * sin(i * 1.09)),
      )
      wire(
        [...curl, f.at(u + side * 0.079, 0.837, 0.023), f.at(u + side * 0.052, 0.835, 0.076)],
        0.009,
        side < 0 ? gold : ['#132399', '#29d6ff', '#94ffff', '#1548ce'],
      )
    }
    // Mirror-polished platter sectors, small gain switches, trim and a bright pressed pad.
    press(deck.P, -0.197, 0.005, 20, [
      [0.097, 0.048, '#faad3a'],
      [0.098, 0.054, '#9cdbff'],
      [0.085, 0.08, inkPulse],
      [0.073, 0.098, ['#657298', '#dde0ea', '#fff8f1', '#929acc', '#72738a']],
      [0, 0.102, '#fffaf0'],
    ])
    for (let i = 0; i < 3; i++) {
      const x = -0.244 + i * 0.042
      press(deck.P, x, -0.119, 6, [[0.016, 0.042, '#87503d'], [0.012, 0.056, ivoryPulse], [0, 0.061, ivoryPulse]])
      wire([deck.P(x, -0.119, 0.054), deck.P(x, -0.116 + i * 0.006, 0.089)], 0.006, silver)
    }
    for (const side of [-1, 1]) wire([deck.P(side * 0.332, -0.168, 0.054), deck.P(side * 0.332, 0.167, 0.054)], 0.007, gold)
    const tap = deck.P(0.238, -0.087, 0.076)
    deck.p('box', 0.238, -0.087, 0.077, 0.064, 0.047, 0.004, '#91ffff', 0, true)
    pool(...f.at(0.2, 0.825, 0.26), 0.183, 0.19, '#26fff5', 0.55)
    // A three-eyed music fan perched on the outer corner of the demo.
    // The final joint shares its coordinates with the front right pad.
    const fan = frame(-9.184, Y1, 69.957, -2.12),
      A = fan.at
    const citrus = ['#cc3b31', '#ff922a', '#ffda41', '#ffaa2b', '#cb4422']
    turned(...A(-0.062, 0.817, -0.027), 10, [
      [0.09, 0, '#202039'],
      [0.126, 0.075, '#08646b'],
      [0.137, 0.107, '#164256'],
      [0.143, 0.115, '#168c8b'],
      [0.14, 0.173, '#06455b'],
      [0.147, 0.182, '#25a1a3'],
      [0.149, 0.24, '#0b405b'],
      [0.166, 0.278, '#208889'],
      [0.134, 0.325, '#124354'],
      [0.072, 0.374, '#072f42'],
    ])
    wire([A(-0.068, 0.855, 0.074), A(-0.056, 1.039, 0.127), A(-0.119, 1.15, 0.099)], 0.012, gold)
    press(A, 0.013, 1.056, 9, [[0.048, 0.105, brassPulse], [0.037, 0.124, inkPulse], [0.023, 0.127, brassPulse], [0, 0.129, '#b04722']])
    wire([A(-0.17, 1.075, 0.014), A(-0.218, 1.123, 0.166), A(-0.174, 1.108, 0.262)], 0.057, ['#0f2638', '#286576', '#34a788', '#034055'])
    const palm = A(-0.174, 1.105, 0.268)
    wire([palm, A(-0.137, 1.059, 0.314), tap], 0.028, citrus)
    put('round', ...palm, 0.065, 0.058, 0.054, '#ff9a24')
    put('stone', ...tap, 0.026, 0.022, 0.024, '#9bff91', 0, 0, 0, true)
    wire([A(0.053, 1.094, 0.007), A(0.196, 1.088, 0.084), A(0.227, 1.265, 0.044)], 0.047, ['#10233d', '#25818e', '#0a4c6b', '#104b51'])
    turned(...A(0, 1.352, 0), 14, [
      [0, -0.19, '#b92732'],
      [0.139, -0.153, '#f6552f'],
      [0.207, -0.075, '#ff7724'],
      [0.225, 0.038, '#ffac23'],
      [0.192, 0.132, '#ffca32'],
      [0.127, 0.176, '#ffe750'],
      [0, 0.198, '#fff3a2'],
    ])
    // A tilted brow, cheek dimples and a curved open mouth.
    for (const i of [-1, 0, 1]) {
      const x = i * 0.117,
        y = 1.39 + 0.036 * i - 0.024 * i * i,
        z = i ? 0.19 : 0.226
      press(A, x, y, 10, [
        [0.058, z - 0.041, '#e26820'],
        [0.054, z + 0.003, '#ffdd84'],
        [0.047, z + 0.017, '#951665'],
        [0.04, z + 0.03, '#3b0d52'],
        [0, z + 0.041, '#160829'],
      ])
      fan.part('stone', x - 0.015, y + 0.017, z + 0.038, 0.014, 0.014, 0.008, '#fffbe0', 0, 0, true)
    }
    const grin = (x, y, c) => pt(A(x, 1.306 + y + 0.28 * x, 0.217 - 1.45 * x * x), c)
    const smile = sequence(8, i => 0.108 * ((2 * i) / 7 - 1))
    const arc = (h, c) => smile.map(x => grin(x, h + 0.046 * (x / 0.108) ** 2, c))
    join(arc(0.008, inkPulse), arc(-0.037, '#620b37'), false)
    join(arc(-0.037, '#ff4372'), arc(-0.065, '#ff797e'), false)
    for (const side of [-1, 1]) {
      const u = -0.059 + side * 0.048
      wire([A(u, 1.5, 0.077), A(u - 0.035, 1.596, 0.106), A(u - 0.088, 1.668, 0.116)], 0.011, gold)
      fan.part('stone', u - 0.088, 1.668, 0.116, 0.024, 0.036, 0.025, side < 0 ? PINK : YEL, 0.42, 0, true)
      press(A, side * 0.212, 1.328 + side * 0.048, 10, [
        [0.087, -0.058, '#072536'],
        [0.102, 0.005, '#132238'],
        [0.089, 0.076, '#eee0ff'],
        [0.074, 0.104, COB],
        [0.06, 0.122, '#515597'],
        [0, 0.126, '#99dcff'],
      ])
    }
    wire(
      sequence(13, i => A(0.236 * cos((i * PI) / 12), 1.355 + 0.235 * sin((i * PI) / 12) + 0.042 * cos((i * PI) / 12), -0.03)),
      0.025,
      silver,
    )
    wire([A(0.227, 1.245, 0.047), A(0.239, 1.307, 0.135), A(0.213, 1.365, 0.148)], 0.033, citrus)
    fan.part('stone', 0.229, 1.32, 0.132, 0.058, 0.062, 0.045, '#ffae28', 0, 0, true)
    // Tiny front-left counter shelf story: brass tuning fork, translucent aqua sound-vial & colorful wave tent card
    f.part('box', -0.44, 0.836, 0.27, 0.11, 0.028, 0.085, '#35234a')
    wire([f.at(-0.465, 0.85, 0.27), f.at(-0.465, 0.905, 0.27)], 0.007, gold)
    wire(
      [
        f.at(-0.488, 0.965, 0.27),
        f.at(-0.484, 0.912, 0.27),
        f.at(-0.465, 0.902, 0.27),
        f.at(-0.446, 0.912, 0.27),
        f.at(-0.442, 0.965, 0.27),
      ],
      0.007,
      gold,
    )
    f.part('post', -0.412, 0.878, 0.27, 0.02, 0.066, 0.02, AQUA, 0, 0, true)
    f.part('post', -0.412, 0.916, 0.27, 0.022, 0.014, 0.022, '#e5a244')
    const ec = f.plane(-0.29, 0.868, 0.33, -0.24)
    ec.p('box', 0, 0, 0, 0.12, 0.09, 0.014, '#271f3c')
    ec.p('box', 0, 0.016, 0.009, 0.09, 0.022, 0.006, TAN, 0, true)
    ec.p('box', 0, -0.012, 0.009, 0.09, 0.016, 0.006, AQUA, 0, true)
    // snap-on dock on the plinth top with its cobalt ring, and two short motion ticks
    f.part('post', 0.4, 0.826, 0.2, 0.1, 0.02, 0.1, '#8a8aa8')
    f.part('band', 0.4, 0.84, 0.2, 0.1, 0.1, 0.3, COB, 0, PI / 2, true)
    f.part('box', 0.27, 0.9, 0.2, 0.012, 0.07, 0.012, YEL, 0.5, 0, true)
    f.part('box', 0.5, 0.9, 0.2, 0.012, 0.07, 0.012, YEL, -0.5, 0, true)
  }

  // =====================================================================================================
  // TAFFY CIRCUIT PIXEL POD (Products #77, name still open against Studio #66): the kids' hero. Coral arched shell, iridescent rim round a black pixel
  // screen, lime cross pad, blue dial, one clear bead loop with a fourth bead about to slide on. New: plump candy-tube wordmark on the backdrop,
  // the #79 charging disc on the plinth, an Echo Mix snap socket on the pod's east side with a mini shell docked.
}
