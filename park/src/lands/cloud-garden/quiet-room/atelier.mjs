// Opal Atelier showcases inside the cove gallery: Calyx Orbit ivory-petal moonstone dais, Charm Row bead vitrine, Scent Row stepped jewel-flacon plinth, and alien cloud-ferns.
import {Set3, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {
  CLOUD_CREAM, GOLD_BRASS, LAMP_MOON, LAMP_OPAL, LAMP_PINK, MIRROR_GLASS,
  MOSS_LIGHT, MOSS_MID, OPAL_CYAN, OPAL_GOLD, OPAL_PINK, SILK_LILAC,
  SILK_MINT, SILK_PEACH, VELVET_PLUM, VELVET_ROSE, VELVET_TEAL, WOOD_PLUM,
} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('atelier')
  calyxOrbitDais(s, 5.2, 3.25)
  charmRowVitrine(s, 7.6, 4.35, -0.55)
  scentRowPlinth(s, 7.4, -4.35, 0.55)
  alienCloudFerns(s)
  return {group: s.finish()}
}

function calyxOrbitDais(s, d, r) {
  // Calyx Orbit homage: six sculpted ivory-opal petals cradling a luminous levitating moonstone orb on a brass-ringed turning plinth!
  const m = frameAt(d, r, 0, 0.2, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Stepped plum-wood & brass circular plinth
  put('wood', turned([[0.72, 0], [0.74, 0.14], [0.58, 0.22], [0.54, 0.86], [0.62, 0.92], [0, 0.94]], 18), {smooth: 35, ...WOOD_PLUM})
  put('brass', ring(0.62, 0.028, {n: 24, m: 6}).rotateX(PI / 2).translate(0, 0.92, 0), {smooth: 45, ...GOLD_BRASS})
  put('brass', ring(0.73, 0.025, {n: 24, m: 6}).rotateX(PI / 2).translate(0, 0.14, 0), {smooth: 45, ...GOLD_BRASS})
  // Six curved ivory-cream petals flaring gracefully OUTWARD around the luminous levitating moonstone!
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU
    put('ivory', ball(0.22, 1).scale(0.58, 1.45, 0.2).rotateX(0.55).rotateY(-a + PI / 2).translate(cos(a) * 0.38, 1.16, sin(a) * 0.38), {smooth: 45, ...CLOUD_CREAM})
  }
  // Luminous levitating opal moonstone orb + tilted brass orbit rings!
  put('lamp', ball(0.22, 2).translate(0, 1.46, 0), {smooth: 45, ...LAMP_OPAL})
  put('brass', ring(0.38, 0.018, {n: 24, m: 5}).rotateX(0.62).rotateY(0.3).translate(0, 1.46, 0), {smooth: 45, ...GOLD_BRASS})
  put('brass', ring(0.46, 0.014, {n: 24, m: 5}).rotateX(-0.48).rotateZ(0.4).translate(0, 1.46, 0), {smooth: 45, ...GOLD_BRASS})
}

function charmRowVitrine(s, d, r, yaw) {
  // Charm Row display bar: plum-wood & brass velvet vitrine with glowing glass cloches & pastel bead garlands!
  const m = frameAt(d, r, 0, yaw, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('wood', block(2.2, 0.92, 0.78, 0.03).translate(0, 0.46, 0), {...WOOD_PLUM})
  put('brass', block(2.28, 0.06, 0.84, 0.01).translate(0, 0.94, 0), {...GOLD_BRASS})
  put('velvet', block(2.06, 0.05, 0.66, 0.02).translate(0, 0.98, 0), {...VELVET_PLUM})
  // Three pastel charm trays + shimmering crystal cloche domes
  const cols = [OPAL_PINK, OPAL_CYAN, OPAL_GOLD]
  for (let i = 0; i < 3; i++) {
    const cx = -0.68 + i * 0.68
    put('brass', ring(0.22, 0.02, {n: 16, m: 4}).rotateX(PI / 2).translate(cx, 1.02, 0), {...GOLD_BRASS})
    put('crystal', ball(0.11, 0).scale(1.0, 1.35, 1.0).translate(cx, 1.16, 0), {...cols[i]})
    put('glass', turned([[0.21, 0], [0.21, 0.24], [0.16, 0.36], [0, 0.4]], 14).translate(cx, 1.02, 0), {smooth: 45, ...MIRROR_GLASS})
  }
  // Overhead brass display arch with suspended pastel charm-bead garland & warm lamp orb
  put('brass', tube([[-0.98, 0.94, -0.22], [-0.98, 2.08, -0.22], [0, 2.26, -0.22], [0.98, 2.08, -0.22], [0.98, 0.94, -0.22]], 0.028, {n: 6, seg: 14}), {smooth: 45, ...GOLD_BRASS})
  for (let i = 0; i < 7; i++) {
    const t = i / 6
    const bx = -0.78 + t * 1.56
    const by = 1.98 - sin(t * PI) * 0.18
    put('lamp', ball(0.055, 1).translate(bx, by, -0.22), {...(i % 2 ? LAMP_PINK : LAMP_MOON)})
  }
}

function scentRowPlinth(s, d, r, yaw) {
  // Scent Row fragrance bar: stepped plum-wood & brushed-brass plinth with faceted jewel flacons & alien stoppers!
  const m = frameAt(d, r, 0, yaw, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('wood', block(2.1, 0.92, 0.76, 0.03).translate(0, 0.46, 0), {...WOOD_PLUM})
  put('brass', block(2.18, 0.06, 0.82, 0.01).translate(0, 0.94, 0), {...GOLD_BRASS})
  // Stepped riser shelf
  put('velvet', block(1.9, 0.24, 0.34, 0.02).translate(0, 1.08, -0.16), {...VELVET_PLUM})
  put('brass', block(1.94, 0.03, 0.36, 0.008).translate(0, 1.21, -0.16), {...GOLD_BRASS})
  // 5 sculpted jewel-toned glass scent flacons with sculptural alien crystal stoppers!
  const flacons = [
    [-0.72, 1.23, -0.16, VELVET_ROSE, OPAL_GOLD, 0.26],
    [-0.24, 1.23, -0.16, OPAL_CYAN, OPAL_PINK, 0.32],
    [0.24, 1.23, -0.16, SILK_LILAC, GOLD_BRASS, 0.28],
    [0.72, 1.23, -0.16, VELVET_TEAL, OPAL_GOLD, 0.3],
    [0.0, 0.98, 0.18, OPAL_PINK, OPAL_CYAN, 0.24],
  ]
  for (const [fx, fy, fz, bodyC, capC, fh] of flacons) {
    put('crystal', turned([[0.09, 0], [0.12, fh * 0.45], [0.06, fh * 0.82], [0.045, fh]], 8).translate(fx, fy, fz), {...bodyC})
    put('brass', ring(0.052, 0.012, {n: 10, m: 4}).rotateX(PI / 2).translate(fx, fy + fh, fz), {...GOLD_BRASS})
    put('lamp', ball(0.068, 0).scale(1.1, 1.3, 0.8).translate(fx, fy + fh + 0.08, fz), {...capC})
  }
  // Curved brass overhead canopy lamp washing the scent bottles in warm light
  put('brass', tube([[-0.88, 0.94, -0.26], [-0.88, 1.98, -0.26], [0, 2.12, 0.02], [0.88, 1.98, -0.26], [0.88, 0.94, -0.26]], 0.026, {n: 6, seg: 14}), {smooth: 45, ...GOLD_BRASS})
  put('lamp', ball(0.11, 1).scale(2.2, 0.55, 0.8).translate(0, 2.06, 0.02), {...LAMP_MOON})
}

function alienCloudFerns(s) {
  // Sculptural pastel-mint & lavender bioluminescent alien cloud-ferns in opal planters framing the foreground & corners!
  const planters = [
    [3.05, -2.95, 0.82],
    [3.35, 2.95, 0.86],
    [11.8, -4.4, 1.1],
    [11.8, 4.4, 1.1],
  ]
  for (let p = 0; p < planters.length; p++) {
    const [d, r, sc] = planters[p]
    const m = frameAt(d, r, 0, p * 0.7, sc)
    const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
    // Fluted opal-cream planter bowl with brass collar
    put('stone', turned([[0.28, 0], [0.38, 0.24], [0.34, 0.44], [0, 0.42]], 12), {smooth: 35, ...CLOUD_CREAM})
    put('brass', ring(0.35, 0.022, {n: 16, m: 4}).rotateX(PI / 2).translate(0, 0.44, 0), {...GOLD_BRASS})
    // 5 arching alien fern fronds tipped with tiny glowing pastel spore-pearls
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + p * 0.4
      const h = 0.75 + (i % 2) * 0.22
      put('cloth', tube([
        [0, 0.4, 0],
        [cos(a) * 0.22, 0.4 + h * 0.65, sin(a) * 0.22],
        [cos(a) * 0.48, 0.4 + h * 0.92, sin(a) * 0.48],
      ], 0.042, {n: 6, seg: 8}), {smooth: 40, ...(i % 2 ? MOSS_LIGHT : SILK_MINT)})
      put('lamp', ball(0.055, 1).translate(cos(a) * 0.5, 0.4 + h * 0.92, sin(a) * 0.5), {...(i % 2 ? LAMP_PINK : LAMP_OPAL)})
    }
  }
}
