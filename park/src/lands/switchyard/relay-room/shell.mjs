// Dark industrial workshop shell: gray-blue tiled floor with tape marks, steel walls & rafters, caged ceiling lamps, neon tubes, and backlit RELAY WORKS sign.
import {Set3, T, V, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {cog, sheet} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BRASS, BRIGHT_GOLD, ENAMEL_NAVY, FLOOR_TILE, LAMP_WARM, NEON_CYAN, NEON_PINK, ROBOT_YELLOW, SLATE_DARK, STEEL_WORN} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('shell')
  workshopFloor(s)
  wallsAndCeiling(s)
  ceilingLamps(s)
  neonWallTubes(s)
  relayWorksSign(s)
  return {group: s.finish()}
}

function workshopFloor(s) {
  // Gray-blue worn tiled workshop floor (double-sided!)
  s.add('stone', sheet((u, v) => spot(-0.5 + v * 12.5, -5.8 + u * 12.2, 0), 16, 16), {side: 'both', smooth: 25, ...FLOOR_TILE})
  // Yellow floor safety tape marks where the giant robot will stand
  for (const [d, r, w, l] of [[4.2, -1.6, 0.08, 1.4], [4.9, -1.0, 1.3, 0.08], [3.6, -0.35, 0.08, 0.9]]) {
    const m = frameAt(d, r, 0.008, 0, 1)
    s.add('enamel', block(w, 0.008, l, 0.002).applyMatrix4(m), {...ROBOT_YELLOW})
  }
  // Tiny colorful paint drops on the floor near the spray booths & hobby counter
  for (const [d, r, col] of [[2.8, -1.1, '#ff48a8'], [3.3, -1.45, '#38e8ec'], [3.9, -1.25, '#ffd048'], [2.5, -0.65, '#ff48a8']]) {
    s.add('enamel', ball(0.055, 1).scale(1.3, 0.12, 1.1), {at: spot(d, r, 0.008), a: col, b: '#221428', c: '#ffffff'})
  }
}

function wallsAndCeiling(s) {
  // Back wall (d = 8.4), left wall (r = -4.2), right wall (r = +5.2), and dark industrial ceiling (y = 5.4)
  s.add('stone', block(13, 6.2, 0.35, 0.03).applyMatrix4(frameAt(8.5, 0.5, 3.0, 0, 1)), {...SLATE_DARK})
  s.add('stone', block(0.35, 6.2, 12, 0.03).applyMatrix4(frameAt(4.8, -4.1, 3.0, 0, 1)), {...SLATE_DARK})
  s.add('stone', block(0.35, 6.2, 12, 0.03).applyMatrix4(frameAt(4.8, 5.2, 3.0, 0, 1)), {...SLATE_DARK})
  s.add('stone', block(14, 0.25, 13, 0.02).applyMatrix4(frameAt(4.5, 0.5, 5.45, 0, 1)), {...SLATE_DARK})
  // Industrial ceiling steel I-beams
  for (const d of [2.5, 4.8, 7.2]) {
    s.add('steel', block(11, 0.28, 0.22, 0.02).applyMatrix4(frameAt(d, 0.5, 5.18, 0, 1)), {...STEEL_WORN})
  }
}

function ceilingLamps(s) {
  // Industrial caged round ceiling lamps glowing warm amber!
  const spots = [[2.8, -2.15, 4.25], [6.2, -2.65, 4.1], [6.0, 0.9, 4.05], [3.4, 2.85, 4.35]]
  for (const [d, r, y] of spots) {
    const p = spot(d, r, y)
    s.add('steel', tube([[p[0], 5.3, p[2]], [p[0], y + 0.22, p[2]]], 0.03, {n: 6, straight: true}), {...STEEL_WORN})
    s.add('brass', turned([[0.52, 0], [0.46, 0.14], [0.22, 0.28], [0, 0.32]], 14), {at: p, smooth: 40, ...BRASS})
    s.add('lamp', ball(0.28, 2).scale(1.15, 0.72, 1.15), {at: [p[0], y - 0.06, p[2]], ...LAMP_WARM})
    s.add('steel', ring(0.46, 0.022, {n: 16, m: 6}).rotateX(PI / 2), {at: [p[0], y - 0.08, p[2]], ...STEEL_WORN})
  }
}

function neonWallTubes(s) {
  // Glowing cyan & pink neon tubes running along the left and back workshop walls
  s.add('lamp', tube([spot(3.2, -3.85, 3.65), spot(7.8, -3.85, 3.65)], 0.038, {n: 8, straight: true}), {...NEON_CYAN})
  s.add('lamp', tube([spot(3.4, -3.85, 3.4), spot(7.8, -3.85, 3.4)], 0.035, {n: 8, straight: true}), {...NEON_PINK})
  s.add('lamp', tube([spot(7.9, -1.5, 4.15), spot(7.9, 4.5, 4.15)], 0.042, {n: 8, straight: true}), {...NEON_CYAN})
  s.add('lamp', tube([spot(7.9, 0.6, 3.92), spot(7.9, 4.5, 3.92)], 0.038, {n: 8, straight: true}), {...NEON_PINK})
}

function relayWorksSign(s) {
  // Backlit extruded metal "RELAY WORKS" sign on the upper-right back wall (d=7.6, r=3.1, y=3.55)!
  const m = frameAt(7.6, 3.1, 3.55, -0.1, 1.08)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)
  // Riveted bronze plaque frame & decorative corner gears
  put('brass', block(3.45, 0.88, 0.14, 0.03), {smooth: 30, ...BRASS})
  put('enamel', block(3.25, 0.68, 0.18, 0.02), {smooth: 25, ...ENAMEL_NAVY})
  put('brass', cog(0.32, {teeth: 10, deep: 0.06}).translate(-1.72, -0.22, -0.02), {...BRASS})
  put('brass', cog(0.38, {teeth: 12, deep: 0.06}).translate(1.85, 0.25, -0.02), {...BRIGHT_GOLD})
  // Crisp glowing backlit extruded metal "RELAY WORKS" lettering!
  const {geo: word} = lettering('RELAY WORKS', 0.34, 0.055, {thick: 0.22, thin: 0.11, gap: 0.11, lean: 0.14})
  put('lamp', word.translate(0, -0.17, 0.11), {...LAMP_WARM})
}
