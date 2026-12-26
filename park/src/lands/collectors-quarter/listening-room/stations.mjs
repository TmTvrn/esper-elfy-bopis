// Mid-background ECHO MIX console with yellow DJ, Echo Drums station, alien faceted pink acoustic-fan speaker, and concentric waveform resonator dial.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {gem} from '../../../style/pbr/parts.mjs'
import {BRASS, BRIGHT_GOLD, CABINET_CREAM, CRYSTAL_TEAL, ENAMEL_NAVY, EYE_DARK, EYE_WHITE, LAMP_WARM, SHELL_PINK, SPEAKER_DARK, STONE_CREAM, WOOD_SHELF} from './looks.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('stations')
  echoMixStation(s)
  echoDrumsStation(s)
  pinkAcousticFanSpeaker(s)
  waveformResonatorDial(s)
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

function pinkAcousticFanSpeaker(s) {
  // Alien faceted geometric pink acoustic-fan speaker floating above the Echo Mix station at [2.75, 2.75, -8.15]
  const pos = [2.75, 2.75, -8.15]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.22, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Five angular faceted diamond-blade acoustic baffles arranged in a crisp geometric fan
  for (let i = -2; i <= 2; i++) {
    const a = i * 0.42
    const len = 0.88 - Math.abs(i) * 0.08
    put('ceramic', gem(0.28, len, 0.26, 4, 0.16).scale(1.0, 1.0, 0.36).rotateZ(-a).translate(sin(a) * 0.62, cos(a) * 0.38 - 0.12, -0.14), {...SHELL_PINK})
  }
  // Hexagonal faceted rose-ceramic speaker housing
  put('ceramic', turned([[0.82, -0.22], [0.92, 0.04], [0.76, 0.24], [0, 0.26]], 6).rotateX(PI / 2).scale(1.18, 0.82, 1), {...SHELL_PINK})
  // Octagonal brass acoustic bezel & faceted sapphire resonance crystal (no shell ribs or pearl)
  put('brass', ring(0.50, 0.06, {n: 8, m: 6}).scale(1.26, 0.84, 1).translate(0, -0.02, 0.28), {...BRIGHT_GOLD})
  put('lamp', gem(0.46, 0.46, 0.46, 6).scale(1.18, 0.78, 0.34).translate(0, -0.02, 0.30), {a: '#3878ff', b: '#162888', c: '#a8f0ff', k: [1.5, 0, 0, 0]})
}

function waveformResonatorDial(s) {
  // Alien concentric brass & cyan waveform echo-ring dial hanging left of the acoustic-fan speaker at [1.48, 2.45, -7.55]
  const pos = [1.48, 2.45, -7.55]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.1, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Turned brass-wood resonator drum + outer gold bezel
  put('brass', turned([[0.38, -0.22], [0.43, 0], [0.36, 0.22], [0, 0.26]], 12).rotateX(PI / 2), {smooth: 45, ...WOOD_SHELF})
  put('brass', ring(0.42, 0.038, {n: 16, m: 6}).translate(0, 0, 0.22), {smooth: 45, ...BRIGHT_GOLD})
  // Concentric glowing cyan waveform echo rings (non-Earth acoustic emblem, zero paired eyes)
  put('lamp', ring(0.28, 0.024, {n: 16, m: 6}).translate(0, 0, 0.25), {...CRYSTAL_TEAL})
  put('lamp', ring(0.14, 0.022, {n: 12, m: 6}).translate(0, 0, 0.26), {...CRYSTAL_TEAL})
  // Central vertical brass tuning-fork bar & glowing core node
  put('brass', block(0.045, 0.56, 0.04, 0.008).translate(0, 0, 0.25), {...BRIGHT_GOLD})
  put('lamp', gem(0.06, 0.075, 0.075, 6).translate(0, 0, 0.28), {...LAMP_WARM})
  // Angular tuning-fork prong finial at top
  put('brass', block(0.036, 0.22, 0.036, 0.006).translate(-0.08, 0.44, 0), {...BRIGHT_GOLD})
  put('brass', block(0.036, 0.22, 0.036, 0.006).translate(0.08, 0.44, 0), {...BRIGHT_GOLD})
  put('brass', block(0.20, 0.04, 0.04, 0.008).translate(0, 0.34, 0), {...BRIGHT_GOLD})
}
