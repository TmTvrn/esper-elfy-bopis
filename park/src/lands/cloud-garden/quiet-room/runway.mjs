// Dress Runway centerpiece: faceted cut-opal oval dais, folding brass-framed mirror, scalloped velvet couture gate with ATELIER sign, foot lamps, and 4 sculpted alien cloud-dresses.
import {Set3, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  CLOUD_CREAM, GOLD_BRASS, LAMP_MOON, LAMP_PINK, MIRROR_GLASS, OPAL_CYAN,
  OPAL_GOLD, OPAL_PINK, SILK_LILAC, SILK_MINT, SILK_PEACH, VELVET_PLUM,
  VELVET_ROSE, WOOD_PLUM,
} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('runway')
  // Positioned right at mid-center of the cove, angled gracefully for the artCalm view!
  const rm = frameAt(7.35, 0.25, 0, -0.32, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(rm), opt)
  opalStage(put)
  foldingMirror(put)
  coutureGate(put, s, rm)
  coutureDresses(put)
  return {group: s.finish()}
}

function opalStage(put) {
  // Oval cut-opal faceted dais (4.4m long x 2.0m wide x 0.36m tall)
  put('wood', turned([[0.98, 0], [1.02, 0.18], [0.96, 0.36], [0, 0.36]], 24).scale(2.2, 1, 1.0), {smooth: 25, ...WOOD_PLUM})
  // Diamond-cut pastel opal lozenge facets all around the oval perimeter!
  const gems = [OPAL_PINK, OPAL_CYAN, OPAL_GOLD, SILK_LILAC, SILK_MINT]
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * TAU
    const px = cos(a) * 2.17, pz = sin(a) * 1.0
    put('crystal', block(0.2, 0.2, 0.055, 0.012).rotateZ(PI / 4).rotateY(-a + PI / 2).translate(px, 0.19, pz), {...gems[i % gems.length]})
  }
  // Upper brass rim rail + pearl-cream deck + recessed plum velvet belt track + soft warm under-glow
  put('brass', ring(1.0, 0.032, {n: 36, m: 6}).scale(2.16, 0.99, 1).rotateX(PI / 2).translate(0, 0.36, 0), {smooth: 45, ...GOLD_BRASS})
  put('brass', ring(1.01, 0.025, {n: 36, m: 6}).scale(2.16, 0.99, 1).rotateX(PI / 2).translate(0, 0.03, 0), {smooth: 45, ...GOLD_BRASS})
  put('ivory', turned([[0.94, 0.36], [0.94, 0.38], [0, 0.38]], 24).scale(2.12, 1, 0.96), {...CLOUD_CREAM})
  put('velvet', ring(0.72, 0.18, {n: 32, m: 4}).scale(2.2, 0.85, 0.15).rotateX(PI / 2).translate(0, 0.385, 0), {...VELVET_PLUM})
  put('brass', ring(0.86, 0.014, {n: 32, m: 4}).scale(2.15, 0.92, 1).rotateX(PI / 2).translate(0, 0.395, 0), {...GOLD_BRASS})

  // 10 warm glowing brass-hooded foot lamps lining front & back stage edges
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const fx = -1.45 + i * 0.72
      const fz = side * 0.88
      put('brass', turned([[0.065, 0], [0.055, 0.055], [0, 0.075]], 8).translate(fx, 0.38, fz), {...GOLD_BRASS})
      put('lamp', ball(0.042, 1).translate(fx, 0.43, fz - side * 0.025), {...LAMP_MOON})
    }
  }
}

function foldingMirror(put) {
  // 4-panel zigzagging brass-framed couture mirror standing along the runway spine with luminous cyan-opal glass!
  for (let i = 0; i < 4; i++) {
    const x = -1.15 + i * 0.56
    const h = 1.24 + 0.2 * sin(((i + 0.5) * PI) / 4)
    const ang = i % 2 ? 0.28 : -0.28
    put('wood', block(0.58, h + 0.08, 0.05, 0.015).rotateY(ang).translate(x, 0.38 + h * 0.5 + 0.04, 0), {...WOOD_PLUM})
    put('brass', block(0.56, h + 0.04, 0.06, 0.012).rotateY(ang).translate(x, 0.38 + h * 0.5 + 0.04, 0), {...GOLD_BRASS})
    put('lamp', block(0.46, h - 0.1, 0.076, 0.008).rotateY(ang).translate(x, 0.38 + h * 0.5 + 0.04, 0), {...OPAL_CYAN, k: [0.2, 0.04, 0, 0]})
    // Gem crystal finial atop each mirror hinge
    const gems = [OPAL_PINK, OPAL_CYAN, OPAL_GOLD, SILK_LILAC]
    put('crystal', ball(0.062, 0).scale(1, 1.45, 1).translate(x - 0.26, 0.38 + h + 0.14, 0), {...gems[i % 4]})
  }
}

function coutureGate(put, s, rm) {
  // Grand scalloped velvet-curtained couture gate at the far (+x) end of the runway!
  const gx = 1.62
  // Twin curving brass arch pillars + crystal finials
  for (const side of [-1, 1]) {
    put('brass', tube([[gx, 0.36, side * 0.88], [gx, 1.85, side * 0.88], [gx, 2.28, side * 0.55], [gx, 2.44, 0]], 0.048, {n: 8, seg: 14}), {smooth: 45, ...GOLD_BRASS})
    put('enamel', ball(0.095, 0).scale(1, 1.5, 1).translate(gx, 1.88, side * 0.88), {...(side < 0 ? OPAL_PINK : OPAL_CYAN)})
    // Plush gathered rose & plum velvet curtains tied back with golden rings!
    for (let f = 0; f < 4; f++) {
      const z0 = side * (0.82 - f * 0.11)
      put('cloth', tube([
        [gx - 0.02, 2.24 - f * 0.04, z0],
        [gx - 0.04, 1.68, side * (0.84 - f * 0.08)],
        [gx - 0.03, 1.15, side * (0.86 - f * 0.025)],
        [gx - 0.04, 0.4, side * (0.84 - f * 0.06)],
      ], 0.068, {n: 7, seg: 10}), {smooth: 45, ...(f % 2 ? VELVET_ROSE : VELVET_PLUM)})
    }
    put('brass', ring(0.11, 0.024, {n: 12, m: 5}).rotateX(PI / 2).translate(gx - 0.03, 1.16, side * 0.8), {smooth: 45, ...GOLD_BRASS})
  }
  // Scalloped velvet valance & fanned crystal crown crest atop the gate
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7
    const vz = -0.76 + t * 1.52
    const vy = 2.38 - 0.34 * Math.abs(2 * t - 1) ** 2
    put('cloth', ball(0.14, 1).scale(0.45, 1.25, 1.05).translate(gx - 0.04, vy - 0.1, vz), {smooth: 40, ...(i % 2 ? VELVET_PLUM : OPAL_PINK)})
  }
  for (let i = 0; i < 5; i++) {
    const a = -0.75 + (i / 4) * 1.5
    const gems = [OPAL_PINK, OPAL_CYAN, OPAL_GOLD, SILK_LILAC, SILK_MINT]
    put('enamel', block(0.06, 0.36, 0.14, 0.015).rotateX(a).translate(gx, 2.6 + cos(a) * 0.14, sin(a) * 0.28), {...gems[i]})
  }
  // Clean glowing "ATELIER" brass-framed sign plate mounted cleanly at the top of the gate arch!
  put('wood', block(0.12, 0.28, 1.16, 0.02).translate(gx - 0.06, 2.34, 0), {...WOOD_PLUM})
  put('brass', block(0.14, 0.32, 1.2, 0.015).translate(gx - 0.04, 2.34, 0), {...GOLD_BRASS})
  const signGeo = lettering('ATELIER', 0.15, 0.024).geo.rotateY(-PI / 2).translate(gx - 0.13, 2.27, 0)
  s.add('lamp', signGeo.applyMatrix4(rm), {...LAMP_MOON})
}

function coutureDresses(put) {
  // Four sculpted couture alien gowns on graceful brass mannequin stands along the runway!
  const specs = [
    // [x, z, yaw, skirtColor, bodiceColor, trimColor, style]
    [-1.45, -0.58, 0.35, SILK_LILAC, CLOUD_CREAM, OPAL_PINK, 0],
    [-0.25, -0.62, 0.15, SILK_PEACH, OPAL_GOLD, VELVET_ROSE, 1],
    [0.85, -0.56, -0.25, SILK_MINT, OPAL_CYAN, CLOUD_CREAM, 2],
    [-0.65, 0.62, 2.8, VELVET_ROSE, VELVET_PLUM, OPAL_GOLD, 3],
  ]
  for (const [dx, dz, yaw, skirtC, bodC, trimC, style] of specs) {
    const stand = (k, g, opt = {}) => put(k, g.rotateY(yaw).translate(dx, 0.38, dz), opt)
    // Brass mannequin pedestal & stem
    stand('brass', turned([[0.18, 0], [0.16, 0.05], [0.04, 0.12], [0.028, 0.62]], 10), {smooth: 35, ...GOLD_BRASS})
    stand('brass', ball(0.065, 1).scale(0.9, 1.2, 0.9).translate(0, 1.38, 0), {smooth: 40, ...GOLD_BRASS})
    // Tiered cloud-stack couture skirt
    if (style === 0) {
      // Cloud-stack tiered gown with 4 lantern puff sleeves!
      stand('cloth', turned([[0.36, 0.24], [0.42, 0.42], [0.28, 0.56], [0.34, 0.72], [0.18, 0.88], [0.11, 1.02]], 14), {smooth: 45, ...skirtC})
      stand('cloth', turned([[0.12, 1.0], [0.15, 1.18], [0.1, 1.32], [0, 1.34]], 12), {smooth: 45, ...bodC})
      for (const sx of [-1, 1]) {
        stand('cloth', ball(0.11, 1).scale(1.1, 1.25, 1.0).translate(sx * 0.2, 1.16, 0), {smooth: 45, ...trimC})
        stand('cloth', ball(0.085, 1).translate(sx * 0.23, 0.96, 0.04), {smooth: 45, ...bodC})
      }
    } else if (style === 1) {
      // Comet-silk flaring pleated gown with golden waist sash & halo collar!
      stand('cloth', turned([[0.44, 0.2], [0.34, 0.55], [0.2, 0.86], [0.11, 1.02]], 14), {smooth: 45, ...skirtC})
      stand('cloth', turned([[0.12, 1.0], [0.16, 1.22], [0.1, 1.32], [0, 1.34]], 12), {smooth: 45, ...bodC})
      stand('brass', ring(0.14, 0.025, {n: 14, m: 5}).rotateX(PI / 2).translate(0, 0.98, 0), {smooth: 45, ...GOLD_BRASS})
      stand('cloth', ring(0.19, 0.04, {n: 14, m: 5}).rotateX(0.35).translate(0, 1.3, -0.04), {smooth: 45, ...trimC})
    } else if (style === 2) {
      // Nebula-petal ruffled dress with glowing opal belt!
      stand('cloth', turned([[0.38, 0.22], [0.32, 0.5], [0.36, 0.66], [0.18, 0.92], [0.11, 1.02]], 14), {smooth: 45, ...skirtC})
      stand('cloth', turned([[0.12, 1.0], [0.15, 1.2], [0.09, 1.32], [0, 1.34]], 12), {smooth: 45, ...bodC})
      stand('lamp', ring(0.14, 0.022, {n: 12, m: 4}).rotateX(PI / 2).translate(0, 0.96, 0), {...LAMP_PINK})
    } else {
      // Velvet-rose capelet gown with sculpted plum collar
      stand('cloth', turned([[0.4, 0.2], [0.3, 0.6], [0.16, 0.96], [0.14, 1.24], [0, 1.33]], 14), {smooth: 45, ...skirtC})
      stand('cloth', turned([[0.32, 0.94], [0.28, 1.18], [0.14, 1.3], [0, 1.32]], 12, {arc: PI * 1.4, start: -0.7 * PI}).translate(0, 0, -0.02), {smooth: 45, ...bodC})
      stand('brass', ring(0.15, 0.02, {n: 12, m: 4}).rotateX(PI / 2).translate(0, 1.28, 0), {...GOLD_BRASS})
    }
  }
}
