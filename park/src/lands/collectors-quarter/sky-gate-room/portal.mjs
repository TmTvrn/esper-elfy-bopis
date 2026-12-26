// Hero Sky Gate portal: green flower-shaped columns with flame-in-glass niches & leaf capitals, SKY GATE & THE SPRING signs, soaring golden Wonder Wheel with stained-glass hub & cabins, curved golden lamp ribs, and alien star-vane roof spinner.
import {Set3, T, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BLOSSOM_PINK, BRASS_GOLD, BULB_CYAN, COAT_ORANGE, COAT_YELLOW, GREEN_DARK, GREEN_ENAMEL, JEWEL_PINK, LAMP_BRIGHT, LAMP_WARM, LEAF_VINE, PLUM_ENAMEL, SKIN_PURPLE} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('portal')
  const pm = frameAt(6.6, 0.12, 0, -0.34, 1) // angled grandly across the terrace just like target!
  gateColumnsAndArch(s, pm)
  goldenWheel(s, pm)
  curvedLampRibs(s)
  cometSpinnerVane(s)
  return {group: s.finish()}
}

function gateColumnsAndArch(s, pm) {
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(pm), opt)

  // Two grand green flower-shaped columns with glowing flame-in-glass niches, leaf capitals & plum finial domes!
  for (const sx of [-2.45, 2.45]) {
    // Flared brass-trimmed base plinth
    put('enamel', turned([[0.68, 0], [0.64, 0.28], [0.54, 0.56], [0.48, 0.72]], 10).translate(sx, 0, 0), {smooth: 25, ...GREEN_ENAMEL})
    put('brass', ring(0.62, 0.055, {n: 12, m: 6}).rotateX(PI / 2).translate(sx, 0.3, 0), {...BRASS_GOLD})
    put('brass', ring(0.5, 0.05, {n: 12, m: 6}).rotateX(PI / 2).translate(sx, 0.72, 0), {...BRASS_GOLD})
    // Fluted green shaft
    put('enamel', turned([[0.46, 0.72], [0.44, 2.38]], 10).translate(sx, 0, 0), {smooth: 20, ...GREEN_ENAMEL})
    // 5 glowing gold flame-in-glass lancet niches around the column shaft!
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU
      put('lamp', block(0.18, 1.05, 0.08, 0.02).rotateY(a).translate(sx + sin(a) * 0.44, 1.56, cos(a) * 0.44), {...LAMP_WARM})
    }
    // Sculpted blooming green leaf capital flaring outward at y = 2.4..3.15!
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU
      put('enamel', block(0.28, 0.74, 0.14, 0.04).rotateX(-0.34).rotateY(a).translate(sx + sin(a) * 0.5, 2.74, cos(a) * 0.5), {smooth: 35, ...GREEN_ENAMEL})
    }
    put('brass', ring(0.66, 0.06, {n: 12, m: 6}).rotateX(PI / 2).translate(sx, 3.12, 0), {...BRASS_GOLD})

    // Plum-violet upper pier with brass diamond boss & glowing onion-dome finial lantern!
    put('enamel', block(0.95, 0.96, 0.95, 0.06).translate(sx, 3.62, 0), {...PLUM_ENAMEL})
    put('brass', block(0.32, 0.32, 0.12, 0.03).rotateZ(PI / 4).translate(sx, 3.62, 0.48), {...BRASS_GOLD})
    put('lamp', turned([[0.12, 0], [0.42, 0.25], [0.36, 0.58], [0.14, 0.95], [0, 1.2]], 10).translate(sx, 4.1, 0), {...LAMP_WARM})
    put('brass', ring(0.42, 0.045, {n: 10, m: 5}).rotateX(PI / 2).translate(sx, 4.18, 0), {...BRASS_GOLD})
  }

  // Ornate plum-and-brass lintel beam spanning across the Sky Gate portal
  put('enamel', block(5.1, 0.95, 0.65, 0.06).translate(0, 3.58, 0), {...PLUM_ENAMEL})
  put('brass', block(5.2, 0.12, 0.74, 0.03).translate(0, 4.06, 0), {...BRASS_GOLD})
  put('brass', block(5.2, 0.12, 0.74, 0.03).translate(0, 3.1, 0), {...BRASS_GOLD})

  // Hero "SKY GATE" sign: dark green enamel crest, gold scroll frame, pink jewels at both ends, crisp gold letters!
  put('brass', block(3.55, 1.06, 0.16, 0.05).translate(0, 3.62, 0.36), {...BRASS_GOLD})
  put('enamel', block(3.32, 0.84, 0.2, 0.04).translate(0, 3.62, 0.37), {...GREEN_DARK})
  for (const jx of [-1.62, 1.62]) {
    put('lamp', ball(0.14, 2).scale(0.85, 1.35, 0.6).translate(jx, 3.62, 0.48), {...JEWEL_PINK})
  }
  const {geo: skyWord} = lettering('SKY GATE', 0.38, 0.06, {thick: 0.2, thin: 0.1, gap: 0.08})
  put('lamp', skyWord.translate(0, 3.44, 0.5), {...BRASS_GOLD, k: [1.3, 0, 0, 0]})

  // Festive string of colorful glowing fairy bulbs hanging under the Sky Gate arch!
  const bulbCols = [LAMP_WARM, BULB_CYAN, JEWEL_PINK]
  for (let i = 0; i < 11; i++) {
    const bx = -1.9 + i * 0.38
    const sag = Math.sin((i / 10) * PI) * 0.14
    put('lamp', ball(0.085, 1).translate(bx, 3.0 - sag, 0.32), {...bulbCols[i % 3]})
  }

  // Small direction board hanging on the right side of the arch: "THE SPRING" (exact prompt lettering!)
  put('brass', block(1.56, 0.42, 0.1, 0.02).translate(1.38, 2.52, 0.28), {...BRASS_GOLD})
  put('enamel', block(1.44, 0.32, 0.12, 0.015).translate(1.38, 2.52, 0.29), {...GREEN_DARK})
  const {geo: springWord} = lettering('THE SPRING', 0.115, 0.025, {thick: 0.18, thin: 0.09, gap: 0.07})
  put('lamp', springWord.translate(1.38, 2.46, 0.36), {...LAMP_WARM})
}

function goldenWheel(s, pm) {
  // Soaring giant golden Wonder Wheel rising behind & above the SKY GATE sign (A5-C8)!
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(pm), opt)
  const cy = 5.45, cz = -0.35, R = 2.45

  // Riveted golden outer & inner structural rings studded with warm bulbs!
  put('brass', ring(R, 0.16, {n: 28, m: 8}).translate(0, cy, cz), {smooth: 40, ...BRASS_GOLD})
  put('brass', ring(R - 0.32, 0.08, {n: 24, m: 6}).translate(0, cy, cz), {smooth: 35, ...BRASS_GOLD})
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU
    put('lamp', ball(0.065, 1).translate(cos(a) * R, cy + sin(a) * R, cz + 0.15), {...LAMP_BRIGHT})
  }
  // 5 ornate dark-green & gold leaf-fin petals radiating from the upper-left rim!
  for (let i = 0; i < 5; i++) {
    const a = 1.9 + i * 0.34
    put('enamel', block(0.95, 0.38, 0.12, 0.03).rotateZ(a).translate(cos(a) * (R + 0.56), cy + sin(a) * (R + 0.56), cz), {...GREEN_ENAMEL})
    put('brass', block(0.86, 0.1, 0.15, 0.02).rotateZ(a).translate(cos(a) * (R + 0.52), cy + sin(a) * (R + 0.52), cz), {...BRASS_GOLD})
  }
  // 12 slender golden spokes radiating from the stained-glass hub
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU
    put('brass', block(R * 2 - 0.2, 0.055, 0.055, 0.01).rotateZ(a).translate(0, cy, cz), {...BRASS_GOLD})
  }
  // Glowing stained-glass rainbow rosette hub at the center of the wheel!
  put('brass', ring(1.02, 0.08, {n: 18, m: 6}).translate(0, cy, cz + 0.05), {...BRASS_GOLD})
  const glassCols = [BULB_CYAN, SKIN_PURPLE, JEWEL_PINK, COAT_ORANGE, COAT_YELLOW]
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU
    put('lamp', block(0.55, 0.24, 0.08, 0.02).rotateZ(a).translate(cos(a) * 0.62, cy + sin(a) * 0.62, cz + 0.03), {...glassCols[i % glassCols.length]})
  }
  put('lamp', ball(0.36, 2).scale(1, 1, 0.55).translate(0, cy, cz + 0.08), {...LAMP_BRIGHT})

  // 4 hanging round brass cabins swaying around the wheel!
  for (const a of [0.38, 1.35, 2.35, 3.0]) {
    const cx = cos(a) * (R - 0.42), gy = cy + sin(a) * (R - 0.42)
    put('brass', block(0.05, 0.34, 0.05, 0.01).translate(cx, gy - 0.14, cz + 0.04), {...BRASS_GOLD})
    put('brass', turned([[0.22, -0.58], [0.28, -0.44], [0.26, -0.26], [0, -0.2]], 10).translate(cx, gy, cz + 0.04), {...BRASS_GOLD})
    put('lamp', ball(0.18, 1).translate(cx, gy - 0.38, cz + 0.04), {...LAMP_WARM})
  }
}

function curvedLampRibs(s) {
  // Dramatic sweeping golden brass ribs arching up & right from the right portal pier, carrying huge glowing frosted globe lamps!
  const root = spot(5.6, 2.15, 3.75)
  const ribs = [
    [root, spot(4.8, 3.4, 5.15), spot(3.6, 4.9, 6.2)],
    [root, spot(4.4, 3.8, 4.65), spot(2.9, 5.4, 5.4)],
    [root, spot(4.0, 4.1, 4.25), spot(2.3, 5.7, 4.7)],
  ]
  for (const pts of ribs) {
    s.add('brass', tube(pts, 0.095, {n: 8}), {smooth: 35, ...BRASS_GOLD})
  }
  // Huge warm glowing frosted globe lamp hanging right in the upper-right foreground (C11)!
  const g1 = spot(3.0, 2.65, 3.35)
  s.add('brass', block(0.08, 0.48, 0.08, 0.02).applyMatrix4(frameAt(3.0, 2.65, 3.78, 0, 1)), {...BRASS_GOLD})
  s.add('lamp', ball(0.46, 2).scale(1.05, 0.92, 1.05), {at: g1, ...LAMP_WARM})
  s.add('brass', ring(0.32, 0.05, {n: 12, m: 5}).rotateX(PI / 2).applyMatrix4(frameAt(3.0, 2.65, 3.74, 0, 1)), {...BRASS_GOLD})
  s.add('brass', ring(0.24, 0.045, {n: 12, m: 5}).rotateX(PI / 2).applyMatrix4(frameAt(3.0, 2.65, 2.94, 0, 1)), {...BRASS_GOLD})

  // Upper-middle glowing pink-white globe lamp perched on the soaring rib (B8)!
  s.add('lamp', ball(0.34, 2), {at: spot(5.2, 1.45, 5.95), ...LAMP_BRIGHT})
  s.add('brass', tube([spot(5.6, 2.15, 3.75), spot(5.2, 1.45, 5.65)], 0.075, {n: 6}), {...BRASS_GOLD})

  // Left-side curved golden ribs arching over the left green shop fronts + hanging globe lamp (D2-E4)!
  const lRoot = spot(7.4, -2.05, 3.55)
  for (const [dy, dr] of [[0.55, -2.2], [0.25, -2.5]]) {
    s.add('brass', tube([lRoot, spot(6.8, -3.4, 3.85 + dy), spot(6.2, -4.6 + dr * 0.2, 3.45 + dy * 0.6)], 0.065, {n: 7}), {...BRASS_GOLD})
  }
  s.add('lamp', ball(0.28, 2), {at: spot(6.2, -2.65, 3.32), ...LAMP_WARM})

  // Cascading pink blossom vines draping along the right golden ribs & balcony!
  for (let i = 0; i < 8; i++) {
    const t = i / 7
    const bp = spot(5.2 - t * 2.4, 2.3 + t * 2.1, 4.1 + sin(t * PI) * 0.7)
    s.add('cloth', ball(0.22, 1), {at: bp, ...LEAF_VINE})
    s.add('cloth', ball(0.16, 1), {at: [bp[0], bp[1] - 0.14, bp[2]], ...BLOSSOM_PINK})
  }
}

function cometSpinnerVane(s) {
  // Alien roof spinner: faceted crystal comet & brass star-vane perched high on the right dome turret (A10)!
  const m = frameAt(6.6, 3.7, 5.75, -0.25, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Green cupola dome base + brass mast + cross-arm
  put('enamel', turned([[0.65, -0.8], [0.58, -0.35], [0.25, 0], [0, 0.08]], 10), {smooth: 35, ...GREEN_ENAMEL})
  put('brass', turned([[0.045, 0], [0.035, 1.05]], 8), {...BRASS_GOLD})
  put('brass', block(0.88, 0.055, 0.055, 0.01).translate(0, 0.56, 0), {...BRASS_GOLD})
  // Faceted crystal comet core + glowing cyan heart + tilted brass orbital ring + 3 star-vane fins
  put('brass', ball(0.22, 0).scale(1.15, 1.15, 0.72).translate(0, 1.08, 0), {...BRASS_GOLD})
  put('lamp', ball(0.11, 0).translate(0, 1.08, 0.12), {...BULB_CYAN})
  put('brass', ring(0.34, 0.032, {n: 12, m: 4}).rotateX(0.55).rotateY(0.35).translate(0, 1.08, 0), {...BRASS_GOLD})
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * TAU + 0.3
    put('brass', block(0.32, 0.06, 0.04, 0.01).rotateZ(a).translate(cos(a) * 0.28, 1.08 + sin(a) * 0.28, 0), {...BRASS_GOLD})
  }
}
