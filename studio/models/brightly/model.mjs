import {loft, limb, eye, hand, shoe, cuff} from 'parts'

const LANTERN = '#f7a572'
const LANTERN_HI = '#ffca99'
const LANTERN_RIB = '#c96b3e'
const GLOW = '#fff3a6'
const GLOW_WARM = '#ffd659'
const COAT = '#ffe047'
const COAT_SH = '#f2b824'
const CREAM = '#fcf7eb'
const PLUM = '#443073'
const PLUM_DARK = '#2c1d4f'
const TEAL = '#1e9aa6'
const TEAL_DARK = '#146d75'
const GOLD = '#e6b23a'
const ROSETTE = '#ed5c87'
const CHEEK = '#f2727d'
const BROW = '#3b2140'

function buildBody(b) {
  // === SHORT STURDY LEGS & PLUM HOST SHOES (floor at y = 0) ===
  for (const s of [-1, 1]) {
    shoe(b, s * 0.16, 0, -0.02, {s: 1.15, c: PLUM, sole: PLUM_DARK, cuff: GOLD, turn: -s * 0.16})
    limb(b, [[s * 0.16, 0.08, 0.01], [s * 0.16, 0.48, 0.01]], [0.068, 0.078], {n: 8, c: [PLUM_DARK, PLUM]})
  }

  // === WIDE SUNNY YELLOW BELL COAT WITH TAILORED SCALLOPED HEM ===
  loft(b, [
    [0.44, 0.44, 0.39, 0],
    [0.54, 0.45, 0.40, 0],
    [0.78, 0.41, 0.37, 0],
    [1.02, 0.33, 0.30, 0],
    [1.16, 0.24, 0.22, 0],
    [1.24, 0.17, 0.16, 0],
  ], {n: 14, c: [COAT_SH, COAT]})

  // Clean horizontal plum hem piping + 10 crisp rounded scalloped hem petals below it
  b.ring(0.456, 0.016, 0, 0.478, 0, {n: 14, m: 4, c: PLUM, rx: Math.PI / 2, s: [1.01, 0.90, 1]})
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    const sx = Math.sin(a) * 0.432
    const sz = Math.cos(a) * 0.382
    b.at(sx, 0.422, sz, a, () => {
      b.cyl(0.068, 0.024, 0, 0, 0, {n: 7, c: COAT, rx: Math.PI / 2})
    })
  }

  // Center front coat placket & brass buttons
  b.box(0.055, 0.60, 0.025, 0, 0.80, -0.375, {c: COAT_SH, rx: -0.22})
  for (const [by, bz] of [[0.62, -0.432], [0.80, -0.405], [0.98, -0.352]]) {
    b.cyl(0.022, 0.016, 0, by, bz, {n: 6, c: GOLD, rx: Math.PI / 2})
  }
  // Cream shawl collar & teal host bowtie
  loft(b, [
    [1.14, 0.255, 0.235, 0],
    [1.21, 0.215, 0.20, 0],
    [1.26, 0.165, 0.155, 0],
  ], {n: 12, c: CREAM})
  b.ball(0.026, 0, 1.13, -0.255, {c: TEAL_DARK, detail: 1})
  for (const s of [-1, 1]) {
    b.chamfer(0.075, 0.055, 0.030, s * 0.048, 1.13, -0.252, {r: 0.012, c: TEAL, rz: -s * 0.18})
  }
  // Host rosette ribbon on front-left chest (-x)
  b.cyl(0.062, 0.022, -0.18, 0.95, -0.345, {n: 9, c: ROSETTE, rx: Math.PI / 2 - 0.22, ry: 0.35})
  b.cyl(0.028, 0.028, -0.185, 0.95, -0.354, {n: 7, c: CREAM, rx: Math.PI / 2 - 0.22, ry: 0.35})
  for (const s of [-1, 1]) {
    b.box(0.024, 0.095, 0.012, -0.18 + s * 0.022, 0.87, -0.365, {c: ROSETTE, rz: -s * 0.16, ry: 0.35})
  }

  // === BACK DESIGN: TAILORED COAT BELT-TAB, PLEAT & GLOWING HOST MEDALLION ===
  b.chamfer(0.28, 0.065, 0.036, 0, 0.74, 0.375, {r: 0.014, c: PLUM})
  for (const s of [-1, 1]) {
    b.cyl(0.024, 0.018, s * 0.10, 0.74, 0.394, {n: 6, c: GOLD, rx: Math.PI / 2})
  }
  b.box(0.075, 0.30, 0.032, 0, 0.58, 0.388, {c: COAT_SH, rx: 0.10})
  b.cyl(0.065, 0.020, 0, 0.98, 0.315, {n: 8, c: GOLD, rx: Math.PI / 2 + 0.28})
  b.ball(0.035, 0, 0.98, 0.326, {c: GLOW_WARM, glow: true, detail: 1})

  // === ARMS WITH CREAM PUFF SLEEVES & ICONIC TEAL MUG ===
  const lSh = [-0.28, 1.09, -0.02]
  const lEl = [-0.46, 0.92, -0.05]
  const lWr = [-0.54, 0.78, -0.14]
  b.ball(0.080, lSh[0], lSh[1], lSh[2], {c: CREAM, detail: 1})
  limb(b, [lSh, lEl], [0.066, 0.052], {n: 7, c: CREAM})
  cuff(b, lEl[0], lEl[1], lEl[2], 0.058, 0.028, {t: 0.012, c: COAT, n: 8})
  limb(b, [lEl, lWr], [0.044, 0.038], {n: 6, c: LANTERN})
  hand(b, lWr[0], lWr[1], lWr[2], -1, {s: 0.96, c: LANTERN, tip: LANTERN_RIB, curl: 0.35, rx: 0.2})

  const rSh = [0.28, 1.09, -0.02]
  const rEl = [0.46, 0.91, -0.04]
  const rWr = [0.47, 0.74, -0.17]
  b.ball(0.080, rSh[0], rSh[1], rSh[2], {c: CREAM, detail: 1})
  limb(b, [rSh, rEl], [0.066, 0.052], {n: 7, c: CREAM})
  cuff(b, rEl[0], rEl[1], rEl[2], 0.058, 0.028, {t: 0.012, c: COAT, n: 8})
  limb(b, [rEl, rWr], [0.044, 0.038], {n: 6, c: LANTERN})
  hand(b, rWr[0], rWr[1], rWr[2], 1, {s: 0.96, c: LANTERN, tip: LANTERN_RIB, curl: 0.85, rx: 0.1})

  // Iconic teal mug held cleanly by its handle
  b.at(0.51, 0.70, -0.27, -0.30, () => {
    b.cyl(0.072, 0.145, 0, 0, 0, {r2: 0.068, n: 10, c: TEAL})
    b.cyl(0.060, 0.018, 0, 0.068, 0, {n: 8, c: '#4a2a18'})
    b.ring(0.046, 0.013, 0.068, 0.005, 0, {n: 9, m: 4, c: TEAL_DARK})
    b.cyl(0.022, 0.014, 0, 0.005, -0.070, {n: 7, c: COAT, rx: Math.PI / 2})
  })
}

function buildHead(b) {
  // Closed brass-ringed neck base
  limb(b, [[0, 1.18, 0], [0, 1.32, 0]], [0.11, 0.125], {n: 10, c: [LANTERN_RIB, LANTERN]})
  cuff(b, 0, 1.27, 0, 0.135, 0.042, {t: 0.018, c: GOLD, n: 10})

  // === LANTERN-SHAPED ALIEN HEAD (NO HUMAN EARS OR NOSE!) ===
  loft(b, [
    [1.28, 0.15, 0.14, 0],
    [1.36, 0.28, 0.25, 0],
    [1.49, 0.34, 0.30, 0],
    [1.61, 0.29, 0.26, 0],
    [1.70, 0.18, 0.16, 0],
    [1.74, 0.10, 0.10, 0],
  ], {n: 12, c: [LANTERN, LANTERN_HI]})

  // 6 external curved lantern ribs framing the face and wrapping the sides & back!
  const ribAngles = [-1.05, 1.05, -2.05, 2.05, -2.75, 2.75]
  for (const a of ribAngles) {
    const sA = Math.sin(a), cA = -Math.cos(a) // a = 0 is -z (front), ±PI is +z (back)
    limb(b, [
      [sA * 0.16, 1.29, cA * 0.15],
      [sA * 0.29, 1.38, cA * 0.26],
      [sA * 0.35, 1.50, cA * 0.31],
      [sA * 0.29, 1.62, cA * 0.26],
      [sA * 0.15, 1.72, cA * 0.14],
    ], [0.013, 0.015, 0.016, 0.015, 0.013], {n: 4, c: LANTERN_RIB})
  }
  // Soft glowing amber window on back of lantern head
  b.chamfer(0.14, 0.18, 0.03, 0, 1.50, 0.292, {r: 0.016, c: GLOW_WARM, glow: true})
  // Brass lantern crown cap on top of head
  cuff(b, 0, 1.725, 0, 0.135, 0.042, {t: 0.020, c: GOLD, n: 10})

  // === GLOWING CROWN OF LOOPS ===
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    b.at(0, 1.78, 0, a, () => {
      b.ring(0.095, 0.015, 0.075, 0.055, 0, {n: 9, m: 4, c: GLOW_WARM, glow: true, rz: -0.35})
    })
  }
  b.ball(0.046, 0, 1.83, 0, {c: GLOW, glow: true, detail: 1})

  // === CHEERFUL FACE (NOSE-FREE, EAR-FREE, BIG OPEN SMILE) ===
  for (const s of [-1, 1]) {
    eye(b, s * 0.095, 1.535, -0.285, 0.056, {iris: '#4e35a6', white: '#fcfaf5', lid: 0.14, turn: s * 0.18})
    limb(b, [
      [s * 0.048, 1.612, -0.272],
      [s * 0.100, 1.630, -0.268],
      [s * 0.152, 1.602, -0.248],
    ], [0.011, 0.014, 0.010], {n: 4, c: BROW})
    b.ball(0.042, s * 0.205, 1.445, -0.238, {c: CHEEK, s: [1.15, 0.72, 0.45], detail: 1})
  }
  b.ball(0.095, 0, 1.405, -0.268, {c: '#26142e', s: [1.35, 0.72, 0.45], detail: 1})
  b.ball(0.052, 0, 1.378, -0.292, {c: '#f07892', s: [1.25, 0.55, 0.42], detail: 1})
  limb(b, [
    [-0.125, 1.432, -0.270],
    [0, 1.442, -0.305],
    [0.125, 1.432, -0.270],
  ], [0.012, 0.015, 0.012], {n: 4, c: LANTERN_HI})
}

export const parts = {
  body: {pivot: [0, 0, 0], build: buildBody},
  head: {pivot: [0, 1.24, 0], build: buildHead},
}
