// Set 27 · Ball run — wooden swooping 2-bend track with side rails, 4 differently turned posts, halfway brass chime bell, wooden catch cup with balls, and 9-mouth face panel.
import {limb, eye} from 'parts'
import {sunlit, shaded} from 'kit'

const {PI} = Math

const WOOD_RAIL = '#d87a42'
const WOOD_DECK = '#f4d8a8'
const WOOD_CUP = '#e69c62'
const POST_GREEN = '#5c986a'
const PANEL_GREEN = '#4e8a5c'
const PANEL_TRIM = '#efe6ce'
const BELL_GOLD = '#ebb83c'
const MOUTH_DARK = '#243a2e'
const BALL_COLS = ['#e85848', '#f0c642', '#4aa8d8', '#68c264', '#9a6cd6', '#e88846', '#46b89c', '#e66e98']

// Smooth curved wooden track bed with thick underside (CCW outward winding!)
function woodenTrack(b, pts) {
  const quad = (p0, p1, p2, p3, c) => {
    b.tri(p0, p1, p2, {c})
    b.tri(p0, p2, p3, {c})
  }
  const rows = pts.map(([x, y, z]) => {
    const hw = 0.24
    const thick = 0.11
    return {
      fl: [x, y + 0.02, z - hw],
      fr: [x, y + 0.02, z + hw],
      bl: [x, y - thick, z - hw * 0.92],
      br: [x, y - thick, z + hw * 0.92],
    }
  })
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i], d = rows[i + 1]
    // Top cream wood rolling deck (+Y normal!)
    quad(a.fl, d.fl, d.fr, a.fr, WOOD_DECK)
    // Front & back warm orange-wood sides + belly (CCW outward!)
    quad(a.bl, d.bl, d.fl, a.fl, WOOD_RAIL)
    quad(a.fr, d.fr, d.br, a.br, WOOD_RAIL)
    quad(a.br, d.br, d.bl, a.bl, shaded(WOOD_RAIL, 0.16))
  }
  const f = rows[0], e = rows[rows.length - 1]
  quad(f.bl, f.fl, f.fr, f.br, WOOD_RAIL)
  quad(e.fl, e.bl, e.br, e.fr, WOOD_RAIL)
}

// Four differently turned wooden posts (spool, double-bulb, ringed-acorn, squat-bell)
function turnedPost(b, kind, x, h, z) {
  const col = [shaded(POST_GREEN, 0.14), sunlit(POST_GREEN, 0.08)]
  let prof
  if (kind === 0) {
    prof = [[0.18, 0], [0.18, 0.1], [0.11, 0.28], [0.15, h * 0.5], [0.11, h * 0.74], [0.16, h - 0.1], [0.14, h], [0, h]]
  } else if (kind === 1) {
    prof = [[0.18, 0], [0.17, 0.08], [0.1, 0.24], [0.17, h * 0.44], [0.09, h * 0.64], [0.16, h * 0.84], [0.12, h], [0, h]]
  } else if (kind === 2) {
    prof = [[0.17, 0], [0.17, 0.08], [0.12, 0.22], [0.18, h * 0.54], [0.12, h * 0.72], [0.14, h], [0, h]]
  } else {
    prof = [[0.19, 0], [0.18, 0.12], [0.13, h * 0.48], [0.16, h * 0.78], [0.13, h], [0, h]]
  }
  b.lathe(prof, x, 0, z, {n: 8, c: col})
}

export default b => {
  // 1. Swooping 2-bend wooden track from high left (-x) down to catch cup (+x)
  const trackPts = [
    [-2.42, 1.88, -0.08],
    [-1.78, 1.66, 0.48],
    [-1.08, 1.42, 0.54],
    [-0.35, 1.18, 0.12],
    [0.38, 0.94, 0.06],
    [1.08, 0.72, 0.48],
    [1.62, 0.56, 0.52],
  ]
  woodenTrack(b, trackPts)
  // Fat rounded side rails along both edges of the track
  for (const side of [-1, 1]) {
    const rail = trackPts.map(([x, y, z]) => [x, y + 0.08, z + side * 0.24])
    limb(b, rail, [0.055, 0.055, 0.055, 0.055, 0.055, 0.055, 0.055], {n: 5, c: [WOOD_RAIL, sunlit(WOOD_RAIL, 0.14)]})
  }
  // A bright wooden ball mid-roll on the track!
  b.ball(0.11, -0.82, 1.44, 0.44, {c: '#e85848', detail: 0})

  // 2. Four differently turned wooden posts supporting the track
  turnedPost(b, 0, -2.28, 1.76, -0.02)
  turnedPost(b, 1, -0.88, 1.28, 0.44)
  turnedPost(b, 2, 0.18, 0.94, 0.08)
  turnedPost(b, 3, 1.12, 0.64, 0.48)

  // 3. Brass chime bell hanging from a curved wooden arch halfway along the run (x ≈ -0.35)
  const bx = -0.35, by = 1.18, bz = 0.12
  b.bar([
    [bx, by + 0.02, bz - 0.28],
    [bx, by + 0.48, bz - 0.24],
    [bx, by + 0.66, bz],
    [bx, by + 0.48, bz + 0.24],
    [bx, by + 0.02, bz + 0.28],
  ], 0.036, {n: 5, seg: 1, c: WOOD_RAIL})
  b.lathe([
    [0.14, 0],
    [0.11, 0.06],
    [0.09, 0.16],
    [0.04, 0.22],
    [0, 0.23],
  ], bx, by + 0.36, bz, {n: 8, c: [shaded(BELL_GOLD, 0.14), sunlit(BELL_GOLD, 0.16)]})
  b.ball(0.035, bx, by + 0.35, bz, {c: shaded(BELL_GOLD, 0.22), detail: 0})

  // 4. Chunky turned wooden catch cup at the right end with 3 bright balls inside
  const cx = 2.08, cz = 0.56
  b.lathe([
    [0.44, 0],
    [0.54, 0.14],
    [0.54, 0.38],
    [0.46, 0.44],
    [0.39, 0.4],
    [0.36, 0.12],
    [0, 0.12],
  ], cx, 0, cz, {n: 12, c: [shaded(WOOD_CUP, 0.14), sunlit(WOOD_DECK, 0.05)]})
  b.ring(0.5, 0.038, cx, 0.4, cz, {n: 12, m: 3, rx: PI / 2, c: WOOD_RAIL})
  b.ball(0.115, cx - 0.14, 0.24, cz - 0.08, {c: '#4aa8d8', detail: 0})
  b.ball(0.115, cx + 0.13, 0.24, cz - 0.06, {c: '#f0c642', detail: 0})
  b.ball(0.115, cx + 0.0, 0.24, cz + 0.15, {c: '#e85848', detail: 0})

  // 5. Round-hole panel as a friendly playful FACE with 9 round mouths (front-left, z ≈ -0.84)
  const px = -1.52, pz = -0.84
  b.chamfer(1.48, 1.56, 0.18, px, 0.82, pz, {r: 0.08, c: PANEL_TRIM})
  b.chamfer(1.34, 1.42, 0.2, px, 0.82, pz, {r: 0.06, c: PANEL_GREEN})
  for (const s of [-1, 1]) {
    b.ball(0.14, px + s * 0.76, 1.24, pz, {c: PANEL_GREEN, s: [0.85, 1.15, 0.6], detail: 0})
    b.chamfer(0.24, 0.12, 0.42, px + s * 0.48, 0.06, pz, {r: 0.04, c: POST_GREEN})
  }
  // Two friendly expressive eyes above the 9 mouths (front faces -z!)
  for (const s of [-1, 1]) {
    eye(b, px + s * 0.34, 1.44, pz - 0.1, 0.105, {iris: '#2c6898', turn: PI})
  }
  // Cute round nose-bump & 9 round-rimmed "mouths" (3x3 grid: 8 holding bright balls, 1 open!)
  b.ball(0.058, px, 1.32, pz - 0.11, {c: WOOD_RAIL, s: [1.2, 0.9, 0.8], detail: 0})
  let idx = 0
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const mx = px + (col - 1) * 0.38
      const my = 1.06 - row * 0.34
      b.ring(0.115, 0.024, mx, my, pz - 0.1, {n: 8, m: 3, c: PANEL_TRIM})
      if (row === 0 && col === 0) {
        b.cyl(0.1, 0.025, mx, my, pz - 0.095, {n: 8, rx: PI / 2, c: MOUTH_DARK})
      } else {
        b.ball(0.098, mx, my, pz - 0.115, {c: BALL_COLS[idx % BALL_COLS.length], detail: 0})
        idx++
      }
    }
  }
  // Designed back of panel: decorative cream wood battens & horizontal braces
  b.chamfer(1.18, 0.1, 0.08, px, 1.18, pz + 0.1, {r: 0.02, c: PANEL_TRIM})
  b.chamfer(1.18, 0.1, 0.08, px, 0.48, pz + 0.1, {r: 0.02, c: PANEL_TRIM})
}
