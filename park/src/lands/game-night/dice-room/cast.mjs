// Tall lime-green lacquered pawn figure with bow tie, foreground pale-blue crested guest & pointing violet guest, and excited guests at the flipped game table.
import {Set3, T, V, block, turned, tube, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BRASS, BRIGHT_GOLD, CLOAK_PLUM, COAT_CREAM, ENAMEL_NAVY, EYE_DARK, EYE_WHITE, LEATHER_BROWN, PAWN_LIME, PIP_CREAM, SKIN_BLUE, SKIN_VIOLET, VELVET_PURPLE, VELVET_RED, WOOD_DARK} from './looks.mjs'
import {alienEye, giantDie} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('cast')
  limePawnMascot(s)
  foregroundBlueGuest(s)
  foregroundVioletGuest(s)
  tableGuests(s)
  rightSeatedGuest(s)
  return {group: s.finish()}
}

function limePawnMascot(s) {
  // Tall glossy lacquered lime-green pawn mascot standing behind the BALANCE table at [1.02, 0, -5.68]
  const pos = [1.02, 0, -5.68]
  const yaw = -0.22
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), V(1.08, 1.08, 1.08))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Scuffed heavy pawn base & glossy lacquered lime-green turned torso
  put('paintedWood', turned([
    [0.58, 0], [0.6, 0.12], [0.46, 0.28], [0.42, 0.85], [0.36, 1.48], [0.24, 1.88], [0.32, 1.98], [0.18, 2.08],
  ], 18), {smooth: 60, ...PAWN_LIME})
  // Red velvet bow tie at collar
  for (const side of [-1, 1]) {
    put('velvet', ball(0.14, 2).scale(1.25, 0.72, 0.45).rotateZ(side * 0.2).translate(side * 0.14, 2.06, 0.24), {smooth: 45, ...VELVET_RED})
  }
  put('velvet', ball(0.075, 2).translate(0, 2.06, 0.26), {smooth: 45, ...VELVET_RED})

  // Large rounded glossy lime head with cute top nub
  const hm = m.clone().multiply(new T.Matrix4().makeTranslation(0, 2.48, 0.02))
  s.add('paintedWood', ball(0.42, 3).scale(1.02, 1.06, 0.96).applyMatrix4(hm), {smooth: 60, ...PAWN_LIME})
  s.add('paintedWood', ball(0.11, 2).scale(1.2, 0.85, 0.85).translate(0, 0.44, 0).applyMatrix4(hm), {smooth: 55, ...PAWN_LIME})
  alienEye(s, [-0.15, 0.06, 0.36], 0.095, hm)
  alienEye(s, [0.15, 0.06, 0.36], 0.095, hm)
  // Big friendly smile
  s.add('enamel', tube([[-0.18, -0.1, 0.36], [0, -0.2, 0.39], [0.18, -0.1, 0.36]], 0.024, {n: 6}).applyMatrix4(hm), {smooth: 45, ...ENAMEL_NAVY})

  // Right arm (viewer's left) raised holding a glowing cream 6-pip die!
  put('paintedWood', tube([[-0.34, 1.82, 0.04], [-0.58, 1.56, 0.26], [-0.72, 1.78, 0.44]], 0.11, {n: 10}), {smooth: 55, ...PAWN_LIME})
  put('paintedWood', ball(0.14, 2).translate(-0.74, 1.82, 0.46), {smooth: 55, ...PAWN_LIME})
  const dieWorld = V(-0.74, 2.04, 0.5).applyMatrix4(m).toArray()
  giantDie(s, dieWorld, 0.34, 'ivory', PIP_CREAM, {yaw: 0.25, front: 6, side: 4, top: 5, brassRim: false})

  // Left arm (viewer's right) gracefully sweeping downward
  put('paintedWood', tube([[0.34, 1.82, 0.02], [0.62, 1.44, 0.08], [0.38, 1.05, 0.22]], 0.11, {n: 10}), {smooth: 55, ...PAWN_LIME})
}

function foregroundBlueGuest(s) {
  // Pale blue alien with pleated fan-like crest in cream stitched coat with leather satchel, hand thoughtfully on chin!
  const pos = [1.4, 0, -2.42]
  const yaw = -2.25
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), V(0.98, 0.98, 0.98))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Brown boots & cream trousers
  for (const side of [-1, 1]) {
    put('wood', block(0.13, 0.1, 0.24, 0.04).translate(side * 0.12, 0.05, 0.04), {smooth: 40, ...LEATHER_BROWN})
    put('cloth', turned([[0.075, 0.08], [0.085, 0.42]], 8).translate(side * 0.12, 0, 0), {smooth: 45, ...COAT_CREAM})
  }
  // Cream stitched flared coat with geometric gold trim hem
  put('cloth', turned([
    [0.34, 0.34], [0.3, 0.56], [0.22, 0.9], [0.24, 1.12], [0.14, 1.22], [0, 1.24],
  ], 14), {smooth: 50, ...COAT_CREAM})
  put('brass', turned([[0.345, 0.34], [0.345, 0.4]], 14), {smooth: 45, ...BRASS})
  // Brown leather satchel slung across camera-facing hip with strap
  put('wood', block(0.32, 0.26, 0.12, 0.03).rotateY(-0.25).translate(0.18, 0.72, -0.22), {smooth: 40, ...LEATHER_BROWN})
  put('brass', block(0.06, 0.06, 0.03, 0.01).translate(0.18, 0.75, -0.29), {...BRIGHT_GOLD})
  put('wood', tube([[-0.12, 1.16, -0.14], [0.04, 0.98, -0.24], [0.18, 0.84, -0.22]], 0.028, {n: 6}), {smooth: 40, ...LEATHER_BROWN})
  // Arms: right arm raised with hand thoughtfully on chin, left arm relaxed by satchel
  put('cloth', tube([[0.2, 1.08, 0.04], [0.32, 1.04, 0.22], [0.16, 1.24, 0.24]], 0.062, {n: 8}), {smooth: 45, ...COAT_CREAM})
  put('skin', ball(0.065, 2).translate(0.14, 1.28, 0.24), {smooth: 50, ...SKIN_BLUE})
  put('cloth', tube([[-0.22, 1.08, 0], [-0.34, 0.88, -0.04], [-0.32, 0.72, 0.06]], 0.058, {n: 8}), {smooth: 45, ...COAT_CREAM})

  // Pale blue alien head + iconic pleated fan-like crest sweeping back!
  const hm = m.clone().multiply(new T.Matrix4().compose(V(0, 1.44, 0.04), new T.Quaternion().setFromEuler(new T.Euler(0, 0.15, 0)), V(1, 1, 1)))
  s.add('skin', ball(0.24, 3).scale(0.95, 1.02, 1.05).applyMatrix4(hm), {smooth: 60, ...SKIN_BLUE})
  for (let i = 0; i < 6; i++) {
    const a = -0.3 + i * 0.28
    const fin = block(0.045, 0.28, 0.14, 0.015).rotateX(-0.55 - a).translate(0, 0.22 * cos(a) + 0.08, -0.24 * sin(a) - 0.12)
    s.add('skin', fin.applyMatrix4(hm), {smooth: 40, a: '#b8d4f4', b: '#5a82b8', c: '#eef6ff', rough: 0.45})
  }
  alienEye(s, [0.12, 0.04, 0.18], 0.072, hm)
  alienEye(s, [-0.12, 0.04, 0.18], 0.072, hm)
}

function foregroundVioletGuest(s) {
  // Small violet alien in plum-rose cloak standing at [2.22, 0, -2.08] pointing excitedly at the dice tower & BALANCE table!
  const pos = [2.22, 0, -2.08]
  const yaw = -1.95
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), V(0.82, 0.82, 0.82))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Flowing plum-rose hooded cloak
  put('cloth', turned([
    [0.36, 0.06], [0.3, 0.35], [0.22, 0.72], [0.26, 0.92], [0.16, 1.04], [0, 1.06],
  ], 14), {smooth: 50, ...CLOAK_PLUM})
  // Left arm pointing enthusiastically up-left toward the dice tower!
  put('cloth', tube([[0.18, 0.88, 0.04], [0.42, 1.04, 0.18], [0.68, 1.2, 0.28]], 0.062, {n: 8}), {smooth: 45, ...CLOAK_PLUM})
  put('skin', ball(0.068, 2).scale(1.3, 0.85, 0.85).translate(0.74, 1.24, 0.3), {smooth: 50, ...SKIN_VIOLET})

  // Violet alien head with glowing antennae & joyful expression
  const hm = m.clone().multiply(new T.Matrix4().makeTranslation(0, 1.24, 0.02))
  s.add('skin', ball(0.24, 3).scale(1.06, 0.94, 1.0).applyMatrix4(hm), {smooth: 60, ...SKIN_VIOLET})
  for (const side of [-1, 1]) {
    s.add('skin', tube([[side * 0.1, 0.18, 0], [side * 0.18, 0.34, -0.04]], 0.02, {n: 6}).applyMatrix4(hm), {smooth: 45, ...SKIN_VIOLET})
    s.add('skin', ball(0.045, 1).translate(side * 0.19, 0.36, -0.05).applyMatrix4(hm), {smooth: 50, ...SKIN_VIOLET})
  }
  alienEye(s, [0.1, 0.04, 0.19], 0.068, hm)
  alienEye(s, [-0.1, 0.04, 0.19], 0.068, hm)
}

function tableGuests(s) {
  // 3 excited alien guests reacting to the flipped board at [-0.62, 0, -7.65]
  const tx = -0.62, tz = -7.65
  const guests = [
    // Left: blue-white horned alien throwing both arms up in shock!
    {pos: [tx - 1.15, 0.52, tz - 0.1], yaw: 0.45, skin: {a: '#b8d4ee', b: '#5c82a8', c: '#ffffff', rough: 0.45}, coat: VELVET_RED, armsUp: true},
    // Center: orange alien laughing
    {pos: [tx + 0.12, 0.56, tz - 0.82], yaw: 0.05, skin: {a: '#f09438', b: '#8e420c', c: '#ffe09c', rough: 0.45}, coat: COAT_CREAM, armsUp: false},
    // Right: purple alien cheering
    {pos: [tx + 1.05, 0.52, tz - 0.12], yaw: -0.45, skin: SKIN_VIOLET, coat: VELVET_PURPLE, armsUp: false},
  ]
  for (const g of guests) {
    const m = new T.Matrix4().compose(V(g.pos), new T.Quaternion().setFromEuler(new T.Euler(0, g.yaw, 0)), V(0.86, 0.86, 0.86))
    const put = (k, geo, opt = {}) => s.add(k, geo.clone().applyMatrix4(m), opt)
    put('cloth', turned([[0.22, 0], [0.24, 0.35], [0.16, 0.58], [0, 0.62]], 10), {smooth: 45, ...g.coat})
    const hm = m.clone().multiply(new T.Matrix4().makeTranslation(0, 0.78, 0))
    s.add('skin', ball(0.24, 2).applyMatrix4(hm), {smooth: 55, ...g.skin})
    alienEye(s, [-0.09, 0.04, 0.2], 0.055, hm)
    alienEye(s, [0.09, 0.04, 0.2], 0.055, hm)
    for (const side of [-1, 1]) {
      const end = g.armsUp ? [side * 0.42, 1.05, 0.14] : [side * 0.34, 0.52, 0.24]
      put('cloth', tube([[side * 0.18, 0.46, 0], [side * 0.32, g.armsUp ? 0.78 : 0.48, 0.1], end], 0.055, {n: 6}), {smooth: 45, ...g.coat})
    }
  }
}

function rightSeatedGuest(s) {
  // Small alien guest seated at a side booth glimpsed past the right dice tower at [3.35, 0, -4.4]
  const pos = [3.42, 0, -4.45]
  s.add('wood', block(0.95, 0.78, 0.72, 0.03), {at: [pos[0], 0.39, pos[2] + 0.35], ...WOOD_DARK})
  s.add('cloth', turned([[0.22, 0.45], [0.24, 0.85], [0.16, 1.05]], 10), {at: pos, smooth: 45, a: '#386898', b: '#183456', c: '#78ace0'})
  s.add('skin', ball(0.22, 2), {at: [pos[0], 1.24, pos[2]], smooth: 55, a: '#e6b87c', b: '#8e5c2c', c: '#fff0d0'})
  alienEye(s, [pos[0] - 0.08, 1.27, pos[2] + 0.19], 0.052)
}
