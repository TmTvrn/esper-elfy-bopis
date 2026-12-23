// The Calyx Orbit hero brooch, its open case, and the small ring boxes, vials and candy-link stand on the counter.
import {cos, sin} from '../../../core/scene-context.mjs'
import {aroundCircle, eachPairAround} from '../../../core/lists.mjs'

export function buildBroochCounter(kit) {
  const {
    tau,
    cream,
    shine,
    gold,
    bronze,
    plum,
    berry,
    deepPlum,
    royal,
    emerald,
    rose,
    cyan,
    opal,
    tri,
    quad,
    box,
    bead,
    rod,
    fan,
    strip,
    circle,
    base,
    drop,
    star,
    stanchion,
    vial,
    ringBox,
    front,
  } = kit
  // Calyx Orbit hero brooch sample. Quilted ruby-plum medallion, pearl filigree blades,
  // 6 golden crown claws cradling the faceted opal heart, and 4 hanging crystal teardrops.
  const brooch = (a, b, d = 0) => [36.72 + 0.88 * a + 0.47 * d, 2.037 + b, 28.86 + 0.47 * a - 0.88 * d + 0.16 * b]
  const oval = (r, d) => aroundCircle(24, a => brooch(0.585 * r * cos(a), 0.466 * r * sin(a) - 0.074 * r * cos(a), d))
  strip(oval(1, -0.035), oval(1, 0.064), plum, bronze)
  strip(oval(1, 0.064), oval(0.945, 0.074), gold, cream)
  strip(oval(0.945, 0.074), oval(0.89, 0.066), bronze, gold)
  eachPairAround(oval(0.89, 0.066), (a, b, i) =>
    tri(brooch(0, 0, 0.038), a, b, i % 2 ? '#441133' : '#691844', i % 2 ? '#a22b5b' : '#84204a', '#c73e73'),
  )
  for (const angle of [0, 1.8, -1.8]) {
    const petal = (w, l, h) => brooch(w * cos(angle) + l * sin(angle), l * cos(angle) - w * sin(angle), h)
    const shape = [[0, 0.025, 0.148], [0.155, 0.145, 0.184], [0.196, 0.314, 0.164], [0.124, 0.485, 0.188], [0, 0.64, 0.234]]
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const [w, a, h] = shape[i],
          [r, b, k] = shape[i + 1]
        const A = petal(s * w, a, h),
          B = petal(s * r, b, k)
        quad(A, B, petal(s * r * 1.11, b, k - 0.048), petal(s * w * 1.11, a, h - 0.048), cream, gold, bronze, '#77301f')
        const C = petal(0, a, h + 0.054),
          D = petal(0, b, k + 0.054)
        quad(A, B, D, C, s > 0 ? '#d89685' : '#ebbad7', cream, shine, i % 2 ? '#ffe8cf' : '#ddd3ff')
        tri(C, petal(0.008 * s, a, h + 0.056), B, gold, bronze, cream)
        // fine golden filigree side-vein fanning across each pearl blade
        if (i > 0 && i < 3) rod(C, petal(s * r * 0.84, b * 0.96, k + 0.018), 0.0045, gold)
      }
    }
  }
  const [bx, by, bz] = brooch(0, 0.04, 0.245)
  bead(bx, by, bz, 0.158, 0.158, 0.134, gold)
  drop(bx + 0.048, by, bz - 0.088, 0.138, 0.164, opal, 0.126)
  // 6 sculpted gold crown claws hugging the central opal gem
  for (let k = 0; k < 6; k++) {
    const ca = (k * tau) / 6 + 0.3
    const c0 = brooch(0.145 * cos(ca), 0.04 + 0.145 * sin(ca), 0.255),
      c1 = brooch(0.11 * cos(ca), 0.04 + 0.11 * sin(ca), 0.355)
    rod(c0, c1, 0.011, gold)
    bead(c1[0], c1[1], c1[2], 0.016, 0.016, 0.014, cream)
  }
  star(front(bx + 0.032, by + 0.052, bz - 0.192), 0.068, 4, shine)
  for (const s of [-1, 1])
    for (const i of [0, 1]) {
      const a = brooch(s * (0.26 + i * 0.14), -0.145, 0.162),
        b = [a[0], a[1] - 0.068 - i * 0.038, a[2]]
      bead(a[0], a[1], a[2], 0.014, 0.014, 0.014, gold)
      rod(a, b, 0.007, gold)
      drop(b[0], b[1] - 0.082, b[2], 0.05, 0.096)
    }

  // Open hinged velvet brooch case with gold teardrop front clasp & embossed calyx bed.
  base(35.9, 1.611, 28.79, 0.312, 0.184, 0.028, deepPlum, bronze)
  base(35.9, 1.639, 28.79, 0.292, 0.172, 0.042, berry, gold)
  // recessed dark-plum interior velvet cushion + 3-petal embossed calyx motif
  fan([35.9, 1.684, 28.79], circle(35.9, 1.684, 28.79, 0.242, 0.138, 16), deepPlum, plum)
  for (const a of [-0.9, 0, 0.9]) {
    const p0 = [35.9, 1.687, 28.79],
      p1 = [35.9 + sin(a) * 0.12, 1.688, 28.79 - cos(a) * 0.078]
    tri(p0, [p1[0] - 0.026, 1.688, p1[2] + 0.012], [p1[0] + 0.026, 1.688, p1[2] - 0.012], berry, plum, berry)
  }
  // gold teardrop clasp on the front rim + rear hinge beads
  drop(35.9, 1.662, 28.61, 0.026, 0.038, [gold, cream, bronze, gold, cream, gold], 0.014)
  for (const s of [-1, 1]) bead(35.9 + s * 0.09, 1.68, 28.95, 0.014, 0.014, 0.014, gold)
  const lid = (r, d) => aroundCircle(16, a => [35.9 + 0.276 * r * cos(a), 1.812 + 0.182 * r * sin(a), 28.927 + 0.04 * sin(a) - d])
  strip(lid(1, 0), lid(0.925, 0.016), gold, cream)
  fan([35.9, 1.812, 28.917], lid(0.925, 0.016), berry, deepPlum)
  star(front(35.9, 1.812, 28.882), 0.094, 4, gold)
  star(front(35.9, 1.812, 28.876), 0.044, 4, cream)

  // Countertop tiny readable shelf stories (between lilac mascot & hinged case, low profile h <= 0.24 m):
  // beveled velvet tray holding 2 mini velvet ring boxes, 3 faceted crystal charm vials & a petite velvet jewelry dome.
  {
    const tx = 35.06,
      tz = 28.84,
      ty = 1.612
    box(tx, ty + 0.008, tz, 0.78, 0.016, 0.32, gold)
    box(tx, ty + 0.016, tz, 0.72, 0.014, 0.26, deepPlum)
    ringBox(34.81, ty + 0.023, 28.83, 0.068, 0.24, berry, rose, true)
    ringBox(34.97, ty + 0.023, 28.86, 0.062, -0.18, royal, emerald, true)
    vial(35.12, ty + 0.023, 28.82, 0.145, cyan, opal[0])
    vial(35.2, ty + 0.023, 28.87, 0.165, rose, opal[3])
    vial(35.27, ty + 0.023, 28.81, 0.135, '#9e7aff', opal[2])
    // petite tiered velvet jewelry dome + brass ring tree
    base(35.38, ty + 0.022, 28.85, 0.088, 0.088, 0.026, bronze, gold)
    base(35.38, ty + 0.048, 28.85, 0.072, 0.072, 0.042, royal, berry)
    stanchion(35.38, ty + 0.09, ty + 0.245, 28.85, 0.009)
    rod([35.31, ty + 0.185, 28.85], [35.45, ty + 0.185, 28.85], 0.006, gold)
    drop(35.32, ty + 0.15, 28.85, 0.02, 0.032, [rose, shine, opal[3], cream, rose, gold])
    drop(35.44, ty + 0.15, 28.85, 0.02, 0.032, [cyan, shine, opal[0], cream, cyan, gold])
  }

  // Spiral brass candy-link jewelry stand with true 3D interlocking pastel rings & faceted heart-drop charm.
  base(37.277, 1.611, 28.89, 0.182, 0.184, 0.032, bronze, gold)
  base(37.277, 1.643, 28.89, 0.152, 0.154, 0.034, gold, cream)
  rod([37.277, 1.674, 28.89], [37.277, 2.165, 28.89], 0.015, gold)
  bead(37.277, 2.18, 28.89, 0.024, 0.024, 0.024, gold)
  const coil = a => [37.277 + 0.172 * cos(a), 1.71 + 0.033 * a, 28.89 + 0.152 * sin(a)]
  for (let i = 0; i < 38; i++) {
    const a = coil(i * 0.33),
      b = coil((i + 1) * 0.33)
    quad(a, b, [b[0], b[1] + 0.018, b[2]], [a[0], a[1] + 0.018, a[2]], bronze, gold, cream, gold)
  }
  const linkCols = [['#ff4d94', '#ffc2df'], ['#ff9436', '#ffe299'], ['#28d8d0', '#b3fffc'], ['#8b6eff', '#dfd4ff'], ['#e854c8', '#ffc4f4']]
  for (let j = 0; j < 5; j++) {
    const cx = 37.155 + 0.066 * j,
      cy = 2.115 - 0.052 * j,
      cz = 28.75 - 0.016 * (j % 2)
    const tilt = j % 2 ? 0.52 : -0.48,
      yaw = (j - 2) * 0.26
    const ct = cos(tilt),
      st = sin(tilt),
      cyw = cos(yaw),
      syw = sin(yaw)
    const lp = (u, v, w) => [cx + u * cyw - w * syw, cy + v * ct - w * st, cz + u * syw + v * st + w * cyw * ct]
    const lk = (r, w) => aroundCircle(12, a => lp(0.076 * r * cos(a), 0.054 * r * sin(a), w))
    const [lc, lh] = linkCols[j]
    strip(lk(1, 0.014), lk(0.62, 0.014), lc, lh)
    strip(lk(1, -0.014), lk(1, 0.014), lc, shine)
    strip(lk(0.62, 0.014), lk(0.62, -0.014), plum, lc)
  }
  bead(37.42, 1.875, 28.745, 0.014, 0.014, 0.014, gold)
  rod([37.42, 1.875, 28.745], [37.42, 1.84, 28.745], 0.006, gold)
  drop(37.42, 1.78, 28.745, 0.054, 0.084, [opal[2], shine, opal[3], opal[0], cream, opal[2]], 0.042)
  star(front(37.42, 1.795, 28.698), 0.03, 4, shine)
}
