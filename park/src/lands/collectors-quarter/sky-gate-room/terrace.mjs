// Wet pale terrace tile floor with brass joints, rain puddles, pink blossom petals, children's chalk drawings, left balustrade, and far-left violet stratified mountain with waterfall & cable car.
import {Set3, T, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {sheet} from '../../../style/pbr/parts.mjs'
import {BLOSSOM_PINK, BRASS_GOLD, BULB_CYAN, COAT_YELLOW, CREAM_CLOTH, LAMP_WARM, LEAF_VINE, MTN_STRATA, MTN_VIOLET, STONE_TRIM, TILE_WET, WATERFALL} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('terrace')
  wetTerraceFloor(s)
  chalkAndPetals(s)
  leftBalustrade(s)
  violetMountain(s)
  return {group: s.finish()}
}

function wetTerraceFloor(s) {
  // Polished pale limestone terrace tiles catching the late-afternoon blue sky & warm lamps (double-sided!)
  s.add('stone', sheet((u, v) => spot(-1.5 + v * 20, -9 + u * 18, 0), 16, 16), {side: 'both', smooth: 20, ...TILE_WET})
  // Brass tile-joint inlay grid & corner brass rosettes across the foreground terrace!
  for (let i = 0; i < 8; i++) {
    const d = 1.6 + i * 1.45
    s.add('brass', block(11, 0.012, 0.035, 0.004).applyMatrix4(frameAt(d, 0.2, 0.006, 0, 1)), {...BRASS_GOLD})
  }
  for (let j = -3; j <= 3; j++) {
    const r = j * 1.45
    s.add('brass', block(0.035, 0.012, 12, 0.004).applyMatrix4(frameAt(6.8, r, 0.006, 0, 1)), {...BRASS_GOLD})
  }
  // Brass intersection diamonds on the foreground tiles
  for (let i = 0; i < 4; i++) {
    for (let j = -2; j <= 2; j++) {
      s.add('brass', block(0.14, 0.014, 0.14, 0.004).rotateY(PI / 4).applyMatrix4(frameAt(1.6 + i * 1.45, j * 1.45, 0.007, 0, 1)), {...BRASS_GOLD})
    }
  }
}

function chalkAndPetals(s) {
  // Alien children's chalk drawings (ringed planet + geometric star-spark comet) on the foreground wet tiles!
  const m = frameAt(2.85, -0.55, 0.012, 0.12, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Ringed alien planet doodle
  put('lamp', ring(0.14, 0.02, {n: 12, m: 4}).rotateX(PI / 2).translate(-0.22, 0.005, 0.02), {...BLOSSOM_PINK, k: [0.55, 0, 0, 0]})
  put('lamp', ring(0.24, 0.014, {n: 14, m: 4}).scale(1.25, 0.55, 1).rotateX(PI / 2).rotateY(0.35).translate(-0.22, 0.006, 0.02), {...BULB_CYAN, k: [0.5, 0, 0, 0]})
  put('lamp', block(0.045, 0.008, 0.045, 0.002).rotateY(PI / 4).translate(-0.02, 0.005, -0.14), {...COAT_YELLOW, k: [0.55, 0, 0, 0]})
  // Geometric 4-point star-spark & spiral comet trail
  put('lamp', block(0.28, 0.008, 0.032, 0.002).rotateY(0.2).translate(0.26, 0.005, 0.06), {...COAT_YELLOW, k: [0.6, 0, 0, 0]})
  put('lamp', block(0.032, 0.008, 0.28, 0.002).rotateY(0.2).translate(0.26, 0.005, 0.06), {...COAT_YELLOW, k: [0.6, 0, 0, 0]})
  for (let i = 0; i < 4; i++) {
    const t = i / 3
    put('lamp', block(0.05 - t * 0.02, 0.008, 0.05 - t * 0.02, 0.002).rotateY(PI / 4 + i * 0.4).translate(0.42 + t * 0.22, 0.004, -0.04 - t * 0.14), {...BULB_CYAN, k: [0.5, 0, 0, 0]})
  }
  // Scattered fallen pink blossom petals across the wet tiles
  const petals = [
    [2.4, -0.9], [2.7, -0.2], [3.1, 0.3], [3.5, -0.7], [3.9, 0.6],
    [4.4, 0.1], [4.8, 0.9], [2.9, 0.8], [3.6, 1.3], [5.2, -0.4],
  ]
  for (const [d, r] of petals) {
    s.add('cloth', ball(0.06, 1).scale(1.3, 0.18, 0.8).applyMatrix4(frameAt(d, r, 0.014, d * 1.7, 1)), {...BLOSSOM_PINK})
  }
}

function leftBalustrade(s) {
  // Low stone terrace balustrade & blooming pink flower planter on the far left (F1-H1)
  const m = frameAt(4.8, -4.15, 0, 1.35, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('stone', block(4.4, 0.18, 0.38, 0.02).translate(0, 0.88, 0), {...STONE_TRIM})
  put('stone', block(4.4, 0.2, 0.36, 0.02).translate(0, 0.1, 0), {...STONE_TRIM})
  for (let i = -3; i <= 3; i++) {
    put('stone', turned([[0.1, 0.18], [0.14, 0.45], [0.09, 0.78]], 8).translate(i * 0.62, 0, 0), {...STONE_TRIM})
  }
  // Foreground-left stone planter brimming with pink blossoms (H1)
  const pm = frameAt(2.2, -2.35, 0, 0.3, 1)
  s.add('stone', turned([[0.28, 0], [0.34, 0.42], [0.38, 0.56], [0, 0.58]], 10).applyMatrix4(pm), {...STONE_TRIM})
  for (const [dx, dy, dz, look] of [
    [0, 0.68, 0, LEAF_VINE], [-0.16, 0.74, 0.08, BLOSSOM_PINK], [0.18, 0.72, -0.06, BLOSSOM_PINK],
    [0.02, 0.82, 0.12, BLOSSOM_PINK], [-0.12, 0.68, -0.14, LEAF_VINE],
  ]) {
    s.add('cloth', ball(0.16, 1).translate(dx, dy, dz).applyMatrix4(pm), {...look})
  }
}

function violetMountain(s) {
  // Towering far-left violet stratified mountain (A1-E3) with ochre strata bands, waterfall & distant cable car!
  const mm = frameAt(24, -16.8, 0, 0.28, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(mm), opt)
  // Sculpted faceted violet mountain massifs & peak
  put('stone', turned([[8.8, -2], [7.0, 4.5], [4.4, 10.8], [1.4, 16.5], [0, 18.2]], 7).scale(1.15, 1, 0.85), {smooth: 0, ...MTN_VIOLET})
  put('stone', turned([[6.2, -2], [4.8, 3.8], [2.4, 8.2], [0, 10.2]], 7).translate(-5.5, 0, 2.5), {smooth: 0, ...MTN_VIOLET})
  put('stone', turned([[5.5, -2], [4.0, 3.4], [1.8, 7.6], [0, 9.2]], 6).translate(4.8, 0, 1.8), {smooth: 0, ...MTN_VIOLET})
  // Warm ochre strata bands wrapping the cliff face
  put('stone', turned([[6.8, 4.6], [6.2, 6.2], [5.8, 6.4]], 7).scale(1.18, 1, 0.9), {smooth: 0, ...MTN_STRATA})
  put('stone', turned([[4.8, 9.2], [4.2, 10.6], [3.9, 10.8]], 7).scale(1.18, 1, 0.9), {smooth: 0, ...MTN_STRATA})
  // Cascading white waterfall ribbon down the lower-left cliff
  put('lamp', block(0.95, 5.4, 0.45, 0.08).rotateZ(0.08).translate(-2.4, 3.2, 5.2), {...WATERFALL})
  // Far cable car line & golden cabin gliding across the left sky (B1-C2)!
  const c0 = spot(22, -21.5, 11.4)
  const c1 = spot(22, -12.5, 14.0)
  s.add('steel', tube([c0, c1], 0.045, {n: 5, straight: true}), {...STONE_TRIM})
  const cm = frameAt(21.5, -17.5, 11.6, 0.2, 1)
  s.add('brass', block(0.95, 1.05, 0.85, 0.08).applyMatrix4(cm), {...BRASS_GOLD})
  s.add('lamp', block(0.75, 0.48, 0.9, 0.04).translate(0, 0.1, 0).applyMatrix4(cm), {...LAMP_WARM})
  s.add('steel', block(0.08, 1.15, 0.08, 0.02).translate(0, 1.0, 0).applyMatrix4(cm), {...STONE_TRIM})
}
