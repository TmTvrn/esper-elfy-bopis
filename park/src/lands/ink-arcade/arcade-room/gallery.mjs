// Paper-Fold Gallery for Ink Arcade:
// - Overhead arching pleated origami Paper Ribbon sweeping from the Great Press across the double-height ceiling
// - 6 hanging origami-pleated lanterns with brass filigree ribs & vermilion tassels
// - Pleated vertical origami banners along the colonnade & gallery flanks
// - Framed geometric alien block-prints on recessed gallery walls with miniature brass picture lamps
import {Set3, T, block, turned, slab, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'
import {M} from './looks.mjs'

export const ready = true

const {sin, cos} = Math

function quad(a, b, c, d) {
  const pos = [...a, ...b, ...c, ...a, ...c, ...d, ...a, ...c, ...b, ...a, ...d, ...c]
  return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3))
}

function addOrigamiLantern(s, x, y, z, sc = 1) {
  // Suspension brass rod up to the ceiling rafters (y = 7.65)
  s.add('brass', tube([[x, y + 0.48 * sc, z], [x, 7.65, z]], 0.014, {n: 6, straight: true}), {smooth: 30, ...M.brass})
  // Faceted hexagonal origami-pleated lantern shell (smooth: 0 for crisp folded facets!)
  s.add(
    'cloth',
    turned(
      [
        [0.12 * sc, -0.44 * sc],
        [0.44 * sc, -0.04 * sc],
        [0.32 * sc, 0.34 * sc],
        [0.11 * sc, 0.46 * sc],
      ],
      6,
    ),
    {at: [x, y, z], smooth: 0, ...M.washiLit},
  )
  // Glowing amber inner bulb core (seen warmly through the pleated opening & emitting halo)
  s.add('lamp', ball(0.14 * sc, 1), {at: [x, y, z], smooth: 60, ...M.lampWarm})
  // Top & bottom cast brass caps
  s.add('brass', turned([[0, 0], [0.16 * sc, 0], [0.14 * sc, 0.06 * sc], [0, 0.07 * sc]], 6), {
    at: [x, y + 0.44 * sc, z],
    smooth: 0,
    ...M.brassBright,
  })
  s.add('brass', turned([[0, 0], [0.17 * sc, 0], [0.15 * sc, -0.07 * sc], [0, -0.08 * sc]], 6), {
    at: [x, y - 0.43 * sc, z],
    smooth: 0,
    ...M.brassBright,
  })
  // 6 brass meridian ribs hugging the folded origami seams
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU,
      P = (r, h) => [x + r * sc * sin(a), y + h * sc, z + r * sc * cos(a)]
    s.add('brass', tube([P(0.13, -0.44), P(0.45, -0.04), P(0.33, 0.34), P(0.12, 0.46)], 0.014 * sc, {n: 5, straight: true}), {
      smooth: 0,
      ...M.brass,
    })
  }
  // Vermilion silk tassel hanging beneath
  s.add('enamel', turned([[0, -0.34 * sc], [0.055 * sc, -0.3 * sc], [0.022 * sc, 0], [0, 0]], 8), {
    at: [x, y - 0.48 * sc, z],
    smooth: 30,
    ...M.vermilion,
  })
}

function addPleatedBanner(s, x, yTop, z, rotY, width, height, matName, matOpts) {
  // Top & bottom brass dowel rods
  const dx = cos(rotY) * (width * 0.56),
    dz = -sin(rotY) * (width * 0.56)
  s.add('brass', tube([[x - dx, yTop, z - dz], [x + dx, yTop, z + dz]], 0.02, {n: 8, straight: true}), {smooth: 40, ...M.brassBright})
  s.add('brass', tube([[x - dx, yTop - height, z - dz], [x + dx, yTop - height, z + dz]], 0.02, {n: 8, straight: true}), {
    smooth: 40,
    ...M.brassBright,
  })
  // Accordion-folded zigzag pleats (smooth: 0!)
  const folds = 8,
    stepY = height / folds,
    depth = 0.09,
    nx = sin(rotY),
    nz = cos(rotY),
    tx = cos(rotY) * (width * 0.5),
    tz = -sin(rotY) * (width * 0.5)
  for (let i = 0; i < folds; i++) {
    const y0 = yTop - i * stepY,
      y1 = yTop - (i + 1) * stepY,
      o0 = i % 2 ? depth : -depth,
      o1 = (i + 1) % 2 ? depth : -depth
    const A = [x - tx + nx * o0, y0, z - tz + nz * o0],
      B = [x + tx + nx * o0, y0, z + tz + nz * o0],
      C = [x + tx + nx * o1, y1, z + tz + nz * o1],
      D = [x - tx + nx * o1, y1, z - tz + nz * o1]
    s.add(matName, quad(A, B, C, D), {smooth: 0, ...(i % 2 ? M.washiWarm : matOpts)})
  }
}

function addFramedPrint(s, x, y, z, rotY, w, h, motifKind) {
  // Build frame & geometric alien print facing +z in local coords, then orient by rotY
  const nx = sin(rotY),
    nz = cos(rotY),
    tx = cos(rotY),
    tz = -sin(rotY)
  const at = (u, v, d) => [x + tx * u + nx * d, y + v, z + tz * u + nz * d]

  // Dark lacquered outer frame
  s.add('enamel', block(w + 0.14, h + 0.14, 0.06, 0.012), {at: at(0, 0, 0.02), turn: [0, rotY, 0], smooth: 0, ...M.lacquer})
  // Inner brass mat border
  s.add('brass', block(w + 0.04, h + 0.04, 0.04, 0.006), {at: at(0, 0, 0.04), turn: [0, rotY, 0], smooth: 0, ...M.brass})
  // Cream washi print sheet
  s.add('paper', block(w - 0.06, h - 0.06, 0.02, 0.003), {at: at(0, 0, 0.056), turn: [0, rotY, 0], smooth: 0, ...M.washi})

  // Crisp 3D geometric alien block-print relief motifs (zero Earth animals, zero garbled text)
  if (motifKind === 0) {
    // Vermilion star + teal wave calligraphy bars
    s.add('enamel', star(w * 0.28, w * 0.13, 0.018, 5), {at: at(0, h * 0.14, 0.072), turn: [0, rotY, 0.1], smooth: 0, ...M.vermilion})
    for (let i = 0; i < 3; i++) {
      const pts = [-0.32, -0.1, 0.1, 0.32].map((u, k) => at(u * w, -h * 0.14 - i * 0.11 + 0.025 * sin(k * 2.1), 0.074))
      s.add('ceramic', tube(pts, 0.016, {n: 5}), {smooth: 30, ...M.tealCeramic})
    }
  } else if (motifKind === 1) {
    // Concentric indigo & vermilion orbital rings + diamond peaks
    s.add('enamel', ring(w * 0.26, 0.018, {n: 20, m: 6}), {at: at(0, h * 0.15, 0.074), turn: [0, rotY, 0], smooth: 35, ...M.vermilion})
    s.add('ceramic', ring(w * 0.16, 0.016, {n: 18, m: 6}), {at: at(0, h * 0.15, 0.074), turn: [0, rotY, 0], smooth: 35, ...M.tealCeramic})
    const peaks = [[-0.32, -0.22], [-0.12, -0.04], [0.02, -0.18], [0.16, -0.06], [0.32, -0.24]].map(([u, v]) => at(u * w, v * h, 0.074))
    s.add('enamel', tube(peaks, 0.02, {n: 5, straight: true}), {smooth: 0, ...M.indigoEnamel})
  } else {
    // Cascading calligraphic brush strokes + brass seal diamond
    for (let i = 0; i < 4; i++) {
      const pts = [-0.3, -0.1, 0.12, 0.3].map((u, k) => at(u * w, (0.26 - i * 0.16) * h + 0.03 * sin(k * 2 + i), 0.074))
      s.add(i % 2 ? 'enamel' : 'silk', tube(pts, t => 0.01 + 0.018 * sin(t * PI), {n: 5}), {
        smooth: 40,
        ...(i % 2 ? M.vermilion : M.inkSilk),
      })
    }
    s.add('brass', block(0.12, 0.12, 0.02, 0.004), {at: at(w * 0.22, -h * 0.26, 0.074), turn: [0, rotY, PI / 4], smooth: 0, ...M.brassBright})
  }

  // Miniature brass gallery picture lamp mounted above the frame
  s.add('brass', tube([at(0, h * 0.5 + 0.08, 0.02), at(0, h * 0.5 + 0.12, 0.24)], 0.014, {n: 6, straight: true}), {smooth: 30, ...M.brass})
  s.add('brass', block(w * 0.42, 0.04, 0.06, 0.008), {at: at(0, h * 0.5 + 0.12, 0.25), turn: [0, rotY, 0], smooth: 0, ...M.brassBright})
}

export function build() {
  const s = new Set3('gallery')

  // ======================================================================== 1. OVERHEAD ARCHING ORIGAMI PAPER RIBBON
  // Sweeps in crisp accordion pleats from the upper press drum up over the room toward the west transom
  const way = [
    [7.0, 4.95, -2.35],
    [6.1, 6.15, -2.25],
    [4.95, 6.82, -1.95],
    [3.65, 6.88, -1.45],
    [2.45, 6.32, -0.95],
    [1.45, 5.65, -0.6],
  ]
  const sampleWay = t => {
    const f = t * (way.length - 1),
      i = Math.min(way.length - 2, f | 0),
      u = f - i
    return way[i].map((v, k) => v + (way[i + 1][k] - v) * u)
  }
  const N = 10,
    halfW = 1.12,
    edges = []
  for (let i = 0; i <= N; i++) {
    const p = sampleWay(i / N),
      pleat = i % 2 ? 0.3 : -0.3
    edges.push([
      [p[0] + pleat * 0.35, p[1] + pleat, p[2] - halfW],
      [p[0] + pleat * 0.35, p[1] + pleat, p[2] + halfW],
    ])
  }
  for (let i = 0; i < N; i++) {
    const [A, B] = edges[i],
      [D, C] = edges[i + 1]
    s.add('paper', quad(A, B, C, D), {smooth: 0, ...(i % 2 ? M.washi : M.washiWarm)})
    // Center of each fold panel for crisp stamped ink ornaments visible from below
    const mid = [0, 1, 2].map(k => (A[k] + B[k] + C[k] + D[k]) / 4)
    if (i % 2 === 1) {
      s.add('enamel', star(0.26, 0.12, 0.025, 5), {at: [mid[0], mid[1] - 0.04, mid[2]], turn: [PI / 2, 0, 0.2], smooth: 0, ...M.vermilion})
    } else {
      s.add('brass', block(0.18, 0.025, 0.18, 0.005), {at: [mid[0], mid[1] - 0.04, mid[2]], turn: [0, PI / 4, 0], smooth: 0, ...M.brassBright})
    }
  }

  // ======================================================================== 2. 6 HANGING ORIGAMI-PLEATED LANTERNS
  // Aligned with the 6 amber lantern lamps in light.mjs, keeping the INK ARCADE marquee unobstructed!
  const lanterns = [
    [1.85, 4.15, -0.35, 0.92],
    [4.45, 4.85, -0.55, 0.78],
    [1.95, 4.35, -3.75, 0.86],
    [5.85, 4.3, -2.95, 0.74],
    [2.15, 4.45, -6.55, 0.86],
    [6.55, 4.35, -6.85, 0.76],
  ]
  for (const [x, y, z, sc] of lanterns) addOrigamiLantern(s, x, y, z, sc)

  // ======================================================================== 3. PLEATED ORIGAMI HANGING BANNERS
  // Tall vertical pleated banners framing the west colonnade and north gallery corners
  addPleatedBanner(s, 0.96, 5.1, 0.15, PI / 2, 0.72, 2.35, 'paper', M.washi)
  addPleatedBanner(s, 0.96, 5.1, -1.35, PI / 2, 0.66, 2.1, 'enamel', M.vermilion)
  addPleatedBanner(s, 1.35, 5.1, -7.65, 0.18, 0.76, 2.45, 'paper', M.washi)
  addPleatedBanner(s, 7.65, 5.1, -7.65, -0.18, 0.72, 2.25, 'paintedWood', M.tealWood)

  // ======================================================================== 4. FRAMED GEOMETRIC ALIEN BLOCK-PRINTS
  // Mounted on the recessed North-West Gallery Partition (facing +x into the room)
  addFramedPrint(s, 0.68, 3.25, -6.05, PI / 2, 0.94, 1.34, 0)
  addFramedPrint(s, 0.68, 3.25, -7.32, PI / 2, 0.94, 1.34, 1)
  // Two framed proofs mounted on the East Press Wall backing (facing -x)
  addFramedPrint(s, 8.38, 2.8, -1.2, -PI / 2, 0.78, 1.25, 2)
  addFramedPrint(s, 8.38, 2.8, -3.45, -PI / 2, 0.78, 1.25, 0)

  return {group: s.finish()}
}
