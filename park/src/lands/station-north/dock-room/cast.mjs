// Alien dock worker, excited boat passengers with alien cameras, background guest, and swooping crested sky-skimmer stealing a sandwich.
import {Set3, T, V, block, turned, tube, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {BOAT_POS, BOAT_YAW} from './boat.mjs'
import {BRASS, BRIGHT_GOLD, CAPE_PURPLE, ENAMEL_NAVY, EYE_WHITE, HULL_CRIMSON, LEATHER_BROWN, LEATHER_PLUM, SKIN_CORAL, SKIN_LILAC, SKIN_MINT, SKIN_YELLOW, UNIFORM_BLUE} from './looks.mjs'
import {alienEye, smileEmblem} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('cast')
  dockWorker(s)
  boatPassengers(s)
  backgroundGuest(s)
  skySkimmer(s)
  return {group: s.finish()}
}

function earFrills(s, m, skin, side, y = 0.04, spread = 0.28) {
  for (let k = 0; k < 3; k++) {
    const a = -0.35 + k * 0.35
    const g = ball(0.065, 1).scale(1.85, 0.48, 0.28).rotateZ(side * (0.25 + a)).translate(side * spread, y + k * 0.055 - 0.05, -0.02)
    s.add('skin', g.applyMatrix4(m), {smooth: 50, ...skin})
  }
}

function antennae(s, m, skin) {
  for (const side of [-1, 1]) {
    const pts = [[side * 0.08, 0.19, 0.02], [side * 0.14, 0.31, 0.05], [side * 0.19, 0.38, 0.03]]
    s.add('skin', tube(pts, 0.018, {n: 6}).applyMatrix4(m), {smooth: 45, ...skin})
    s.add('skin', ball(0.038, 1).translate(side * 0.19, 0.39, 0.03).applyMatrix4(m), {smooth: 50, ...skin})
  }
}

function alienCamera(s, m, pos) {
  const cm = m.clone().multiply(new T.Matrix4().makeTranslation(...pos))
  s.add('brass', block(0.16, 0.12, 0.09, 0.02).applyMatrix4(cm), {smooth: 35, ...BRASS})
  s.add('enamel', turned([[0.052, 0], [0.052, 0.06], [0.038, 0.075], [0, 0.078]], 10).rotateX(PI / 2).translate(0, 0, 0.04).applyMatrix4(cm), {smooth: 45, ...ENAMEL_NAVY})
  s.add('glass', ball(0.036, 1).scale(1, 1, 0.45).translate(0, 0, 0.11).applyMatrix4(cm), {smooth: 50, a: '#88e8f4', b: '#2a7a92', c: '#ffffff', k: [0.35, 0, 0, 0]})
}

function dockWorker(s) {
  // Green alien dock worker on the left quay in navy uniform, gold braid, purple cape, white gloves, welcoming toward boat
  const pos = [2.45, 0.06, -5.55]
  const yaw = 0.58
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), V(1.06, 1.06, 1.06))
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  // Boots & legs
  for (const side of [-1, 1]) {
    put('wood', block(0.14, 0.11, 0.24, 0.04).translate(side * 0.13, 0.06, 0.04), {smooth: 40, ...LEATHER_BROWN})
    put('cloth', turned([[0.075, 0.1], [0.085, 0.44]], 8).translate(side * 0.13, 0, 0), {smooth: 45, ...UNIFORM_BLUE})
  }
  // Navy uniform coat torso with flared skirt & gold hem
  put('cloth', turned([
    [0.3, 0.34], [0.27, 0.44], [0.2, 0.72], [0.23, 0.96], [0.15, 1.08], [0, 1.1],
  ], 14), {smooth: 50, ...UNIFORM_BLUE})
  // Gold belt, hem trim, collar & buttons
  put('brass', turned([[0.215, 0.68], [0.22, 0.75], [0.21, 0.76]], 14), {smooth: 45, ...BRIGHT_GOLD})
  put('brass', turned([[0.308, 0.33], [0.308, 0.38]], 14), {smooth: 45, ...BRIGHT_GOLD})
  for (const y of [0.82, 0.92]) put('brass', ball(0.025, 1).translate(0, y, 0.21), {smooth: 45, ...BRIGHT_GOLD})
  // Flowing purple cape behind shoulders
  put('cloth', turned([
    [0.42, 0.3], [0.36, 0.62], [0.26, 0.98], [0.22, 1.04],
  ], 12, {arc: PI * 1.15, start: PI * 0.42}).translate(0, 0, -0.06), {side: 'both', smooth: 50, ...CAPE_PURPLE})
  // Welcoming arms with white gloves (left arm extended toward the boat, right arm relaxed)
  put('cloth', tube([[0.18, 0.94, 0.02], [0.42, 0.9, 0.14], [0.64, 0.98, 0.22]], 0.058, {n: 8}), {smooth: 45, ...UNIFORM_BLUE})
  put('cloth', ball(0.075, 2).scale(1.15, 0.85, 0.7).translate(0.68, 0.99, 0.24), {smooth: 50, ...EYE_WHITE})
  put('cloth', tube([[-0.19, 0.94, 0.02], [-0.32, 0.74, 0.06], [-0.26, 0.56, 0.12]], 0.056, {n: 8}), {smooth: 45, ...UNIFORM_BLUE})
  put('cloth', ball(0.068, 2).translate(-0.26, 0.54, 0.13), {smooth: 50, ...EYE_WHITE})

  // Mint-green alien head
  const hm = m.clone().multiply(new T.Matrix4().makeTranslation(0, 1.28, 0.02))
  s.add('skin', ball(0.24, 3).scale(1.12, 0.96, 1.02).applyMatrix4(hm), {smooth: 60, ...SKIN_MINT})
  earFrills(s, hm, SKIN_MINT, -1, 0.02, 0.29)
  earFrills(s, hm, SKIN_MINT, 1, 0.02, 0.29)
  alienEye(s, [-0.095, 0.02, 0.21], 0.056, hm)
  alienEye(s, [0.095, 0.02, 0.21], 0.056, hm)
  // Friendly smile
  s.add('enamel', tube([[-0.07, -0.08, 0.22], [0, -0.11, 0.23], [0.07, -0.08, 0.22]], 0.014, {n: 5}).applyMatrix4(hm), {smooth: 45, ...ENAMEL_NAVY})

  // Peaked navy captain cap with gold braid & badge
  const cm = hm.clone().multiply(new T.Matrix4().makeTranslation(0, 0.16, 0))
  s.add('cloth', turned([[0.22, 0], [0.24, 0.06], [0.27, 0.16], [0.22, 0.21], [0, 0.22]], 14).applyMatrix4(cm), {smooth: 45, ...UNIFORM_BLUE})
  s.add('brass', turned([[0.235, 0.01], [0.24, 0.05]], 14).applyMatrix4(cm), {smooth: 45, ...BRIGHT_GOLD})
  s.add('enamel', ball(0.18, 2).scale(1.15, 0.18, 0.95).translate(0, 0.01, 0.15).applyMatrix4(cm), {smooth: 45, ...ENAMEL_NAVY})
  const badgeWorld = V(0, 0.11, 0.25).applyMatrix4(cm).toArray()
  smileEmblem(s, badgeWorld, 0.06, {turn: [0, yaw, 0], rim: false})
}

function passenger(s, bm, localPos, yaw, scale, skin, outfit, {kind = 'antennae', wave = false, cam = true, bowtie = false} = {}) {
  const m = bm.clone().multiply(
    new T.Matrix4().compose(V(localPos), new T.Quaternion().setFromEuler(new T.Euler(0, yaw, 0)), V(scale, scale, scale)),
  )
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  // Seated torso
  put('cloth', turned([[0.18, 0], [0.23, 0.14], [0.21, 0.36], [0.14, 0.48], [0, 0.5]], 12), {smooth: 50, ...outfit})
  if (bowtie) {
    put('cloth', block(0.14, 0.065, 0.04, 0.015).translate(0, 0.44, 0.17), {smooth: 40, ...SKIN_CORAL})
  }
  // Arms
  if (wave) {
    // Left arm raised high waving!
    put('cloth', tube([[-0.18, 0.38, 0.02], [-0.34, 0.62, 0.06], [-0.4, 0.88, 0.08]], 0.052, {n: 8}), {smooth: 45, ...outfit})
    put('skin', ball(0.065, 2).translate(-0.41, 0.92, 0.08), {smooth: 50, ...skin})
    put('cloth', tube([[0.18, 0.36, 0.04], [0.24, 0.24, 0.16], [0.12, 0.22, 0.24]], 0.048, {n: 8}), {smooth: 45, ...outfit})
  } else {
    for (const side of [-1, 1]) {
      put('cloth', tube([[side * 0.18, 0.36, 0.02], [side * 0.26, 0.24, 0.14], [side * 0.12, 0.22, 0.24]], 0.048, {n: 8}), {smooth: 45, ...outfit})
      put('skin', ball(0.055, 1).translate(side * 0.11, 0.22, 0.25), {smooth: 45, ...skin})
    }
  }
  if (cam) alienCamera(s, m, [0.02, 0.24, 0.26])

  // Head
  const hm = m.clone().multiply(new T.Matrix4().makeTranslation(0, 0.68, 0.02))
  s.add('skin', ball(0.24, 3).scale(1.1, 0.95, 0.98).applyMatrix4(hm), {smooth: 60, ...skin})
  if (kind === 'antennae') antennae(s, hm, skin)
  if (kind === 'frills' || kind === 'both') {
    earFrills(s, hm, kind === 'both' ? SKIN_CORAL : skin, -1, 0.02, 0.27)
    earFrills(s, hm, kind === 'both' ? SKIN_CORAL : skin, 1, 0.02, 0.27)
  }
  alienEye(s, [-0.09, 0.03, 0.2], 0.052, hm)
  alienEye(s, [0.09, 0.03, 0.2], 0.052, hm)
  s.add('enamel', tube([[-0.065, -0.08, 0.21], [0, -0.11, 0.22], [0.065, -0.08, 0.21]], 0.015, {n: 5}).applyMatrix4(hm), {smooth: 45, ...ENAMEL_NAVY})
}

function boatPassengers(s) {
  const bm = new T.Matrix4().compose(V(BOAT_POS), new T.Quaternion().setFromEuler(new T.Euler(0, BOAT_YAW, 0)), V(1, 1, 1))
  // 1. Front-left yellow alien with coral frills & antennae
  passenger(s, bm, [-1.95, 0.56, 0.15], 0.22, 0.92, SKIN_YELLOW, {a: '#d49a48', b: '#78501c', c: '#f2c478', rough: 0.7}, {kind: 'both', cam: true})
  // 2. Small yellow alien peeking beside #1
  passenger(s, bm, [-1.52, 0.62, -0.35], 0.18, 0.66, SKIN_YELLOW, LEATHER_PLUM, {kind: 'antennae', cam: false})
  // 3. Center-front smiling yellow alien with antennae & camera
  passenger(s, bm, [-0.92, 0.58, 0.34], 0.15, 1.05, SKIN_YELLOW, UNIFORM_BLUE, {kind: 'antennae', cam: true})
  // 4. Tall waving lilac alien with bow tie, vest, ear-frills & camera
  passenger(s, bm, [0.58, 0.62, 0.22], 0.12, 1.15, SKIN_LILAC, {a: '#e2d0b4', b: '#8e7a5c', c: '#fff4e0', rough: 0.72}, {kind: 'frills', wave: true, cam: true, bowtie: true})
  // 5. Small mint-green alien at stern-right with ear-frills & camera
  passenger(s, bm, [1.65, 0.58, 0.26], 0.08, 0.88, SKIN_MINT, {a: '#2b7876', b: '#144446', c: '#54b4b0', rough: 0.7}, {kind: 'frills', cam: true})
}

function backgroundGuest(s) {
  // Small lilac/plum alien guest walking further down the quay in the mid-background
  const pos = [9.2, 0.06, -5.8]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0, -0.3, 0)), V(0.82, 0.82, 0.82))
  s.add('cloth', turned([[0.22, 0.1], [0.24, 0.55], [0.16, 0.88], [0, 0.92]], 10).applyMatrix4(m), {smooth: 45, ...LEATHER_PLUM})
  const hm = m.clone().multiply(new T.Matrix4().makeTranslation(0, 1.08, 0))
  s.add('skin', ball(0.22, 2).applyMatrix4(hm), {smooth: 50, ...SKIN_LILAC})
  earFrills(s, hm, SKIN_LILAC, -1, 0.02, 0.24)
  earFrills(s, hm, SKIN_LILAC, 1, 0.02, 0.24)
  alienEye(s, [-0.08, 0.02, 0.19], 0.045, hm)
  alienEye(s, [0.08, 0.02, 0.19], 0.045, hm)
}

function skySkimmer(s) {
  // Whimsical alien sky-glider swooping in open sky right of DOCK sign clutching a sandwich in its tendrils!
  const pos = [10.6, 2.86, -2.35]
  const m = new T.Matrix4().compose(V(pos), new T.Quaternion().setFromEuler(new T.Euler(0.08, -0.52, -0.18)), V(1.18, 1.18, 1.18))
  const put = (mat, geo, opt = {}) => s.add(mat, geo.clone().applyMatrix4(m), opt)

  const SKIMMER_TEAL = {a: '#44c6be', b: '#16666e', c: '#a4fff4', rough: 0.46}
  const SKIMMER_FIN = {a: '#8c68d8', b: '#402684', c: '#d8beff', rough: 0.44}
  const ANTENNA_GLOW = {a: '#7cf6ff', b: '#22a4bc', c: '#ffffff', k: [1.5, 0, 0, 0]}

  // Sleek faceted teal alien body & lilac head (zero bird/gull white-and-beak motif)
  put('skin', ball(0.19, 1).scale(1.5, 0.78, 0.88), {smooth: 25, ...SKIMMER_TEAL})
  put('skin', ball(0.145, 2).scale(1.08, 0.92, 0.95).translate(0.25, 0.09, 0), {smooth: 50, ...SKIN_LILAC})
  // Dorsal lilac crest fin along back
  put('skin', block(0.28, 0.09, 0.04, 0.015).rotateZ(-0.18).translate(-0.04, 0.16, 0), {smooth: 35, ...SKIMMER_FIN})
  // Twin trailing alien ribbon-tail streamers
  for (const side of [-1, 1]) {
    put('skin', tube([[-0.24, 0.01, side * 0.04], [-0.46, 0.05, side * 0.11], [-0.66, 0.02, side * 0.16]], 0.022, {n: 6}), {smooth: 45, ...SKIMMER_FIN})
  }
  // Tiny sailor/dock cap perched jauntily on its head
  put('cloth', turned([[0.105, 0], [0.125, 0.05], [0.08, 0.09], [0, 0.1]], 8).translate(0.25, 0.2, 0), {smooth: 40, ...UNIFORM_BLUE})
  // Twin glowing antennae curving from the brow
  for (const side of [-1, 1]) {
    put('skin', tube([[0.29, 0.18, side * 0.06], [0.36, 0.3, side * 0.12], [0.43, 0.36, side * 0.15]], 0.014, {n: 6}), {smooth: 45, ...SKIN_LILAC})
    put('lamp', ball(0.032, 1).translate(0.44, 0.37, side * 0.15), {smooth: 45, ...ANTENNA_GLOW})
  }
  // Three expressive alien eyes (two lateral + one center brow eye)
  alienEye(s, [0.34, 0.12, 0.09], 0.028, m)
  alienEye(s, [0.34, 0.12, -0.09], 0.028, m)
  alienEye(s, [0.38, 0.17, 0], 0.024, m)
  // Pair of curved coral alien tendrils clutching the sandwich (no bird beak)
  for (const side of [-1, 1]) {
    put('skin', tube([[0.36, 0.05, side * 0.05], [0.46, 0.01, side * 0.09], [0.54, -0.02, side * 0.07]], 0.02, {n: 6}), {smooth: 45, ...SKIN_CORAL})
  }
  // Sweeping double-tiered alien ribbon-fins (iridescent teal inner + lilac-violet outer sweep)
  for (const side of [-1, 1]) {
    put('skin', block(0.26, 0.04, 0.66, 0.018).rotateX(side * 0.36).rotateY(side * -0.22).translate(-0.04, 0.16, side * 0.42), {smooth: 40, ...SKIMMER_TEAL})
    put('skin', block(0.2, 0.03, 0.48, 0.014).rotateX(side * 0.52).rotateY(side * -0.34).translate(-0.18, 0.32, side * 0.84), {smooth: 40, ...SKIMMER_FIN})
    put('skin', block(0.14, 0.025, 0.34, 0.01).rotateX(side * 0.24).rotateY(side * -0.45).translate(-0.22, 0.08, side * 0.32), {smooth: 40, ...SKIN_CORAL})
  }
  // Chunky multi-layer sandwich held in its alien tendrils!
  const sm = m.clone().multiply(new T.Matrix4().compose(V(0.56, -0.02, 0), new T.Quaternion().setFromEuler(new T.Euler(0.1, 0.2, -0.35)), V(1, 1, 1)))
  s.add('wood', block(0.22, 0.045, 0.18, 0.012).translate(0, 0.045, 0).applyMatrix4(sm), {smooth: 35, a: '#e6b878', b: '#9a6830', c: '#fff0cc', rough: 0.78})
  s.add('leaf', block(0.24, 0.024, 0.2, 0.008).translate(0, 0.012, 0).applyMatrix4(sm), {smooth: 35, a: '#56b23a', b: '#24661c', c: '#b8f062'})
  s.add('enamel', block(0.2, 0.024, 0.17, 0.008).translate(0, -0.012, 0).applyMatrix4(sm), {smooth: 35, ...HULL_CRIMSON})
  s.add('wood', block(0.22, 0.045, 0.18, 0.012).translate(0, -0.045, 0).applyMatrix4(sm), {smooth: 35, a: '#e6b878', b: '#9a6830', c: '#fff0cc', rough: 0.78})
}

