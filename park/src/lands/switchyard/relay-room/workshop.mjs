// Left workshop zone: departures board (ON TIME / BOARDING / A BIT LATE), 3 hanging spray booths, stepladder, barrel, luggage & foreground white hobby counter.
import {Set3, T, V, block, turned, tube, ball, PI} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BRASS, BRIGHT_GOLD, COUNTER_WHITE, ENAMEL_NAVY, LAMP_WARM, MAT_GREEN, NEON_CYAN, NEON_LIME, NEON_PINK, ROBOT_BLUE, ROBOT_ORANGE, ROBOT_PINK, ROBOT_PURPLE, ROBOT_RED, ROBOT_WHITE, ROBOT_YELLOW, SLATE_DARK, STEEL_WORN} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('workshop')
  departuresBoard(s)
  sprayBooths(s)
  ladderAndBarrel(s)
  foregroundCounter(s)
  return {group: s.finish()}
}

function departuresBoard(s) {
  // Departures status board on the left wall (d=4.8, r=-3.75, y=2.55) with ON TIME / ON TIME / BOARDING / A BIT LATE!
  const m = frameAt(4.8, -3.72, 2.55, 0.92, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  put('brass', block(2.25, 1.48, 0.14, 0.03), {smooth: 25, ...BRASS})
  put('enamel', block(2.1, 1.34, 0.18, 0.02), {...ENAMEL_NAVY})
  const rows = [
    ['ON TIME', 0.44, NEON_LIME],
    ['ON TIME', 0.14, NEON_LIME],
    ['BOARDING', -0.16, LAMP_WARM],
    ['A BIT LATE', -0.46, LAMP_WARM],
  ]
  for (const [txt, ry, look] of rows) {
    // Red row-number badge on left
    put('enamel', block(0.32, 0.22, 0.2, 0.015).translate(-0.78, ry, 0.02), {...ROBOT_RED})
    // Recessed dark status slot + crisp 3D lettering!
    put('enamel', block(1.42, 0.22, 0.2, 0.01).translate(0.18, ry, 0.02), {...SLATE_DARK})
    const {geo: word} = lettering(txt, 0.125, 0.02, {thick: 0.2, thin: 0.09, gap: 0.09})
    put('lamp', word.translate(0.18, ry - 0.06, 0.125), {...look})
  }
}

function sprayBooths(s) {
  // 3 hanging illuminated spray booths (pink, blue, pink) along the back-left wall!
  const specs = [
    [6.1, -3.55, ROBOT_PINK, LAMP_WARM],
    [6.95, -3.1, ROBOT_BLUE, NEON_CYAN],
    [7.75, -2.65, ROBOT_PINK, LAMP_WARM],
  ]
  for (const [d, r, hoodLook, glowLook] of specs) {
    const m = frameAt(d, r, 2.3, 0.65, 1)
    const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
    // Colored peaked hood & bright lit glass booth box
    put('enamel', block(0.76, 0.24, 0.56, 0.04).translate(0, 0.42, 0), {...hoodLook})
    put('steel', block(0.72, 0.68, 0.52, 0.03), {...SLATE_DARK})
    put('lamp', block(0.58, 0.54, 0.1, 0.02).translate(0, 0, 0.22), {...glowLook})
  }
}

function ladderAndBarrel(s) {
  // Orange stepladder & red/silver workshop barrel on the left floor + colorful luggage cases along the left wall!
  const lm = frameAt(5.55, -2.62, 0, 0.55, 1)
  const putL = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(lm), opt)
  for (const sx of [-0.24, 0.24]) {
    putL('enamel', tube([[sx, 0, 0.28], [sx * 0.85, 1.25, 0.02]], 0.032, {n: 6, straight: true}), {...ROBOT_ORANGE})
    putL('enamel', tube([[sx, 0, -0.28], [sx * 0.85, 1.25, -0.02]], 0.032, {n: 6, straight: true}), {...ROBOT_ORANGE})
  }
  for (let i = 0; i < 4; i++) {
    const y = 0.26 + i * 0.28
    putL('enamel', block(0.52 - i * 0.02, 0.04, 0.12, 0.008).translate(0, y, 0.24 - i * 0.055), {...ROBOT_ORANGE})
  }
  // Red-and-silver workshop barrel beside ladder
  const bp = spot(6.4, -2.45, 0)
  s.add('enamel', turned([[0.28, 0], [0.3, 0.42], [0.28, 0.88], [0, 0.9]], 14), {at: bp, smooth: 45, ...ROBOT_RED})
  s.add('steel', turned([[0.305, 0.15], [0.305, 0.2], [0.305, 0.72], [0.305, 0.78]], 14), {at: bp, smooth: 45, ...STEEL_WORN})
  // Solid wooden luggage bench & colorful luggage cases lined up under the departures board
  s.add('wood', block(1.85, 0.72, 0.55, 0.02).applyMatrix4(frameAt(4.65, -3.35, 0.36, 0.92, 1)), {...SLATE_DARK})
  for (const [d, r, look] of [[4.2, -3.4, ROBOT_BLUE], [4.65, -3.25, ROBOT_RED], [5.1, -3.1, ROBOT_PINK]]) {
    s.add('enamel', block(0.45, 0.42, 0.24, 0.04).applyMatrix4(frameAt(d, r, 0.92, 0.92, 1)), {...look})
  }
}

function foregroundCounter(s) {
  // White hobby workbench on the bottom-left edge (d=1.62, r=-1.38) with green cutting mat, pink sprue, craft knife, glue bottle, paintbrush jar & yellow mug!
  const m = frameAt(1.62, -1.38, -0.06, 0.55, 0.96)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Counter body & thick beveled white tabletop
  put('paintedWood', block(1.45, 0.92, 0.82, 0.03).translate(0, 0.46, 0), {...ROBOT_PURPLE})
  put('paintedWood', block(1.56, 0.08, 0.92, 0.025).translate(0, 0.96, 0), {...COUNTER_WHITE})
  // Green cutting mat
  put('enamel', block(0.76, 0.015, 0.52, 0.004).translate(0.18, 1.008, 0.08), {...MAT_GREEN})
  // Pink plastic model-kit sprue frame lying on the green cutting mat!
  for (const sz of [-0.14, 0.14]) put('enamel', tube([[-0.08, 1.028, sz + 0.08], [0.38, 1.028, sz + 0.08]], 0.012, {n: 6, straight: true}), {...ROBOT_PINK})
  for (const sx of [-0.08, 0.08, 0.24, 0.38]) put('enamel', tube([[sx, 1.028, -0.06], [sx, 1.028, 0.22]], 0.01, {n: 6, straight: true}), {...ROBOT_PINK})
  // Brass hobby craft knife
  put('brass', tube([[0.12, 1.03, 0.24], [0.48, 1.03, 0.18]], 0.018, {n: 8, straight: true}), {...BRIGHT_GOLD})
  // White glue bottle with red cap
  put('ceramic', turned([[0.055, 0], [0.055, 0.14], [0.02, 0.2], [0, 0.23]], 10).translate(-0.28, 1.0, 0.12), {...ROBOT_WHITE})
  put('enamel', turned([[0.024, 0.18], [0.014, 0.24], [0, 0.26]], 8).translate(-0.28, 1.0, 0.12), {...ROBOT_RED})
  // Yellow coffee mug
  put('ceramic', turned([[0.075, 0], [0.08, 0.16], [0.07, 0.165]], 12).translate(-0.04, 1.0, -0.18), {smooth: 45, ...ROBOT_YELLOW})
  // Glass jar with paintbrushes
  put('glass', turned([[0.078, 0], [0.078, 0.19], [0.068, 0.21]], 12).translate(-0.26, 1.0, -0.16), {a: '#d8f0f8', b: '#78a8bc', c: '#ffffff', k: [0.3, 0, 0, 0]})
  for (const [dx, rz] of [[-0.02, 0.18], [0.02, -0.15]]) put('wood', tube([[-0.26 + dx, 1.05, -0.16], [-0.26 + dx * 3, 1.36, -0.16]], 0.012, {n: 6, straight: true}), {...BRASS})
}
