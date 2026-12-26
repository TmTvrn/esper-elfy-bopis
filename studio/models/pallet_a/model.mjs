// Set 24 · Loaded pallet (pallet_a) — wooden pallet with visible boards & 9 spacer blocks, 3-tier carton load with shifted middle row, navy straps, yellow tag, and taut clear stretch-wrap film with a gathered corner.
import {sunlit, shaded} from 'kit'

const WOOD_DARK = '#8c5d32'
const WOOD_TOP = '#b6804a'
const KRAFT_A = '#c89b6e'
const KRAFT_B = '#bc8e60'
const TAPE = '#efe2be'
const LABEL = '#f4efe2'
const STRAP = '#2d4c6c'
const TAG_GOLD = '#f0ba3c'
const FILM = '#d8eef4'

function quad(b, p0, p1, p2, p3, opt) {
  b.tri(p0, p1, p2, opt)
  b.tri(p0, p2, p3, opt)
}

export default b => {
  // 1. Authentic wooden pallet with 3 bottom runners, 9 spacer blocks & 5 visible top deck boards (y = 0..0.14m, 204 tris)
  for (const sx of [-0.52, 0, 0.52]) {
    b.box(0.12, 0.026, 0.98, sx, 0.013, 0, {c: WOOD_DARK})
    for (const sz of [-0.42, 0, 0.42]) {
      b.box(0.12, 0.088, 0.13, sx, 0.07, sz, {c: shaded(WOOD_DARK, 0.08)})
    }
  }
  for (let i = 0; i < 5; i++) {
    const sz = -0.42 + i * 0.21
    b.box(1.18, 0.026, 0.145, 0, 0.127, sz, {c: [WOOD_DARK, WOOD_TOP]})
  }

  // 2. Three-tier carton load (y = 0.14..1.44m) — MIDDLE ROW SHIFTED visibly sideways & slightly turned!
  const tiers = [
    {y: 0.14, h: 0.43, dx: 0.0, dz: 0.0, ry: 0.0, col: KRAFT_A},
    {y: 0.57, h: 0.43, dx: 0.048, dz: -0.018, ry: 0.025, col: KRAFT_B}, // shifted middle row!
    {y: 1.0, h: 0.43, dx: -0.012, dz: 0.008, ry: -0.012, col: KRAFT_A},
  ]
  for (const t of tiers) {
    b.at(t.dx, t.y, t.dz, t.ry, () => {
      for (const sx of [-0.275, 0.275]) {
        b.box(0.53, t.h - 0.01, 0.9, sx, t.h * 0.5, 0, {c: [shaded(t.col, 0.08), t.col]})
        b.box(0.055, 0.01, 0.906, sx, t.h - 0.004, 0, {c: TAPE})
        b.box(0.17, 0.095, 0.01, sx - 0.08, t.h * 0.42, -0.454, {c: LABEL})
      }
    })
  }

  // 3. Two vertical navy strapping bands + bright yellow shipping tag on front-right strap
  for (const sx of [-0.28, 0.28]) {
    b.box(0.042, 1.32, 0.935, sx, 0.79, 0, {c: STRAP})
  }
  b.box(0.19, 0.15, 0.018, 0.28, 1.12, -0.478, {c: TAG_GOLD})

  // 4. Taut clear stretch-wrap film hugging the shifted load cleanly + a gathered clear corner twist! (glass: true)
  const fx = 0.605, fz = 0.495, y0 = 0.14, y1 = 1.48
  const FB = [[-fx, y0, -fz], [fx, y0, -fz], [fx, y0, fz], [-fx, y0, fz]]
  const FT = [[-fx, y1, -fz], [fx, y1, -fz], [fx, y1, fz], [-fx, y1, fz]]
  const fOpt = {c: FILM, glass: true}
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    quad(b, FB[i], FB[j], FT[j], FT[i], fOpt)
  }
  // Top film lip + gathered twisted corner fold at front-right top corner (+x, -z)
  quad(b, FT[0], FT[1], FT[2], FT[3], fOpt)
  b.cyl(0.055, 0.16, 0.56, 1.42, -0.46, {r2: 0.015, n: 5, rx: 0.45, rz: -0.5, c: sunlit(FILM, 0.12), glass: true})
}
