// Echo Pulse and the Effects Dial: the ribbed shell, the effects display and the great alien drum.
import {cos, sin} from '../../core/scene-context.mjs'
import echoDrum from '../../../assets/logos/echopulse-drum.png?inline'

export function buildDrumShell(kit) {
  const {frame, pt, face, join, turned, wire, gold, silver, inkPulse, brassPulse, ivoryPulse, sequence, press, enamel, iplate} = kit
  // artwork remains planar in the centre, inside the ribs.
  {
    const f = frame(-10, 8.705, 68.78, -1.95),
      tilt = 1.106,
      disc = f.plane(0, 0, 0, tilt),
      P = disc.P
    const plum = '#a04a5e',
      ruby = '#ff6f61',
      rose = '#ffb59a',
      mint = '#26efdb'
    // twelve ribs: the edge scallops out and each rib stands proud
    const vinyl = (r, h, c) =>
      sequence(48, (i, a) => {
        const b = Math.max(0, (r - 0.46) / 0.46),
          rib = Math.abs(cos(6 * a)),
          R = r * (1 + 0.09 * b * rib)
        const col = c || ['#ffe3c2', '#ffb59a', '#ff8f7a'][Math.floor(i / 4) % 3]
        return pt(P(R * cos(a), R * sin(a), h + 0.07 * b * rib), col, 0.62 + 0.38 * rib)
      })
    let prev = vinyl(0.462, 0.004, brassPulse)
    for (const [r, h, c] of [
      [0.49, 0.003, plum],
      [0.529, 0.01],
      [0.54, 0.008, plum],
      [0.62, 0.01],
      [0.628, 0.012, '#d9786a'],
      [0.707, 0.008],
      [0.716, 0.008, plum],
      [0.816, 0.009],
      [0.835, 0.007, '#c96a62'],
      [0.869, 0.012],
      [0.88, 0.018, ruby],
      [0.912, 0.012, rose],
      [0.919, -0.021, ruby],
      [0.91, -0.053, '#780f37'],
      [0.816, -0.057, plum],
      [0.18, -0.063, '#8a3a52'],
      [0.18, -0.091, brassPulse],
      [0.017, -0.091, '#b0586a'],
    ]) {
      const ring = vinyl(r, h, c)
      join(prev, ring)
      prev = ring
    }
    press(P, 0, 0, 40, [[0.493, 0.004, '#854320'], [0.476, 0.023, '#ffd578'], [0.451, 0.021, '#7e391f'], [0, 0.016, '#8a3a52']])
    iplate(f, disc, tilt, 0, 0, 0.026, 0.94, 0.94, echoDrum)
    for (const [x, y, c] of [[-0.26, 0.015, '#ff8326'], [0.171, 0.195, mint], [0.095, -0.21, '#ff70ed']]) {
      press(P, x, y, 10, [[0.032, 0.026, c], [0.023, 0.045, ivoryPulse], [0, 0.054, '#ffffff']])
    }
    wire([P(0.69, 0.43, 0.1), P(0.86, 0.52, 0.12), P(0.95, 0.42, 0.12)], 0.03, gold)
    press(P, 0.95, 0.34, 10, [[0.12, 0.02, brassPulse], [0.1, 0.08, brassPulse], [0.06, 0.15, ivoryPulse], [0, 0.17, mint]])
    // The mounts seat on the back of the sloped shell.
    for (const [u, v] of [[0, 0], [-0.46, -0.27], [0.48, -0.32]]) {
      const [x, y, z] = f.at(u, 0, v)
      turned(x, y, z, 8, [[0.046, 0.5 * v, '#a54724'], [0.037, 0.412, brassPulse], [0.11, 0.431, '#9f4928'], [0.105, 0.47, '#f9c675']])
    }
    for (const side of [-1, 1]) {
      const large = side < 0,
        X = large ? -11.03 : -8.86,
        Z = large ? 68.99 : 68.72,
        Y = large ? 8.53 : 8.48
      const cab = frame(X, Y, Z, large ? -1.79 : -2.35),
        box = cab.plane(0, 0, 0, 0.29)
      const rot = large ? -0.135 : -0.175,
        S = large ? 1 : 0.77
      const C = (x, y, z) => box.P((x * cos(rot) - y * sin(rot)) * S, (y * cos(rot) + x * sin(rot)) * S, z * S)
      const axle = large ? -0.095 : 0.09
      const [ax, , az] = cab.at(axle, 0, -0.055)
      turned(ax, Y, az, 8, [
        [0.102, 0.115, '#673044'],
        [0.088, 0.198, '#ffd36b'],
        [0.022, 0.211, '#843519'],
        [0.022, 9.12 - Y, brassPulse],
        [0.102, 9.138 - Y, '#ffbd57'],
        [0.102, 9.19 - Y, '#773237'],
      ])
      wire([cab.at(-0.17 * side, 0, -0.1), f.at(0.53 * side, -0.192, -0.19), f.at(0.3 * side, 0, -0.07)], 0.046, gold)
      const records = large
        ? [[0.276, '#ff7120'], [0.405, mint], [0.504, ruby]]
        : [[0.301, '#ff5122'], [0.43, '#d153ff']]
      for (const [h, col] of records) {
        const R = large ? 0.183 : 0.159
        turned(ax, Y + h, az, 14, [
          [0.039, 0.022, '#5e212d'],
          [0.039, -0.026, '#ffd591'],
          [0.078, -0.026, brassPulse],
          [R, -0.019, col, 0.008],
          [R, 0.011, col],
          [R - 0.012, 0.024, '#ffe9a5'],
          [0.039, 0.022, col],
        ])
      }
      enamel(
        C,
        [[-0.35, -0.08], [-0.37, 0.107], [-0.253, 0.224], [0.224, 0.23], [0.34, 0.106], [0.329, -0.21], [-0.228, -0.224]],
        -0.126,
        0.072,
        '#53264b',
        '#e78549',
      )
      for (let i = 0; i < 4; i++) {
        const y = -0.093 + i * 0.055
        wire([C(side * 0.324, y, -0.11), C(side * 0.35, y, 0.044)], 0.013, gold)
      }
      if (large) {
        for (const [x, y, r] of [[-0.153, 0.068, 0.154], [0.137, 0.052, 0.126]]) {
          press(C, x, y, 14, [
            [r, 0.072, inkPulse],
            [r, 0.114, '#ed9449'],
            [r * 0.89, 0.123, '#ffe592'],
            [r * 0.81, 0.108, '#093b59'],
            [r * 0.68, 0.113, mint],
            [r * 0.39, 0.082, '#067c89'],
            [r * 0.34, 0.127, '#082c40'],
            [0, 0.149, '#031832'],
          ])
          press(C, x - 0.017, y + 0.021, 6, [[0.015, 0.146, '#7eeaff'], [0, 0.153, ivoryPulse]])
        }
        // Wide scalloped piano grin with raised black accidentals.
        for (let i = 0; i < 7; i++) {
          const x = (i - 3) * 0.062,
            y = -0.186 + 1.13 * x * x
          const a = (u, v, c) => pt(C(x + u, y + v + 2 * x * u, 0.098), c)
          face(a(-0.03, 0, '#ffba70'), a(0.03, 0, '#ffba70'), a(0.028, 0.095, ivoryPulse), a(-0.028, 0.095, ivoryPulse))
          if (i !== 2 && i < 6)
            wire([C(x + 0.03, y + 0.054, 0.111), C(x + 0.03, y + 0.098, 0.111)], 0.012, [inkPulse, inkPulse, '#492c41', inkPulse])
        }
      } else {
        press(C, -0.035, -0.047, 14, [
          [0.157, 0.072, inkPulse],
          [0.165, 0.117, '#9b204b'],
          [0.158, 0.18, '#fd4087'],
          [0.128, 0.206, '#ff9eaf'],
          [0.079, 0.16, '#fa1a77'],
          [0.052, 0.084, '#650733'],
          [0, 0.08, '#280d35'],
        ])
        for (const s of [-1, 1]) {
          const x = -0.035 + s * 0.124
          wire([C(x - 0.085, 0.133, 0.093), C(x, 0.179, 0.109), C(x + 0.085, 0.14, 0.093)], 0.028, silver)
          press(C, x, 0.105, 8, [[0.038, 0.072, inkPulse], [0.03, 0.119, brassPulse], [0, 0.126, '#ffffae']])
        }
      }
      for (const x of [-0.251, 0.253])
        press(C, x, -0.14, 6, [[0.019, 0.071, '#b9692d'], [0, 0.101, ivoryPulse]])
    }
  }
  // Turbine, nova, spiral, folding pod and the two wired demo variants.
  // The loose editions and the small reliefs on their matching cartons
}

export function buildEffectsDial(kit) {
  const {put, sign, beam, frame, Y1, FL, tau, TAN, PINK, YEL, AQUA, VIO, WOOD, PAL8, cardBack, lightRing, iplate, PI} = kit
  // and a skin of flowing glass ribbons with waveform pulses and THREE touch centres (teal upper right, orange left, magenta lower right), each a
  // pearl bead in concentric rings. The head is the master's own drum art (384 px disc, logos/echopulse-drum.png); the rim, bead relief, lashing knots,
  // body and legs are modelled round it. The tap state is the same static rings of light, now rising from the teal touch centre.
  {
    const f = frame(-10.9, Y1, 76.8, -PI / 2)
    const TILT = -0.5,
      R = 0.47,
      WOOD = '#5a3016',
      COPPER = '#b8702a',
      ROPE = '#ead7a6'
    // touch centres in head-plane metres (a right, b up), measured on the master as fractions of the rim radius
    const TOUCH = [[0.38 * R, 0.45 * R, '#aef8ff', AQUA], [-0.59 * R, 0.04 * R, '#ffd2a0', TAN], [0.21 * R, -0.46 * R, '#ffb6ff', PINK]]
    // plinth: oatmeal, pale in grayscale, with a rainbow dash trim and a plain name plate
    f.part('box', 0, 0.18, 0, 1.8, 0.36, 1.0, '#e8d6b8')
    f.part('box', 0, 0.05, 0, 1.86, 0.1, 1.06, '#b79a74')
    f.part('box', 0, 0.365, 0, 1.82, 0.03, 1.02, '#f7ecd6')
    for (let i = 0; i < 9; i++) f.part('box', -0.8 + i * 0.2, 0.27, 0.501, 0.15, 0.035, 0.006, PAL8[i % 8], 0, 0, true)
    sign('Echo Pulse', ...f.at(0, 0.13, 0.502), 1.0, 0.15, '#e8d6b8', f.ry, '#3a2858')
    // the hero drum: root legs, wood body, copper hoop, rope lashings, and the master's head art
    const h = f.plane(0, 1.0, -0.1, TILT)
    const lg = (u, v0) => beam(f.at(u * 1.25, 0.39, v0), h.P(u, -0.34, -0.1), 0.03, '#6b3b4f')
    lg(-0.34, 0.12)
    lg(0.34, 0.12)
    beam(f.at(0, 0.39, -0.4), h.P(0, 0.05, -0.16), 0.03, '#6b3b4f')
    h.p('post', 0, 0, -0.08, R * 0.97, 0.16, R * 0.97, WOOD, 0, false, PI / 2)
    h.p('post', 0, 0, -0.012, R * 1.0, 0.04, R * 1.0, COPPER, 0, false, PI / 2)
    for (let k = 0; k < 14; k++) {
      const an = (k * tau) / 14 + 0.2
      h.p('stone', R * 1.0 * cos(an), R * 1.0 * sin(an), -0.01, 0.022, 0.034, 0.02, ROPE, an)
    }
    iplate(f, h, TILT, 0, 0, 0.012, R * 2, R * 2, echoDrum)
    // three pearl beads, one in each touch centre, with a faint halo so the centres read at night and in grayscale
    for (const [a, b, pearl, col] of TOUCH) {
      h.p('seed', a, b, 0.03, 0.034, 0.034, 0.026, pearl, 0, true)
      lightRing(f, h, TILT, a, b, 0.016, 0.1, 0.005, col, 0.7)
    }
    // TAP state: a bright contact flare and two ripples on the teal touch centre, then five rings of light lifting off and widening, fading as they rise
    const [ta, tb] = TOUCH[0]
    h.p('seed', ta, tb, 0.05, 0.035, 0.035, 0.02, '#ffffff', 0, true)
    lightRing(f, h, TILT, ta, tb, 0.022, 0.09, 0.008, '#ffffff', 0.95)
    lightRing(f, h, TILT, ta, tb, 0.022, 0.18, 0.007, '#fff6d6', 0.8)
    const RING = [
      [0.07, 0.27, 0.018, AQUA, 0.95],
      [0.2, 0.35, 0.015, '#7dffb0', 0.8],
      [0.35, 0.43, 0.013, YEL, 0.62],
      [0.53, 0.52, 0.011, PINK, 0.45],
      [0.74, 0.61, 0.009, VIO, 0.3],
    ]
    for (const [c, r, t, col, op] of RING) lightRing(f, h, TILT, ta, tb, c, r, t, col, op)
    // two idle stock-size drums on the plinth: no rings, so the tap reads as the event
    for (const u of [-0.68, 0.68]) {
      const m = f.plane(u, 0.38, 0.14, TILT),
        r = 0.16
      m.p('post', 0, 0.17, -0.05, r, 0.06, r, WOOD, 0, false, PI / 2)
      m.p('post', 0, 0.17, -0.012, r * 1.03, 0.02, r * 1.03, COPPER, 0, false, PI / 2)
      iplate(f, m, TILT, 0, 0.17, 0.01, r * 2, r * 2, echoDrum)
      m.p('stone', 0, 0.0, -0.07, 0.2, 0.06, 0.1, '#6b3b4f')
    }
    // floor ripples: the tap travels into the room
    for (const [r, c] of [[1.3, '#f3b5d3'], [1.6, '#a9e6ef']])
      put('band', -10.9, FL + 0.012, 76.8 - 0.2, r, r, 0.12, c, PI / 2)
  }

  {
    const f = frame(-9.7, Y1, 70, PI / 2),
      at = (x, y, z) => f.at(x, y, 0.35 + z)
    cardBack(
      (k, x, y, z, w, h, d, c, tilt = 0, lit = false) => f.part(k, x, y, 0.35 + z, w, h, d, c, 0, tilt, lit),
      at,
      at,
      1.1,
      0.86,
      1.79,
      0,
    )
    f.part('box', 0, 0.44, 0.405, 0.96, 0.56, 0.02, '#5a1b52')
    for (const s of [-1, 1]) f.part('box', s * 0.3, 0.44, 0.42, 0.05, 0.5, 0.02, '#ffb533', s * 0.5)
    const g = frame(-8.2, Y1, 70, PI / 2),
      pl = g.plane(0, 0.67, 0.1575, 0.12)
    cardBack((k, x, y, z, w, h, d, c, tilt = 0, lit = false) => pl.p(k, x, y, z, w, h, d, c, 0, lit, tilt), pl.P, pl.P, 0.78, 0.03, 0.79, 1)
    g.part('box', 0, 0.33, 0.285, 0.68, 0.42, 0.02, '#0f4a55')
    for (const s of [-1, 1]) g.part('box', s * 0.2, 0.33, 0.3, 0.045, 0.38, 0.02, '#ff8a3c', s * 0.5)
  }
}

export function buildEchoPulseDrum(kit) {
  const {
    sign,
    frame,
    Y1,
    LIME,
    COB,
    TAN,
    PINK,
    YEL,
    AQUA,
    CORAL,
    spiralInk,
    turned,
    wire,
    gold,
    silver,
    inkPulse,
    brassPulse,
    sequence,
    press,
    sampleShelf,
    tplate,
    PI,
  } = kit
  {
    const f = frame(-8.2, Y1, 70.0, -PI / 2)
    const CH = '#1b1d28',
      GL = '#bfe6f2',
      STEEL = '#c9cfd8',
      PEARL = '#f1ecf7',
      DARK = '#2c2e40'
    sampleShelf(f, 0.8, 0.62, 0.55)
    f.part('box', 0, 0.635, 0, 0.82, 0.03, 0.57, '#f6f2fa')
    sign('Effects Dial', ...f.at(0.113, 0.514, 0.287), 0.453, 0.078, '#e1dcec', f.ry, '#232634')
    f.part('box', 0, 0.655, -0.17, 0.5, 0.03, 0.16, '#9d98b4')
    const TL = -0.12,
      pl = f.plane(0, 0.67, -0.14, TL)
    // the hanging card, its sound-wave shoulder and hang slot
    pl.p('box', 0, 0.4, 0, 0.78, 0.8, 0.035, CH)
    const WAVE = [0.04, 0.1, 0.05, 0.14, 0.08, 0.03, 0.09, 0.15, 0.06, 0.11, 0.04]
    WAVE.forEach((hh, i) => {
      const u = -0.45 + i * 0.09
      if (Math.abs(u) > 0.41) return
      pl.p('box', u, 0.8 + hh / 2, 0, 0.09, hh, 0.035, CH)
      pl.p('box', u, 0.8 + hh + 0.004, 0.012, 0.09, 0.01, 0.012, u < 0 ? COB : TAN, 0, true)
    })
    pl.p('box', 0, 0.86, 0.02, 0.16, 0.035, 0.012, '#4a4560')
    tplate(f, pl, TL, 0, 0.72, 0.0195, 0.7, 0.14, 'dial-head', (a, cw, ch) => {
      a.fillStyle = CH
      a.fillRect(0, 0, cw, ch)
      spiralInk(a, ch * 0.52, ch * 0.5, ch * 0.34, ch * 0.075)
      a.fillStyle = '#fff2ce'
      a.font = `900 ${Math.round(ch * 0.57)}px sans-serif`
      a.textAlign = 'left'
      a.textBaseline = 'middle'
      a.fillText('EFFECTS DIAL', ch * 1.05, ch * 0.52, cw - ch * 1.15)
    })
    tplate(f, pl, TL, 0, 0.05, 0.0195, 0.5, 0.06, 'dial-foot', (a, cw, ch) => {
      a.fillStyle = CH
      a.fillRect(0, 0, cw, ch)
      a.fillStyle = '#aeb6c4'
      a.font = `700 ${Math.round(ch * 0.62)}px sans-serif`
      a.textAlign = 'center'
      a.textBaseline = 'middle'
      a.fillText('E C H O   M I X', cw / 2, ch * 0.54, cw * 0.9)
    })
    // clear blister: two cavities, one for the device and one for the cable
    for (const [b0, b1] of [[0.34, 0.58], [0.09, 0.3]])
      for (const [a, b, w, hh] of [
        [0, b0, 0.72, 0.02],
        [0, b1, 0.72, 0.02],
        [-0.36, (b0 + b1) / 2, 0.02, b1 - b0],
        [0.36, (b0 + b1) / 2, 0.02, b1 - b0],
      ])
        pl.p('box', a, b, 0.03, w, hh, 0.03, GL)
    // the device, kept whole: pearl slab with rounded ends, dark control panel, knurled dial, three bars, display, power ring
    const B = 0.46
    pl.p('box', 0, B, 0.04, 0.56, 0.17, 0.05, PEARL)
    for (const s of [-1, 1]) pl.p('post', s * 0.28, B, 0.04, 0.085, 0.05, 0.085, PEARL, 0, false, PI / 2)
    pl.p('box', -0.14, B, 0.067, 0.27, 0.15, 0.01, DARK)
    for (const k of [-1, 0, 1]) pl.p('box', -0.235, B + k * 0.042, 0.075, 0.065, 0.014, 0.008, COB, 0, true)
    pl.p('post', -0.12, B, 0.082, 0.066, 0.025, 0.066, STEEL, 0, false, PI / 2)
    press(pl.P, -0.12, B, 16, [
      [0.078, 0.073, AQUA],
      [0.07, 0.09, ['#242340', '#b5aed0']],
      [0.06, 0.101, ['#545371', '#dfedff', '#8a8ea6', '#fdf7ef']],
      [0, 0.103, '#dddfee'],
    ])
    pl.p('box', -0.12, B + 0.03, 0.106, 0.008, 0.03, 0.006, TAN, 0, true)
    pl.p('box', 0.1, B + 0.01, 0.067, 0.15, 0.095, 0.008, '#232536')
    for (const k of [-1, 0, 1]) pl.p('box', 0.075, B + 0.01 + k * 0.028, 0.074, 0.07, 0.013, 0.006, COB, 0, true)
    for (const k of [-0.5, 0.5]) pl.p('box', 0.145, B + 0.01 + k * 0.03, 0.074, 0.04, 0.013, 0.006, TAN, 0, true)
    pl.p('post', 0.225, B + 0.01, 0.07, 0.036, 0.012, 0.036, DARK, 0, false, PI / 2)
    press(pl.P, 0.225, B + 0.01, 12, [[0.039, 0.078, TAN], [0.031, 0.079, YEL], [0.026, 0.079, '#242037'], [0, 0.079, DARK]])
    // the flowing light pipe that crosses the slab: cobalt, then tangerine
    const SP = [[-0.01, 0.51], [0.01, 0.49], [0.04, 0.44], [0.09, 0.405], [0.16, 0.395], [0.22, 0.4], [0.26, 0.39]]
    wire(
      SP.slice(0, 4).map(([a, b]) => pl.P(a, b, 0.084)),
      0.012,
      [COB, AQUA, COB, COB],
    )
    wire(
      SP.slice(3).map(([a, b]) => pl.P(a, b, 0.084)),
      0.012,
      [TAN, YEL, TAN, TAN],
    )
    // the cable in its own cavity, ending in a ringed plug
    const CB = [[-0.22, 0.12], [-0.31, 0.17], [-0.31, 0.25], [-0.2, 0.28], [-0.06, 0.2], [0.04, 0.13], [0.14, 0.16], [0.2, 0.2]]
    pl.p('box', 0, 0.198, 0.03, 0.698, 0.179, 0.011, '#0d1230')
    wire(
      CB.map(([a, b]) => pl.P(a, b, 0.054)),
      0.012,
      ['#2f7059', LIME, '#dfff99', '#92dd2f'],
    )
    const scope = sequence(19, i => pl.P(-0.3 + i * 0.027, 0.197 + 0.028 * sin(i * 1.42) * (0.6 + 0.4 * cos(i * 0.6)), 0.069))
    wire(scope, 0.008, ['#20bbde', '#acfffc', '#33fff6'])
    pl.p('post', 0.26, 0.2, 0.05, 0.034, 0.1, 0.034, '#4a4668', PI / 2)
    pl.p('post', 0.225, 0.2, 0.05, 0.038, 0.012, 0.038, '#aeb6c4', PI / 2)
    pl.p('post', 0.3, 0.2, 0.05, 0.04, 0.012, 0.04, LIME, PI / 2, true)
    // A sprung one-footed partner squashes the red button on the demo ledge.
    const push = f.at(-0.252, 0.65, 0.145)
    turned(...push, 12, [
      [0.078, 0, inkPulse],
      [0.08, 0.024, '#84432e'],
      [0.066, 0.033, brassPulse],
      [0.052, 0.038, '#fe262d'],
      [0.055, 0.075, '#ff3349'],
      [0.044, 0.083, '#ff7969'],
      [0, 0.084, '#ffcdc1'],
    ])
    const sprite = frame(...push, -2.32),
      S = sprite.at
    const helix = sequence(19, i => S((-0.051 * i) / 18 + 0.032 * cos((i * PI) / 3), 0.084 + i * 0.009, 0.032 * sin((i * PI) / 3)))
    wire(helix, 0.011, silver)
    sprite.part('stone', 0, 0.096, 0, 0.053, 0.02, 0.043, '#aa78ef')
    turned(...S(-0.058, 0.32, 0), 9, [
      [0, -0.099, '#443584'],
      [0.071, -0.074, '#7049af'],
      [0.103, -0.012, '#ac77fd'],
      [0.1, 0.046, '#dba0ff'],
      [0.056, 0.09, '#fec3ff'],
      [0, 0.1, '#fff6ff'],
    ])
    for (const i of [-1, 1]) {
      const x = -0.058 + i * 0.038
      wire([S(x, 0.38, 0.015), S(x + i * 0.038, 0.437 + i * 0.021, 0.018)], 0.008, gold)
      sprite.part('stone', x + i * 0.038, 0.437 + i * 0.021, 0.018, 0.016, 0.021, 0.016, PINK, 0, 0, true)
      wire([S(x - 0.019, 0.338, 0.098), S(x, 0.359, 0.102), S(x + 0.018, 0.339, 0.098)], 0.008, [inkPulse, inkPulse, inkPulse])
    }
    press(S, -0.058, 0.298, 9, [[0.035, 0.092, inkPulse], [0.03, 0.1, '#300837'], [0, 0.103, '#990f46']])
    sprite.part('stone', -0.055, 0.28, 0.107, 0.024, 0.011, 0.006, CORAL, 0, 0, true)
    f.part('box', 0.27, 0.66, 0.18, 0.11, 0.022, 0.068, '#3a2748')
    for (const [du, c] of [[-0.028, AQUA], [0.028, TAN]]) {
      f.part('post', 0.27 + du, 0.702, 0.18, 0.019, 0.064, 0.019, c, 0, 0, true)
      f.part('post', 0.27 + du, 0.74, 0.18, 0.021, 0.014, 0.021, '#e6a444')
    }
  }

  // =====================================================================================================
}
