// Set 27 · Game Night table — 6-sided table with carved rim & neon lit edges, raised large-tile hex board, 8 distinct alien creature pawns, and 2 beveled dice.
import {sunlit, shaded} from 'kit'

const {sin, cos, PI} = Math

const BASE_DARK = '#341d52'
const BASE_MID = '#542a7c'
const RIM_PINK = '#ff48b0'
const NEON_CYAN = '#4ef4ff'
const CARVE_GOLD = '#f0b844'
const TILE_COLS = ['#f4c244', '#46d8e8', '#f054a4', '#86dc52', '#9e68ec', '#f48648']
const DIE_CREAM = '#f6eedc'
const PIP_DARK = '#261838'

// Small alien creature pawn with a distinct playful silhouette (lean tris, super readable)
function creaturePawn(b, kind, x, y, z, col, sc = 1, turn = 0) {
  b.at(x, y, z, turn, () => {
    // Round base plinth & plump body
    b.lathe([
      [0.095, 0],
      [0.092, 0.04],
      [0.072, 0.08],
      [0.088, 0.16],
      [0.068, 0.23],
      [0, 0.25],
    ], 0, 0, 0, {n: 6, c: [shaded(col, 0.16), sunlit(col, 0.08)]})
    // Cute alien head
    const hy = 0.28
    b.ball(0.074, 0, hy, 0, {c: sunlit(col, 0.1), detail: 0})
    // Two crisp dark eyes facing outward
    for (const s of [-1, 1]) {
      b.box(0.024, 0.024, 0.016, s * 0.032, hy + 0.01, -0.066, {c: PIP_DARK})
    }
    // Unique alien crest/ears/antennae per pawn so every one is its own tiny creature!
    const k = kind % 4
    if (k === 0) {
      // Royal 3-point alien crest
      for (const dx of [-0.04, 0, 0.04]) {
        b.box(0.032, dx === 0 ? 0.065 : 0.045, 0.032, dx, hy + (dx === 0 ? 0.082 : 0.065), 0, {c: CARVE_GOLD})
      }
    } else if (k === 1) {
      // Swept-back twin antennae
      for (const s of [-1, 1]) {
        b.cyl(0.012, 0.078, s * 0.044, hy + 0.072, 0.01, {r2: 0.018, n: 4, rz: -s * 0.45, c: sunlit(col, 0.22)})
      }
    } else if (k === 2) {
      // Puff-cap mushroom hat
      b.lathe([[0.098, 0], [0.085, 0.04], [0, 0.068]], 0, hy + 0.04, 0, {n: 6, c: sunlit(col, 0.22)})
    } else {
      // Side wing-ears
      for (const s of [-1, 1]) {
        b.box(0.055, 0.036, 0.032, s * 0.078, hy + 0.02, 0, {c: sunlit(col, 0.2)})
      }
    }
  }, sc)
}

// Loose beveled die with crisp dark pips on top & front faces
function beveledDie(b, x, y, z, turn, col) {
  b.at(x, y, z, turn, () => {
    const sz = 0.148
    b.chamfer(sz, sz, sz, 0, sz * 0.5, 0, {r: 0.026, c: col})
    // Top face pips (3 diagonal)
    for (const [px, pz] of [[-0.036, -0.036], [0, 0], [0.036, 0.036]]) {
      b.box(0.022, 0.008, 0.022, px, sz + 0.002, pz, {c: PIP_DARK})
    }
    // Front face pips (2)
    for (const [px, py] of [[-0.032, 0.048], [0.032, 0.1]]) {
      b.box(0.022, 0.022, 0.008, px, py, -sz * 0.5 - 0.002, {c: PIP_DARK})
    }
  })
}

export default b => {
  // 1. Six-sided purple pedestal base + stepped carved tabletop rim (vertices along ±Z -> ~2.14m wide x 2.46m deep!)
  b.lathe([
    [0.72, 0.0],
    [0.84, 0.17],
    [0.88, 0.24],
    [0.64, 0.48],
    [0.56, 0.74],
    [1.12, 0.82],
    [1.22, 0.88],
    [1.22, 0.94],
    [1.15, 0.97],
    [1.08, 0.95],
    [0, 0.95],
  ], 0, 0, 0, {n: 6, c: [BASE_DARK, BASE_MID]})

  // Rotate neon rings by PI/6 so their 6 vertices align 100% flush with the 6 corners of the lathe!
  b.at(0, 0, 0, PI / 6, () => {
    b.ring(0.89, 0.024, 0, 0.23, 0, {n: 6, m: 4, rx: PI / 2, c: NEON_CYAN, glow: true})
    b.ring(1.23, 0.034, 0, 0.9, 0, {n: 6, m: 4, rx: PI / 2, c: RIM_PINK, glow: true})
  })

  // Carved gold corner bosses at all 6 hex corners
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2
    b.ball(0.068, sin(a) * 1.15, 0.96, cos(a) * 1.15, {c: CARVE_GOLD, s: [1.0, 0.65, 1.0], detail: 0})
  }

  // 2. Raised game board of 13 large colorful beveled hexagonal tiles
  const tileR = 0.235
  const tilePts = [[0, 0]]
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2 + PI / 6
    tilePts.push([sin(a) * 0.44, cos(a) * 0.44])
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * PI * 2
    tilePts.push([sin(a) * 0.8, cos(a) * 0.8])
  }
  tilePts.forEach(([tx, tz], i) => {
    const col = TILE_COLS[i % TILE_COLS.length]
    b.lathe([
      [tileR, 0.94],
      [tileR, 1.0],
      [tileR - 0.03, 1.02],
      [0, 1.02],
    ], tx, 0, tz, {n: 6, c: [shaded(col, 0.14), sunlit(col, 0.08)]})
  })

  // 3. Eight distinct alien creature pawns standing on the raised tiles!
  creaturePawn(b, 0, 0.0, 1.01, 0.0, '#f2be3c', 1.1, 0.1)
  const pawns = [
    [1, -0.42, -0.24, '#48d6e4', 0.86, 0.6],
    [2, 0.42, -0.24, '#88dc52', 0.84, -0.5],
    [3, -0.44, 0.26, '#f48646', 0.82, 2.2],
    [1, 0.44, 0.26, '#f252a4', 0.85, -2.3],
    [2, 0.0, -0.5, '#9e68ec', 0.8, 0.0],
    [3, 0.0, 0.5, '#48c8a0', 0.82, PI],
    [0, -0.74, 0.0, '#f26868', 0.78, 1.4],
  ]
  for (const [k, px, pz, col, sc, turn] of pawns) {
    creaturePawn(b, k, px, 1.01, pz, col, sc, turn)
  }

  // 4. Two chunky beveled dice resting casually on the front-right tiles
  beveledDie(b, 0.68, 1.01, -0.18, 0.48, DIE_CREAM)
  beveledDie(b, 0.48, 1.01, -0.48, -0.35, '#ffe090')
}
