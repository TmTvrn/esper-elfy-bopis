// Quiet Cove respite elements: 3 hooded velvet sleep pods with brass rims & warm reading orbs, 2 sleeping moss dunes with peaceful alien faces, and 3 arching golden-reed moon lamps.
import {Set3, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {
  CLOUD_CREAM, DARK_INK, GOLD_BRASS, LAMP_MOON, LAMP_PINK, MOSS_DEEP,
  MOSS_LIGHT, MOSS_MID, OPAL_PINK, SILK_LILAC, SILK_MINT, SILK_PEACH,
  VELVET_PLUM, VELVET_ROSE, VELVET_TEAL, WOOD_PLUM,
} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('pods')
  hoodedPod(s, 9.6, -3.55, 0.55, VELVET_PLUM, SILK_LILAC)
  hoodedPod(s, 10.6, -1.55, 0.25, VELVET_TEAL, SILK_MINT)
  hoodedPod(s, 10.3, 3.25, -0.65, VELVET_ROSE, SILK_PEACH)
  sleepingMossDune(s, 5.4, -3.9, 1.15, 1.35, 0.45)
  sleepingMossDune(s, 10.6, 4.9, 1.0, 1.1, -0.7)
  moonReedLamp(s, 5.9, -2.9, 2.75, 1)
  moonReedLamp(s, 9.2, 2.3, 2.95, -1)
  moonReedLamp(s, 11.4, -2.7, 2.65, 1)
  return {group: s.finish()}
}

function hoodedPod(s, d, r, yaw, outerC, innerC) {
  // Sculpted egg-hooded respite seat open TOWARD the cove (-z in frameAt), with golden rim arch, plump peach cushion & inner glow orb!
  const m = frameAt(d, r, 0, yaw, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Turned plum-wood pedestal base
  put('wood', turned([[0.52, 0], [0.58, 0.1], [0.46, 0.18], [0, 0.18]], 14), {smooth: 35, ...WOOD_PLUM})
  // Sculpted open-front velvet cocoon shell (phi=0 is +z back; opening around phi=PI faces -z toward camera!)
  put('velvet', turned([
    [0.46, 0.16],
    [0.78, 0.42],
    [0.88, 0.88],
    [0.84, 1.34],
    [0.64, 1.74],
    [0.32, 1.98],
    [0, 2.04],
  ], 18, {arc: PI * 1.42, start: -PI * 0.71}), {smooth: 50, ...outerC})
  // Slightly smaller pastel interior lining
  put('silk', turned([
    [0.42, 0.18],
    [0.72, 0.44],
    [0.81, 0.88],
    [0.77, 1.32],
    [0.58, 1.7],
    [0.28, 1.92],
    [0, 1.97],
  ], 16, {arc: PI * 1.38, start: -PI * 0.69}), {smooth: 50, ...innerC})
  // Curved brass rim framing the cocoon opening
  put('brass', ring(0.82, 0.036, {n: 24, m: 6}).scale(0.84, 1.06, 1).translate(0, 1.08, -0.36), {smooth: 45, ...GOLD_BRASS})
  // Plump cream-peach seat cushion + pastel bolster pillow + warm overhead reading orb inside the hood!
  put('velvet', turned([[0.64, 0.34], [0.7, 0.45], [0.62, 0.56], [0, 0.59]], 14).translate(0, 0, 0.02), {smooth: 45, ...SILK_PEACH})
  put('velvet', ball(0.28, 1).scale(1.3, 0.95, 0.48).translate(0, 0.92, 0.44), {smooth: 45, ...innerC})
  put('lamp', ball(0.12, 1).scale(1.2, 0.85, 1.0).translate(0, 1.66, 0.08), {smooth: 40, ...LAMP_MOON})
}

function sleepingMossDune(s, d, r, rad, h, yaw) {
  // Soft mossy hillock with a peaceful sleeping alien face & blooming pastel flowers on its crest!
  const m = frameAt(d, r, 0, yaw + PI, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('cloth', ball(1, 2).scale(rad, h, rad * 0.92).translate(0, h * 0.42, 0), {smooth: 55, ...MOSS_MID})
  put('cloth', ball(1, 2).scale(rad * 0.62, h * 0.56, rad * 0.58).translate(rad * 0.55, h * 0.22, -rad * 0.32), {smooth: 55, ...MOSS_DEEP})
  // Peaceful closed crescent eyes, gentle smile, and rosy alien cheek-blushes facing +z
  for (const sx of [-1, 1]) {
    put('enamel', tube([
      [sx * 0.24 - 0.11, h * 0.68, rad * 0.84],
      [sx * 0.24, h * 0.62, rad * 0.9],
      [sx * 0.24 + 0.11, h * 0.68, rad * 0.84],
    ], 0.024, {n: 5, seg: 6}), {...DARK_INK})
    put('cloth', ball(0.085, 1).scale(1.3, 0.7, 0.4).translate(sx * 0.38, h * 0.56, rad * 0.85), {smooth: 40, ...OPAL_PINK})
  }
  put('enamel', tube([
    [-0.08, h * 0.52, rad * 0.91],
    [0, h * 0.48, rad * 0.94],
    [0.08, h * 0.52, rad * 0.91],
  ], 0.02, {n: 5, seg: 6}), {...DARK_INK})
  // Pastel moon-blossoms crowning the moss dune
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + 0.4
    put('lamp', ball(0.08, 1).scale(1.2, 0.55, 1.2).translate(cos(a) * rad * 0.42, h * 1.26, sin(a) * rad * 0.38), {...(i % 2 ? LAMP_PINK : CLOUD_CREAM)})
  }
}

function moonReedLamp(s, d, r, h, lean) {
  // Soaring curved golden reed stem with glowing moon orb & delicate orbital brass halo ring!
  const m = frameAt(d, r, 0, 0, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('wood', turned([[0.22, 0], [0.18, 0.1], [0.06, 0.16]], 10), {smooth: 35, ...WOOD_PLUM})
  put('brass', tube([
    [0, 0.12, 0],
    [-0.12 * lean, h * 0.58, 0],
    [0.18 * lean, h, 0],
    [0.58 * lean, h - 0.14, 0],
  ], 0.036, {n: 7, seg: 14}), {smooth: 45, ...GOLD_BRASS})
  put('brass', tube([[0.58 * lean, h - 0.14, 0], [0.58 * lean, h - 0.38, 0]], 0.014, {n: 5, straight: true}), {...GOLD_BRASS})
  put('lamp', ball(0.22, 2).translate(0.58 * lean, h - 0.52, 0), {smooth: 45, ...LAMP_MOON})
  put('brass', ring(0.27, 0.02, {n: 18, m: 5}).rotateX(0.35).translate(0.58 * lean, h - 0.52, 0), {smooth: 45, ...GOLD_BRASS})
}
