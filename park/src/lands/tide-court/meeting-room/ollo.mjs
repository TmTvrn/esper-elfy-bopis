// Hero centerpiece: circular plush velvet & brass ring-bench surrounding a tiered opal fountain pedestal crowned by the sculpted Ollo alien mascot statue!
import {Set3, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {
  BRASS_GOLD, EYE_CREAM, EYE_INK, GEM_CYAN, LAMP_WARM, OLLO_AMBER,
  OPAL_MINT, OPAL_PEACH, STEM_MINT, VELVET_CORAL, VELVET_PLUM, VELVET_TEAL,
  WALL_SANDSTONE, WATER_AQUA, WOOD_TEAK,
} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('ollo')
  const cm = frameAt(6.6, 0, 0, 0, 1) // centered on the 8-point Meeting Star!
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(cm), opt)
  ringBench(put)
  fountainPedestal(put, s, cm)
  olloMascot(put)
  return {group: s.finish()}
}

function ringBench(put) {
  // Circular teak-wood & brass ring-bench (outer radius 2.15m, inner radius 1.38m)
  put('wood', turned([
    [1.36, 0], [2.06, 0], [2.1, 0.36], [1.38, 0.36], [1.36, 0],
  ], 32), {smooth: 35, ...WOOD_TEAK})
  // Polished brass kickplate & upper rim rail around the ring seat
  put('brass', ring(2.08, 0.032, {n: 36, m: 6}).rotateX(PI / 2).translate(0, 0.04, 0), {smooth: 45, ...BRASS_GOLD})
  put('brass', ring(2.12, 0.028, {n: 36, m: 6}).rotateX(PI / 2).translate(0, 0.38, 0), {smooth: 45, ...BRASS_GOLD})

  // Deeply plush tufted plum-velvet circular ring cushion + scalloped teal-velvet backrest petals!
  put('velvet', ring(1.74, 0.24, {n: 36, m: 10}).scale(1, 1, 0.48).rotateX(PI / 2).translate(0, 0.44, 0), {smooth: 50, ...VELVET_PLUM})
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU
    const bx = cos(a) * 1.44, bz = sin(a) * 1.44
    put('velvet', ball(0.28, 1).scale(0.85, 1.45, 0.45).rotateY(-a + PI / 2).translate(bx, 0.72, bz), {smooth: 45, ...(i % 2 ? VELVET_TEAL : VELVET_PLUM)})
    // Small brass divider armrest posts every 3rd petal + warm low foot-lantern gems
    if (i % 3 === 0) {
      put('brass', tube([[cos(a) * 1.44, 0.44, sin(a) * 1.44], [cos(a) * 1.98, 0.66, sin(a) * 1.98], [cos(a) * 2.04, 0.38, sin(a) * 2.04]], 0.024, {n: 6, seg: 8}), {smooth: 45, ...BRASS_GOLD})
      put('lamp', ball(0.065, 1).translate(cos(a) * 2.13, 0.2, sin(a) * 2.13), {...LAMP_WARM})
    }
  }
}

function fountainPedestal(put, s, cm) {
  // Tiered sandstone, opal & brass fountain pedestal rising cleanly from inside the ring bench!
  put('stone', turned([
    [1.36, 0], [1.32, 0.88], [1.38, 0.98], [1.28, 1.08], [1.14, 1.08], [1.08, 0.94], [0, 0.94],
  ], 28), {smooth: 35, ...WALL_SANDSTONE})
  put('brass', ring(1.36, 0.032, {n: 32, m: 6}).rotateX(PI / 2).translate(0, 1.04, 0), {smooth: 45, ...BRASS_GOLD})
  // Shimmering translucent turquoise fountain water basin
  put('water', turned([[1.12, 0.96], [1.12, 1.0], [0, 1.01]], 24), {smooth: 45, ...WATER_AQUA})
  // Glowing opal water ripples
  put('lamp', ring(0.82, 0.015, {n: 24, m: 4}).rotateX(PI / 2).translate(0, 1.02, 0), {...GEM_CYAN, k: [0.45, 0.08, 0, 0]})

  // Sculpted central column pedestal for Ollo with stepped opal collar & brass trim
  put('stone', turned([
    [0.64, 0.96], [0.52, 1.12], [0.46, 1.48], [0.58, 1.62], [0.54, 1.68], [0, 1.68],
  ], 20), {smooth: 35, ...WALL_SANDSTONE})
  put('brass', ring(0.57, 0.028, {n: 24, m: 6}).rotateX(PI / 2).translate(0, 1.65, 0), {smooth: 45, ...BRASS_GOLD})
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU
    put('crystal', block(0.14, 0.14, 0.04, 0.01).rotateZ(PI / 4).rotateY(-a + PI / 2).translate(cos(a) * 0.51, 1.32, sin(a) * 0.51), {...(i % 2 ? OPAL_MINT : OPAL_PEACH)})
  }

  // Clean glowing "MEET HERE" brass-framed plaque mounted on the front (-z) of the fountain rim facing the camera!
  put('wood', block(1.18, 0.24, 0.08, 0.015).translate(0, 1.24, -0.52), {...VELVET_PLUM})
  put('brass', block(1.24, 0.28, 0.06, 0.012).translate(0, 1.24, -0.5), {...BRASS_GOLD})
  const signGeo = lettering('MEET HERE', 0.115, 0.02).geo.rotateY(PI).translate(0, 1.18, -0.57)
  s.add('lamp', signGeo.applyMatrix4(cm), {...LAMP_WARM})
}

function olloMascot(put) {
  // Sculpted hero OLLO alien mascot standing joyfully atop the central fountain pedestal (y = 1.68..3.15)!
  // Warm golden-amber teardrop body (faithful to care-court.mjs Ollo!)
  put('enamel', turned([
    [0.18, 0], [0.4, 0.22], [0.46, 0.48], [0.34, 0.84], [0.14, 1.12], [0, 1.26],
  ], 20).scale(1.0, 1.0, 0.82).translate(0, 1.68, 0), {smooth: 55, ...OLLO_AMBER})
  // Cute stubby welcoming waving arms & little rounded feet!
  for (const sx of [-1, 1]) {
    put('enamel', ball(0.14, 1).scale(1.3, 0.72, 0.82).rotateZ(sx * 0.55).translate(sx * 0.44, 2.22, -0.06), {smooth: 45, ...OLLO_AMBER})
    put('enamel', ball(0.12, 1).scale(1.1, 0.65, 1.35).translate(sx * 0.18, 1.72, -0.1), {smooth: 45, ...OLLO_AMBER})
    // Rosy coral cheek-blushes
    put('velvet', ball(0.075, 1).scale(1.3, 0.75, 0.45).translate(sx * 0.24, 2.1, -0.32), {smooth: 40, ...VELVET_CORAL})
  }
  // Big friendly welcoming cyclops eye facing camera (-z)!
  put('ceramic', ball(0.19, 2).scale(1.0, 1.0, 0.52).translate(0, 2.24, -0.34), {smooth: 50, ...EYE_CREAM})
  put('enamel', ball(0.105, 2).scale(1.0, 1.0, 0.55).translate(0.015, 2.24, -0.4), {smooth: 50, ...EYE_INK})
  put('lamp', ball(0.036, 1).translate(-0.04, 2.29, -0.45), {...EYE_CREAM, k: [0.85, 0, 0, 0]})
  // Gentle curved welcoming smile below the eye
  put('enamel', tube([[-0.11, 2.02, -0.36], [0, 1.98, -0.39], [0.11, 2.02, -0.36]], 0.018, {n: 6, seg: 8}), {smooth: 40, ...EYE_INK})
  // Curving emerald-mint stem antenna sprouting from Ollo's crown + luminous cyan-mint dewdrop crystal gem!
  put('enamel', tube([[0, 2.9, 0], [0.1, 3.18, -0.05], [0.28, 3.16, -0.08]], 0.032, {n: 7, seg: 10}), {smooth: 45, ...STEM_MINT})
  put('lamp', ball(0.095, 1).scale(1.0, 1.25, 1.0).translate(0.31, 3.14, -0.09), {smooth: 45, ...GEM_CYAN})
}
