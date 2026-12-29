import {loft, limb, eye} from 'parts'

const SKIN = '#a2de49'
const SKIN_DARK = '#76ad2d'
const SKIN_HI = '#bef26b'
const BELT = '#f5bc25'
const BELT_DARK = '#d49415'
const CREAM = '#f5f7f8'
const TIRE = '#4d3b80'
const TIRE_LUG = '#372861'
const RIM = '#eb8c23'
const GOLD = '#e8b63a'
const FORK = '#609926'
const METAL = '#363b4d'
const BAG = '#2d3a54'
const BAG_HI = '#3f5173'
const STRAP = '#6e4729'
const MOUTH_IN = '#2a1830'
const TONGUE = '#ed6b7d'

function threeFingerHand(b, x, y, z, side, tilt = 0) {
  b.at(x, y, z, tilt, () => {
    b.ball(0.042, 0, 0, 0, {c: SKIN, s: [1.0, 1.15, 0.8], detail: 1})
    const dirs = [
      [-side * 0.032, -0.056, -0.015],
      [0, -0.068, -0.012],
      [side * 0.034, -0.050, 0.008],
    ]
    for (const [dx, dy, dz] of dirs) {
      limb(b, [[dx * 0.45, -0.015, dz * 0.4], [dx, dy, dz]], [0.016, 0.012], {n: 4, c: [SKIN, SKIN_HI]})
    }
  })
}

function buildBody(b) {
  const wheelY = 0.34
  const tireR = 0.275
  const tireTube = 0.052

  // === ONE-WHEEL ASSEMBLY (floor at y = 0.00) ===
  b.ring(tireR, tireTube, 0, wheelY, 0, {n: 14, m: 5, c: TIRE, ry: Math.PI / 2})
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const ly = wheelY - Math.cos(a) * (tireR + tireTube - 0.002)
    const lz = Math.sin(a) * (tireR + tireTube - 0.002)
    b.box(0.088, 0.030, 0.046, 0, ly, lz, {c: TIRE_LUG, rx: a})
  }
  b.ring(0.205, 0.022, 0, wheelY, 0, {n: 12, m: 4, c: RIM, ry: Math.PI / 2})
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    limb(b, [[0, wheelY, 0], [0, wheelY + Math.cos(a) * 0.195, Math.sin(a) * 0.195]], [0.016, 0.014], {n: 4, c: RIM})
  }
  b.cyl(0.052, 0.12, 0, wheelY, 0, {n: 8, c: GOLD, rz: Math.PI / 2})
  b.cyl(0.022, 0.29, 0, wheelY, 0, {n: 6, c: METAL, rz: Math.PI / 2})

  // === SUSPENSION FORK THAT REALLY HOLDS THE WHEEL ===
  b.chamfer(0.23, 0.062, 0.105, 0, 0.72, 0, {r: 0.015, c: FORK})
  b.cyl(0.055, 0.10, 0, 0.78, 0, {n: 8, c: METAL})
  for (const s of [-1, 1]) {
    limb(b, [
      [s * 0.085, 0.72, 0],
      [s * 0.132, 0.62, 0.01],
      [s * 0.132, 0.34, 0],
    ], [0.028, 0.024, 0.024], {n: 6, c: [FORK, SKIN_DARK]})
    b.chamfer(0.036, 0.064, 0.064, s * 0.132, wheelY, 0, {r: 0.01, c: METAL})
    b.cyl(0.018, 0.024, s * 0.155, wheelY, 0, {n: 6, c: GOLD, rz: Math.PI / 2})
  }
  // Rear mudguard curving over back of wheel
  for (let i = 0; i < 4; i++) {
    const a = 0.42 + i * 0.28
    const fy = wheelY + Math.cos(a) * 0.365
    const fz = Math.sin(a) * 0.365
    b.box(0.115, 0.018, 0.105, 0, fy, fz, {c: i === 3 ? GOLD : TIRE_LUG, rx: a})
  }
  b.ball(0.022, 0, wheelY + Math.cos(1.1) * 0.382, Math.sin(1.1) * 0.382, {c: '#ff5247', glow: true, detail: 1})

  // === ROUNDED ALIEN TORSO DOME ===
  loft(b, [
    [0.77, 0.11, 0.11, 0],
    [0.82, 0.21, 0.20, 0],
    [0.878, 0.258, 0.245, 0],
    [0.955, 0.268, 0.254, 0],
  ], {n: 12, c: [BELT_DARK, BELT]})
  b.ring(0.262, 0.015, 0, 0.878, 0, {n: 14, m: 4, c: CREAM, rx: Math.PI / 2, s: [1.02, 0.96, 1]})
  loft(b, [
    [0.955, 0.268, 0.254, 0],
    [1.045, 0.250, 0.236, 0],
    [1.135, 0.188, 0.180, 0],
    [1.195, 0.11, 0.11, 0],
  ], {n: 12, c: [SKIN, SKIN_HI]})

  // Wide cheerful alien messenger mouth (clean, unobstructed on the front dome, NOT a frog)
  b.chamfer(0.165, 0.068, 0.042, 0, 1.035, -0.238, {r: 0.024, c: MOUTH_IN})
  limb(b, [
    [-0.088, 1.058, -0.232],
    [0, 1.074, -0.260],
    [0.088, 1.058, -0.232],
  ], [0.015, 0.018, 0.015], {n: 5, c: SKIN_HI})
  b.ball(0.036, 0, 1.012, -0.252, {c: TONGUE, s: [1.35, 0.55, 0.42], detail: 1})
  for (const s of [-1, 1]) {
    b.box(0.026, 0.022, 0.014, s * 0.022, 1.050, -0.256, {c: CREAM})
    b.ball(0.024, s * 0.118, 1.038, -0.218, {c: '#f09489', s: [1.2, 0.75, 0.52], detail: 1})
  }

  // === MESSENGER SATCHEL ON TAUT LOW-SLUNG STRAP ===
  limb(b, [
    [0.21, 1.06, -0.09],
    [0.16, 0.95, -0.215],
    [-0.02, 0.915, -0.262],
    [-0.19, 0.895, -0.195],
    [-0.27, 0.885, -0.06],
  ], [0.016, 0.016, 0.016, 0.016, 0.016], {n: 4, c: STRAP, flat: 0.45})
  limb(b, [
    [0.21, 1.06, -0.09],
    [0.21, 1.07, 0.11],
    [0.05, 0.97, 0.252],
    [-0.17, 0.90, 0.205],
    [-0.27, 0.885, 0.06],
  ], [0.016, 0.016, 0.016, 0.016, 0.016], {n: 4, c: STRAP, flat: 0.45})
  b.at(-0.285, 0.89, 0.01, 0.06, () => {
    b.chamfer(0.088, 0.19, 0.22, 0, 0, 0, {r: 0.016, c: BAG})
    b.chamfer(0.098, 0.085, 0.225, -0.008, 0.052, 0, {r: 0.014, c: BAG_HI, rz: 0.08})
    b.box(0.022, 0.042, 0.048, -0.054, 0.012, 0, {c: GOLD})
    b.box(0.022, 0.095, 0.14, 0.01, 0.115, 0.01, {c: CREAM, rz: -0.18})
    b.box(0.025, 0.022, 0.022, 0.012, 0.12, 0.01, {c: '#e3564b', rz: -0.18})
  })
  b.chamfer(0.145, 0.095, 0.026, 0, 1.02, 0.246, {r: 0.01, c: BAG_HI})
  b.box(0.095, 0.052, 0.016, 0, 1.02, 0.258, {c: CREAM})

  // === TWO ARMS WITH ELBOWS AND THREE-FINGER HANDS ===
  b.ball(0.050, 0.24, 1.00, 0.0, {c: BELT, detail: 1})
  const rSh = [0.25, 1.00, 0.0]
  const rEl = [0.38, 0.85, 0.04]
  const rWr = [0.40, 0.62, -0.06]
  limb(b, [rSh, rEl], [0.036, 0.030], {n: 6, c: SKIN})
  b.ball(0.034, rEl[0], rEl[1], rEl[2], {c: SKIN_HI, detail: 1})
  limb(b, [rEl, rWr], [0.030, 0.025], {n: 6, c: SKIN})
  threeFingerHand(b, rWr[0], rWr[1], rWr[2], 1, -0.18)

  b.ball(0.048, -0.24, 1.00, -0.03, {c: BELT, detail: 1})
  const lSh = [-0.25, 1.00, -0.03]
  const lEl = [-0.36, 0.88, -0.10]
  const lWr = [-0.31, 0.72, -0.19]
  limb(b, [lSh, lEl], [0.035, 0.029], {n: 6, c: SKIN})
  b.ball(0.033, lEl[0], lEl[1], lEl[2], {c: SKIN_HI, detail: 1})
  limb(b, [lEl, lWr], [0.029, 0.024], {n: 6, c: SKIN})
  threeFingerHand(b, lWr[0], lWr[1], lWr[2], -1, 0.35)
}

function buildHead(b) {
  loft(b, [
    [1.12, 0.115, 0.105, 0],
    [1.19, 0.145, 0.125, 0],
    [1.24, 0.125, 0.10, 0],
  ], {n: 10, c: [SKIN_DARK, SKIN]})

  limb(b, [[0, 1.22, 0.02], [0.02, 1.31, 0.05], [0.06, 1.35, 0.06]], [0.018, 0.013, 0.010], {n: 5, c: SKIN_DARK})
  b.ball(0.030, 0.065, 1.355, 0.06, {c: GOLD, glow: true, detail: 1})

  for (const s of [-1, 1]) {
    const base = [s * 0.065, 1.21, -0.01]
    const mid = [s * 0.135, 1.34, -0.02]
    const top = [s * 0.115, 1.48, -0.02]
    limb(b, [base, mid, top], [0.048, 0.032, 0.038], {n: 6, c: [SKIN_DARK, SKIN]})

    // Full sculpted green eye-hood behind eyeball
    b.ball(0.090, s * 0.115, 1.505, 0.008, {c: SKIN, s: [0.96, 1.02, 0.88], detail: 1})
    b.ball(0.084, s * 0.115, 1.540, 0.012, {c: SKIN_DARK, s: [0.98, 0.65, 0.90], detail: 1})
    limb(b, [
      [s * 0.055, 1.602, -0.045],
      [s * 0.115, 1.616, -0.055],
      [s * 0.175, 1.596, -0.040],
    ], [0.013, 0.016, 0.012], {n: 4, c: FORK})

    eye(b, s * 0.115, 1.502, -0.078, 0.068, {iris: '#e06b22', white: '#fcfaf5', lid: 0.14, turn: s * 0.08})
  }
}

export const parts = {
  body: {pivot: [0, 0, 0], build: buildBody},
  head: {pivot: [0, 1.18, 0], build: buildHead},
}
