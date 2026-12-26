// Foreground-right RIFT bass speaker cabinet with lime neon stripe, pink headphone alien, sleeping striped alien puff-critter, and ticket glass case.
import {Set3, T, V, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BRASS, BRIGHT_GOLD, CABINET_CREAM, ENAMEL_NAVY, EYE_DARK, EYE_WHITE, FELT_PURPLE, LAMP_WARM, NEON_LIME, SHELL_PINK, SPEAKER_DARK, WOOD_SHELF} from './looks.mjs'

export const ready = true

export function build() {
  const s = new Set3('rift')
  riftCabinet(s)
  pinkHeadphoneCritter(s)
  sleepingAlienCritter(s)
  ticketCase(s)
  return {group: s.finish()}
}

function riftCabinet(s) {
  // Large weathered cream-and-steel RIFT speaker tower on the foreground right at [2.86, 0, -2.28]
  const pos = [2.86, 0, -2.28]
  const yaw = -0.92
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Main chunky beveled cabinet body
  put('paintedWood', block(1.22, 2.02, 1.05, 0.05).translate(0, 1.01, 0), {smooth: 30, ...CABINET_CREAM})
  for (const sx of [-0.58, 0.58]) {
    put('brass', block(0.08, 2.04, 0.08, 0.015).translate(sx, 1.01, 0.5), {...BRASS})
  }
  put('lamp', tube([[0.56, 1.98, 0.54], [0.56, 1.48, 0.54], [0.46, 1.25, 0.54], [0.46, 0.35, 0.54]], 0.042, {n: 8}), {smooth: 45, ...NEON_LIME})

  put('brass', block(0.84, 0.44, 0.06, 0.015).translate(-0.04, 1.56, 0.52), {...BRIGHT_GOLD})
  put('enamel', block(0.76, 0.36, 0.07, 0.01).translate(-0.04, 1.56, 0.525), {...ENAMEL_NAVY})
  const {geo: word} = lettering('RIFT', 0.22, 0.032, {thick: 0.22, thin: 0.1, gap: 0.1, lean: 0.14})
  put('lamp', word.translate(-0.04, 1.45, 0.56), {...NEON_LIME})

  for (const [sx, sy, r] of [[-0.12, 0.62, 0.38], [0.48, 0.78, 0.34]]) {
    put('enamel', turned([[r, 0], [r, 0.16], [r * 0.82, 0.2], [0, 0.08]], 20).rotateX(PI / 2).translate(sx, sy, 0.46), {smooth: 45, ...SPEAKER_DARK})
    put('lamp', ring(r * 0.84, 0.022, {n: 22, m: 6}).translate(sx, sy, 0.62), {...NEON_LIME})
    put('enamel', ball(r * 0.28, 2).scale(1, 1, 0.45).translate(sx, sy, 0.54), {smooth: 50, ...SPEAKER_DARK})
  }
}

function pinkHeadphoneCritter(s) {
  // Cute round pink alien creature wearing glossy headphones sitting right in front of the RIFT speaker!
  const pos = [2.35, 0.72, -1.62]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.78, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  put('skin', ball(0.18, 3).scale(1.12, 0.92, 0.96), {smooth: 60, ...SHELL_PINK})
  for (const side of [-1, 1]) {
    put('eye', ball(0.042, 2).translate(side * 0.075, 0.03, 0.155), {smooth: 55, ...EYE_DARK})
    put('enamel', turned([[0.068, 0], [0.068, 0.035], [0.048, 0.05], [0, 0.055]], 12).rotateZ(side * -PI / 2).translate(side * 0.19, 0.02, 0), {smooth: 45, ...ENAMEL_NAVY})
  }
  put('brass', ring(0.21, 0.018, {n: 18, m: 6, arc: PI}).translate(0, 0.02, 0), {smooth: 45, ...BRIGHT_GOLD})
  put('skin', tube([[0, 0.16, 0], [0.04, 0.28, 0.04], [0.1, 0.34, 0.02]], 0.014, {n: 6}), {smooth: 45, ...SHELL_PINK})
}

function sleepingAlienCritter(s) {
  // Cozy striped violet-and-cream sleeping alien puff-critter curled up atop the RIFT cabinet (non-Earth alien with antenna buds & tufted frills)
  const pos = [2.78, 2.08, -2.14]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.82, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  put('velvet', ball(0.24, 3).scale(1.38, 0.68, 0.96).translate(0.06, 0.14, 0), {smooth: 60, a: '#9c78c8', b: '#4a2c78', c: '#d8beff'})
  for (const sx of [-0.08, 0.12, 0.28]) {
    put('velvet', ring(0.18, 0.042, {n: 16, m: 6}).rotateY(PI / 2).scale(1, 0.72, 0.96).translate(sx, 0.15, 0), {smooth: 50, a: '#f0d8a8', b: '#9a7846', c: '#fff8e2'})
  }
  put('velvet', ball(0.18, 3).scale(1.08, 0.9, 0.98).translate(-0.22, 0.18, 0.06), {smooth: 60, a: '#e8d0b2', b: '#8e7054', c: '#fff4e0'})
  for (const side of [-1, 1]) {
    put('velvet', turned([[0.055, 0], [0.032, 0.11], [0, 0.14]], 8).rotateZ(side * 0.32).translate(-0.22 + side * 0.11, 0.3, 0.04), {smooth: 45, ...FELT_PURPLE})
    put('enamel', tube([[-0.22 + side * 0.04, 0.18, 0.22], [-0.22 + side * 0.08, 0.165, 0.23], [-0.22 + side * 0.12, 0.18, 0.22]], 0.008, {n: 4}), {...ENAMEL_NAVY})
  }
  put('velvet', tube([[0.32, 0.12, 0.06], [0.36, 0.14, 0.26], [0.16, 0.12, 0.32]], 0.072, {n: 8}), {smooth: 50, a: '#9c78c8', b: '#4a2c78', c: '#d8beff'})
}

function ticketCase(s) {
  // Lower foreground-right brass-framed glass display case holding vintage concert tickets!
  const pos = [2.25, 0, -1.48]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.92, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  put('wood', block(0.88, 0.56, 0.58, 0.03).translate(0, 0.28, 0), {...WOOD_SHELF})
  put('brass', block(0.92, 0.06, 0.62, 0.015).translate(0, 0.57, 0), {...BRIGHT_GOLD})
  // Vintage cream concert tickets visible beneath the glass plate
  for (const [tx, tz, ang] of [[-0.18, 0.04, 0.18], [0.14, -0.05, -0.22], [0.02, 0.14, 0.06]]) {
    put('paper', block(0.24, 0.01, 0.13, 0.002).rotateY(ang).translate(tx, 0.605, tz), {a: '#f4dec0', b: '#a88454', c: '#fff8e8'})
  }
  put('glass', block(0.84, 0.025, 0.54, 0.005).translate(0, 0.62, 0), {a: '#e2f4f8', b: '#78b4c4', c: '#ffffff', k: [0.22, 0, 0, 0]})
}
