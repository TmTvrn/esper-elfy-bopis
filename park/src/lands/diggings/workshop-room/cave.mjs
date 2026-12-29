// Crystal cave shell: dark hexagon-tiled floor with scattered gears, faceted purple cave rock with glowing pink quartz crystals, ceiling pipes, and riveted BOLT CREW banner.
import {Set3, T, V, block, turned, tube, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {cog, gem, sheet} from '../../../style/pbr/parts.mjs'
import {lettering} from '../../../style/pbr/lettering.mjs'
import {BRASS, CAVE_PURPLE, CORE_CYAN, CRYSTAL_PINK, ENAMEL_NAVY, FLOOR_HEX, HAZARD_YELLOW, STEEL_WORN} from './looks.mjs'
import {frameAt, spot} from './parts.mjs'

export const ready = true

export function build() {
  const s = new Set3('cave')
  hexFloor(s)
  purpleCaveWalls(s)
  pinkCrystals(s)
  boltCrewBanner(s)
  return {group: s.finish()}
}

function hexFloor(s) {
  // Dark glossy slate workshop floor (double-sided!)
  s.add('stone', sheet((u, v) => spot(-0.5 + v * 12.5, -4.5 + u * 10.5, 0), 16, 16), {side: 'both', smooth: 25, ...FLOOR_HEX})
  // Subtle raised hexagonal rubber floor tiles along the visible aisle
  for (let row = 0; row < 8; row++) {
    const d = 1.6 + row * 0.85
    const rOff = (row % 2) * 0.42
    for (let col = -1; col <= 2; col++) {
      const r = -0.35 + col * 0.84 + rOff
      s.add('stone', turned([[0.38, 0], [0.38, 0.012], [0, 0.014]], 6).applyMatrix4(frameAt(d, r, 0, PI / 6, 1)), {smooth: 0, ...FLOOR_HEX})
    }
  }
  // Scattered brass gears & bolts on the workshop floor
  for (const [d, r, sc, rot] of [[2.85, 0.32, 0.09, 0.4], [3.65, -0.08, 0.07, 1.1], [4.9, 0.55, 0.08, 0.7]]) {
    s.add('brass', cog(sc, {teeth: 8, deep: 0.02}).rotateX(PI / 2).applyMatrix4(frameAt(d, r, 0.022, rot, 1)), {...BRASS})
  }
}

function purpleCaveWalls(s) {
  // Closing cave back wall, ceiling and side walls so zero outside sky leaks
  s.add('stone', block(13, 6.4, 0.4, 0.05).applyMatrix4(frameAt(10.4, 0.5, 3.1, 0, 1)), {...CAVE_PURPLE})
  s.add('stone', block(14, 0.4, 13, 0.05).applyMatrix4(frameAt(5.2, 0.5, 5.4, 0, 1)), {...CAVE_PURPLE})
  s.add('stone', block(0.4, 6.4, 13, 0.05).applyMatrix4(frameAt(5.2, 4.4, 3.1, 0, 1)), {...CAVE_PURPLE})
  s.add('stone', block(0.4, 6.4, 13, 0.05).applyMatrix4(frameAt(5.2, -3.4, 3.1, 0, 1)), {...CAVE_PURPLE})

  // Sharp faceted purple cave rock ledges above the left workbench framing the glowing crystals & BOLT CREW banner
  const rocks = [
    [2.1, -2.18, 2.7, 1.05, 0.8, 0.95],
    [3.2, -2.28, 3.25, 1.15, 0.85, 1.05],
    [4.8, -2.55, 3.85, 1.25, 0.9, 1.1],
    [6.5, -2.35, 3.1, 1.15, 0.85, 1.05],
    [7.8, -2.35, 2.85, 1.15, 0.85, 1.05],
    [2.5, -2.15, 4.05, 1.3, 0.95, 1.15],
  ]
  for (const [d, r, y, sx, sy, sz] of rocks) {
    s.add('stone', ball(1, 1).scale(sx, sy, sz).rotateY(d * 0.7).rotateZ(0.3), {at: spot(d, r, y), smooth: 0, ...CAVE_PURPLE})
  }
  // Curved industrial ceiling conduits arching across the upper-right with cyan glow strips
  const pipe1 = [spot(8.4, 1.4, 4.9), spot(7.4, 2.3, 4.05), spot(6.2, 3.4, 3.85)]
  const pipe2 = [spot(8.8, 1.9, 5.1), spot(7.8, 2.9, 4.35), spot(6.6, 3.9, 4.15)]
  s.add('steel', tube(pipe1, 0.16, {n: 10}), {smooth: 45, ...STEEL_WORN})
  s.add('brass', tube(pipe2, 0.12, {n: 10}), {smooth: 45, ...BRASS})
  s.add('lamp', tube(pipe1.map(([x, y, z]) => [x, y - 0.12, z]), 0.04, {n: 6}), {...CORE_CYAN})
}

function pinkCrystals(s) {
  // Prominent glowing hot-pink faceted quartz crystal clusters erupting right above the workbench signs!
  const clusters = [
    [2.35, -1.68, 2.0, 0.68],
    [3.65, -1.78, 2.04, 0.56],
    [5.6, -1.85, 2.04, 0.48],
    [6.95, -1.85, 2.02, 0.42],
  ]
  for (const [d, r, y, sc] of clusters) {
    const base = spot(d, r, y)
    for (const [dx, dz, tiltX, tiltZ, h, rad] of [
      [0, 0, 0.08, -0.14, 0.9, 0.2],
      [-0.2, 0.12, 0.22, 0.26, 0.6, 0.15],
      [0.22, -0.1, -0.16, -0.32, 0.56, 0.14],
      [0.08, 0.16, 0.28, -0.22, 0.46, 0.12],
      [-0.14, -0.14, -0.24, 0.18, 0.42, 0.11],
    ]) {
      const g = gem(rad * sc, h * sc, 0.14 * sc, 6, 0.11 * sc).rotateX(tiltX).rotateZ(tiltZ)
      s.add('lamp', g, {at: [base[0] + dx * sc, base[1] + 0.12 * sc, base[2] + dz * sc], ...CRYSTAL_PINK})
    }
  }
}

function boltCrewBanner(s) {
  // Riveted steel BOLT CREW banner mounted high on the left cave wall (A4-B6) with hazard stripes, silver gear & thick gold letters!
  const m = frameAt(5.15, -1.52, 2.86, 1.32, 0.94)
  const put = (k, g, opt = {}) => s.add(k, g.clone().applyMatrix4(m), opt)

  // Riveted steel frame & dark navy face
  put('steel', block(2.68, 1.02, 0.14, 0.03), {smooth: 30, ...STEEL_WORN})
  put('enamel', block(2.5, 0.86, 0.18, 0.02), {...ENAMEL_NAVY})
  // Yellow-and-navy diagonal hazard stripe bar along the bottom edge
  for (let i = -5; i <= 5; i++) {
    put('enamel', block(0.18, 0.15, 0.2, 0.008).rotateZ(0.45).translate(i * 0.21, -0.34, 0.01), {...(i % 2 === 0 ? HAZARD_YELLOW : ENAMEL_NAVY)})
  }
  // Silver gear & brass hex nut bolted to the top right of the banner
  put('steel', cog(0.28, {teeth: 10, deep: 0.06}).translate(0.65, 0.46, 0.08), {...STEEL_WORN})
  put('brass', ring(0.14, 0.045, {n: 6, m: 6}).translate(1.02, 0.36, 0.08), {...BRASS})
  // Crisp thick 3D gold "BOLT CREW" lettering
  const {geo: word} = lettering('BOLT CREW', 0.38, 0.07, {thick: 0.24, thin: 0.12, gap: 0.1})
  put('lamp', word.translate(-0.04, -0.1, 0.12), {...HAZARD_YELLOW, k: [1.35, 0, 0, 0]})
}
