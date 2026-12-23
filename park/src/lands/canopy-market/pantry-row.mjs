// Pantry Row, the food court on level 1 against the north wall of the Sky Canteen (x -26.2..-17.7, z 12.4..16.0).
// A back row of coolers faces north and a front row of branded counters faces south, with a shared header rail and one
// mast, and a grow-tower wall at the west end of the aisle. Presentation only: no stock row or schedule row is touched.
import * as T from 'three'
import {V, ctx, sin} from '../../core/scene-context.mjs'

import {PI, INK, IVORY, TEAL, ORANGE, Y1, frame, canvasMat, enamelShop, BRASS, COPPER} from '../../merchandise/pack-printing.mjs'
import {drinks} from './pantry-drinks-bay.mjs'
import {bay2} from './pantry-sweets.mjs'
import {coldCase, cooler, prismmilk} from './pantry-coolers.mjs'
import {chromabyte, gondola} from './pantry-preserves.mjs'
import {sipzip, sipzipKiosk} from '../../merchandise/sipzip.mjs'
import {ghost, icespore, dailyPour} from './pantry-frozen.mjs'

// sign angle that faces the authored front (west)

// Pantry Row banner: plum plate, ivory name, a teal strip and three tiny pack silhouettes (jar, bottle, pouch) in the court's colours.
function prBanner(a, w, h) {
  a.fillStyle = '#7a3a6a'
  a.fillRect(0, 0, w, h)
  a.fillStyle = '#36ae97'
  a.fillRect(0, h * 0.78, w, h * 0.22)
  a.fillStyle = '#ffe7b0'
  a.font = '900 104px "Arial Black","Trebuchet MS",Verdana,sans-serif'
  a.textAlign = 'center'
  a.textBaseline = 'middle'
  a.fillText('PANTRY ROW', w * 0.5, h * 0.4, w * 0.86)
  a.fillStyle = '#fff1c4'
  a.font = '700 28px "Trebuchet MS",Verdana,sans-serif'
  if (a.letterSpacing !== undefined) a.letterSpacing = '6px'
  a.fillText('PACKAGED FOOD AND DRINK', w * 0.5, h * 0.89, w * 0.8)
  a.fillStyle = '#ff964d'
  a.fillRect(w * 0.04, h * 0.12, w * 0.05, h * 0.5)
  a.fillRect(w * 0.91, h * 0.12, w * 0.05, h * 0.5)
}

// ---------------------------------------------------------------------------------------------------------------
export function buildPantryRow() {
  const {group, box, put, beam, sign} = ctx,
    col = frame(0, 0, 0).col
  group('details1')
  const A = frame(0, 0, 0)
  const SOUTH = PI / 2,
    NORTH = -PI / 2,
    EAST = PI

  // ---- Pantry Row: back row of coolers against the Sky Canteen's north wall, facing north ------------------------
  const zc = 12.8
  cooler(frame(-24.6, zc, NORTH), Y1, 3.2, 'tonic')
  cooler(frame(-21.75, zc, NORTH), Y1, 2.3, 'moon')
  prismmilk(frame(-19.9, 12.75, NORTH), Y1)
  // ---- front row, facing south -------------------------------------------------------------------------------
  const zf = 15.25
  chromabyte(frame(-25.3, zf, SOUTH), Y1)
  gondola(frame(-23.4, zf, SOUTH), Y1)
  ghost(frame(-21.2, zf, SOUTH), Y1)
  icespore(frame(-19.35, zf, SOUTH), Y1)
  dailyPour(frame(-18.1, zf, SOUTH), Y1)
  // SipZip water bottles: east end of Pantry Row, north of the Spindle screen. The header's authored front is local -x, so SOUTH used to
  // aim it into the Spindle core wall; -PI/4 turns it north-west, toward the shopping aisle, Pantry Row's coolers and the lane.
  // Nudged 0.1 m east and 0.2 m north so the header's south-west tip clears the Pantry Row mast (-17.62, 15.25).
  sipzipKiosk(frame(-16.95, 15.55, -PI / 4), Y1)
  sipzip(frame(34.8, 35.85, -PI / 4), ctx.D.levels['2'] + 0.08) // SipZip beside the Canyon Daypack, Adventure Club trail wall (A4)

  bay2(frame(-23.6, 16.25, NORTH), Y1)
  drinks(frame(-19.8, 16.25, NORTH), Y1) // Sunpogo cans and Sporesip vials, east of the cookie bay

  // ---- shared identity: header rail, pennants, signs and one mast ------------------------------------------------
  // From the Loop east and from Canopy dining the mast reads "PANTRY ROW" over the Spindle screen; from the Loop north and
  // the lane a lower tier reads the same name; the rail sign faces the shopping aisle and a long plate sits on the back row.
  {
    const x0 = -26.0,
      x1 = -17.7,
      zr = 15.85,
      y = Y1 + 3.0
    beam([x0, y, zr], [x1, y, zr], 0.035, INK)
    // Stepped brass & copper floor plinth shoes and painted contact shadows under every Pantry Row header post
    for (const x of [x0, -22.3, x1]) {
      beam([x, Y1, zr], [x, y, zr], 0.03, INK)
      box(x, Y1 + 0.003, zr, 0.24, 0.006, 0.24, '#241638')
      box(x, Y1 + 0.038, zr, 0.14, 0.075, 0.14, BRASS)
      box(x, Y1 + 0.09, zr, 0.105, 0.03, 0.105, COPPER)
      box(x, y, zr, 0.095, 0.095, 0.095, BRASS)
    }
    for (let i = 0; i < 17; i++) {
      const x = x0 + 0.25 + i * 0.48
      put('tri', x, y - 0.3, zr - 0.02, 0.3, 0.3, 0.02, [TEAL, '#ff4fa8', IVORY, ORANGE, '#8a4cf0', '#ffd23f'][i % 6], PI, 0, 0)
      for (const s of [-1, 1]) put('stone', x + s * 0.11, y - 0.01, zr - 0.015, 0.014, 0.018, 0.014, BRASS)
    }
    sign('Pantry Row', -22.1, y + 0.32, zr - 0.03, 2.8, 0.5, '#7a3a6a', 0, '#ffe7b0')
    box(-22.1, y + 0.58, zr - 0.03, 2.9, 0.03, 0.04, TEAL, 0, 0, 0, true) // lit underline for night
    // mast at the east end: two tiers, east/west on top, north/south below, a lit finial
    // The mast stands just east of the drinks bay, set round to the side of the Dripburger counter as seen from the dining edge.
    const mx = -17.8,
      mz = 16.3
    beam([mx, Y1, mz], [mx, Y1 + 5.3, mz], 0.035, INK)
    box(mx, Y1 + 0.003, mz, 0.26, 0.006, 0.26, '#241638')
    box(mx, Y1 + 0.042, mz, 0.16, 0.084, 0.16, BRASS)
    box(mx, Y1 + 0.1, mz, 0.118, 0.034, 0.118, COPPER)
    const bn = (ang, x, yy, z, w, h) => {
      const o = new T.Mesh(new T.PlaneGeometry(w, h), canvasMat('pr-banner', 512, 176, prBanner))
      o.position.copy(V(x, yy, z))
      o.rotation.y = ang
      ctx.groups.details1.add(o)
    }
    bn(PI / 2, mx + 0.04, Y1 + 4.5, mz, 2.2, 0.76)
    bn(-PI / 2, mx - 0.04, Y1 + 4.5, mz, 2.2, 0.76)
    box(mx, Y1 + 4.5, mz, 0.05, 0.76, 2.2, '#3a2230')
    box(mx, Y1 + 4.9, mz, 0.07, 0.04, 2.2, TEAL, 0, 0, 0, true) // lit top edge
    sign('Pantry Row', mx, Y1 + 3.5, mz + 0.04, 2.0, 0.4, '#7a3a6a', PI, '#ffe7b0') // north face
    sign('Pantry Row', mx, Y1 + 3.5, mz - 0.04, 2.0, 0.4, '#7a3a6a', 0, '#ffe7b0') // south face
    box(mx, Y1 + 3.5, mz, 2.0, 0.4, 0.06, '#3a2230')
    put('seed', mx, Y1 + 5.38, mz, 0.1, 0.1, 0.1, ORANGE, 0, 0, 0, true)
  }

  // ---- "Grown right here": a small grow-tower wall at the west end of the shopping aisle ----------------------
  // The aisle dead-ends at the east face of the MEP0 riser (x -26.6, z 13..16), which was a bare navy wall. A shallow wall of three grow
  // towers (x -26.6..-26.1) answers "where do meals come from?", echoing the burger place's Source Garden on
  // the kitchen roof. It keeps Pantry Row's plum, teal and ivory, with natural leaf greens and orange bulbs: no lime or hot pink.
  // The aisle stays 1.6 m wide (z 13.2..14.8); it is only 0.5 m shorter at the west end.
  {
    const X = -26.6,
      z0 = 13.3,
      z1 = 14.7,
      zc = 14.0
    box(X + 0.02, Y1 + 1.9, zc, 0.04, 3.5, 1.58, '#24132c') // dark frame against the riser
    box(X + 0.045, Y1 + 1.75, zc, 0.012, 2.54, 1.42, '#269974', 0, 0, 0, true) // lit leaf-green back panel
    box(X + 0.05, Y1 + 2.9, zc, 0.012, 0.34, 1.42, '#82e8a8', 0, 0, 0, true) // lighter band at the top so it glows upward
    box(X + 0.27, Y1 + 0.28, zc, 0.5, 0.56, z1 - z0 + 0.1, '#4c203e') // deep plum planter trough
    box(X + 0.27, Y1 + 0.58, zc, 0.56, 0.05, z1 - z0 + 0.16, TEAL) // teal rim
    box(X + 0.27, Y1 + 0.6, zc, 0.46, 0.03, z1 - z0, '#4a3326') // soil
    const G = coldCase(frame(X, zc, PI), Y1),
      S = enamelShop(X, Y1, zc, -PI / 2)
    G.panel(0, 1.96, 0.055, 1.41, 2.8, '#155c5a', '#10243a')
    G.panel(0, 0.56, 0.525, 1.48, 0.034, '#9d4434', '#ffdc76')
    G.panel(0, 0.04, 0.525, 1.48, 0.04, '#7a3630', '#e8b256')
    for (const s of [-1, 1]) {
      G.bar(s * 0.753, 1.95, 0.237, 0.048, 3.72, 0.13, '#642946')
      G.panel(s * 0.753, 1.97, 0.305, 0.024, 3.66, '#b85432', '#ffd974')
      for (const y of [0.12, 0.58, 3.44, 3.82]) G.bar(s * 0.753, y, 0.27, 0.074, 0.056, 0.078, BRASS)
      for (let i = 0; i < 4; i++) G.panel(s * 0.47, 0.18 + i * 0.061, 0.524, 0.29, 0.026, '#180d28')
    }
    G.decal(55, 0, 0.29, 0.526, 0.378)
    // Sculpted golden triple-leaf botanical crest centered on the plum trough base
    for (const s of [-1, 0, 1])
      S.hose(
        [[0, 0.16, 0.53, 0.008], [s * 0.09, 0.28 + (!s ? 0.07 : 0), 0.535, 0.022], [s * 0.14, 0.38 + (!s ? 0.07 : 0), 0.53, 0.004]],
        s ? '#ffbe3b' : '#fff2a6',
        5,
      )
    for (let i = -1; i <= 1; i++) {
      const u = i * 0.439,
        z = zc + u
      G.panel(u, 1.965, 0.062, 0.395, 2.66, '#1a4256', '#28b494')
      G.bar(u, 1.873, 0.265, 0.068, 2.56, 0.074, IVORY, true)
      // Translucent glowing aqua hydroponic irrigation tubes & rising nutrient droplets flanking each column
      S.hose([[u + 0.106, 0.62, 0.22, 0.012], [u + 0.106, 3.1, 0.22, 0.012]], '#74f6de', 6)
      S.hose([[u - 0.102, 0.62, 0.21, 0.009], [u - 0.102, 3.1, 0.21, 0.009]], '#5ce4d4', 5)
      for (let d = 0; d < 6; d++) S.gem(u + 0.106, 0.82 + d * 0.4, 0.234, 0.014, 0.02, 0.01, '#e8ffff', '#48e0cc', 5)
      for (let t = 0; t < 5; t++) {
        const y = 0.59 + t * 0.561
        if (t) {
          put('flute', X + 0.27, Y1 + y, z, 0.21, 0.078, 0.21, '#2c8878', PI)
          G.panel(u, y, 0.48, 0.324, 0.034, '#ff982e', '#fff6bc')
        }
        // Lush sculpted 4-frond jade & sunlit-chartreuse ribbon leaf fans
        for (const s of [-1, 1])
          for (let n = 0; n < 4; n++) {
            const a = u + s * (0.048 + n * 0.054),
              h = y + 0.415 - n * 0.062 + 0.024 * sin(t * 5 + i + n),
              b = 0.395 - n * 0.02
            const p = [u, y + 0.04, b],
              q = [a, h, b - 0.026],
              r = [a - s * 0.06, h - 0.06, b + 0.046],
              v = [a + s * 0.022, h - 0.102, b],
              m = [a - s * 0.1, h - 0.112, b]
            G.quad(p, v, q, r, '#074454', '#b0ea5e')
            G.quad(p, r, q, m, '#086c66', '#44dc98')
          }
        // Sculpted glowing teardrop orange-amber nectar bud rising from each rosette
        S.lathe(
          u,
          y + 0.12,
          0.41,
          [[0, 0.016, '#247e62'], [0.04, 0.044, '#ff6e14'], [0.11, 0.052, '#ffaa22'], [0.18, 0.03, '#ffe568'], [0.23, 0, '#fffce0']],
          7,
          1,
          0.22,
        )
        // Translucent glass hydroponic sprout/nutrient pods nestled beside lower & mid column bowls
        if (t > 0 && t < 4) {
          const ps = t % 2 ? 1 : -1
          S.lathe(
            u + ps * 0.145,
            y + 0.042,
            0.33,
            [[0, 0.028, '#2c9498'], [0.025, 0.034, '#6ef2e0'], [0.095, 0.032, '#b8fff4'], [0.125, 0.018, BRASS], [0.15, 0, '#ffe488']],
            6,
            1,
            0.18,
          )
        }
      }
      // Radiant golden spherical grow-bulb crowning each column in a sculpted brass dome canopy
      S.lathe(
        u,
        3.11,
        0.275,
        [
          [0, 0.04, BRASS],
          [0.025, 0.085, '#ff8c20'],
          [0.095, 0.118, '#ffd84e'],
          [0.16, 0.092, '#fff9c8'],
          [0.205, 0.048, BRASS],
          [0.228, 0.092, COPPER],
          [0.245, 0, BRASS],
        ],
        10,
        1,
        0.25,
      )
      S.star(u, 3.21, 0.405, 0.055, '#fffde2', 4, 0.32)
      G.bar(u, 3.345, 0.27, 0.18, 0.04, 0.168, BRASS)
    }
    // Glowing 4-point golden diamond stars flanking the GROWN RIGHT HERE header
    for (const s of [-1, 1]) S.star(s * 0.68, 3.62, 0.346, 0.056, '#ffe878', 4, 0.38)
    S.finish('Grown right here • nectar buds and grow bulbs')
    G.finish('Grown right here • blossom towers')
    box(X + 0.3, Y1 + 3.62, zc, 0.06, 0.37, 1.52, '#5e2448')
    box(X + 0.31, Y1 + 3.82, zc, 0.075, 0.032, 1.56, BRASS)
    box(X + 0.31, Y1 + 3.42, zc, 0.075, 0.028, 1.56, COPPER)
    sign('Grown right here', X + 0.335, Y1 + 3.62, zc, 1.32, 0.31, '#5e2448', PI / 2, '#fff4cf')
    box(X + 0.3, Y1 + 3.86, zc, 0.07, 0.026, 1.52, TEAL, 0, 0, 0, true) // lit top edge for night
  }
}
