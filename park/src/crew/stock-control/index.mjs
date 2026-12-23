// Stock control (x -57..-44.2): receiving desk, scan gate over the cart route, cage bay and pallet jack.
import {STEELD, INK, mixc, HAZ, SLATE, SIG, PI, AMBER, RED, PAPER, GREEN, SUN, TEAL2, PLUM2, SKY2} from '../room-kit.mjs'

export function buildStockControlRoom({bx, cyl, discX, group, rect, chevron, sign, put, dot, beam}) {
  const rollCage = (x, z, col, y0, lh = 0.6) => {
    const w = 0.4,
      d = 0.35,
      hh = 1.7
    bx(x - w, x + w, y0 + 0.1, y0 + 0.16, z - d, z + d, STEELD)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        cyl(x + sx * w, y0 + 0.16, y0 + hh, z + sz * d, 0.02, STEELD)
        discX(x + sx * (w - 0.06), y0 + 0.06, z + sz * (d - 0.06), 0.06, 0.05, INK)
      }
    for (const yy of [0.55, 1.05, 1.5, hh - 0.02]) {
      bx(x - w, x + w, y0 + yy, y0 + yy + 0.02, z - d, z - d + 0.02, STEELD)
      bx(x - w, x + w, y0 + yy, y0 + yy + 0.02, z + d - 0.02, z + d, STEELD)
      bx(x - w, x - w + 0.02, y0 + yy, y0 + yy + 0.02, z - d, z + d, STEELD)
      bx(x + w - 0.02, x + w, y0 + yy, y0 + yy + 0.02, z - d, z + d, STEELD)
    }
    for (let i = 0; i < 6; i++)
      bx(x - w + 0.1 + i * 0.12, x - w + 0.11 + i * 0.12, y0 + 0.2, y0 + hh - 0.02, z + d - 0.012, z + d - 0.004, '#b9c3d0')
    bx(x - w + 0.04, x + w - 0.04, y0 + 0.18, y0 + 0.18 + lh, z - d + 0.04, z + d - 0.04, col)
    bx(x - w + 0.04, x + w - 0.04, y0 + 0.18 + lh, y0 + 0.22 + lh, z - d + 0.04, z + d - 0.04, mixc(col, '#ffffff', 0.35))
    bx(x - 0.13, x + 0.13, y0 + 1.02, y0 + 1.24, z + d, z + d + 0.02, HAZ)
    bx(x - 0.1, x + 0.1, y0 + 1.1, y0 + 1.14, z + d + 0.02, z + d + 0.03, INK)
    bx(x - 0.1, x + 0.02, y0 + 1.17, y0 + 1.19, z + d + 0.02, z + d + 0.03, INK)
  }
  // ---------------------------------------------------------------------------------------------------
  // OPS STOCK CONTROL (L0, x -57..-44.2): slate and hazard yellow
  // ---------------------------------------------------------------------------------------------------
  group('crewfit0')
  {
    const F = 0
    // the 1.8 m cart route, marked: dashed edge lines and east-pointing chevrons (route z 41.1..42.9, x -58 to -45.25)
    for (let x = -57.6; x < -45.6; x += 1.6) {
      rect([x, 41.04], [x + 0.8, 41.12], F, HAZ, 0.012)
      rect([x, 42.88], [x + 0.8, 42.96], F, HAZ, 0.012)
    }
    for (let x = -56.6; x < -46; x += 2.6) chevron(x, F + 0.012, 42, 0.5, 0.36, HAZ, 1)
    // scan gate: an RFID arch over the route, hazard feet, reader faces, lit cyan scan strip, "Scan in" both ways
    {
      const gx = -55.2
      // The new reader boots line up with the columns. Their north foot's inside edge stays past 42.9 m.
      for (const z of [40.155, 43.132]) {
        bx(gx - 0.15, gx + 0.15, F, 3.3, z - 0.15, z + 0.15, SLATE)
        bx(gx - 0.2, gx + 0.2, F, F + 0.28, z - 0.2, z + 0.2, HAZ)
        bx(gx - 0.205, gx + 0.205, F + 0.09, F + 0.14, z - 0.205, z + 0.205, INK)
        bx(gx - 0.1, gx + 0.1, F + 1.1, F + 1.55, z + (z < 41 ? 0.15 : -0.15) - 0.01, z + (z < 41 ? 0.15 : -0.15) + 0.01, INK)
        bx(gx - 0.07, gx + 0.07, F + 1.15, F + 1.5, z + (z < 41 ? 0.16 : -0.16) - 0.005, z + (z < 41 ? 0.16 : -0.16) + 0.005, SIG, true)
      }
      bx(gx - 0.2, gx + 0.2, 3.3, 3.78, 39.94, 43.35, SLATE)
      bx(gx - 0.205, gx + 0.205, 3.74, 3.78, 39.94, 43.35, HAZ)
      bx(gx - 0.06, gx + 0.06, 3.27, 3.3, 40.36, 42.93, SIG, true)
      sign('Scan in', gx - 0.22, 3.54, 41.645, 2.2, 0.36, HAZ, -PI / 2, INK)
      sign('Scan in', gx + 0.22, 3.54, 41.645, 2.2, 0.36, HAZ, PI / 2, INK)
      for (const z of [40.155, 43.132]) chevron(gx, F + 0.014, z, 0.3, 0.24, INK, 1)
    }
    // receiving desk against the QA block: scanners in cradles, label printer, two monitors, the heading plate above
    {
      bx(-53.4, -49.8, F, F + 1.04, 37.62, 38.45, SLATE)
      bx(-53.4, -49.8, F + 0.62, F + 0.66, 38.45, 38.5, HAZ)
      bx(-53.46, -49.74, F + 1.04, F + 1.1, 37.62, 38.52, '#d9dee6')
      bx(-53.46, -49.74, F + 1.04, F + 1.1, 38.5, 38.55, HAZ)
      for (const [x, z0] of [[-52.7, 0], [-51.3, 0]]) {
        bx(x - 0.04, x + 0.04, F + 1.1, F + 1.2, 37.95, 38.03, INK)
        bx(x - 0.3, x + 0.3, F + 1.2, F + 1.62, 38.03, 38.09, INK)
        bx(x - 0.27, x + 0.27, F + 1.23, F + 1.59, 38.09, 38.1, '#1f3a58', true)
        for (let k = 0; k < 3; k++)
          bx(x - 0.22, x - 0.22 + 0.2 + 0.14 * k, F + 1.3 + 0.09 * k, F + 1.33 + 0.09 * k, 38.1, 38.11, k % 2 ? SIG : AMBER, true)
      }
      for (const x of [-50.5, -50.2, -49.9]) {
        bx(x - 0.04, x + 0.04, F + 1.1, F + 1.22, 38.2, 38.32, INK)
        put('box', x, F + 1.3, 38.26, 0.045, 0.2, 0.05, HAZ, 0.5, 0, 0)
        dot(x, F + 1.35, 38.2, 0.014, RED, true)
      }
      bx(-50.95, -50.6, F + 1.1, F + 1.3, 38.12, 38.36, PAPER)
      bx(-50.9, -50.65, F + 1.1, F + 1.12, 38.36, 38.58, '#ffffff')
      dot(-50.7, F + 1.25, 38.37, 0.014, GREEN, true)
      put('post', -52.0, F + 1.12, 38.25, 0.16, 0.04, 0.16, INK)
      put('post', -52.0, F + 1.15, 38.25, 0.13, 0.02, 0.13, HAZ)
      sign('Stock control', -51.6, F + 1.8, 37.64, 3.3, 0.34, HAZ, PI, INK)
    }
    // tote scale beside the desk
    bx(-49.7, -48.8, F, F + 0.12, 37.95, 38.85, STEELD)
    bx(-49.7, -48.8, F + 0.12, F + 0.15, 37.95, 38.85, HAZ)
    bx(-49.7, -49.6, F + 0.15, F + 1.15, 38.7, 38.8, INK)
    bx(-49.78, -49.55, F + 1.15, F + 1.4, 38.6, 38.9, INK)
    bx(-49.77, -49.56, F + 1.2, F + 1.35, 38.6, 38.61, AMBER, true)
    bx(-49.5, -49.0, F + 0.15, F + 0.45, 38.1, 38.6, SUN)
    bx(-49.52, -48.98, F + 0.45, F + 0.48, 38.08, 38.62, mixc(SUN, '#ffffff', 0.3))
    // blade sign hung over the desk aisle, readable down the cross aisle from both ends
    for (const z of [38.4, 40.0]) beam([-51.6, 5.1, z], [-51.6, 4.05, z], 0.012, INK)
    bx(-51.66, -51.54, 3.55, 4.05, 38.2, 40.2, SLATE)
    bx(-51.67, -51.53, 3.55, 3.58, 38.2, 40.2, HAZ)
    sign('Stock control', -51.68, 3.8, 39.2, 1.9, 0.4, HAZ, -PI / 2, INK)
    sign('Stock control', -51.52, 3.8, 39.2, 1.9, 0.4, HAZ, PI / 2, INK)
    // cage bay: taped outline, four loaded cages in a row against the Totes block, two nested empties by the cold block
    rect([-48.5, 37.75], [-48.42, 39.2], F, HAZ, 0.012)
    rect([-44.8, 37.75], [-44.72, 39.2], F, HAZ, 0.012)
    rect([-48.5, 39.12], [-44.72, 39.2], F, HAZ, 0.012)
    rollCage(-48.0, 38.45, TEAL2, F, 0.9)
    rollCage(-47.1, 38.45, SUN, F, 0.5)
    rollCage(-46.2, 38.45, PLUM2, F, 1.0)
    rollCage(-45.3, 38.45, SKY2, F, 0.7)
    sign('Cage bay', -46.65, F + 1.78, 37.64, 1.7, 0.3, SLATE, PI, HAZ)
    rollCage(-56.3, 38.45, '#8a96a8', F, 0.0)
    rollCage(-56.15, 38.65, '#8a96a8', F, 0.0)
  }
}
