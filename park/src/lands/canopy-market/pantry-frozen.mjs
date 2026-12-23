// Pantry Row's cold counters: Ghost Cream freezer (#14), Icespore slush machine (#16) and the Daily Pour cup stand (#11).
import {coldCase} from './pantry-coolers.mjs'
import {BRASS, ICE, PI, IVORY, W, INK, PLUM, TEAL, COPPER} from '../../merchandise/pack-printing.mjs'
import * as T from 'three'
import {cos, sin} from '../../core/scene-context.mjs'
import {tau} from '../../core/math.mjs'

// ---- Ghost Cream freezer (Products #14): white packaging, the ghost, a spiral lid over the swirl -------------------
export function ghost(F, B) {
  const {box, put, beam, sign, col} = F
  const WH = '#f6f1fa',
    LAV = '#bfa0e3',
    LAV2 = '#d9c2f2',
    MINT = '#7be6d8'
  box(0, B + 0.003, 0, 1.08, 0.006, 2.18, '#241638')
  const C = coldCase(F, B)
  // Sculpted lilac-and-pearl insulated chest body with brass corner mounts and recessed plum kickplate
  box(0, B + 0.344, 0, 0.9, 0.533, 2.0, '#eee5f8')
  box(-0.04, B + 0.06, 0, 0.82, 0.1, 1.92, '#4c265e')
  C.panel(0, 0.345, 0.456, 1.98, 0.52, '#b89ae0', '#faf5ff')
  C.panel(0, 0.095, 0.458, 1.99, 0.042, '#8b4338', '#ffdc7a')
  for (const s of [-1, 1]) {
    box(0, B + 0.344, s * 1.005, 0.92, 0.53, 0.016, '#d8c4f0')
    for (const x of [-0.44, 0.44]) {
      box(x, B + 0.09, s * 0.995, 0.07, 0.07, 0.065, BRASS)
      box(x, B + 0.61, s * 0.995, 0.075, 0.065, 0.068, BRASS)
    }
  }
  // Cool glowing icy-mint freezer well lining so tubs gleam through the glass
  C.lid(63, 0, 0.614, 0, 1.97, 0.854, '#388c88')
  C.panel(0, 0.72, -0.382, 1.88, 0.21, '#29727c', '#7ff5e8')
  C.panel(0, 0.72, 0.382, 1.88, 0.21, '#3a7d8a', '#98fff2')
  for (const s of [-1, 1]) {
    C.bar(0, 0.728, s * 0.415, 2, 0.231, 0.065, WH)
    C.bar(0, 0.856, s * 0.415, 2, 0.03, 0.068, '#6acfc3', true)
    C.bar(0, 0.872, s * 0.415, 1.96, 0.012, 0.038, ICE, true)
    C.bar(s * 0.964, 0.741, 0, 0.078, 0.254, 0.837, WH)
    C.bar(s * 0.964, 0.858, 0, 0.082, 0.028, 0.84, MINT, true)
    for (let i = 0; i < 6; i++) {
      const x = s * 0.192,
        z = -0.75 + i * 0.3
      put('flute', x, B + 0.693, z, 0.124, 0.155, 0.124, WH, PI, 0, 0)
      col(x, B + 0.757, z, 0.129, 0.033, i % 2 ? LAV : '#a882db')
      col(x, B + 0.789, z, 0.118, 0.012, ICE) // frosted stepped lid rim
      C.decal(62, -z, 0.69, 0.116 - x, 0.128)
      C.lid(61, -z, 0.802, -x, 0.216)
    }
    // Shaped warm-ivory curved sliding handles with gleaming brass base bosses
    for (const k of [-1, 1]) {
      C.bar(s * 0.732 + k * 0.089, 0.898, 0.356, 0.027, 0.091, 0.036, IVORY)
      C.bar(s * 0.732 + k * 0.089, 0.866, 0.356, 0.042, 0.022, 0.048, BRASS)
    }
    C.bar(s * 0.732, 0.95, 0.356, 0.216, 0.032, 0.044, IVORY)
    C.bar(s * 0.467, 0.867, 0, 0.909, 0.024, 0.027, '#8eddcc', true)
    for (const d of [-0.391, 0.391]) C.bar(s * 0.471, 0.861, d, 0.91, 0.021, 0.025, IVORY)
    // Chunky frost-crystal snowflakes in all four corners of the clear sliding glass lid
    for (const dc of [-0.275, 0.275]) C.lid(58, s * 0.82, 0.869, dc, 0.132)
  }
  // Center row of nested mini frosted berry/mint Ghost Cream cups peeking beneath the glass
  for (let i = 0; i < 3; i++) {
    const z = -0.6 + i * 0.6
    put('flute', 0, B + 0.685, z, 0.095, 0.135, 0.095, WH, PI, 0, 0)
    col(0, B + 0.742, z, 0.1, 0.028, ['#8de8df', '#d698f0', '#ff9ec8'][i])
    col(0, B + 0.77, z, 0.092, 0.01, ICE)
    C.lid(61, -z, 0.782, 0, 0.168)
  }
  // Crisp frosted sheen accent along the center glass divider
  C.lid(63, 0, 0.868, 0, 0.042, 0.82, '#d4ffff')
  // Two shallow iced sliders. The actual shelf and cups show through the glazing.
  const glass = new T.Mesh(
    new T.PlaneGeometry(0.818, 1.87),
    new T.MeshBasicMaterial({color: '#a7fff9', opacity: 0.1, transparent: true, depthWrite: false}),
  )
  glass.rotation.x = -PI / 2
  F.mesh(glass, 0, B + 0.853, 0)
  C.finish('Ghost Cream • freezer stock')
  sign('Ghost Cream', -0.485, B + 0.42, 0, 1.0, 0.2, WH, W, '#2b2340')
  // giant cup hung from the header rail on a short arm (rail is 0.6 m behind the chest)
  const hy = B + 1.78
  put('flute', 0, hy + 0.2, 0, 0.25, 0.4, 0.25, WH, PI, 0, 0)
  for (let i = 0; i < 4; i++) col(0, hy + 0.4 + i * 0.065, 0, [0.26, 0.2, 0.145, 0.09][i], 0.07, i % 2 ? LAV2 : LAV)
  put('spire', 0, hy + 0.78, 0, 0.05, 0.14, 0.05, LAV)
  put('stone', 0, hy + 0.9, 0, 0.06, 0.06, 0.06, '#b98cff', 0, 0, 0, true)
  beam([0, hy + 0.94, 0], [0, B + 2.96, 0], 0.015, INK)
  beam([0, B + 2.96, 0], [0.6, B + 2.96, 0], 0.02, INK)
  const gx = -0.22
  put('half', gx, hy + 0.17, 0, 0.2, 0.2, 0.02, '#1a1626', 0, PI / 2, 0)
  box(gx, hy + 0.1, 0, 0.02, 0.14, 0.2, '#1a1626')
  put('half', gx - 0.004, hy + 0.17, 0, 0.16, 0.16, 0.02, WH, 0, PI / 2, 0)
  box(gx - 0.004, hy + 0.1, 0, 0.02, 0.14, 0.16, WH)
  for (const s of [-1, 1]) put('seed', gx - 0.014, hy + 0.2, s * 0.032, 0.006, 0.014, 0.01, '#1a1626')
  put('seed', gx - 0.014, hy + 0.155, 0, 0.006, 0.009, 0.014, '#1a1626')
}

// ---- Icespore slush machine (Products #16): droplet reservoir, glowing mushroom mark, glowing slush ---------------
export function icespore(F, B) {
  const {box, put, sign, ball, col, beam} = F
  const VI = '#3b2a9a',
    CY = '#46dff0',
    CH = '#c3ccd6',
    FROST = '#dffaff',
    BERRY = '#9b5eff',
    k = 1.1
  // Painted floor contact shadow & fluted Pantry Row counter cabinet with brass corner brackets
  box(0, B + 0.003, 0, 0.96, 0.006, 1.48, '#241638')
  box(0, B + 0.5, 0, 0.8, 1.0, 1.3, PLUM)
  box(-0.38, B + 0.05, 0, 0.08, 0.1, 1.28, '#411933')
  for (const s of [-1, 1]) {
    box(0, B + 0.52, s * 0.655, 0.72, 0.88, 0.018, '#6b2041')
    for (const x of [-0.38, 0.38]) {
      box(x, B + 0.1, s * 0.645, 0.07, 0.07, 0.06, BRASS)
      box(x, B + 0.96, s * 0.645, 0.07, 0.07, 0.06, BRASS)
    }
  }
  box(0, B + 1.02, 0, 0.86, 0.05, 1.36, TEAL)
  box(-0.44, B + 1.03, 0, 0.02, 0.02, 1.3, CY, 0, 0, 0, true)
  box(-0.415, B + 0.98, 0, 0.012, 0.014, 1.26, FROST, 0, 0, 0, true)
  // Sculpted dispenser chassis & glowing overhead frosted canopy crown with crystalline icicle trim
  box(0.08, B + 1.02 + 0.36 * k, 0, 0.5 * k, 0.72 * k, 0.68 * k, VI)
  box(0.08, B + 1.02 + 0.74 * k, 0, 0.54 * k, 0.055, 0.74 * k, '#2a1d66')
  for (const s of [-1, 1]) box(-0.15, B + 1.02 + 0.36 * k, s * 0.33 * k, 0.03, 0.7 * k, 0.03, BRASS)
  box(-0.1, B + 1.02 + 0.5 * k, 0, 0.12, 0.5 * k, 0.58 * k, '#2a1d66')
  // Left icy-swirl tank: glowing frosted cyan droplet dome, frosty swirl rings, glowing mushroom mark & icicle collar
  col(-0.17, B + 1.02 + 0.68 * k, -0.12, 0.215 * k, 0.045, BRASS)
  ball(-0.17, B + 1.02 + 0.98 * k, -0.12, 0.2 * k, 0.24 * k, 0.2 * k, CY, true, 'seed')
  put('band', -0.17, B + 1.02 + 0.91 * k, -0.12, 0.215 * k, 0.215 * k, 0.215 * k, FROST, PI / 2 + 0.22, 0, 0.18, true)
  put('band', -0.17, B + 1.02 + 1.06 * k, -0.12, 0.175 * k, 0.175 * k, 0.175 * k, '#a9f5ff', PI / 2 - 0.2, 0, -0.15, true)
  put('spire', -0.17, B + 1.02 + 1.34 * k, -0.12, 0.19 * k, 0.34 * k, 0.19 * k, CY, 0, 0, 0, true)
  put('stone', -0.17, B + 1.02 + 1.52 * k, -0.12, 0.05, 0.07, 0.05, FROST, 0, 0.4, 0, true)
  box(-0.375, B + 1.02 + 0.98 * k, -0.12, 0.03, 0.2 * k, 0.05, '#ffffff', 0, 0, 0, true)
  put('half', -0.375, B + 1.02 + 1.1 * k, -0.12, 0.03, 0.1 * k, 0.2 * k, '#ffffff', 0, 0, 0, true)
  // Crystalline icicle trim hanging around the frosted dispenser crown & tank collar
  for (let i = 0; i < 7; i++) {
    const a = -PI * 0.42 + (i * PI * 0.84) / 6,
      ic = i % 2 ? FROST : '#7fe8ff'
    put(
      'spire',
      -0.17 - cos(a) * 0.215 * k,
      B + 1.02 + 0.66 * k,
      -0.12 + sin(a) * 0.215 * k,
      0.022,
      0.085 + 0.03 * (i % 2),
      0.022,
      ic,
      PI,
      0,
      0,
      true,
    )
  }
  // Right icy-swirl tank: distinct berry-violet & magenta-ice swirling dispenser tank with frosted cap & crystal finial
  col(-0.17, B + 1.02 + 0.38 * k, 0.27 * k, 0.125 * k, 0.04, BRASS)
  col(-0.17, B + 1.02 + 0.42 * k, 0.27 * k, 0.115 * k, 0.24 * k, BERRY, true)
  col(-0.17, B + 1.02 + 0.66 * k, 0.27 * k, 0.115 * k, 0.22 * k, '#ff66c4', true)
  col(-0.17, B + 1.02 + 0.88 * k, 0.27 * k, 0.115 * k, 0.15 * k, '#9ad7ff', true)
  put('band', -0.17, B + 1.02 + 0.58 * k, 0.27 * k, 0.128 * k, 0.128 * k, 0.128 * k, FROST, PI / 2 + 0.3, 0, 0.22, true)
  put('band', -0.17, B + 1.02 + 0.8 * k, 0.27 * k, 0.128 * k, 0.128 * k, 0.128 * k, '#ffd0f2', PI / 2 - 0.28, 0, -0.2, true)
  col(-0.17, B + 1.02 + 1.03 * k, 0.27 * k, 0.125 * k, 0.045, BRASS)
  put('dome', -0.17, B + 1.02 + 1.07 * k, 0.27 * k, 0.115 * k, 0.095 * k, 0.115 * k, FROST, 0, 0, 0, true)
  put('stone', -0.17, B + 1.02 + 1.18 * k, 0.27 * k, 0.055 * k, 0.065 * k, 0.055 * k, '#e9fbff', 0, 0.5, 0, true)
  for (let i = -1; i <= 1; i++) put('spire', -0.28, B + 1.02 + 1.02 * k, 0.27 * k + i * 0.07, 0.018, 0.075, 0.018, FROST, PI, 0, 0, true)
  // Recessed slotted chrome drip tray & twin brass dispenser heads with sculpted chrome tap levers
  box(-0.3, B + 1.067, 0.07, 0.25, 0.044, 0.76, CH)
  for (let i = -4; i <= 4; i++) box(-0.3, B + 1.09, 0.07 + i * 0.078, 0.19, 0.004, 0.022, '#2a1d66')
  for (const [tz, knob] of [[-0.12, '#ffd23a'], [0.27 * k, CY]]) {
    box(-0.25, B + 1.405, tz, 0.2, 0.08, 0.28, BRASS)
    col(-0.31, B + 1.315, tz, 0.033, 0.05, '#2a1d66')
    beam([-0.32, B + 1.415, tz + 0.065], [-0.395, B + 1.57, tz + 0.065], 0.014, CH)
    beam([-0.395, B + 1.57, tz + 0.065], [-0.41, B + 1.61, tz + 0.065], 0.012, FROST)
    ball(-0.41, B + 1.615, tz + 0.065, 0.038, 0.038, 0.038, knob, true)
  }
  // Layered icy slush cups with bendy straws on the drip tray and counter ledge, plus a spare cup stack
  const slushCup = (x, y, z, c1, c2, straw) => {
    put('flute', x, y + 0.07, z, 0.075, 0.14, 0.075, FROST, PI, 0, 0)
    col(x, y + 0.025, z, 0.062, 0.045, c1, true)
    col(x, y + 0.075, z, 0.068, 0.045, c2, true)
    ball(x, y + 0.14, z, 0.068, 0.052, 0.068, c1, true, 'seed')
    beam([x, y + 0.16, z], [x - 0.01, y + 0.245, z + 0.015], 0.0065, straw, true)
    beam([x - 0.01, y + 0.245, z + 0.015], [x - 0.055, y + 0.27, z + 0.04], 0.0065, straw, true)
  }
  slushCup(-0.31, B + 1.09, -0.12, CY, '#7ef9c8', '#ff3fa0')
  slushCup(-0.31, B + 1.09, 0.27 * k, '#ff66c4', BERRY, CY)
  slushCup(-0.26, B + 1.045, 0.52, '#ff964d', CY, '#7fe030')
  for (let j = 0; j < 4; j++) col(-0.24, B + 1.045 + j * 0.024, -0.52, 0.068, 0.02, j % 2 ? FROST : '#b8eaff')
  // Brass-framed Icespore fascia plate (exact spelling preserved)
  box(-0.402, B + 0.62, 0, 0.022, 0.28, 1.11, BRASS)
  sign('Icespore', -0.416, B + 0.62, 0, 1.05, 0.24, VI, W, '#7fe8ff')
  box(-0.398, B + 0.82, 0, 0.012, 0.03, 1.08, CY, 0, 0, 0, true)
  for (const s of [-1, 1]) put('stone', -0.418, B + 0.62, s * 0.53, 0.014, 0.018, 0.018, FROST, 0, 0, 0, true)
}

// ---- Daily Pour cup stand (Studio #25/#76 + Products #11): blue speckled donut stand, cobalt bowl; no "coffee" ----
export function dailyPour(F, B) {
  const {box, put, beam, sign, col, ball, mesh} = F
  const BL = '#8fb1d4',
    COB = '#1b3f9a',
    GLOW = '#2f66e0',
    CREAM = '#fff1d6'
  // Painted floor contact shadow & brass-trimmed faceted pedestal base
  put('post', 0, B + 0.003, 0, 0.54, 0.006, 0.54, '#241638')
  col(0, B + 0.006, 0, 0.43, 0.04, '#3a2230')
  col(0, B + 0.046, 0, 0.415, 0.022, BRASS)
  put('post', 0, B + 0.095, 0, 0.39, 0.07, 0.39, BL)
  const ring = new T.Mesh(new T.TorusGeometry(0.26, 0.14, 8, 18), new T.MeshStandardMaterial({color: BL, flatShading: true}))
  ring.rotation.y = PI / 2
  mesh(ring, 0, B + 0.5, 0)
  // Subtle speckled glaze accents along the faceted blue donut flanks
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8 + 0.2,
      ry = 0.5 + 0.26 * sin(a),
      rz = 0.26 * cos(a)
    for (const s of [-1, 1]) put('stone', s * 0.132, B + ry, rz, 0.018, 0.018, 0.018, i % 2 ? '#4264a8' : '#dceeff')
  }
  col(0, B + 0.89, 0, 0.39, 0.028, BRASS)
  put('post', 0, B + 0.97, 0, 0.38, 0.1, 0.38, BL)
  // Glowing cobalt bowl with concentric luminous rings & warm brass lip
  put('dome', 0, B + 1.06, 0, 0.46, 0.2, 0.46, COB, PI, 0, 0)
  put('band', 0, B + 1.06, 0, 0.455, 0.455, 0.455, BRASS, PI / 2, 0, 0)
  put('post', 0, B + 1.066, 0, 0.43, 0.012, 0.43, GLOW, 0, 0, 0, true)
  put('band', 0, B + 1.074, 0, 0.32, 0.32, 0.32, '#62d8ff', PI / 2, 0, 0, true)
  put('band', 0, B + 1.077, 0, 0.17, 0.17, 0.17, '#f3e6c8', PI / 2, 0, 0, true)
  // Central glowing cream pour stream, brass spout crown, and tiered cup carousel tray
  beam([0, B + 1.07, 0], [0, B + 1.65, 0], 0.018, CREAM, true)
  col(0, B + 1.64, 0, 0.055, 0.045, BRASS)
  put('dome', 0, B + 1.685, 0, 0.05, 0.04, 0.05, COPPER)
  col(0, B + 1.31, 0, 0.235, 0.024, '#3a2230')
  put('band', 0, B + 1.324, 0, 0.24, 0.24, 0.24, BRASS, PI / 2, 0, 0)
  // Hero cup catching the pour stream + 4 colorful reusable cups on the carousel tray + side cup stack
  put('flute', 0, B + 1.135, 0, 0.068, 0.12, 0.068, CREAM, PI, 0, 0)
  col(0, B + 1.185, 0, 0.065, 0.018, '#ff964d', true)
  const cupCols = [['#2f66e0', CREAM], ['#ff8a1f', '#ffe7b0'], ['#36ae97', ICE], ['#9b4964', '#ffd0e6']]
  cupCols.forEach(([c, lid], i) => {
    const a = (i * PI) / 2 + PI / 4,
      cx = cos(a) * 0.15,
      cz = sin(a) * 0.15
    put('flute', cx, B + 1.385, cz, 0.048, 0.095, 0.048, c, PI, 0, 0)
    col(cx, B + 1.43, cz, 0.05, 0.016, lid)
  })
  for (let j = 0; j < 3; j++) put('flute', -0.04, B + 1.105 + j * 0.032, 0.3, 0.05, 0.06, 0.05, j % 2 ? CREAM : '#62d8ff', PI, 0, 0)
  // Warm brass-and-enamel Daily Pour cup station arch framing the sign on both south and north approaches
  for (const s of [-1, 1]) {
    beam([0.04, B + 1.06, s * 0.41], [0.04, B + 1.84, s * 0.41], 0.018, BRASS)
    beam([0.04, B + 1.84, s * 0.41], [0.04, B + 2.14, s * 0.24], 0.018, BRASS)
    put('stone', 0.04, B + 1.09, s * 0.41, 0.03, 0.03, 0.03, COPPER)
    put('stone', 0.04, B + 1.84, s * 0.41, 0.026, 0.026, 0.026, COPPER)
  }
  beam([0.04, B + 2.14, -0.24], [0.04, B + 2.14, 0.24], 0.02, BRASS)
  ball(0.04, B + 2.175, 0, 0.042, 0.042, 0.042, '#ffdf85', true)
  box(-0.058, B + 1.95, 0, 0.056, 0.31, 0.93, '#4a1d42')
  box(-0.06, B + 2.11, 0, 0.066, 0.028, 0.95, BRASS)
  box(-0.06, B + 1.79, 0, 0.066, 0.024, 0.95, COPPER)
  for (const s of [-1, 1]) put('stone', -0.095, B + 1.95, s * 0.445, 0.014, 0.016, 0.016, IVORY, 0, 0, 0, true)
  sign('Daily Pour', -0.092, B + 1.95, 0, 0.86, 0.24, '#f08a32', W, '#2c1a3a')
  sign('Daily Pour', -0.024, B + 1.95, 0, 0.86, 0.24, '#f08a32', W + PI, '#2c1a3a')
}
