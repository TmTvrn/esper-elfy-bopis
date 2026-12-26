import {limb, wheel} from 'parts'

const BODY = '#f59b42'
const BODY_SH = '#d47924'
const CHASSIS = '#3e5266'
const CHASSIS_DARK = '#273545'
const BUMPER = '#222730'
const SEAT = '#3bc2b0'
const SEAT_SH = '#248c7e'
const STEEL = '#bfc8d4'
const LAMP = '#fff5cc'
const BEACON = '#ffd038'
const YELLOW = '#f2c12e'

export default b => {
  // === FOUR INDUSTRIAL TUG WHEELS (bottom at y = 0.05 m matching before) ===
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      wheel(b, sx * 0.40, 0.05, sz * 0.54, 0.145, 0.10, {tire: BUMPER, hub: STEEL, n: 8})
    }
  }

  // === HEAVY STEEL CHASSIS & WRAPPED RUBBER BUMPER ===
  b.box(0.92, 0.15, 1.66, 0, 0.27, 0, {c: [CHASSIS_DARK, CHASSIS]})
  b.box(1.00, 0.092, 1.76, 0, 0.215, 0, {c: BUMPER})
  for (const s of [-1, 1]) {
    b.box(0.14, 0.032, 0.025, s * 0.30, 0.22, -0.885, {c: YELLOW})
    b.box(0.12, 0.032, 0.025, s * 0.30, 0.22, 0.885, {c: '#e84d45'})
  }
  b.box(0.68, 0.02, 0.52, 0, 0.355, -0.02, {c: BUMPER})

  // === LOW HEAVY SCULPTED NOSE WITH TWO LAMPS AS EYES ===
  b.box(0.84, 0.28, 0.54, 0, 0.48, -0.54, {c: [BODY_SH, BODY]})
  b.box(0.76, 0.18, 0.44, 0, 0.65, -0.48, {c: BODY, rx: 0.24})
  b.box(0.32, 0.038, 0.03, 0, 0.41, -0.815, {c: BUMPER})
  for (const s of [-1, 1]) {
    b.cyl(0.088, 0.075, s * 0.25, 0.52, -0.805, {n: 6, c: BUMPER, rx: Math.PI / 2})
    b.cyl(0.068, 0.025, s * 0.25, 0.52, -0.840, {n: 6, c: LAMP, glow: true, rx: Math.PI / 2})
    b.box(0.15, 0.026, 0.07, s * 0.25, 0.595, -0.81, {c: BODY_SH, rx: 0.14})
  }

  for (const s of [-1, 1]) {
    b.box(0.16, 0.25, 1.02, s * 0.41, 0.47, 0.22, {c: [BODY_SH, BODY]})
  }

  // === STEERING COLUMN & STEERING WHEEL ===
  limb(b, [[0, 0.67, -0.34], [0, 0.98, -0.15]], [0.034, 0.028], {n: 6, c: CHASSIS_DARK})
  b.box(0.24, 0.08, 0.10, 0, 0.79, -0.30, {c: CHASSIS, rx: -0.45})
  b.box(0.16, 0.045, 0.02, 0, 0.80, -0.248, {c: '#6ee8d8', glow: true, rx: -0.45})
  b.at(0, 1.01, -0.12, 0, () => {
    b.ring(0.165, 0.022, 0, 0, 0, {n: 8, m: 4, c: BUMPER, rx: 1.02})
    b.cyl(0.044, 0.038, 0, 0, 0, {n: 6, c: BODY, rx: -0.55})
    b.box(0.30, 0.022, 0.024, 0, 0, 0, {c: CHASSIS_DARK, rx: -0.55})
  })

  // === BATTERY BOX & SEAT WITH CURVED BACK ===
  b.box(0.62, 0.26, 0.56, 0, 0.47, 0.44, {c: CHASSIS})
  b.box(0.50, 0.11, 0.44, 0, 0.65, 0.38, {c: [SEAT_SH, SEAT]})
  b.box(0.32, 0.44, 0.095, 0, 0.93, 0.55, {c: SEAT, rx: -0.10})
  for (const s of [-1, 1]) {
    b.box(0.14, 0.40, 0.085, s * 0.205, 0.92, 0.515, {c: SEAT_SH, ry: -s * 0.42, rx: -0.10})
  }
  b.box(0.38, 0.36, 0.03, 0, 0.92, 0.605, {c: CHASSIS_DARK, rx: -0.10})

  // === TUBULAR ROLL BAR (6-SIDED PIPES) WITH GLOWING AMBER BEACON ===
  limb(b, [
    [-0.39, 0.57, 0.62],
    [-0.39, 1.42, 0.62],
    [-0.31, 1.50, 0.62],
    [0.31, 1.50, 0.62],
    [0.39, 1.42, 0.62],
    [0.39, 0.57, 0.62],
  ], [0.028, 0.028, 0.028, 0.028, 0.028, 0.028], {n: 6, c: STEEL})
  for (const s of [-1, 1]) {
    limb(b, [[s * 0.39, 0.57, 0.40], [s * 0.39, 0.94, 0.62]], [0.022, 0.022], {n: 6, c: STEEL})
  }
  b.cyl(0.052, 0.036, 0.26, 1.535, 0.62, {n: 6, c: BUMPER})
  b.cyl(0.044, 0.082, 0.26, 1.585, 0.62, {r2: 0.034, n: 6, c: BEACON, glow: true})

  // === HEAVY REAR TOW HOOK / HITCH PIN ===
  b.box(0.16, 0.09, 0.14, 0, 0.27, 0.90, {c: CHASSIS_DARK})
  b.cyl(0.024, 0.18, 0, 0.30, 0.94, {n: 6, c: YELLOW})
  b.box(0.085, 0.024, 0.024, 0, 0.395, 0.94, {c: YELLOW})
}
