// Sunbathing & strolling alien beach guests: orange-violet alien with triple sunglasses & ice cream, leafy green alien, teal sunbather, yellow-coat alien, balloon kid, tiny lifeguard.
import {Set3, T, V, block, turned, tube, ball, leaf, ring, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BRASS, BRIGHT_GOLD, CORAL_CLOTH, CREAM_CLOTH, EYE_DARK, LEAF_GREEN, MINT_CLOTH, MONO_VIOLET, ROCK_PURPLE, TEAL_WOOD} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('cast')
  orangeVioletLounger(s)
  leafyGreenGuest(s)
  tealSunbather(s)
  yellowCoatGuest(s)
  balloonKid(s)
  tinyLifeguard(s)
  return {group: s.finish()}
}

function orangeVioletLounger(s) {
  // Plump round orange-and-violet alien lounging on the foreground-right red lounger with 3-lens sunglasses & melting pink ice cream!
  const m = frameAt(5.55, 1.18, 0.56, 0.25, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Plump violet Hawaiian-shirt belly + orange faceted head
  put('cloth', ball(0.42, 2).scale(1.12, 0.96, 1.02).translate(0, 0.22, 0), {smooth: 45, a: '#7c48a4', b: '#341654', c: '#d8b4f8'})
  put('skin', ball(0.32, 2).scale(1.05, 1.08, 0.98).translate(0, 0.68, 0.04), {smooth: 45, a: '#e6842c', b: '#823808', c: '#ffd488'})
  // Triple-lens dark sunglasses for too many eyes!
  for (const [gx, gy] of [[-0.12, 0.76], [0.12, 0.76], [0, 0.87]]) {
    put('enamel', turned([[0.072, 0], [0.072, 0.025], [0, 0.028]], 10).rotateX(PI / 2).translate(gx, gy, 0.32), {...EYE_DARK})
    put('brass', ring(0.074, 0.012, {n: 12, m: 5}).translate(gx, gy, 0.34), {...BRIGHT_GOLD})
  }
  // Melting pink swirl ice-cream cone held proudly in front!
  put('wood', turned([[0, -0.18], [0.075, 0.06], [0, 0.07]], 8).translate(-0.1, 0.36, 0.44), {a: '#d8a258', b: '#7a4e1c', c: '#ffe8b8'})
  put('skin', ball(0.095, 2).translate(-0.1, 0.46, 0.44), {smooth: 55, a: '#f486a8', b: '#9a3058', c: '#ffd8e8'})
  put('skin', ball(0.065, 2).translate(-0.1, 0.55, 0.44), {smooth: 55, a: '#ff9ec0', b: '#a43862', c: '#ffe8f0'})
}

function leafyGreenGuest(s) {
  // Green leafy-headed alien sitting right behind the foreground lounger!
  const m = frameAt(5.95, 1.48, 0.52, -0.2, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('skin', ball(0.3, 2).scale(1.05, 1.15, 0.95).translate(0, 0.38, 0), {smooth: 45, ...LEAF_GREEN})
  put('skin', ball(0.24, 2).translate(0, 0.84, 0), {smooth: 45, ...LEAF_GREEN})
  // Big sprouting green crown leaves on top of head
  for (let i = 0; i < 3; i++) {
    put('leaf', leaf(0.45, 0.16, 0.48, 5).rotateX(0.35).rotateY(i * 2.1), {at: spot(5.95, 1.48, 1.56), side: 'both', smooth: 50, ...LEAF_GREEN})
  }
}

function tealSunbather(s) {
  // Teal alien reclining happily in striped swim shorts & sunglasses on the mid-left teal lounger!
  const m = frameAt(8.85, -1.5, 0.56, 0.35, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('skin', ball(0.28, 2).scale(1.65, 0.72, 0.82).rotateZ(-0.18).translate(-0.08, 0.18, 0), {smooth: 50, ...MINT_CLOTH})
  put('cloth', block(0.32, 0.28, 0.44, 0.05).translate(0.12, 0.16, 0), {...CORAL_CLOTH})
  put('skin', ball(0.22, 2).translate(-0.52, 0.46, 0), {smooth: 55, ...MINT_CLOTH})
  put('enamel', block(0.18, 0.08, 0.26, 0.02).translate(-0.42, 0.52, 0), {...EYE_DARK})
}

function yellowCoatGuest(s) {
  // Tall alien in a yellow rain/sun coat with spiky violet crest standing near the waterline (d=8.5, r=1.08)!
  const m = frameAt(8.5, 1.08, 0.08, 2.8, 1)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('cloth', turned([[0.28, 0.38], [0.24, 0.95], [0.26, 1.32], [0.14, 1.45]], 12), {smooth: 45, a: '#e6b828', b: '#886008', c: '#fff088'})
  for (const sx of [-0.1, 0.1]) put('cloth', turned([[0.07, 0], [0.075, 0.42]], 8).translate(sx, 0, 0), {...MONO_VIOLET})
  // Spiky purple faceted alien head
  put('skin', ball(0.24, 1).scale(1.25, 0.95, 0.95).translate(0, 1.66, 0), {smooth: 25, ...ROCK_PURPLE})
}

function balloonKid(s) {
  // Small alien standing near the water holding a bright red floating balloon!
  const m = frameAt(9.4, 0.82, 0.08, 2.2, 0.78)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('cloth', turned([[0.24, 0.1], [0.22, 0.65], [0.16, 0.9]], 10), {smooth: 45, ...CORAL_CLOTH})
  put('skin', ball(0.22, 2).translate(0, 1.12, 0), {smooth: 50, a: '#f4c032', b: '#9e680c', c: '#fff098'})
  // Thin string up to bright red glossy balloon!
  const bPos = spot(9.2, 0.78, 2.02)
  s.add('brass', tube([spot(9.4, 0.82, 0.95), bPos], 0.01, {n: 4, straight: true}), {...CREAM_CLOTH})
  s.add('enamel', ball(0.26, 2).scale(0.95, 1.12, 0.95), {at: bPos, smooth: 60, a: '#e83848', b: '#780c18', c: '#ffa4a8', rough: 0.14})
}

function tinyLifeguard(s) {
  // Very small orange alien lifeguard perched up in the tall white lifeguard chair holding a red megaphone!
  const m = frameAt(10.6, -0.65, 1.48, 0.18, 0.62)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  put('skin', ball(0.26, 2).translate(0, 0.25, 0), {smooth: 55, a: '#f49a24', b: '#9a4e08', c: '#ffe078'})
  put('skin', ball(0.22, 2).translate(0, 0.62, 0), {smooth: 55, a: '#f49a24', b: '#9a4e08', c: '#ffe078'})
  put('enamel', turned([[0.04, 0], [0.14, 0.26], [0, 0.27]], 8).rotateZ(-PI / 2).translate(0.26, 0.56, 0.12), {...CORAL_CLOTH})
}
