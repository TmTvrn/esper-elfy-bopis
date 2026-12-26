// Inlaid 8-point brass-and-opal Meeting Star plaza floor & soaring star-pendant overhead canopy.
import {Set3, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {
  BRASS_GOLD, CANOPY_TEAL, LAMP_MINT, LAMP_PEACH, LAMP_WARM, OPAL_LILAC,
  OPAL_MINT, OPAL_PEACH, PLAZA_CREAM, WOOD_TEAK,
} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('plaza')
  const cm = frameAt(6.6, 0, 0, 0, 1) // centered directly beneath Ollo's Ring Seat!
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(cm), opt)
  starPlazaFloor(put)
  starPendantCanopy(put)
  return {group: s.finish()}
}

function starPlazaFloor(put) {
  // Warm cream terrazzo plaza floor
  put('stone', block(20, 0.24, 20, 0.02).translate(0, -0.12, 0), {...PLAZA_CREAM})

  // Concentric brass & opal compass rings around Ollo's Ring Seat
  put('brass', ring(4.45, 0.045, {n: 48, m: 5}).rotateX(PI / 2).translate(0, 0.012, 0), {smooth: 45, ...BRASS_GOLD})
  put('brass', ring(3.15, 0.036, {n: 44, m: 5}).rotateX(PI / 2).translate(0, 0.012, 0), {smooth: 45, ...BRASS_GOLD})
  put('brass', ring(2.25, 0.032, {n: 36, m: 5}).rotateX(PI / 2).translate(0, 0.012, 0), {smooth: 45, ...BRASS_GOLD})

  // Iconic 8-POINT BRASS & OPAL MEETING STAR inlaid radiantly across the plaza floor!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU
    const major = i % 2 === 0
    const len = major ? 4.35 : 3.55
    const w = major ? 0.34 : 0.24
    // Brass ray outline
    put('brass', block(w, 0.014, len, 0.005).rotateY(a).translate(sin(a) * (len * 0.5), 0.009, cos(a) * (len * 0.5)), {...BRASS_GOLD})
    // Iridescent pastel opal star inlay nested inside each ray
    const opal = major ? OPAL_MINT : OPAL_PEACH
    put('crystal', block(w * 0.56, 0.016, len * 0.88, 0.004).rotateY(a).translate(sin(a) * (len * 0.48), 0.011, cos(a) * (len * 0.48)), {...opal})
    // Faceted opal star-tip diamond at the outer point of every ray!
    put('crystal', block(0.32, 0.018, 0.32, 0.005).rotateY(a + PI / 4).translate(sin(a) * (len + 0.14), 0.012, cos(a) * (len + 0.14)), {...(major ? OPAL_PEACH : OPAL_LILAC)})
  }
}

function starPendantCanopy(put) {
  // Four graceful arched teal-and-brass Tide Court canopy ribs soaring wide over Ollo's Ring Seat (100% clear of back signs & planters!)
  const ribAngles = [0.22 * PI, 0.78 * PI, -0.78 * PI, -0.22 * PI]
  for (const a of ribAngles) {
    const ca = cos(a), sa = sin(a)
    // Carved teak & brass column base wide on the outer plaza ring (r = 5.35m)
    put('wood', turned([[0.34, 0], [0.3, 0.24], [0.22, 0.4]], 12).translate(ca * 5.35, 0, sa * 5.35), {smooth: 40, ...WOOD_TEAK})
    put('enamel', tube([
      [ca * 5.35, 0.28, sa * 5.35],
      [ca * 5.2, 2.7, sa * 5.2],
      [ca * 4.0, 4.0, sa * 4.0],
      [ca * 2.02, 4.38, sa * 2.02],
    ], 0.115, {n: 12, seg: 20}), {smooth: 60, ...CANOPY_TEAL})
    put('brass', ring(0.145, 0.025, {n: 16, m: 5}).rotateX(PI / 2).translate(ca * 5.22, 2.45, sa * 5.22), {smooth: 45, ...BRASS_GOLD})
  }

  // Luminous 8-point brass overhead Meeting Star halo ring suspended at y = 4.35m!
  put('brass', ring(2.05, 0.06, {n: 36, m: 6}).rotateX(PI / 2).translate(0, 4.35, 0), {smooth: 45, ...BRASS_GOLD})
  put('brass', ring(1.35, 0.036, {n: 32, m: 5}).rotateX(PI / 2).translate(0, 4.48, 0), {smooth: 45, ...BRASS_GOLD})

  // 8 suspended warm golden star-pendant lanterns hanging at staggered heights from the overhead ring!
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU
    const r = i % 2 === 0 ? 1.98 : 1.38
    const drop = i % 2 === 0 ? 0.68 : 0.45
    const px = cos(a) * r, pz = sin(a) * r
    put('brass', tube([[px, 4.38, pz], [px, 4.38 - drop, pz]], 0.014, {n: 5, straight: true}), {...BRASS_GOLD})
    // Brass star-cap + glowing warm lantern orb
    put('brass', turned([[0.12, 0], [0.06, 0.08], [0, 0.12]], 8).translate(px, 4.38 - drop, pz), {...BRASS_GOLD})
    put('lamp', ball(i % 2 === 0 ? 0.16 : 0.12, 2).translate(px, 4.38 - drop - 0.12, pz), {smooth: 45, ...(i % 3 === 0 ? LAMP_MINT : LAMP_WARM)})
  }
  // Central glowing crown star chandelier directly above Ollo!
  put('brass', tube([[0, 4.55, 0], [0, 3.85, 0]], 0.022, {n: 6, straight: true}), {...BRASS_GOLD})
  put('lamp', ball(0.22, 0).scale(1.15, 1.35, 1.15).translate(0, 3.72, 0), {...LAMP_PEACH})
  put('brass', ring(0.32, 0.02, {n: 18, m: 4}).rotateX(0.45).translate(0, 3.72, 0), {smooth: 45, ...BRASS_GOLD})
}
