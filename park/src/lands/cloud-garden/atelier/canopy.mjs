// The court's ceiling: silk and crystal sails, cove lights, scalloped valances, two crown chandeliers and the hanging sign.
import * as T from 'three'
import {cos, sin} from '../../../core/scene-context.mjs'

const PI = Math.PI

export function buildCourtCanopy(kit) {
  const {tau, cream, shine, gold, bronze, berry, deepPlum, cyan, tri, quad, box, bead, rod, strip, circle, base, drop, star, star8, front} =
    kit
  // Overhead iridescent faceted crystal & silk canopy (y = 3.55..5.04, well above head height & signs).
  // Deepened prismatic ridge highlights + sweeping east crystal shards + left cyan cove lights + cornice valances.
  // Each sail keeps one slow pearl gradient down its length (pink to lilac to
  // aqua), lit ridge against shaded valley, so it reads as a broad sheet of
  // opal from the aisle instead of confetti.
  const silk = ['#9d4aa9', '#ff79b8', '#ffb392', '#fff2aa', '#84eff9', '#68acff', '#d8acff', '#fd8cdc']
  const shade = ['#661e68', '#b33b7e', '#ed738c', '#e39067', '#45aecd', '#5c65b2', '#935bc1', '#b05bbb']
  const pearl = ['#ff8fd0', '#d9a2ff', '#9fd4ff', '#9ff6ec', '#fff0d8', '#ffb6c8']
  const mix = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString()
  const sheen = (u, dim) => {
    const n = ((u % 6) + 6) % 6,
      k = Math.floor(n),
      c = mix(pearl[k], pearl[(k + 1) % 6], n - k)
    return dim ? mix(c, '#7a2c86', dim) : c
  }
  for (let j = 0; j < 5; j++) {
    const axis = j === 4 ? 38.73 : 27.64 + 3 * j
    const width = j === 4 ? 1.08 : 2.18
    function fold(i, k) {
      const t = i / 8,
        spread = 0.37 + 0.63 * sin(0.46 + 2.25 * t)
      const z = 24.98 + 9.4 * t + 0.22 * sin(k * 1.58) * sin(PI * t)
      const x = axis + width * (k / 4) * spread + 0.14 * sin(2 * PI * t + j)
      // The three folds that cross the BOHEMIAN BLENDS sign (z 28.9, x 31..35) lift into the vault there so the lettering is unobstructed (s03-05).
      const lift = j >= 1 && j <= 3 ? 1 - 0.92 * Math.exp(-(((t - 0.42) / 0.15) ** 2)) : 1
      const y = 5.035 - (0.28 + 0.58 * sin(PI * t)) * (k % 2 ? 0.5 : 1) * sin(PI * t) * lift - 0.18 * sin((PI * k) / 4) * lift
      return [x, y, z]
    }
    for (let i = 0; i < 8; i++)
      for (let k = 0; k < 4; k++) {
        const a = fold(i, k),
          b = fold(i + 1, k),
          c = fold(i + 1, k + 1),
          d = fold(i, k + 1)
        const u = j * 1.35 + i * 0.42,
          v = u + 0.42,
          dim = k % 2 ? 0.34 : 0
        const A = sheen(u, k % 2 ? 0.04 : dim),
          B = sheen(v, k % 2 ? 0.04 : dim),
          C = sheen(v, k % 2 ? dim : 0.04),
          D = sheen(u, k % 2 ? dim : 0.04)
        tri(a, b, c, A, B, C)
        tri(a, c, d, A, C, D)
      }
    // one gold-white piping along each free edge gives the sail its outline
    for (const k of [0, 4])
      for (let i = 0; i < 8; i++) {
        const a = fold(i, k),
          b = fold(i + 1, k)
        quad(a, b, [b[0], b[1] - 0.045, b[2]], [a[0], a[1] - 0.045, a[2]], shine, cream, gold, gold)
      }
  }
  // Sweeping diagonal faceted crystal prism canopy shards across the upper-right east bay & center-back (matching 04.png).
  for (const [x0, z0, x1, z1, yLow, yHigh, w, phase] of [
    [38.1, 27.8, 39.85, 33.6, 3.72, 4.88, 0.85, 0],
    [37.2, 28.6, 39.75, 34.1, 3.96, 4.96, 0.95, 2],
    [35.4, 30.0, 38.4, 34.4, 4.16, 5.01, 1.05, 4],
    [33.8, 29.6, 36.8, 34.2, 4.28, 5.02, 0.92, 6],
  ]) {
    for (let i = 0; i < 7; i++) {
      const t0 = i / 7,
        t1 = (i + 1) / 7,
        tm = (t0 + t1) / 2
      const p0 = [x0 + (x1 - x0) * t0, yLow + (yHigh - yLow) * sin(t0 * PI * 0.85), z0 + (z1 - z0) * t0]
      const p1 = [x0 + (x1 - x0) * t1, yLow + (yHigh - yLow) * sin(t1 * PI * 0.85), z0 + (z1 - z0) * t1]
      const ridge = [x0 + (x1 - x0) * tm - w * 0.28, yLow - 0.22 + (yHigh - yLow) * sin(tm * PI * 0.85), z0 + (z1 - z0) * tm + 0.12]
      const outer = [x0 + (x1 - x0) * tm + w * 0.52, yLow + 0.36 + (yHigh - yLow) * sin(tm * PI * 0.85), z0 + (z1 - z0) * tm - 0.15]
      const cA = sheen(phase + i * 0.34),
        cB = sheen(phase + i * 0.34 + 0.34),
        cC = sheen(phase + i * 0.34, 0.3)
      tri(p0, p1, ridge, cA, shine, cB)
      tri(p0, ridge, outer, cC, cA, cC)
      tri(p1, outer, ridge, cB, shine, cC)
    }
  }
  // Two glowing cyan/aqua architectural cove light strips on the upper-left dark ceiling soffit (04.png upper-left).
  for (const [y, z0, z1] of [[4.72, 28.8, 33.4], [4.46, 29.4, 33.2]]) {
    quad([31.5, y, z0], [35.1, y + 0.18, z1], [35.1, y + 0.26, z1], [31.5, y + 0.08, z0], cyan, shine, '#99ffff', cyan)
  }
  // Scalloped dark-plum & gold theater valance framing along the upper north & east atelier cornices.
  for (let k = 0; k < 7; k++) {
    const x0 = 35.4 + k * 0.64,
      x1 = x0 + 0.64,
      xm = (x0 + x1) / 2
    tri([x0, 5.02, 34.04], [x1, 5.02, 34.04], [xm, 4.58, 34.02], deepPlum, deepPlum, berry)
    quad([x0, 4.99, 34.03], [xm, 4.55, 34.01], [xm, 4.58, 34.01], [x0, 5.02, 34.03], gold, cream, gold, bronze)
    quad([xm, 4.55, 34.01], [x1, 4.99, 34.03], [x1, 5.02, 34.03], [xm, 4.58, 34.01], cream, gold, bronze, gold)
  }
  for (let k = 0; k < 7; k++) {
    const z0 = 28.85 + k * 0.74,
      z1 = z0 + 0.74,
      zm = (z0 + z1) / 2
    tri([39.92, 5.02, z0], [39.92, 5.02, z1], [39.89, 4.62, zm], deepPlum, deepPlum, berry)
    quad([39.91, 4.99, z0], [39.88, 4.59, zm], [39.88, 4.62, zm], [39.91, 5.02, z0], gold, cream, gold, bronze)
    quad([39.88, 4.59, zm], [39.91, 4.99, z1], [39.91, 5.02, z1], [39.88, 4.62, zm], cream, gold, bronze, gold)
  }

  // Two ornate gold-and-crystal crown chandeliers sharing the existing suspension points.
  // Upgraded with scalloped golden crown arches, ceiling rosettes, golden chain strands,
  // layered crystal drops, grand central opal prism core, and double pearl festoons.
  for (const [x, z, r, N] of [[37, 31.7, 1.1, 22], [34.65, 31.75, 0.62, 16]]) {
    const y = 3.27,
      big = r > 1
    const rim = (rr, h) => circle(x, h, z, rr, rr, 32)
    strip(rim(r + 0.044, y - 0.055), rim(r + 0.044, y + 0.058), bronze, gold)
    strip(rim(r + 0.045, y + 0.035), rim(r + 0.045, y + 0.058), gold, cream)
    strip(rim(r - 0.045, y - 0.055), rim(r + 0.044, y - 0.055), bronze, cream)
    // Faceted gold-and-opal ceiling rosette medallion + slender golden suspension chains
    base(x, 5.01, z, big ? 0.28 : 0.19, big ? 0.28 : 0.19, 0.042, bronze, gold)
    drop(x, 4.96, z, big ? 0.11 : 0.08, big ? 0.12 : 0.09)
    for (let s = 0; s < 6; s++) {
      const sa = (s * tau) / 6 + 0.26
      const topP = [x + (big ? 0.12 : 0.08) * cos(sa), 4.99, z + (big ? 0.12 : 0.08) * sin(sa)]
      const botP = [x + r * cos(sa), y + 0.05, z + r * sin(sa)]
      rod(topP, botP, 0.0065, gold)
      for (let b = 1; b <= 4; b++) {
        const t = b / 5
        bead(
          topP[0] + (botP[0] - topP[0]) * t,
          topP[1] + (botP[1] - topP[1]) * t,
          topP[2] + (botP[2] - topP[2]) * t,
          0.016,
          0.016,
          0.016,
          b % 2 ? cream : gold,
        )
      }
    }
    // Inner upper crystal drop halo
    for (let k = 0; k < 8; k++) {
      const a = (k * tau) / 8 + 0.2,
        ir = r * 0.48
      const ix = x + ir * cos(a),
        iz = z + ir * sin(a)
      rod([ix, y + 0.29, iz], [ix, y + 0.1, iz], 0.004, gold)
      drop(ix, y + 0.02 - (k % 2) * 0.06, iz, big ? 0.058 : 0.042, big ? 0.11 : 0.082)
    }
    for (let k = 0; k < N; k++) {
      const a = (k * tau) / N,
        an = ((k + 1) * tau) / N,
        am = (a + an) / 2
      const X = x + r * cos(a),
        Z = z + r * sin(a)
      const len = big ? 0.22 + 0.095 * (k % 3) : 0.16 + 0.08 * (k % 3)
      const h = 0.135 + (k % 2 ? 0.01 : 0.076)
      rod([X, y - 0.04, Z], [X, y - len, Z], 0.004, gold)
      drop(X, y - len - (big ? 0.07 : 0.06), Z, big ? 0.086 : 0.064, h)
      // Scalloped golden crown arches between rim settings (matching 04.png royal crown silhouette)
      const pA = [X, y + 0.055, Z],
        pB = [x + r * cos(an), y + 0.055, z + r * sin(an)]
      const pM = [x + r * 1.02 * cos(am), y + (big ? 0.175 : 0.14), z + r * 1.02 * sin(am)]
      quad(pA, pM, [pM[0], pM[1] + 0.026, pM[2]], [pA[0], pA[1] + 0.022, pA[2]], bronze, gold, cream, gold)
      quad(pM, pB, [pB[0], pB[1] + 0.022, pB[2]], [pM[0], pM[1] + 0.026, pM[2]], gold, bronze, gold, cream)
      if (!(k % 2)) {
        drop(X, y + 0.175, Z, big ? 0.082 : 0.066, big ? 0.175 : 0.14, [gold, cream, gold, bronze, cream, gold])
        drop(X, y + 0.175, Z, big ? 0.086 : 0.068, big ? 0.122 : 0.096)
      }
      // Double pearl & blush festoon swags between alternate raised settings
      if (k % 2)
        for (let i = 1; i < 9; i++) {
          const t = i / 9,
            ang = a + ((t * 2 - 1) * tau) / N
          const B = y - 0.055 - (big ? 0.225 : 0.18) * sin(t * PI)
          bead(x + r * cos(ang), B, z + r * sin(ang), 0.026, 0.028, 0.026, i % 2 ? cream : '#ffbfde')
          if (big && i === 4) drop(x + r * cos(ang), B - 0.095, z + r * sin(ang), 0.042, 0.068)
        }
    }
    // Grand multi-faceted central opal-diamond chandelier core
    drop(x, y - 0.13, z, r * 0.135 + 0.052, r * 0.22 + 0.21)
    star(front(x, y - 0.13, z - r * 0.14 - 0.06), big ? 0.13 : 0.09, 4, shine)
  }
  // Hanging "JEWELRY & WANDS" double-beveled gold sign frame & end medallions (text 100% unobstructed).
  // Centred on 37.95 so the whole legend clears the hero brooch from the aisle.
  for (const y of [1.952, 2.454]) {
    box(37.95, y, 30.214, 2.56, 0.032, 0.05, gold)
    box(37.95, y + (y > 2 ? 0.018 : -0.018), 30.214, 2.58, 0.012, 0.054, cream)
  }
  for (const s of [-1, 1]) {
    box(37.95 + s * 1.25, 2.203, 30.214, 0.034, 0.53, 0.05, gold)
    for (const y of [1.952, 2.454]) drop(37.95 + s * 1.25, y, 30.184, 0.038, 0.048, [gold, cream, bronze, gold, cream, gold], 0.014)
    star8(front(37.95 + s * 1.38, 2.205, 30.2), 0.118, gold)
  }
}
