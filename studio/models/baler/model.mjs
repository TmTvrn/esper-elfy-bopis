import {limb} from 'parts'

const FRAME = '#37536b'
const FRAME_DARK = '#25394a'
const BASE = '#232833'
const DOOR = '#f29338'
const DOOR_SH = '#cc721d'
const STEEL = '#c2cbd6'
const STEEL_SH = '#8a95a3'
const YELLOW = '#f5c72c'
const RED = '#e64740'
const GREEN = '#54e08a'
const BALE = '#c4915a'
const BALE_DARK = '#9e6e3d'
const STRAP = '#2b303b'

export default b => {
  // === HEAVY BASE PLINTH & ROUNDED STEEL FRAME (floor at y = 0.00) ===
  b.chamfer(1.36, 0.11, 0.96, 0, 0.055, 0, {r: 0.025, c: BASE})
  // Left & right rounded heavy steel side walls
  for (const s of [-1, 1]) {
    b.chamfer(0.22, 1.98, 0.90, s * 0.56, 1.09, 0, {r: 0.04, c: [FRAME_DARK, FRAME]})
  }
  // Rounded overhanging steel roof crown
  b.chamfer(1.40, 0.20, 0.96, 0, 2.13, 0, {r: 0.045, c: [FRAME_DARK, FRAME]})
  // Solid rear steel housing wall + back hydraulic manifold & louver panel
  b.box(0.94, 1.94, 0.12, 0, 1.08, 0.36, {c: FRAME_DARK})
  b.box(0.76, 0.62, 0.04, 0, 1.38, 0.43, {c: BASE})
  for (const vy of [1.22, 1.34, 1.46, 1.58]) {
    b.box(0.64, 0.032, 0.018, 0, vy, 0.455, {c: FRAME})
  }
  limb(b, [[0.32, 0.80, 0.43], [0.32, 2.28, 0.43], [0.24, 2.34, 0.10]], [0.026, 0.026, 0.024], {n: 6, c: STEEL_SH})

  // === PRESS PLATE ON TWO HYDRAULIC PISTONS ===
  for (const s of [-1, 1]) {
    b.cyl(0.115, 0.24, s * 0.26, 2.34, -0.02, {n: 8, c: DOOR})
    b.cyl(0.085, 0.05, s * 0.26, 2.47, -0.02, {n: 8, c: BASE})
    b.cyl(0.058, 0.56, s * 0.26, 1.94, -0.02, {n: 6, c: STEEL})
  }
  b.box(0.88, 0.11, 0.72, 0, 1.64, -0.02, {c: [STEEL_SH, STEEL]})
  for (let i = -2; i <= 2; i++) {
    b.box(0.085, 0.09, 0.055, i * 0.18, 1.56, -0.35, {c: STEEL_SH})
  }

  // === STRAPPED COMPRESSED CARDBOARD BALE INSIDE THE PRESS MOUTH ===
  b.box(0.90, 0.07, 0.74, 0, 0.96, -0.02, {c: STEEL_SH})
  b.box(0.76, 0.14, 0.60, -0.02, 1.07, -0.04, {c: BALE})
  b.box(0.78, 0.14, 0.62, 0.02, 1.21, -0.02, {c: BALE_DARK})
  b.box(0.74, 0.12, 0.58, -0.01, 1.34, -0.05, {c: BALE})
  for (const sx of [-0.20, 0.20]) {
    b.box(0.036, 0.42, 0.64, sx, 1.20, -0.03, {c: STRAP})
  }

  // === HEAVY LOWER DOOR WITH TEETH-LIKE BARS & HAZARD LIP ===
  b.box(0.88, 0.74, 0.09, 0, 0.52, -0.40, {c: [DOOR_SH, DOOR]})
  for (let i = -2; i <= 2; i++) {
    b.box(0.068, 0.64, 0.055, i * 0.175, 0.56, -0.455, {c: DOOR_SH})
    if (i < 2) {
      b.box(0.055, 0.46, 0.025, i * 0.175 + 0.088, 0.52, -0.448, {c: BASE})
    }
  }
  b.box(0.92, 0.072, 0.085, 0, 0.925, -0.43, {c: YELLOW})
  for (let i = -2; i <= 2; i++) {
    b.box(0.065, 0.074, 0.088, i * 0.18, 0.925, -0.43, {c: BASE, rz: 0.42})
  }
  for (const hy of [0.30, 0.72]) {
    b.cyl(0.032, 0.09, -0.45, hy, -0.43, {n: 6, c: BASE})
  }
  b.cyl(0.065, 0.04, 0.42, 0.52, -0.46, {n: 6, c: BASE, rx: Math.PI / 2})

  // === CONTROL BOX & BIG YELLOW PULL LEVER (on right front pillar) ===
  b.box(0.18, 0.30, 0.12, 0.58, 1.22, -0.44, {c: YELLOW})
  b.cyl(0.042, 0.032, 0.58, 1.28, -0.505, {n: 6, c: RED, rx: Math.PI / 2})
  b.box(0.038, 0.038, 0.02, 0.58, 1.15, -0.505, {c: GREEN, glow: true})
  limb(b, [
    [0.64, 1.26, -0.22],
    [0.72, 1.36, -0.32],
    [0.72, 1.66, -0.38],
  ], [0.028, 0.026, 0.024], {n: 6, c: YELLOW})
  b.cyl(0.044, 0.11, 0.72, 1.71, -0.39, {n: 8, c: RED, rx: -0.2})
}
