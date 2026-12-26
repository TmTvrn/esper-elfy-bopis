// Mid-background ECHO MIX console with yellow DJ, Echo Drums station, pink shell-like speaker with blue jewel, and owl-like round clock face.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BRASS, BRIGHT_GOLD, CABINET_CREAM, CRYSTAL_TEAL, ENAMEL_NAVY, EYE_DARK, EYE_WHITE, LAMP_WARM, SHELL_PINK, SPEAKER_DARK, STONE_CREAM, WOOD_SHELF} from './looks.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('stations')
  echoMixStation(s)
  echoDrumsStation(s)
  pinkShellSpeaker(s)
  owlClockFace(s)
  return {group: s.finish()}
}

function echoMixStation(s) {
  // ECHO MIX DJ console at [2.15, 0, -7.45] with overhead brass gantry, ECHO MIX sign, headphones & yellow alien DJ!
  const pos = [2.15, 0, -7.45]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.18, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Cream & brass cabinet body
  put('ceramic', block(1.65, 0.96, 0.85, 0.04).translate(0, 0.48, 0), {smooth: 35, ...CABINET_CREAM})
  put('brass', block(1.72, 0.08, 0.92, 0.02).translate(0, 0.96, 0), {...BRIGHT_GOLD})
  put('brass', block(1.72, 0.1, 0.92, 0.02).translate(0, 0.05, 0), {...BRASS})
  // Front navy waveform screen panel
  put('enamel', block(1.15, 0.42, 0.06, 0.015).translate(0, 0.5, 0.42), {...ENAMEL_NAVY})
  for (let i = -5; i <= 5; i++) {
    const h = 0.08 + 0.18 * Math.abs(sin(i * 1.3 + 0.4))
    put('lamp', block(0.045, h, 0.03, 0.005).translate(i * 0.085, 0.5, 0.455), {...LAMP_WARM})
  }
  // Turntables & faders on console top
  for (const dx of [-0.42, 0.42]) {
    put('enamel', turned([[0.22, 0], [0.22, 0.04], [0, 0.045]], 16).translate(dx, 1.0, 0.05), {smooth: 45, ...SPEAKER_DARK})
  }
  // Overhead brass gantry frame & "ECHO MIX" sign
  for (const sx of [-0.76, 0.76]) {
    put('brass', tube([[sx, 0.98, 0.25], [sx, 2.02, 0.25]], 0.036, {n: 8, straight: true}), {smooth: 45, ...BRIGHT_GOLD})
  }
  put('brass', block(1.68, 0.46, 0.1, 0.02).translate(0, 1.98, 0.25), {...BRIGHT_GOLD})
  put('enamel', block(1.56, 0.36, 0.12, 0.015).translate(0, 1.98, 0.25), {...ENAMEL_NAVY})
  const {geo: word} = lettering('ECHO MIX', 0.17, 0.025, {thick: 0.2, thin: 0.09, gap: 0.1})
  put('lamp', word.translate(0, 1.89, 0.31), {...LAMP_WARM})

  // Cute yellow alien DJ behind the ECHO MIX decks!
  put('skin', ball(0.24, 2).translate(0.32, 1.32, -0.18), {smooth: 55, a: '#f4c032', b: '#a86a10', c: '#fff098'})
  for (const side of [-1, 1]) {
    put('eye', ball(0.05, 1).translate(0.32 + side * 0.09, 1.35, 0.03), {...EYE_DARK})
    put('skin', tube([[0.32 + side * 0.08, 1.52, -0.18], [0.32 + side * 0.14, 1.66, -0.18]], 0.018, {n: 5}), {a: '#f4c032', b: '#a86a10', c: '#fff098'})
  }
}

function echoDrumsStation(s) {
  // Matching Echo Drums console right beside ECHO MIX at [3.65, 0, -7.85]
  const pos = [3.65, 0, -7.85]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.32, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  put('ceramic', block(1.15, 0.88, 0.78, 0.04).translate(0, 0.44, 0), {smooth: 35, ...CABINET_CREAM})
  put('brass', block(1.22, 0.07, 0.84, 0.02).translate(0, 0.88, 0), {...BRIGHT_GOLD})
  for (const [cx, cy, cz, r] of [[-0.38, 1.35, 0, 0.26], [0.05, 1.52, -0.1, 0.3], [0.42, 1.32, 0.05, 0.24]]) {
    put('brass', tube([[cx, 0.9, cz], [cx, cy, cz]], 0.018, {n: 6, straight: true}), {...BRASS})
    put('brass', turned([[r, 0], [r * 0.4, 0.04], [0, 0.055]], 14).translate(cx, cy, cz), {smooth: 45, ...BRIGHT_GOLD})
  }
}

function pinkShellSpeaker(s) {
  // Large scalloped pink shell-like speaker sculpture floating above the Echo Mix station at [2.75, 2.75, -8.15]
  const pos = [2.75, 2.75, -8.15]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.22, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  for (let i = -3; i <= 3; i++) {
    const a = i * 0.34
    put('ceramic', ball(0.46, 2).scale(0.85, 1.35, 0.55).rotateZ(-a).translate(sin(a) * 0.75, cos(a) * 0.28 - 0.1, -0.12), {smooth: 55, ...SHELL_PINK})
  }
  put('ceramic', ball(0.75, 2).scale(1.45, 0.85, 0.55), {smooth: 55, ...SHELL_PINK})
  put('brass', ring(0.48, 0.065, {n: 24, m: 8}).scale(1.38, 0.88, 1).translate(0, -0.02, 0.32), {smooth: 45, ...BRIGHT_GOLD})
  put('lamp', ball(0.42, 2).scale(1.32, 0.82, 0.32).translate(0, -0.02, 0.32), {a: '#3878ff', b: '#162888', c: '#a8f0ff', k: [1.5, 0, 0, 0]})
}

function owlClockFace(s) {
  // Whimsical owl-like round clock/metronome hanging left of the pink shell speaker at [1.48, 2.45, -7.55]
  const pos = [1.48, 2.45, -7.55]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.1, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  put('brass', turned([[0.38, -0.24], [0.42, 0], [0.36, 0.24], [0, 0.3]], 16).rotateX(PI / 2), {smooth: 45, ...WOOD_SHELF})
  put('brass', ring(0.42, 0.04, {n: 20, m: 6}).translate(0, 0, 0.22), {smooth: 45, ...BRIGHT_GOLD})
  // Two big glowing cyan owl-clock eyes!
  for (const side of [-1, 1]) {
    put('lamp', ring(0.11, 0.028, {n: 16, m: 6}).translate(side * 0.16, 0.06, 0.26), {...CRYSTAL_TEAL})
    put('eye', ball(0.06, 1).translate(side * 0.16, 0.06, 0.26), {...EYE_DARK})
  }
  // Cute brass crown cap
  put('brass', turned([[0.28, 0], [0.22, 0.12], [0.1, 0.18], [0, 0.2]], 12).translate(0, 0.38, 0), {smooth: 45, ...BRIGHT_GOLD})
}
