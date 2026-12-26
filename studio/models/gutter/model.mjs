import {loft, limb, eye} from 'parts'

const GREEN = '#3b8c52'
const GREEN_DARK = '#256136'
const GREEN_HI = '#57ad6e'
const BELLY = '#a8d9a3'
const GOLD = '#e6b43c'
const GOLD_DARK = '#b5841d'
const CHASSIS = '#2d333b'
const WOOD = '#c48b52'
const BRISTLE = '#ebba49'
const BRISTLE_SH = '#c48d25'
const LAMP_GLOW = '#fff099'
const TONGUE = '#e8687a'

function buildBoot(b, x, z, style) {
  const {c, sole, cuffC, h, w, d, turn, toeCap} = style
  limb(b, [[x * 0.72, 0.24, z], [x, 0.14, z + 0.01]], [0.036, 0.032], {n: 5, c: GREEN_DARK})
  b.at(x, 0, z, turn, () => {
    b.chamfer(w * 1.06, 0.034, d * 1.06, 0, 0.017, -0.02, {r: 0.008, c: sole})
    b.chamfer(w, 0.085, d, 0, 0.070, -0.02, {r: 0.022, c})
    b.cyl(w * 0.44, h, 0, 0.08 + h * 0.5, 0.02, {r2: w * 0.48, n: 6, c})
    b.cyl(w * 0.52, 0.026, 0, 0.08 + h - 0.01, 0.02, {n: 6, c: cuffC})
    if (toeCap) {
      b.chamfer(w * 0.92, 0.068, d * 0.34, 0, 0.064, -d * 0.42, {r: 0.018, c: toeCap})
    }
  })
}

function buildBody(b) {
  // === UNDER-CHASSIS DRAIN TROUGH ===
  b.chamfer(0.32, 0.13, 1.24, 0, 0.24, 0.10, {r: 0.035, c: CHASSIS})

  // === FIVE OVERLAPPING ARCHED RIVETED GUTTER PLATES ===
  const plates = [
    {z: -0.36, r: 0.295, y: 0.41},
    {z: -0.08, r: 0.285, y: 0.40},
    {z: 0.19, r: 0.270, y: 0.388},
    {z: 0.44, r: 0.250, y: 0.372},
    {z: 0.67, r: 0.222, y: 0.352},
  ]
  for (let i = 0; i < plates.length; i++) {
    const p = plates[i]
    const col = i % 2 === 0 ? GREEN : GREEN_HI
    b.at(0, p.y, p.z, 0, () => {
      // Arched half-pipe gutter shell (tapered cylinder lying along Z, tilted slightly for overlapping shingle look!)
      b.cyl(p.r, 0.31, 0, 0, 0, {r2: p.r * 0.92, n: 10, c: col, rx: Math.PI / 2 - 0.08, s: [1.06, 1.0, 0.88]})
      // Side drip skirts giving architectural gutter flange silhouette
      for (const s of [-1, 1]) {
        b.box(0.036, 0.14, 0.29, s * (p.r * 1.04), -0.08, 0, {c: GREEN_DARK, rx: -0.08})
      }
      // Raised gold-brass rear flange arch ring
      b.cyl(p.r * 1.04, 0.044, 0, 0.01, 0.135, {r2: p.r * 1.02, n: 10, c: [GOLD_DARK, GOLD], rx: Math.PI / 2 - 0.08, s: [1.06, 1.0, 0.90]})
      // Crisp industrial brass rivets (top spine + both upper flanks)
      b.cyl(0.022, 0.024, 0, p.r * 0.90, -0.02, {n: 6, c: GOLD})
      for (const s of [-1, 1]) {
        b.cyl(0.020, 0.024, s * p.r * 0.84, p.r * 0.44, -0.02, {n: 6, c: GOLD, rz: -s * 0.95})
      }
    })
  }

  // Front gold collar where head joins first gutter plate
  b.cyl(0.285, 0.055, 0, 0.40, -0.52, {n: 10, c: GOLD, rx: Math.PI / 2, s: [1.05, 1.0, 0.88]})

  // === SIX DIFFERENT MISMATCHED BOOTS (3 pairs along sides, floor at y = 0) ===
  const bootSpecs = [
    {x: -0.22, z: -0.34, style: {c: '#35315e', sole: '#1f1c38', cuffC: GOLD, h: 0.12, w: 0.12, d: 0.20, turn: 0.16, toeCap: null}},
    {x: 0.22, z: -0.34, style: {c: '#8c4e2d', sole: '#2e1d14', cuffC: '#d69c49', h: 0.08, w: 0.13, d: 0.21, turn: -0.14, toeCap: GOLD}},
    {x: -0.23, z: 0.10, style: {c: '#2e6b73', sole: '#1d3b40', cuffC: '#b8d9c8', h: 0.06, w: 0.135, d: 0.18, turn: 0.22, toeCap: null}},
    {x: 0.23, z: 0.10, style: {c: '#593469', sole: '#2b1933', cuffC: '#eb8f52', h: 0.11, w: 0.12, d: 0.20, turn: -0.18, toeCap: '#3b2147'}},
    {x: -0.20, z: 0.52, style: {c: '#b58428', sole: '#3b2d14', cuffC: '#4d3a19', h: 0.09, w: 0.125, d: 0.19, turn: 0.12, toeCap: GOLD_DARK}},
    {x: 0.20, z: 0.52, style: {c: '#445934', sole: '#242e1b', cuffC: '#c96f36', h: 0.10, w: 0.12, d: 0.20, turn: -0.20, toeCap: '#2e3d23'}},
  ]
  for (const bs of bootSpecs) {
    buildBoot(b, bs.x, bs.z, bs.style)
  }

  // === LAMP ON A BENT BRASS PIPE ===
  b.cyl(0.055, 0.04, 0, 0.65, -0.36, {n: 8, c: GOLD_DARK})
  limb(b, [
    [0, 0.66, -0.36],
    [0, 0.88, -0.38],
    [0, 1.00, -0.52],
    [0, 1.00, -0.70],
    [0, 0.92, -0.76],
  ], [0.024, 0.022, 0.020, 0.019, 0.018], {n: 6, c: [GOLD_DARK, GOLD]})
  b.cyl(0.032, 0.04, 0, 0.90, -0.76, {n: 7, c: GOLD})
  loft(b, [
    [0.80, 0.115, 0.115, -0.76],
    [0.84, 0.105, 0.105, -0.76],
    [0.89, 0.055, 0.055, -0.76],
  ], {n: 10, c: [GREEN_DARK, GREEN]})
  b.ring(0.112, 0.012, 0, 0.805, -0.76, {n: 10, m: 4, c: GOLD, rx: Math.PI / 2})
  b.ball(0.068, 0, 0.79, -0.76, {c: LAMP_GLOW, glow: true, s: [1.0, 0.72, 1.0], detail: 1})

  // === FLARED SWEEPER BRUSH TAIL (distinct upturned brush silhouette!) ===
  // Recessed dark-green rear drain hatch for crisp back contrast
  b.cyl(0.185, 0.03, 0, 0.36, 0.82, {n: 10, c: GREEN_DARK, rx: Math.PI / 2})
  // Brass ferrule collar bolted to rear hatch
  b.cyl(0.095, 0.12, 0, 0.38, 0.86, {r2: 0.075, n: 8, c: [GOLD_DARK, GOLD], rx: Math.PI / 2 - 0.28})
  // Upturned fan-shaped street-sweeper brush
  b.at(0, 0.44, 0.99, 0, () => {
    b.chamfer(0.32, 0.12, 0.18, 0, 0, 0, {r: 0.02, c: BRISTLE_SH, rx: -0.34})
    for (let i = -2; i <= 2; i++) {
      const bx = i * 0.070
      const by = (i % 2 === 0 ? 0.026 : -0.020)
      limb(b, [
        [bx * 0.55, by * 0.4, -0.04],
        [bx * 1.28, by * 1.2 + 0.09, 0.18],
      ], [0.032, 0.020], {n: 5, c: i % 2 === 0 ? BRISTLE : BRISTLE_SH})
    }
  })

  // === SIDE GRIPPING ARM & DRAIN BROOM (+x side) ===
  limb(b, [[0.28, 0.36, -0.38], [0.38, 0.36, -0.48]], [0.044, 0.034], {n: 6, c: GREEN})
  b.ball(0.040, 0.38, 0.36, -0.49, {c: GREEN_HI, detail: 1})
  limb(b, [
    [0.39, 0.14, -0.60],
    [0.37, 0.94, -0.40],
  ], [0.020, 0.020], {n: 6, c: WOOD})
  b.ball(0.028, 0.37, 0.95, -0.40, {c: '#f2f0e6', detail: 1})
  b.at(0.39, 0.10, -0.61, 0.08, () => {
    b.chamfer(0.24, 0.055, 0.075, 0, 0.055, 0, {r: 0.012, c: GOLD})
    b.chamfer(0.27, 0.085, 0.070, 0, -0.015, 0, {r: 0.01, c: BRISTLE})
    for (let i = -2; i <= 2; i++) {
      b.box(0.038, 0.095, 0.055, i * 0.052, -0.045, 0, {c: i % 2 === 0 ? BRISTLE : BRISTLE_SH})
    }
  })
}

function buildHead(b) {
  // Closed neck plug connecting seamlessly into front gold collar
  b.cyl(0.20, 0.14, 0, 0.40, -0.52, {n: 10, c: GREEN_DARK, rx: Math.PI / 2})

  // Riveted green arched upper head cowl / dome
  loft(b, [
    [0.24, 0.26, 0.24, -0.68],
    [0.36, 0.29, 0.26, -0.69],
    [0.50, 0.27, 0.24, -0.67],
    [0.60, 0.18, 0.17, -0.64],
  ], {n: 12, c: [GREEN, GREEN_HI]})

  // === BROAD SHOVEL JAW (signature alien drain-cleaner silhouette!) ===
  b.chamfer(0.46, 0.095, 0.26, 0, 0.235, -0.82, {r: 0.025, c: [GOLD_DARK, GOLD], rx: 0.08})
  b.chamfer(0.38, 0.052, 0.22, 0, 0.280, -0.83, {r: 0.016, c: BELLY, rx: 0.08})
  for (const s of [-1, 1]) {
    b.box(0.036, 0.095, 0.22, s * 0.215, 0.285, -0.82, {c: GOLD, rx: 0.08})
    b.cyl(0.022, 0.026, s * 0.255, 0.34, -0.74, {n: 6, c: GOLD, rz: Math.PI / 2})
  }
  // Cheerful open smile & pink tongue nestled in the broad shovel jaw
  b.ball(0.064, 0, 0.312, -0.87, {c: '#211426', s: [1.45, 0.62, 0.45], detail: 1})
  b.ball(0.036, 0, 0.298, -0.885, {c: TONGUE, s: [1.25, 0.5, 0.4], detail: 1})

  // === BIG EXPRESSIVE EYES & CHEERFUL ARCHED BROWS ===
  for (const s of [-1, 1]) {
    b.ball(0.080, s * 0.108, 0.46, -0.86, {c: GREEN_DARK, s: [1.0, 1.12, 0.65], detail: 1})
    eye(b, s * 0.108, 0.46, -0.90, 0.068, {iris: '#209e8d', white: '#fcfaf5', lid: 0.14, turn: s * 0.14})
    limb(b, [
      [s * 0.045, 0.548, -0.88],
      [s * 0.11, 0.568, -0.885],
      [s * 0.175, 0.542, -0.84],
    ], [0.016, 0.020, 0.015], {n: 5, c: '#1c3b28'})
  }
}

export const parts = {
  body: {pivot: [0, 0, 0], build: buildBody},
  head: {pivot: [0, 0.38, -0.56], build: buildHead},
}
