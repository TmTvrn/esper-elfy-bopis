// The team briefing area (x -65.5..-57, z 44..55.5): amber and slate blue.
import {INK, WHITE, AMBER, GREEN, IVORY, PI, STEEL, SIG, TEAL2} from './room-kit.mjs'
import {randomAt} from '../core/random.mjs'
import {plant} from '../core/planting.mjs'

export function buildBriefingArea({group, bx, discZ, sign, cyl, beam, dot, box, rect, put}) {
  // =====================================================================================================
  // STATION: BRIEF TEAM BRIEFING (x -65.5..-57, z 44..55.5)    amber and slate blue
  // Screen and dais at the south end, benches facing it, perch rail behind, radio wall, drinks station.
  // =====================================================================================================
  group('crewfit0')
  {
    const S = 0.08,
      AMB = '#ffc247',
      SL = '#3b4f7c',
      PALE = '#d9deea'
    // screen wall (west part of the south edge, entrance stays open on the east) facing north
    bx(-65.0, -59.6, S, S + 3.9, 44.12, 44.3, SL)
    bx(-64.6, -60.0, S + 0.95, S + 3.55, 44.3, 44.4, INK)
    bx(-64.5, -60.1, S + 1.05, S + 3.45, 44.4, 44.43, '#7fe8ff', true)
    bx(-64.4, -60.2, S + 3.05, S + 3.3, 44.43, 44.45, AMB, true)
    for (let i = 0; i < 4; i++)
      bx(-64.4 + i * 1.1, -64.4 + i * 1.1 + 0.95, S + 1.25, S + 2.8, 44.43, 44.45, [WHITE, AMBER, '#ff9ab8', GREEN][i], true)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        bx(-64.3 + i * 1.1, -64.3 + i * 1.1 + 0.55 - j * 0.05, S + 1.45 + j * 0.3, S + 1.52 + j * 0.3, 44.45, 44.46, '#2c3550', true)
    discZ(-64.1, S + 3.18, 44.5, 0.09, 0.02, IVORY, true)
    sign('Team briefing', -62.3, S + 3.7, 44.46, 3.0, 0.46, AMB, PI, INK)
    // presenter dais, lectern with a lit mark, mic on a boom
    bx(-64.6, -59.4, S, S + 0.14, 44.4, 46.3, SL)
    bx(-64.6, -59.4, S + 0.14, S + 0.17, 44.4, 46.3, AMB)
    bx(-61.0, -60.4, S + 0.17, S + 1.2, 45.3, 45.9, SL)
    bx(-61.04, -60.36, S + 1.2, S + 1.25, 45.26, 45.94, AMB)
    // Mark faces the benches to the north. Mic reaches the presenter on the screen side.
    discZ(-60.7, S + 0.8, 45.91, 0.14, 0.03, AMB, true)
    cyl(-60.5, S + 1.25, S + 1.49, 45.7, 0.018, STEEL)
    beam([-60.5, S + 1.49, 45.7], [-60.7, S + 1.65, 45.3], 0.018, STEEL)
    dot(-60.7, S + 1.65, 45.3, 0.055, INK)
    // radio wall: overlay the Radios locker with cradles, LEDs and a charge bar
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 13; c++) {
        const z = 45.7 + c * 0.49,
          y = S + 0.95 + r * 0.7
        bx(-64.69, -64.65, y - 0.2, y + 0.3, z - 0.17, z + 0.17, '#11101f')
        box(-64.63, y, z, 0.04, 0.3, 0.12, randomAt(c + r * 9) > 0.5 ? '#46506e' : '#2c3550')
        dot(-64.61, y + 0.2, z + 0.07, 0.022, (c + r) % 3 ? GREEN : AMBER, true)
      }
    bx(-64.66, -64.62, S + 0.62, S + 0.66, 45.6, 52, SIG, true)
    sign('Radios', -64.64, S + 2.42, 48.8, 1.6, 0.4, AMB, PI / 2, INK)
    // bench cushions in amber and blue, plus a little lamp on each bench end
    for (const bz of [47.4, 49.6, 51.8])
      for (const bxx of [-64.2, -59.7])
        for (let k = 0; k < 2; k++)
          bx(
            bxx + 0.1 + k * 1.1,
            bxx + 1.2 + k * 1.1,
            S + 0.58,
            S + 0.64,
            bz + 0.05,
            bz + 0.55,
            (k + (bz > 49 ? 1 : 0)) % 2 ? AMB : '#6d86c4',
          )
    rect([-61.3, 46.6], [-60.2, 53], S, AMB, 0.012)
    for (let i = 0; i < 6; i++) dot(-60.75, S + 0.03, 47.2 + i * 1.0, 0.045, '#fff1c4', true)
    // perch rail behind the last row, aisle left open
    for (const [x0, x1] of [[-64.2, -61.9], [-59.6, -57.5]]) {
      const n = Math.ceil((x1 - x0) / 1.1)
      for (let i = 0; i <= n; i++) cyl(x0 + ((x1 - x0) * i) / n, S, S + 0.9, 53.3, 0.035, '#8a96a8')
      bx(x0 - 0.05, x1 + 0.05, S + 0.9, S + 0.96, 53.25, 53.35, AMB)
      bx(x0, x1, S + 0.2, S + 0.23, 53.27, 53.33, '#8a96a8')
    }
    // rota cards over the briefing board
    bx(-63.6, -58.2, S + 2.3, S + 3.9, 55.36, 55.46, SL)
    for (let c = 0; c < 12; c++)
      for (let r = 0; r < 4; r++)
        bx(
          -63.5 + c * 0.44,
          -63.5 + c * 0.44 + 0.38,
          S + 2.4 + r * 0.36,
          S + 2.4 + r * 0.36 + 0.3,
          55.32,
          55.36,
          [AMB, TEAL2, '#ff9ab8', '#2c3550', PALE][(c * 2 + r * 3) % 5],
        )
    sign('Rota', -60.9, S + 4.1, 55.3, 1.4, 0.34, AMB, 0, INK)
    // acoustic baffles and pendants, planters, drinks station by the door
    for (let i = 0; i < 8; i++) bx(-64.3 + 0.9 * i, -64.3 + 0.9 * i + 0.06, S + 3.9, S + 5.1, 46.4, 53.2, [AMB, PALE, SL, '#6d86c4'][i % 4])
    for (const [x, z] of [[-62.8, 46.2], [-58.6, 46.2], [-62.8, 52.9], [-58.6, 52.9]]) {
      beam([x, 5.2, z], [x, S + 3.7, z], 0.012, INK)
      put('seed', x, S + 3.5, z, 0.2, 0.26, 0.2, AMB, 0, 0, 0, true)
    }
    for (const [x, z, h] of [[-57.7, 54.7, 0], [-65.1, 54.3, 1]]) {
      bx(x - 0.45, x + 0.45, S, S + 0.5, z - 0.45, z + 0.45, SL)
      bx(x - 0.5, x + 0.5, S + 0.5, S + 0.55, z - 0.5, z + 0.5, AMB)
      plant(x, S + 0.55, z, 0.5, h + 1)
    }
    bx(-58.5, -57.2, S, S + 0.95, 44.7, 46.4, SL)
    bx(-58.55, -57.15, S + 0.95, S + 1.0, 44.65, 46.45, PALE)
    put('post', -57.75, S + 1.25, 45.0, 0.12, 0.5, 0.12, STEEL)
    put('round', -57.75, S + 1.55, 45.0, 0.14, 0.1, 0.14, AMB)
    for (let i = 0; i < 4; i++) put('post', -58.3 + 0.12 * i, S + 1.07, 45.9, 0.045, 0.1, 0.045, [AMB, WHITE, '#ff9ab8', TEAL2][i])
    sign('Tea and coffee', -57.85, S + 2.0, 44.62, 1.3, 0.3, SL, 0, AMB)
    sign('Welcome', -58.8, S + 2.6, 43.95, 1.5, 0.36, AMB, 0, INK)
    bx(-59.9, -57.6, S + 2.4, S + 2.8, 43.9, 44.0, AMB)
  }
}
