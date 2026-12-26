// Architectural shell for Ink Arcade: honed indigo-slate floor with brass medallion, dark lacquered timber colonnade,
// backlit washi transoms & coffered skylights, North Paper-Fold Mountain wall, and brass INK ARCADE marquee.
import {Set3, T, block, turned, slab, tube, ring, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {M, PAL} from './looks.mjs'

export const ready = true

const {sin, cos} = Math

function makeStar2D(R, r = R * 0.46, n = 5) {
  return Array.from({length: n * 2}, (_, i) => {
    const a = PI / 2 + (i * PI) / n,
      rad = i % 2 ? r : R
    return [rad * cos(a), rad * sin(a)]
  })
}

function addMountainLayer(s, z, pts, matName, matOpts, ridgeBrass = true) {
  // Extruded faceted mountain wall standing from y = 0.25 up to the ridge line
  const outline = [[pts[0][0], 0.25], ...pts, [pts.at(-1)[0], 0.25]]
  s.add(matName, slab(outline, 0.14, 0.015), {at: [0, 0, z], smooth: 0, ...matOpts})
  if (ridgeBrass) {
    const line = pts.map(([x, y]) => [x, y + 0.01, z + 0.14])
    s.add('brass', tube(line, 0.018, {n: 6, straight: true}), {smooth: 30, ...M.brass})
  }
}

function addScrolledCloud(s, x, y, z, sc = 1) {
  const puff = [
    [-0.9, 0],
    [-0.82, 0.16],
    [-0.56, 0.2],
    [-0.44, 0.42],
    [-0.16, 0.46],
    [0.02, 0.34],
    [0.18, 0.58],
    [0.48, 0.58],
    [0.62, 0.34],
    [0.82, 0.26],
    [0.92, 0.06],
    [0.86, 0],
  ].map(([u, v]) => [u * sc, v * sc])
  s.add('paper', slab(puff, 0.08, 0.014), {at: [x, y, z], smooth: 0, ...M.washiWarm})
  // Brass spiral volute on the face of the cloud
  const spiral = Array.from({length: 12}, (_, i) => {
    const t = 2.4 - i * 0.52,
      q = 0.21 * sc * (1 - i / 14)
    return [x + 0.26 * sc + q * cos(t), y + 0.32 * sc + q * sin(t), z + 0.09]
  })
  s.add('brass', tube(spiral, 0.018 * sc, {n: 6}), {smooth: 40, ...M.brass})
}

export function build() {
  const s = new Set3('shell')

  // ---------------------------------------------------------------- Floor & brass inlay medallion
  // Main honed dark indigo-slate floor
  s.add('resin', block(9.8, 0.12, 10.8, 0.01), {at: [4.0, -0.06, -3.3], smooth: 0, ...M.floor})
  // Raised dark lacquered timber perimeter border framing the gallery floor
  s.add('wood', block(9.6, 0.035, 0.42, 0.008), {at: [4.0, 0.015, -8.3], smooth: 0, ...M.timber})
  s.add('wood', block(9.6, 0.035, 0.42, 0.008), {at: [4.0, 0.015, 1.5], smooth: 0, ...M.timber})
  s.add('wood', block(0.42, 0.035, 10.2, 0.008), {at: [8.55, 0.015, -3.4], smooth: 0, ...M.timber})
  s.add('wood', block(0.42, 0.035, 10.2, 0.008), {at: [0.55, 0.015, -3.4], smooth: 0, ...M.timber})
  // Brass floor runner strips
  for (const x of [0.85, 8.25]) s.add('brass', block(0.035, 0.012, 9.5, 0.004), {at: [x, 0.006, -3.4], smooth: 0, ...M.brass})
  for (const z of [-7.95, 1.15]) s.add('brass', block(7.45, 0.012, 0.035, 0.004), {at: [4.55, 0.006, z], smooth: 0, ...M.brass})
  // Central geometric ink-drop & compass medallion inlaid in the floor
  const [mx, mz] = [4.5, -2.9]
  s.add('brass', ring(1.35, 0.022, {n: 28, m: 8}), {at: [mx, 0.008, mz], turn: [PI / 2, 0, 0], smooth: 40, ...M.brass})
  s.add('brass', ring(0.88, 0.018, {n: 24, m: 8}), {at: [mx, 0.008, mz], turn: [PI / 2, 0, 0], smooth: 40, ...M.brass})
  s.add('enamel', turned([[0, 0], [0.85, 0], [0.85, 0.012], [0, 0.012]], 24), {at: [mx, 0.001, mz], smooth: 30, ...M.indigoEnamel})
  s.add('enamel', slab(makeStar2D(0.72, 0.28, 8), 0.016, 0.004), {at: [mx, 0.014, mz], turn: [-PI / 2, 0, 0], smooth: 0, ...M.vermilion})
  s.add('brass', turned([[0, 0], [0.2, 0], [0.2, 0.018], [0, 0.018]], 16), {at: [mx, 0.006, mz], smooth: 30, ...M.brassBright})

  // ---------------------------------------------------------------- Structural Lacquered Timber Posts & Beams
  const posts = [
    [0.6, 1.4],
    [0.6, -1.8],
    [0.6, -5.1],
    [0.6, -8.3],
    [4.55, -8.3],
    [8.45, -8.3],
    [8.45, -4.6],
    [8.45, -0.2],
    [8.45, 1.4],
    [4.55, 1.4],
  ]
  for (const [x, z] of posts) {
    s.add('enamel', block(0.32, 7.85, 0.32, 0.03), {at: [x, 3.92, z], smooth: 0, ...M.lacquer})
    // Cast brass plinth base & upper capital collar
    s.add('brass', block(0.46, 0.34, 0.46, 0.03), {at: [x, 0.17, z], smooth: 0, ...M.brass})
    s.add('brass', block(0.38, 0.1, 0.38, 0.015), {at: [x, 5.25, z], smooth: 0, ...M.brass})
    s.add('brass', block(0.38, 0.1, 0.38, 0.015), {at: [x, 7.55, z], smooth: 0, ...M.brass})
  }

  // Perimeter lintels at y = 5.3 and roof eaves at y = 7.65
  for (const y of [5.3, 7.65]) {
    s.add('enamel', block(8.2, 0.28, 0.26, 0.03), {at: [4.52, y, 1.4], smooth: 0, ...M.lacquer})
    s.add('enamel', block(8.2, 0.28, 0.26, 0.03), {at: [4.52, y, -8.3], smooth: 0, ...M.lacquer})
    s.add('enamel', block(0.26, 0.28, 10.0, 0.03), {at: [0.6, y, -3.45], smooth: 0, ...M.lacquer})
    s.add('enamel', block(0.26, 0.28, 10.0, 0.03), {at: [8.45, y, -3.45], smooth: 0, ...M.lacquer})
  }
  // Curved knee brackets under the lintels
  const brackets = [
    [0.6, 1.4, 1, 0],
    [8.45, 1.4, -1, 0],
    [4.55, 1.4, 1, 0],
    [4.55, 1.4, -1, 0],
    [0.6, 1.4, 0, -1],
    [0.6, -1.8, 0, 1],
    [0.6, -1.8, 0, -1],
    [0.6, -5.1, 0, 1],
    [0.6, -5.1, 0, -1],
    [0.6, -8.3, 0, 1],
    [0.6, -8.3, 1, 0],
    [8.45, -8.3, -1, 0],
    [8.45, -4.6, 0, 1],
    [8.45, -4.6, 0, -1],
  ]
  for (const [x, z, dx, dz] of brackets) {
    s.add(
      'enamel',
      tube(
        [
          [x + dx * 0.14, 4.25, z + dz * 0.14],
          [x + dx * 0.34, 4.88, z + dz * 0.34],
          [x + dx * 0.96, 5.2, z + dz * 0.96],
        ],
        0.075,
        {n: 6},
      ),
      {smooth: 30, ...M.lacquer},
    )
  }

  // Upper backlit washi-paper shoji transoms on West and South (y = 5.45..7.5)
  // South transom
  s.add('cloth', block(7.6, 2.02, 0.04, 0.005), {at: [4.52, 6.48, 1.4], smooth: 0, ...M.washiLit})
  for (let i = 0; i <= 10; i++) s.add('wood', block(0.055, 2.06, 0.09, 0.008), {at: [0.85 + i * 0.735, 6.48, 1.4], smooth: 0, ...M.timber})
  s.add('brass', block(7.6, 0.055, 0.11, 0.008), {at: [4.52, 6.48, 1.4], smooth: 0, ...M.brass})
  // West transom
  s.add('cloth', block(0.04, 2.02, 9.4, 0.005), {at: [0.6, 6.48, -3.45], smooth: 0, ...M.washiLit})
  for (let i = 0; i <= 12; i++) s.add('wood', block(0.09, 2.06, 0.055, 0.008), {at: [0.6, 6.48, 1.2 - i * 0.77], smooth: 0, ...M.timber})
  s.add('brass', block(0.11, 0.055, 9.4, 0.008), {at: [0.6, 6.48, -3.45], smooth: 0, ...M.brass})

  // Recessed West Gallery Partition (north bay z = -5.1 to -8.3, keeping southwest open for entry & sightlines!)
  s.add('stone', block(0.14, 5.18, 3.2, 0.01), {at: [0.56, 2.6, -6.7], smooth: 0, ...M.wallPlum})
  // Low timber wainscot gallery rail along mid-west bay (z = -1.8 to -5.1) + warm backlit shoji lattice above it (no dark void!)
  s.add('enamel', block(0.18, 2.35, 3.3, 0.015), {at: [0.58, 1.18, -3.45], smooth: 0, ...M.lacquer})
  s.add('brass', block(0.22, 0.055, 3.34, 0.008), {at: [0.58, 2.38, -3.45], smooth: 0, ...M.brass})
  s.add('cloth', block(0.04, 2.75, 3.12, 0.005), {at: [0.58, 3.8, -3.45], smooth: 0, ...M.washiLit})
  for (let i = 0; i <= 4; i++) s.add('wood', block(0.08, 2.8, 0.05, 0.006), {at: [0.58, 3.8, -1.9 - i * 0.77], smooth: 0, ...M.timber})
  for (const sy of [3.2, 4.4]) s.add('wood', block(0.08, 0.05, 3.16, 0.006), {at: [0.58, sy, -3.45], smooth: 0, ...M.timber})
  // Dark timber dado rail & wainscot on north-west gallery partition
  s.add('enamel', block(0.2, 0.92, 3.22, 0.015), {at: [0.6, 0.46, -6.7], smooth: 0, ...M.lacquer})
  s.add('brass', block(0.22, 0.045, 3.24, 0.006), {at: [0.6, 0.93, -6.7], smooth: 0, ...M.brass})
  // Warm washi recessed wall panel for the gallery prints on north-west wall
  s.add('paper', block(0.06, 3.6, 2.6, 0.01), {at: [0.65, 2.95, -6.7], smooth: 0, ...M.wallPlaster})
  s.add('brass', block(0.09, 3.68, 0.05, 0.008), {at: [0.66, 2.95, -8.02], smooth: 0, ...M.brass})
  s.add('brass', block(0.09, 3.68, 0.05, 0.008), {at: [0.66, 2.95, -5.38], smooth: 0, ...M.brass})

  // East Wall backing behind Great Press & Ink-Block Booth (x = 8.55)
  s.add('stone', block(0.18, 7.8, 10.0, 0.01), {at: [8.56, 3.9, -3.45], smooth: 0, ...M.wallPlum})
  for (const y of [1.4, 3.85, 5.55]) s.add('wood', block(0.14, 0.11, 9.7, 0.012), {at: [8.46, y, -3.45], smooth: 0, ...M.timber})
  for (const z of [-7.9, -6.4, -4.6, -2.3, -0.2, 1.1]) s.add('wood', block(0.14, 7.6, 0.11, 0.012), {at: [8.46, 3.85, z], smooth: 0, ...M.timber})

  // ---------------------------------------------------------------- Coffered Ceiling & Washi Skylights
  s.add('enamel', block(8.6, 0.18, 10.2, 0.02), {at: [4.55, 7.88, -3.45], smooth: 0, ...M.lacquer})
  // Cross rafters
  for (const z of [-6.4, -4.4, -2.4, -0.4]) s.add('enamel', block(7.9, 0.24, 0.22, 0.025), {at: [4.52, 7.62, z], smooth: 0, ...M.lacquer})
  for (const x of [2.55, 4.55, 6.55]) s.add('enamel', block(0.22, 0.24, 9.7, 0.025), {at: [x, 7.62, -3.45], smooth: 0, ...M.lacquer})
  // Glowing recessed washi skylight panels in the central ceiling bays
  for (const x of [3.55, 5.55]) {
    for (const z of [-5.4, -3.4, -1.4]) {
      s.add('lamp', block(1.68, 0.04, 1.68, 0.005), {at: [x, 7.73, z], smooth: 0, a: '#ffd89a', b: '#c08242', c: '#fff6de', k: [1.2, 0, 0, 0]})
      // Delicate lattice muntins across each skylight
      s.add('wood', block(1.72, 0.06, 0.04, 0.005), {at: [x, 7.7, z], smooth: 0, ...M.timber})
      s.add('wood', block(0.04, 0.06, 1.72, 0.005), {at: [x, 7.7, z], smooth: 0, ...M.timber})
    }
  }

  // ---------------------------------------------------------------- North Wall: Paper-Fold Mountain Relief
  // Deep plum-indigo twilight backdrop
  s.add('stone', block(8.0, 7.7, 0.16, 0.01), {at: [4.55, 3.88, -8.42], smooth: 0, ...M.wallPlum})
  // Plinth base rail along north wall
  s.add('enamel', block(7.9, 0.34, 0.48, 0.02), {at: [4.55, 0.17, -8.12], smooth: 0, ...M.lacquer})
  s.add('brass', block(7.92, 0.05, 0.52, 0.008), {at: [4.55, 0.36, -8.12], smooth: 0, ...M.brass})

  // Three overlapping origami mountain layers (back -> mid -> front) in woodblock indigo, plum, and warm toasted washi
  const backPts = [
    [0.72, 3.4], [1.45, 4.35], [2.15, 3.85], [3.05, 5.45], [3.85, 4.7],
    [4.65, 5.95], [5.45, 4.95], [6.2, 5.55], [7.0, 4.3], [7.75, 4.85], [8.35, 3.6],
  ]
  const midPts = [
    [0.72, 2.45], [1.55, 3.55], [2.45, 2.85], [3.4, 4.25], [4.3, 3.3],
    [5.25, 4.85], [6.15, 3.8], [7.15, 4.45], [8.35, 2.75],
  ]
  const frontPts = [
    [0.72, 1.55], [1.6, 2.75], [2.5, 1.9], [3.55, 2.55], [4.6, 1.72],
    [5.7, 2.85], [6.8, 2.0], [7.7, 2.55], [8.35, 1.6],
  ]
  addMountainLayer(s, -8.32, backPts, 'paper', {a: '#2e2b6a', b: '#151238', c: '#54509c', rough: 0.8})
  addMountainLayer(s, -8.14, midPts, 'paper', {a: '#543c7c', b: '#241842', c: '#8a6cb8', rough: 0.82})
  addMountainLayer(s, -7.96, frontPts, 'paper', {a: '#d8b484', b: '#7a5234', c: '#f2dcba', rough: 0.84})

  // Flowing teal calligraphic ink river cascading down the paper mountain
  for (let k = 0; k < 3; k++) {
    const o = k * 0.1
    s.add(
      'ceramic',
      tube(
        [
          [4.6 + o, 5.1, -8.08],
          [5.1 + o, 4.5, -8.0],
          [4.3 + o, 3.9, -7.94],
          [4.75 + o, 3.25, -7.88],
          [3.65 + o, 2.65, -7.82],
          [2.75 + o, 2.15, -7.78],
        ],
        0.042,
        {n: 6},
      ),
      {smooth: 40, ...M.tealCeramic},
    )
  }

  // Vermilion ink-stamped sun & stars on the mountain sky
  s.add('enamel', turned([[0, 0], [0.48, 0], [0.48, 0.05], [0, 0.05]], 24), {at: [6.45, 5.65, -8.28], turn: [PI / 2, 0, 0], smooth: 40, ...M.vermilion})
  s.add('brass', ring(0.52, 0.022, {n: 24, m: 8}), {at: [6.45, 5.65, -8.25], smooth: 40, ...M.brass})
  for (const [sx, sy, sr] of [[2.35, 5.55, 0.32], [7.35, 4.55, 0.24], [3.35, 4.7, 0.22]]) {
    s.add('enamel', slab(makeStar2D(sr, sr * 0.44, 5), 0.04, 0.008), {at: [sx, sy, -8.24], smooth: 0, ...M.vermilion})
  }

  // Scrolled origami clouds with brass volutes
  addScrolledCloud(s, 1.85, 6.0, -7.9, 0.88)
  addScrolledCloud(s, 7.15, 6.1, -7.9, 0.82)
  addScrolledCloud(s, 7.35, 3.2, -7.84, 0.65)

  // ---------------------------------------------------------------- Crisp Brass Marquee: INK ARCADE
  // North gallery lintel sign board (cleanly framed above mountain peaks & spirits)
  s.add('enamel', block(3.9, 0.72, 0.14, 0.02), {at: [4.55, 6.98, -8.08], smooth: 0, ...M.lacquer})
  s.add('brass', block(4.0, 0.05, 0.18, 0.008), {at: [4.55, 7.35, -8.08], smooth: 0, ...M.brass})
  s.add('brass', block(4.0, 0.05, 0.18, 0.008), {at: [4.55, 6.61, -8.08], smooth: 0, ...M.brass})
  s.add('enamel', block(3.72, 0.56, 0.04, 0.008), {at: [4.55, 6.98, -8.0], smooth: 0, ...M.vermilion})
  const signNorth = lettering('INK ARCADE', 0.38, 0.055, {thick: 0.21, thin: 0.09, gap: 0.12})
  s.add('brass', signNorth.geo, {at: [4.55, 6.79, -7.98], smooth: 0, ...M.brassBright})

  // South entry lintel sign board (visible from reverse angles)
  s.add('enamel', block(3.2, 0.56, 0.12, 0.018), {at: [4.55, 5.3, 1.24], smooth: 0, ...M.lacquer})
  s.add('brass', lettering('INK ARCADE', 0.3, 0.04, {thick: 0.2, thin: 0.085, gap: 0.11}).geo, {
    at: [4.55, 5.15, 1.18],
    turn: [0, PI, 0],
    smooth: 0,
    ...M.brassBright,
  })

  return {group: s.finish()}
}
