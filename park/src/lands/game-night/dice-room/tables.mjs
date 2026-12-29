// BALANCE table with brass tipping toy & lettering, center flipped-board game table with tufted stools, and hanging moon/star brass chandelier.
import {Set3, T, V, block, turned, tube, ring, ball, PI, TAU} from '../../../style/pbr/kit.mjs'
import {star} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BRASS, BRIGHT_GOLD, CARD_CREAM, DIE_AMBER, DIE_MAGENTA, DIE_TEAL_GLAZE, ENAMEL_NAVY, LAMP_SOFT, LAMP_WARM, PIP_CREAM, VELVET_PURPLE, VELVET_RED, WOOD_DARK, WOOD_WARM} from './looks.mjs'
import {giantDie} from './parts.mjs'

export const ready = true
const {sin, cos} = Math

export function build() {
  const s = new Set3('tables')
  balanceTable(s)
  flippedGameTable(s)
  chandelier(s)
  return {group: s.finish()}
}

function balanceTable(s) {
  // Rich wood & brass BALANCE pedestal table right inside the right arch at [1.18, 0, -4.65]
  const tx = 1.18, tz = -4.65
  const m = new T.Matrix4().compose(V(tx, 0, tz), new T.Quaternion().setFromEuler(new T.Euler(0, -0.06, 0)), V(1, 1, 1))
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Corner legs with brass plinth feet
  for (const sx of [-0.52, 0.52]) {
    for (const sz of [-0.34, 0.34]) {
      put('wood', block(0.14, 0.92, 0.14, 0.02).translate(sx, 0.46, sz), {...WOOD_DARK})
      put('brass', block(0.2, 0.12, 0.2, 0.02).translate(sx, 0.06, sz), {...BRASS})
    }
  }
  // Recessed table apron & beveled wooden tabletop with brass trim
  put('wood', block(1.12, 0.38, 0.72, 0.02).translate(0, 0.74, 0), {...WOOD_WARM})
  put('wood', block(1.36, 0.1, 0.94, 0.025).translate(0, 0.98, 0), {...WOOD_DARK})
  put('brass', block(1.4, 0.045, 0.98, 0.012).translate(0, 0.95, 0), {...BRIGHT_GOLD})

  // Recessed dark navy plaque on front face reading "BALANCE" in cut gold capitals!
  put('brass', block(0.92, 0.28, 0.04, 0.01).translate(0, 0.74, 0.37), {...BRIGHT_GOLD})
  put('enamel', block(0.84, 0.21, 0.045, 0.008).translate(0, 0.74, 0.375), {...ENAMEL_NAVY})
  const {geo: word} = lettering('BALANCE', 0.125, 0.02, {thick: 0.2, thin: 0.09, gap: 0.1})
  put('brass', word.translate(0, 0.68, 0.398), {...BRIGHT_GOLD})

  // Tipping brass balance toy on tabletop: central fulcrum, tilted seesaw beam, vertical balancing rods & colorful weighted orbs
  put('brass', turned([[0.18, 0], [0.14, 0.06], [0.045, 0.14], [0.04, 0.44], [0, 0.48]], 12).translate(0, 1.03, 0), {smooth: 45, ...BRIGHT_GOLD})
  // Tilted brass seesaw arm
  const bm = m.clone().multiply(new T.Matrix4().compose(V(0, 1.44, 0), new T.Quaternion().setFromEuler(new T.Euler(0, 0, -0.24)), V(1, 1, 1)))
  s.add('brass', tube([[-0.46, 0, 0], [0.46, 0, 0]], 0.024, {n: 8, straight: true}).applyMatrix4(bm), {smooth: 45, ...BRIGHT_GOLD})
  // Weighted spheres on ends and vertical stems (red, cyan, amber)
  const orbs = [
    [-0.44, 0.22, 0, 0.11, {a: '#e22a38', b: '#680812', c: '#ff8a90', rough: 0.16}], // red
    [-0.38, -0.18, 0.08, 0.095, {a: '#28c4d8', b: '#0a5264', c: '#9cf4ff', rough: 0.16}], // cyan
    [0.44, 0.16, 0, 0.09, {a: '#f08222', b: '#783206', c: '#ffd482', rough: 0.16}], // amber
    [0.36, -0.14, -0.06, 0.08, {a: '#3894dc', b: '#103c72', c: '#a2dcff', rough: 0.16}], // blue
  ]
  for (const [ox, oy, oz, r, look] of orbs) {
    s.add('brass', tube([[ox, 0, 0], [ox, oy, oz]], 0.015, {n: 6, straight: true}).applyMatrix4(bm), {smooth: 40, ...BRIGHT_GOLD})
    s.add('enamel', ball(r, 2).translate(ox, oy, oz).applyMatrix4(bm), {smooth: 55, ...look})
  }
}

function flippedGameTable(s) {
  // Round club game table at [-0.62, 0, -7.65] draped in crimson velvet where someone just flipped the board!
  const tx = -0.62, tz = -7.65
  // Pedestal base
  s.add('wood', turned([[0.48, 0], [0.42, 0.1], [0.16, 0.22], [0.15, 0.75]], 12), {at: [tx, 0, tz], smooth: 40, ...WOOD_DARK})
  // Draped crimson velvet tablecloth with scalloped folds & gold trim
  s.add('velvet', turned([
    [1.12, 0.36], [1.08, 0.62], [1.06, 0.84], [0.96, 0.88], [0, 0.89],
  ], 18), {at: [tx, 0, tz], smooth: 50, ...VELVET_RED})
  s.add('brass', turned([[1.13, 0.35], [1.13, 0.39]], 18), {at: [tx, 0, tz], smooth: 45, ...BRIGHT_GOLD})

  // Mid-flip board game tilted dramatically on top of the table!
  const bm = new T.Matrix4().compose(V(tx, 1.15, tz + 0.12), new T.Quaternion().setFromEuler(new T.Euler(0.55, 0.28, -0.35)), V(1, 1, 1))
  s.add('wood', block(0.88, 0.04, 0.88, 0.01).applyMatrix4(bm), {...WOOD_WARM})
  s.add('paper', block(0.8, 0.048, 0.8, 0.005).applyMatrix4(bm), {...CARD_CREAM})
  // Colored game tiles on the tilted board
  for (let i = -1; i <= 1; i++) {
    for (let j = -1; j <= 1; j++) {
      const cols = ['#e84a38', '#3898dc', '#f0b828', '#58b848', '#a848cc']
      s.add('enamel', block(0.18, 0.056, 0.18, 0.005).translate(i * 0.24, 0.004, j * 0.24).applyMatrix4(bm), {a: cols[(i + j + 4) % 5], b: '#221030', c: '#ffffff'})
    }
  }

  // Tumbled white die & scattered colorful game tokens on the floor right in front of the flipped table!
  giantDie(s, [tx - 0.12, 0.12, tz + 1.38], 0.24, 'ivory', PIP_CREAM, {yaw: 0.42, front: 5, side: 3, top: 6, brassRim: false})
  for (const [dx, dz, col] of [[-0.45, 1.5, '#e84a38'], [0.22, 1.48, '#3898dc'], [0.48, 1.25, '#f0b828'], [-0.28, 1.18, '#58b848']]) {
    s.add('enamel', block(0.11, 0.025, 0.14, 0.005), {at: [tx + dx, 0.015, tz + dz], turn: [0, dx * 3, 0], a: col, b: '#1e1028', c: '#ffffff'})
  }

  // Tufted purple velvet club stools around the table
  for (const [sx, sz] of [[tx - 1.25, tz + 0.95], [tx + 0.88, tz + 1.05], [tx - 1.5, tz - 0.2]]) {
    s.add('velvet', turned([[0.34, 0.38], [0.36, 0.46], [0.32, 0.54], [0, 0.56]], 14), {at: [sx, 0, sz], smooth: 50, ...VELVET_PURPLE})
    s.add('brass', turned([[0.365, 0.37], [0.365, 0.4]], 14), {at: [sx, 0, sz], smooth: 45, ...BRIGHT_GOLD})
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU + PI / 4
      s.add('wood', tube([[sx + 0.22 * cos(a), 0.38, sz + 0.22 * sin(a)], [sx + 0.28 * cos(a), 0, sz + 0.28 * sin(a)]], 0.036, {n: 6, straight: true}), {...WOOD_DARK})
    }
  }
}

function chandelier(s) {
  // Round brass chandelier hanging over the center game table with warm glowing orbs, crescent moons and stars!
  const cx = -0.25, cy = 3.18, cz = -7.35, R = 1.12
  // Central brass suspension rod up to tent ceiling hub
  s.add('brass', tube([[cx, cy + 0.38, cz], [cx, 4.5, cz]], 0.035, {n: 8, straight: true}), {smooth: 45, ...BRIGHT_GOLD})
  s.add('brass', turned([[0.22, 0], [0.16, 0.12], [0.06, 0.25], [0, 0.28]], 12), {at: [cx, cy + 0.25, cz], smooth: 45, ...BRIGHT_GOLD})
  // Double concentric brass rings
  s.add('brass', ring(R, 0.042, {n: 28, m: 8}).rotateX(PI / 2), {at: [cx, cy, cz], smooth: 45, ...BRIGHT_GOLD})
  s.add('brass', ring(R * 0.72, 0.028, {n: 24, m: 6}).rotateX(PI / 2), {at: [cx, cy + 0.14, cz], smooth: 45, ...BRIGHT_GOLD})
  // 6 spokes + hanging glowing orbs, crescent moons and stars
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.2
    const px = cx + R * cos(a), pz = cz + R * sin(a)
    s.add('brass', tube([[cx, cy + 0.32, cz], [px, cy, pz]], 0.02, {n: 5, straight: true}), {...BRIGHT_GOLD})
    // Hanging warm globe lamp
    s.add('brass', tube([[px, cy, pz], [px, cy - 0.22, pz]], 0.012, {n: 4, straight: true}), {...BRASS})
    s.add('lamp', ball(0.11, 2), {at: [px, cy - 0.28, pz], ...LAMP_WARM})
    // Hanging star or crescent charm between globes
    const am = a + PI / 6
    const mx = cx + R * 0.96 * cos(am), mz = cz + R * 0.96 * sin(am)
    s.add('brass', tube([[mx, cy, mz], [mx, cy - 0.34, mz]], 0.01, {n: 4, straight: true}), {...BRASS})
    if (i % 2 === 0) {
      s.add('lamp', star(0.11, 0.05, 0.02, 5), {at: [mx, cy - 0.42, mz], ...LAMP_SOFT})
    } else {
      s.add('lamp', ring(0.095, 0.028, {n: 14, m: 6, arc: PI * 1.25}).rotateZ(0.4), {at: [mx, cy - 0.42, mz], ...LAMP_SOFT})
    }
  }
}
