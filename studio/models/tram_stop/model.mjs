// Set 26 · Tram stop — folded-wing dark green roof, two organic silver posts growing into it, violet platform foot, curved wood bench, etched-wave glass screen, warm lamp strip, and rimmed clock.
import {limb} from 'parts'
import {sunlit, shaded} from 'kit'

const {sin, PI} = Math

const GREEN_DARK = '#1b645c'
const GREEN_DEEP = '#134a44'
const VIOLET_FOOT = '#56406e'
const VIOLET_DECK = '#7c6490'
const SILVER = '#cfd6dc'
const SILVER_DARK = '#8b96a0'
const LAMP_WARM = '#ffefa8'
const BENCH_WOOD = '#b87644'
const GLASS_TINT = '#7cc4c6'
const CLOCK_FACE = '#f4eedc'
const CLOCK_HAND = '#28323c'

// Folded-wing roof built as a continuous swept gull-wing shell (CCW outward winding!)
function foldedWingRoof(b) {
  const quad = (p0, p1, p2, p3, c) => {
    b.tri(p0, p1, p2, {c})
    b.tri(p0, p2, p3, {c})
  }
  const xs = [-2.12, -1.5, -0.75, 0, 0.75, 1.5, 2.12]
  const rows = xs.map(x => {
    const u = Math.abs(x) / 2.12 // 0 at center, 1 at wingtips
    const lift = u * u * 0.22     // wingtips lift gracefully like a folded wing
    const tipTaper = 1 - u * 0.14
    const yPeak = 2.86 + lift
    const yFront = 2.52 + lift * 1.15
    const yBack = 2.46 + lift * 0.85
    const zF = -0.88 * tipTaper
    const zM = -0.06
    const zB = 0.86 * tipTaper
    const th = 0.08
    return {
      tf: [x, yFront, zF],
      tm: [x, yPeak, zM],
      tb: [x, yBack, zB],
      bf: [x, yFront - th, zF + 0.04],
      bm: [x, yPeak - th, zM],
      bb: [x, yBack - th, zB - 0.04],
    }
  })
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[i], d = rows[i + 1]
    // Top wing planes (+Y normal: x increases a->d, z increases tf->tm->tb)
    quad(a.tf, d.tf, d.tm, a.tm, sunlit(GREEN_DARK, 0.06))
    quad(a.tm, d.tm, d.tb, a.tb, GREEN_DARK)
    // Underside soffit planes (-Y normal)
    quad(a.bf, a.bm, d.bm, d.bf, GREEN_DEEP)
    quad(a.bm, a.bb, d.bb, d.bm, shaded(GREEN_DEEP, 0.12))
    // Front & back silver-trimmed fascia edges
    quad(a.bf, d.bf, d.tf, a.tf, SILVER)
    quad(a.tb, d.tb, d.bb, a.bb, SILVER_DARK)
  }
  // Close left & right wingtips
  const l = rows[0], r = rows[rows.length - 1]
  quad(l.bf, l.tf, l.tm, l.bm, SILVER)
  quad(l.bm, l.tm, l.tb, l.bb, SILVER_DARK)
  quad(r.tf, r.bf, r.bm, r.tm, SILVER)
  quad(r.tm, r.bm, r.bb, r.tb, SILVER_DARK)
}

export default b => {
  // 1. Violet platform foot with beveled step & warm-gold front safety strip
  b.chamfer(4.2, 0.14, 1.78, 0, 0.07, 0, {r: 0.03, c: [VIOLET_FOOT, VIOLET_DECK]})
  b.box(4.12, 0.025, 0.1, 0, 0.145, -0.78, {c: LAMP_WARM})

  // 2. Two organic silver posts with violet boots that grow seamlessly into the folded-wing roof!
  for (const s of [-1, 1]) {
    const px = s * 1.56
    // Sculpted violet foot collar
    b.lathe([[0.15, 0.12], [0.14, 0.24], [0.1, 0.34], [0, 0.35]], px, 0, 0.56, {n: 8, c: VIOLET_FOOT})
    // Main sweeping silver trunk curving forward into the wing spine
    limb(b, [
      [px, 0.28, 0.56],
      [px, 1.25, 0.62],
      [px, 2.15, 0.52],
      [px, 2.68, 0.22],
      [px, 2.86, -0.08],
    ], [0.08, 0.075, 0.07, 0.068, 0.06], {n: 7, c: [SILVER_DARK, SILVER]})
    // Branching front & rear wing-ribs growing from the post shoulder into the eaves
    limb(b, [
      [px, 2.38, 0.42],
      [px, 2.58, -0.22],
      [px, 2.54, -0.74],
    ], [0.055, 0.048, 0.04], {n: 6, c: SILVER})
    limb(b, [
      [px, 2.38, 0.42],
      [px, 2.48, 0.72],
    ], [0.05, 0.038], {n: 5, c: SILVER_DARK})
  }

  // 3. Folded-wing dark green roof + warm glowing under-canopy lamp strip
  foldedWingRoof(b)
  b.chamfer(3.4, 0.055, 0.14, 0, 2.75, -0.08, {r: 0.02, c: LAMP_WARM, glow: true})

  // 4. Tinted glass windbreak with sculpted silver etched wave flowing across it
  b.box(3.04, 1.58, 0.035, 0, 1.26, 0.56, {c: GLASS_TINT, glass: true})
  // Top & bottom silver glass rails
  b.box(3.12, 0.055, 0.07, 0, 2.06, 0.56, {c: SILVER})
  b.box(3.12, 0.055, 0.07, 0, 0.46, 0.56, {c: SILVER_DARK})
  // Frosted-silver etched wave ribbon flowing gracefully across the glass!
  const wavePts = []
  for (let i = 0; i <= 10; i++) {
    const t = i / 10
    const wx = -1.44 + t * 2.88
    const wy = 1.32 + sin(t * PI * 3) * 0.22
    wavePts.push([wx, wy, 0.53])
  }
  limb(b, wavePts, wavePts.map(() => 0.022), {n: 4, c: CLOCK_FACE})

  // 5. Curved warm-wood bench with violet-footed legs & silver armrests
  const benchSegs = 6
  for (let i = 0; i < benchSegs; i++) {
    const t0 = i / benchSegs, t1 = (i + 1) / benchSegs
    const tm = (t0 + t1) * 0.5
    const x = -1.32 + tm * 2.64
    const curve = -Math.cos((tm - 0.5) * PI) * 0.14
    const yaw = Math.sin((tm - 0.5) * PI) * 0.18
    // Curved seat plank + angled curved backrest
    b.chamfer(0.47, 0.06, 0.42, x, 0.54, 0.18 + curve, {r: 0.02, ry: yaw, c: [shaded(BENCH_WOOD, 0.1), sunlit(BENCH_WOOD, 0.08)]})
    b.chamfer(0.47, 0.3, 0.055, x, 0.84, 0.38 + curve, {r: 0.018, rx: -0.18, ry: yaw, c: BENCH_WOOD})
  }
  // Bench legs & curved silver armrests
  for (const lx of [-1.15, 0, 1.15]) {
    const curve = lx === 0 ? -0.14 : -0.02
    b.box(0.08, 0.4, 0.34, lx, 0.32, 0.2 + curve, {c: VIOLET_FOOT})
  }
  for (const sx of [-1.32, 1.32]) {
    limb(b, [
      [sx, 0.54, 0.04],
      [sx, 0.74, 0.04],
      [sx, 0.78, 0.34],
      [sx, 0.54, 0.36],
    ], [0.024, 0.024, 0.024, 0.024], {n: 5, c: SILVER})
  }

  // 6. Double-sided station clock with thick silver rim perched at roof center (top at ~3.32m!)
  const cy = 3.07, cz = -0.12
  b.cyl(0.05, 0.2, 0, 2.86, cz, {n: 8, c: SILVER_DARK})
  b.cyl(0.24, 0.1, 0, cy, cz, {n: 14, rx: PI / 2, c: CLOCK_FACE})
  b.ring(0.245, 0.04, 0, cy, cz, {n: 14, m: 4, c: SILVER})
  // Clock hands & 4 hour ticks on front (-z) and back (+z)
  for (const side of [-1, 1]) {
    const fz = cz + side * 0.056
    b.box(0.028, 0.15, 0.014, 0, cy + 0.05, fz, {c: CLOCK_HAND})
    b.box(0.11, 0.024, 0.014, -side * 0.045, cy, fz, {c: CLOCK_HAND})
    for (const [tx, ty] of [[0, 0.19], [0, -0.19], [0.19, 0], [-0.19, 0]]) {
      b.box(0.022, 0.022, 0.012, tx, cy + ty, fz, {c: GREEN_DARK})
    }
  }
}
