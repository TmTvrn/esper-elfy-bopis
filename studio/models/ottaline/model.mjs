import {loft, limb, eye, hand, shoe, cuff} from 'parts'

const SKIN = '#42b3a0'
const SKIN_DARK = '#2a8576'
const ROBE = '#4c3480'
const ROBE_DARK = '#312059'
const ROBE_HI = '#62489c'
const CAPE = '#5b3f96'
const LINING = '#a64d79'
const CREAM = '#f2e6cf'
const CREAM_SH = '#d6c6aa'
const GOLD = '#e6b23e'
const GOLD_DARK = '#b58421'
const HAIR = '#6c52ad'
const HAIR_HI = '#876ec7'
const CHEEK = '#eb8fa0'
const BROW = '#231942'
const BOOK = '#7a4f2b'
const INK = '#262133'
const CORAL = '#e86452'

function buildBody(b) {
  // Shoes and ankles (floor at y = 0)
  for (const s of [-1, 1]) {
    shoe(b, s * 0.13, 0, -0.02, {s: 1.05, c: ROBE_DARK, sole: '#211538', cuff: GOLD, turn: -s * 0.14})
    limb(b, [[s * 0.13, 0.08, 0.01], [s * 0.13, 0.27, 0.01]], [0.042, 0.046], {n: 7, c: ROBE_DARK})
  }

  // Main flared archivist robe body (stately bell skirt, nipped waist, structured torso)
  loft(b, [
    [0.22, 0.34, 0.27, 0.01],
    [0.36, 0.31, 0.25, 0.01],
    [0.66, 0.25, 0.20, 0.005],
    [0.98, 0.20, 0.17, 0],
    [1.22, 0.23, 0.19, 0],
    [1.42, 0.16, 0.14, 0],
  ], {n: 14, c: [ROBE_DARK, ROBE]})

  // Flush gold bottom hem band (exact oval match to robe hem, no floating gap)
  loft(b, [
    [0.215, 0.348, 0.278, 0.01],
    [0.238, 0.354, 0.284, 0.01],
    [0.262, 0.340, 0.272, 0.01],
  ], {n: 14, c: [GOLD_DARK, GOLD]})

  // Front pleated cream under-panel (3 crisp vertical pleats revealed by split robe)
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.048
    const zBot = -0.262 - (i === 0 ? 0.014 : 0)
    const zTop = -0.178 - (i === 0 ? 0.01 : 0)
    const c = i === 0 ? CREAM : CREAM_SH
    limb(b, [
      [x * 1.25, 0.22, zBot],
      [x * 1.05, 0.62, (zBot + zTop) * 0.5 - 0.005],
      [x * 0.85, 1.02, zTop],
    ], [0.028, 0.024, 0.020], {n: 5, c})
  }
  // Upper bodice cream plastron
  loft(b, [
    [1.00, 0.095, 0.045, -0.155],
    [1.24, 0.105, 0.045, -0.172],
    [1.41, 0.075, 0.035, -0.13],
  ], {n: 8, c: CREAM})

  // Split outer robe front edges + gold vertical trim + back pleat ridges
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.132, 0.22, -0.248],
      [s * 0.115, 0.62, -0.21],
      [s * 0.095, 1.00, -0.178],
      [s * 0.085, 1.38, -0.155],
    ], [0.036, 0.030, 0.026, 0.022], {n: 5, c: ROBE_HI})
    limb(b, [
      [s * 0.114, 0.23, -0.264],
      [s * 0.098, 0.62, -0.222],
      [s * 0.082, 1.00, -0.19],
      [s * 0.072, 1.36, -0.165],
    ], [0.011, 0.010, 0.009, 0.009], {n: 4, c: GOLD})
    // Back vertical pleat ridges
    limb(b, [
      [s * 0.17, 0.24, 0.225],
      [s * 0.14, 0.62, 0.18],
      [s * 0.11, 0.99, 0.145],
    ], [0.038, 0.032, 0.026], {n: 5, c: ROBE_HI})
  }

  // Gold diamond buttons down the front pleats
  for (const y of [0.42, 0.64, 0.86, 1.18, 1.33]) {
    const z = y < 1.0 ? -0.262 + (y - 0.42) * 0.09 : -0.205 + (y - 1.18) * 0.12
    b.box(0.024, 0.024, 0.018, 0, y, z, {c: GOLD, rz: Math.PI / 4})
  }

  // Flush waist sash (gold + plum accent) with back knot and hanging tails
  loft(b, [
    [0.975, 0.214, 0.184, 0],
    [1.005, 0.222, 0.192, 0],
    [1.032, 0.214, 0.184, 0],
  ], {n: 14, c: [GOLD_DARK, GOLD]})
  loft(b, [
    [1.028, 0.215, 0.185, 0],
    [1.048, 0.218, 0.188, 0],
    [1.060, 0.210, 0.180, 0],
  ], {n: 14, c: LINING})
  // Back sash knot + two draped tails
  b.chamfer(0.09, 0.072, 0.055, 0, 1.00, 0.192, {r: 0.018, c: GOLD})
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.025, 0.98, 0.20],
      [s * 0.075, 0.74, 0.23],
      [s * 0.11, 0.48, 0.26],
    ], [0.026, 0.024, 0.018], {n: 5, c: [GOLD_DARK, GOLD], flat: 0.4})
  }

  // Shoulder cape (stately archivist mantle) + flush gold hem border
  loft(b, [
    [1.175, 0.345, 0.245, 0.025],
    [1.28, 0.345, 0.24, 0.018],
    [1.39, 0.29, 0.205, 0.01],
    [1.46, 0.17, 0.15, 0],
  ], {n: 14, c: [CAPE, ROBE_HI]})
  loft(b, [
    [1.168, 0.352, 0.252, 0.025],
    [1.186, 0.356, 0.256, 0.025],
    [1.202, 0.348, 0.248, 0.024],
  ], {n: 14, c: [GOLD_DARK, GOLD]})

  // Back cape pointed mantle tail & gold archivist emblem
  b.slab([
    [-0.20, 1.24], [0.20, 1.24], [0.15, 1.08], [0, 0.96], [-0.15, 1.08]
  ], 0.026, 0, 0, 0.248, {c: CAPE})
  b.slab([
    [-0.068, 1.32], [0, 1.40], [0.068, 1.32], [0, 1.24]
  ], 0.022, 0, 0, 0.258, {c: GOLD})

  // High standing gold collar
  cuff(b, 0, 1.45, 0, 0.135, 0.095, {t: 0.024, c: [GOLD_DARK, GOLD], n: 12})

  // Diamond archivist brooch on front-left chest
  b.slab([
    [0, 0.075], [0.048, 0], [0, -0.075], [-0.048, 0]
  ], 0.024, -0.155, 1.29, -0.215, {c: '#f0a235', ry: 0.32})

  // Upper arms with wide flared bell sleeves and plum lining
  for (const s of [-1, 1]) {
    const sh = [s * 0.26, 1.36, 0]
    const el = [s * 0.38, 1.16, -0.03]
    const cuffPt = [s * 0.40, 1.04, -0.07]
    const wr = [s * 0.39, 0.94, -0.12]
    limb(b, [sh, el], [0.072, 0.082], {n: 8, c: ROBE_HI})
    // Wide flared bell sleeve
    limb(b, [el, cuffPt], [0.085, 0.118], {n: 9, c: [ROBE_HI, CAPE]})
    // Gold rim at bell sleeve mouth + contrasting plum lining inside
    limb(b, [[s * 0.398, 1.055, -0.065], [s * 0.402, 1.032, -0.074]], [0.120, 0.123], {n: 9, c: GOLD})
    limb(b, [[s * 0.392, 1.08, -0.055], [s * 0.40, 1.035, -0.072]], [0.062, 0.102], {n: 8, c: LINING})
    // Teal forearm & hand
    limb(b, [el, wr], [0.035, 0.029], {n: 6, c: SKIN})
    hand(b, wr[0], wr[1], wr[2], s, {s: 0.92, c: SKIN, tip: SKIN_DARK, curl: 0.45, rx: 0.2})
  }

  // Lower arms (emerging below waist, fitted sleeves with gold cuffs)
  for (const s of [-1, 1]) {
    const sh2 = [s * 0.21, 1.02, 0.03]
    const el2 = [s * 0.38, 0.85, 0.0]
    const wr2 = s > 0 ? [0.33, 0.72, -0.14] : [-0.39, 0.68, -0.06]
    limb(b, [sh2, el2], [0.058, 0.044], {n: 7, c: ROBE})
    cuff(b, el2[0], el2[1], el2[2], 0.050, 0.022, {t: 0.011, c: GOLD, n: 8})
    limb(b, [el2, wr2], [0.034, 0.028], {n: 6, c: SKIN})
    hand(b, wr2[0], wr2[1], wr2[2], s, {s: 0.86, c: SKIN, tip: SKIN_DARK, curl: s > 0 ? 0.65 : 0.35, rx: 0.15})
  }

  // Notebook & inkpot hanging from waist sash on +x side
  limb(b, [[0.19, 0.99, -0.06], [0.27, 0.86, -0.13], [0.29, 0.78, -0.16]], [0.008, 0.007, 0.007], {n: 4, c: GOLD})
  b.chamfer(0.055, 0.075, 0.045, 0.22, 0.76, -0.17, {r: 0.012, c: INK, ry: -0.3})
  b.cyl(0.014, 0.020, 0.22, 0.805, -0.17, {n: 6, c: GOLD})
  b.at(0.32, 0.70, -0.18, -0.22, () => {
    b.chamfer(0.155, 0.205, 0.024, 0, 0, 0, {r: 0.007, c: BOOK, rx: 0.14})
    b.box(0.13, 0.17, 0.014, 0, -0.005, -0.012, {c: CREAM, rx: 0.14})
    b.box(0.055, 0.024, 0.026, 0, 0.09, -0.01, {c: GOLD, rx: 0.14})
    for (const ly of [0.04, 0.005, -0.03]) {
      b.box(0.088, 0.008, 0.005, 0, ly, -0.021, {c: '#7d6e5d', rx: 0.14})
    }
  })
}

function buildHead(b) {
  // Closed teal neck extending down inside collar
  limb(b, [[0, 1.40, 0], [0, 1.56, 0]], [0.068, 0.064], {n: 8, c: [SKIN_DARK, SKIN]})

  // Sculpted teal alien cranium (smooth, friendly rounded cheeks & brow)
  loft(b, [
    [1.53, 0.11, 0.10, -0.01],
    [1.60, 0.20, 0.175, -0.01],
    [1.70, 0.235, 0.205, 0],
    [1.81, 0.215, 0.195, 0.008],
    [1.89, 0.16, 0.15, 0.01],
    [1.94, 0.07, 0.07, 0.01],
  ], {n: 14, c: [SKIN_DARK, SKIN]})

  // Eyes, sculpted brows, vertical gold spectacles, rosy cheeks
  for (const s of [-1, 1]) {
    eye(b, s * 0.076, 1.72, -0.188, 0.044, {iris: '#cf851f', white: '#fcfaf5', lid: 0.2, turn: s * 0.15})
    // Curved dark archivist brow
    limb(b, [
      [s * 0.036, 1.792, -0.184],
      [s * 0.078, 1.808, -0.180],
      [s * 0.118, 1.788, -0.164],
    ], [0.009, 0.011, 0.008], {n: 4, c: BROW})
    // Gold spectacle rim (vertical in XY plane, facing -z)
    b.ring(0.055, 0.0065, s * 0.076, 1.716, -0.214, {n: 12, m: 4, c: GOLD, ry: -s * 0.15})
    // Rosy cheek pad
    b.ball(0.028, s * 0.138, 1.65, -0.160, {c: CHEEK, s: [1.25, 0.72, 0.55], detail: 1})
  }
  // Spectacle bridge
  limb(b, [[-0.022, 1.72, -0.220], [0, 1.728, -0.228], [0.022, 1.72, -0.220]], [0.006, 0.006, 0.006], {n: 4, c: GOLD})

  // Cheerful open smile + coral tongue
  b.ball(0.044, 0, 1.622, -0.178, {c: '#26142e', s: [1.15, 0.72, 0.45], detail: 1})
  b.ball(0.022, 0, 1.608, -0.191, {c: CORAL, s: [1.1, 0.55, 0.4], detail: 1})
  limb(b, [[-0.050, 1.638, -0.184], [0, 1.644, -0.200], [0.050, 1.638, -0.184]], [0.008, 0.010, 0.008], {n: 4, c: SKIN_DARK})

  // Long graceful alien feelers with gold archival tags at tips
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.19, 1.79, 0.0],
      [s * 0.32, 1.85, -0.01],
      [s * 0.42, 1.80, -0.01],
      [s * 0.44, 1.67, -0.01],
    ], [0.032, 0.024, 0.019, 0.014], {n: 6, c: [SKIN_DARK, SKIN]})
    b.chamfer(0.032, 0.058, 0.016, s * 0.44, 1.62, -0.01, {r: 0.005, c: [GOLD_DARK, GOLD]})
  }

  // Plump coiled violet hair curl on top of head (soft stacked coils, playful tip curl)
  // Base coil
  b.ball(0.145, 0.0, 1.97, 0.015, {c: HAIR, s: [1.18, 0.55, 1.05], detail: 1})
  // Mid coil (slightly shifted)
  b.ball(0.115, 0.015, 2.055, 0.012, {c: HAIR_HI, s: [1.12, 0.58, 1.02], detail: 1})
  // Upper curl loop curving gracefully off-center
  limb(b, [
    [-0.02, 2.09, 0.01],
    [0.035, 2.15, 0.015],
    [0.055, 2.21, 0.01],
    [0.01, 2.24, 0.0],
  ], [0.072, 0.058, 0.040, 0.022], {n: 8, c: [HAIR, HAIR_HI]})
  // Gold hairpin skewer with coral pearl bead
  limb(b, [[-0.19, 1.98, 0.02], [0.19, 2.05, 0.02]], [0.008, 0.008], {n: 5, c: GOLD})
  b.ball(0.025, 0.198, 2.052, 0.02, {c: CORAL, detail: 1})
  b.ball(0.015, -0.192, 1.98, 0.02, {c: GOLD, detail: 1})
}

export const parts = {
  body: {pivot: [0, 0, 0], build: buildBody},
  head: {pivot: [0, 1.50, 0], build: buildHead},
}
