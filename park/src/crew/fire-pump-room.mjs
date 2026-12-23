// The fire pumps (x -49.5..-40.15, z 0..11) on their skid line, with the red keep-clear floor.
import {FIREQ, PAPER, FIREQD, SIG, GREEN, AMBER, RED, STEEL, GLASS, IVORY, PI, STEELD, INK, WATER} from './room-kit.mjs'

export function buildFirePumpRoom({group, rect, put, bx, dot, discX, discZ, beam, sign}) {
  // FIRE PUMPS (L0, x -49.5..-40.15, z 0..11): fire red and water blue. Pumps on the east partition (z 0..9), lane x -45..-43 kept clear
  // ---------------------------------------------------------------------------------------------------
  group('crewfit0')
  {
    const F = 0,
      XW = -40.15
    // floor: red keep-clear border round the pump zone and a hatched lane edge
    rect([-44.7, 3.95], [-44.6, 9.9], F, FIREQ, 0.012)
    rect([-44.7, 3.95], [-40.2, 4.05], F, FIREQ, 0.012)
    rect([-44.7, 9.8], [-40.2, 9.9], F, FIREQ, 0.012)
    for (let z = 4.2; z < 9.7; z += 0.55) put('box', -44.65, F + 0.014, z + 0.2, 0.12, 0.01, 0.45, PAPER, 0, 0.6, 0)
    // controllers: two tall red enclosures on the wall, lamps and a window
    for (const z0 of [0.5, 1.45]) {
      bx(XW - 0.45, XW, F, F + 1.95, z0, z0 + 0.85, FIREQ)
      bx(XW - 0.47, XW - 0.45, F + 0.1, F + 1.85, z0 + 0.05, z0 + 0.8, FIREQD)
      bx(XW - 0.48, XW - 0.47, F + 1.3, F + 1.7, z0 + 0.15, z0 + 0.7, '#1f3a58', true)
      bx(XW - 0.485, XW - 0.48, F + 1.4, F + 1.45, z0 + 0.2, z0 + 0.55, SIG, true)
      dot(XW - 0.49, F + 1.1, z0 + 0.2, 0.03, GREEN, true)
      dot(XW - 0.49, F + 1.1, z0 + 0.34, 0.03, AMBER, true)
      dot(XW - 0.49, F + 1.1, z0 + 0.48, 0.03, RED, true)
      bx(XW - 0.5, XW - 0.47, F + 0.8, F + 0.95, z0 + 0.7, z0 + 0.76, STEEL)
    }
    // hose reel cabinet
    bx(XW - 0.35, XW, F + 0.8, F + 1.95, 3.05, 3.95, FIREQ)
    bx(XW - 0.37, XW - 0.35, F + 0.95, F + 1.8, 3.12, 3.88, GLASS)
    discX(XW - 0.4, F + 1.37, 3.5, 0.3, 0.05, FIREQD)
    discX(XW - 0.43, F + 1.37, 3.5, 0.18, 0.05, '#ffe0b0')
    bx(XW - 0.4, XW - 0.35, F + 1.82, F + 1.92, 3.3, 3.7, IVORY)
    // two fire pumps on skids, water supply header from the west
    for (const [zc, tag] of [[5.0, 'Pump 1'], [7.0, 'Pump 2']]) {
      bx(-43.05, XW - 0.1, F, F + 0.14, zc - 0.55, zc + 0.55, '#3a3f58')
      put('post', -41.5, F + 0.55, zc, 0.34, 1.1, 0.34, FIREQ, 0, 0, PI / 2)
      for (let k = 0; k < 6; k++) discX(-41.95 + k * 0.18, F + 0.55, zc, 0.365, 0.04, FIREQD)
      discX(-40.62, F + 0.55, zc, 0.3, 0.05, STEELD)
      discX(-42.5, F + 0.55, zc, 0.5, 0.3, FIREQ)
      discX(-42.7, F + 0.55, zc, 0.35, 0.06, FIREQD)
      discZ(-42.5, F + 0.75, zc - 0.32, 0.1, 0.03, PAPER)
      discZ(-42.5, F + 0.75, zc - 0.335, 0.075, 0.02, INK)
      beam([-42.5, F + 0.9, zc], [-42.5, 2.2, zc], 0.11, FIREQ)
      for (const y of [F + 1.5]) {
        discX(-42.5, y, zc, 0.17, 0.05, STEELD)
      }
      beam([-44.3, F + 0.55, zc], [-42.65, F + 0.55, zc], 0.13, WATER)
      discX(-43.05, F + 0.55, zc, 0.2, 0.06, STEELD)
      discX(-43.9, F + 0.55, zc, 0.17, 0.05, STEELD)
      sign(tag, -43.07, F + 0.38, zc, 0.85, 0.2, FIREQD, -PI / 2, IVORY)
    }
    beam([-42.5, 2.2, 4.9], [-42.5, 2.2, 7.1], 0.12, FIREQ)
    beam([-42.5, 2.2, 7.1], [-42.5, 4.1, 7.1], 0.12, FIREQ)
    beam([-42.5, 4.1, 0.6], [-42.5, 4.1, 9.6], 0.12, FIREQ)
    for (const z of [0.6, 2.6, 4.6, 6.6, 8.6]) beam([-42.5, 4.1, z], [-42.5, 5.0, z], 0.015, INK)
    beam([-44.3, F + 0.55, 4.4], [-44.3, F + 0.55, 9.0], 0.2, WATER)
    beam([-44.3, F + 0.55, 9.0], [-44.3, 4.6, 9.0], 0.18, WATER)
    beam([-44.3, 4.6, 9.0], [-42.6, 4.1, 9.0], 0.18, WATER)
    for (const z of [4.4, 9.0]) discZ(-44.3, F + 0.55, z + (z < 5 ? -0.05 : 0.05), 0.24, 0.06, STEELD)
    for (const y of [1.2, 2.2]) {
      discZ(-44.3, y, 9.0 - 0.0, 0.14, 0.04, FIREQ)
      discZ(-44.3, y, 9.04, 0.05, 0.05, STEELD)
    }
    // jockey pump and a pressure vessel at the end of the wall
    bx(-42.4, XW - 0.1, F, F + 0.1, 8.25, 8.95, '#3a3f58')
    put('post', -41.3, F + 0.35, 8.6, 0.17, 0.7, 0.17, WATER, 0, 0, PI / 2)
    discX(-42.0, F + 0.35, 8.6, 0.26, 0.2, WATER)
    // heading plates: on the wall over the pumps, and a blade over the lane that the south door sees first
    sign('Fire pumps', XW - 0.05, F + 1.95, 5.95, 1.9, 0.4, FIREQ, -PI / 2, IVORY)
    for (const x of [-44.7, -43.3]) beam([x, 5.1, 3.6], [x, 4.0, 3.6], 0.012, INK)
    bx(-45.1, -42.9, 3.45, 3.95, 3.54, 3.66, FIREQD)
    sign('Fire pumps', -44, 3.7, 3.52, 2.1, 0.4, FIREQ, 0, IVORY)
    sign('Fire pumps', -44, 3.7, 3.68, 2.1, 0.4, FIREQ, PI, IVORY)
  }
}
