// Foreground-right two alien kids (teal-crested mechanic & purple pointed-ear kid) building a little red robot together on a hexagonal table.
import {Set3, T, V, block, turned, tube, ball, PI} from '../../../style/pbr/kit.mjs'
import {BENCH_WOOD, BRASS, CRYSTAL_PINK, ENAMEL_NAVY, EYE_DARK, FOUNDRY_RED, HAZARD_YELLOW, KIT_PURPLE, LAMP_WHITE, SKIN_PURPLE, SKIN_TEAL, STEEL_WORN} from './looks.mjs'
import {frameAt} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('kids')
  hexBuildTable(s)
  tealCrestedKid(s)
  purpleKid(s)
  return {group: s.finish()}
}

function hexBuildTable(s) {
  // Hexagonal purple & wood build table on foreground right (F10-H12) with pink diamond crystal emblem & little red robot!
  const m = frameAt(3.1, 1.64, 0, -0.22, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('enamel', turned([[0.46, 0], [0.46, 0.66], [0.54, 0.72], [0, 0.74]], 6), {smooth: 25, ...KIT_PURPLE})
  put('wood', turned([[0.56, 0.72], [0.56, 0.78], [0, 0.79]], 6), {smooth: 25, ...BENCH_WOOD})
  // Glowing pink diamond crystal emblem on the front face of the hex table
  put('lamp', block(0.14, 0.14, 0.03, 0.01).rotateZ(PI / 4).translate(0, 0.36, 0.47), {...CRYSTAL_PINK})
  // Little red-and-yellow robot being assembled right in the center of the table
  put('enamel', block(0.18, 0.22, 0.16, 0.03).translate(0, 0.9, 0.04), {...FOUNDRY_RED})
  put('enamel', block(0.2, 0.18, 0.18, 0.04).translate(0, 1.08, 0.04), {...FOUNDRY_RED})
  put('brass', block(0.12, 0.08, 0.04, 0.01).translate(0, 1.08, 0.13), {...HAZARD_YELLOW})
}

function tealCrestedKid(s) {
  // Teal-crested alien kid in yellow mechanic jumpsuit with tool belt & silver wrench (F10-H10)
  const m = frameAt(3.02, 1.18, 0, 0.78, 0.88)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  for (const sx of [-0.11, 0.11]) {
    put('wood', block(0.14, 0.11, 0.22, 0.03).translate(sx, 0.06, 0.04), {...BENCH_WOOD})
    put('cloth', turned([[0.075, 0.1], [0.085, 0.48]], 8).translate(sx, 0, 0), {...HAZARD_YELLOW})
  }
  put('cloth', turned([[0.22, 0.44], [0.24, 0.88], [0.16, 1.06]], 12), {smooth: 45, ...HAZARD_YELLOW})
  put('cloth', turned([[0.25, 0.56], [0.25, 0.64]], 12), {...BENCH_WOOD}) // tool belt
  // Two arms reaching forward toward the little red robot with a silver wrench
  put('cloth', tube([[0.18, 0.92, 0.04], [0.36, 0.86, 0.26]], 0.055, {n: 8, straight: true}), {...HAZARD_YELLOW})
  put('cloth', tube([[-0.18, 0.92, 0.04], [-0.08, 0.84, 0.26]], 0.052, {n: 8, straight: true}), {...HAZARD_YELLOW})
  put('steel', block(0.05, 0.04, 0.24, 0.01).translate(0.4, 0.86, 0.36), {...STEEL_WORN})
  // Teal alien head with swept-back turquoise spikes & big expressive eyes with specular highlights
  const hm = m.clone().multiply(new T.Matrix4().makeTranslation(0, 1.24, 0.04))
  s.add('skin', ball(0.24, 3).scale(1.05, 0.96, 1.02).applyMatrix4(hm), {smooth: 60, ...SKIN_TEAL})
  for (let i = 0; i < 4; i++) {
    s.add('skin', turned([[0.08, 0], [0, 0.38]], 6).rotateX(-1.15 - i * 0.22).translate(0, 0.08 - i * 0.06, -0.2).applyMatrix4(hm), {smooth: 45, ...SKIN_TEAL})
  }
  for (const ex of [-0.09, 0.09]) {
    s.add('eye', ball(0.068, 2).translate(ex, 0.02, 0.2).applyMatrix4(hm), {...EYE_DARK})
    s.add('lamp', ball(0.022, 1).translate(ex + 0.02, 0.045, 0.255).applyMatrix4(hm), {...LAMP_WHITE})
  }
}

function purpleKid(s) {
  // Purple pointed-ear alien kid leaning over the hexagonal build table (G11-H12)
  const m = frameAt(3.42, 1.76, 0, -0.35, 0.86)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('cloth', turned([[0.22, 0.45], [0.24, 0.88], [0.16, 1.05]], 12), {smooth: 45, ...ENAMEL_NAVY})
  put('cloth', tube([[-0.18, 0.9, 0.06], [-0.14, 0.82, 0.28]], 0.05, {n: 8, straight: true}), {...SKIN_PURPLE})
  put('cloth', tube([[0.18, 0.9, 0.06], [0.14, 0.82, 0.28]], 0.05, {n: 8, straight: true}), {...SKIN_PURPLE})
  const hm = m.clone().multiply(new T.Matrix4().makeTranslation(0, 1.22, 0.04))
  s.add('skin', ball(0.24, 3).scale(1.08, 0.92, 0.98).applyMatrix4(hm), {smooth: 60, ...SKIN_PURPLE})
  for (const side of [-1, 1]) {
    s.add('skin', turned([[0.075, 0], [0, 0.34]], 6).rotateZ(side * -1.25).translate(side * 0.2, 0.05, 0).applyMatrix4(hm), {smooth: 45, ...SKIN_PURPLE})
    s.add('eye', ball(0.065, 2).translate(side * 0.09, 0.02, 0.2).applyMatrix4(hm), {...EYE_DARK})
    s.add('lamp', ball(0.02, 1).translate(side * 0.09 + 0.018, 0.045, 0.255).applyMatrix4(hm), {...LAMP_WHITE})
  }
}
