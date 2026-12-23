// The performance wardrobe (x -54..-44.2, z 32..56): plum, rose and gold, with costume care at the north end.
import {
  PLUM2,
  GOLD,
  BRASS,
  GLASS,
  PLUM,
  INK,
  ROSE,
  PLUMD,
  RED,
  JEWEL,
  STEEL,
  PI,
  IVORY,
  mixc,
  WHITE,
  AQUA,
  AQUAD,
  SIG,
} from './room-kit.mjs'
import {ctx, cos, sin} from '../core/scene-context.mjs'
import {randomAt} from '../core/random.mjs'

export function buildWardrobeRoom({put, Y, mirror, box, dot, sign, beam, cyl, bx, tube, rect}) {
  // =====================================================================================================
  // LOOP: PERF WARDROBE (x -54..-44.2, z 32..56)    plum, rose and gold; costume care in the north end
  // =====================================================================================================
  {
    // fitting area: dais, three-panel mirror with dressing bulbs, folding screen, stool, pin table, steamer
    put('post', -49.6, Y + 0.1, 34.6, 1.2, 0.2, 1.2, PLUM2)
    put('post', -49.6, Y + 0.205, 34.6, 1.05, 0.012, 1.05, GOLD)
    mirror(-50.35, -48.85, Y + 0.25, Y + 2.3, 32.5, 1, true)
    for (const s of [-1, 1]) {
      const a = s * 0.61,
        cx = -49.6 + s * 1.364,
        cz = 32.98
      box(cx, Y + 1.3, cz, 1.12, 2.2, 0.07, BRASS, 0, a, 0)
      box(cx - Math.sin(a) * 0.045, Y + 1.3, cz + Math.cos(a) * 0.045, 1.0, 2.1, 0.03, GLASS, 0, a, 0, true)
      for (let i = 0; i < 4; i++)
        dot(cx + (i - 1.5) * 0.26 * Math.cos(a), Y + 2.5, cz + (i - 1.5) * 0.26 * Math.sin(a), 0.05, '#ffe9b4', true)
    }
    sign('Fitting', -49.6, Y + 3.4, 33.0, 1.9, 0.46, PLUM, 0, GOLD)
    for (const x of [-50.4, -48.8]) beam([x, 11.2, 33.0], [x, Y + 3.65, 33.0], 0.012, INK)
    for (const [i, [x, z]] of [[-46.2, 33.2], [-45.6, 33.55], [-45.0, 33.2]].entries())
      box(x, Y + 0.97, z, 0.6, 1.9, 0.05, i % 2 ? PLUM2 : ROSE, 0, i % 2 ? -0.5 : 0.5, 0)
    for (const [i, [x, z]] of [[-46.2, 33.2], [-45.6, 33.55], [-45.0, 33.2]].entries())
      box(x, Y + 1.93, z, 0.62, 0.04, 0.07, GOLD, 0, i % 2 ? -0.5 : 0.5, 0)
    put('post', -47.8, Y + 0.52, 34.5, 0.2, 0.04, 0.2, PLUM)
    cyl(-47.8, Y, Y + 0.5, 34.5, 0.03, BRASS)
    put('post', -47.8, Y + 0.04, 34.5, 0.2, 0.03, 0.2, BRASS)
    bx(-52.2, -50.8, Y + 0.84, Y + 0.9, 33.2, 34.2, '#e7c9a0')
    for (const [x, z] of [[-52.1, 33.3], [-50.9, 33.3], [-52.1, 34.1], [-50.9, 34.1]])
      bx(x - 0.03, x + 0.03, Y, Y + 0.84, z - 0.03, z + 0.03, PLUMD)
    put('round', -51.9, Y + 0.93, 33.5, 0.07, 0.05, 0.07, RED)
    box(-51.4, Y + 0.92, 33.9, 0.3, 0.025, 0.1, GOLD)
    for (let i = 0; i < 4; i++) box(-51.2 + i * 0.07, Y + 0.96, 33.4, 0.2, 0.05, 0.14, JEWEL[i])
    cyl(-52.5, Y, Y + 1.5, 34.9, 0.03, STEEL)
    put('round', -52.5, Y + 1.58, 34.9, 0.12, 0.14, 0.12, STEEL)
    tube([[-52.5, Y + 1.5, 34.9], [-52.3, Y + 0.95, 34.9], [-52.0, Y + 0.75, 34.7]], 0.025, INK, false, true)
    // costume lockers: plum, rose and gold doors with crests, hat boxes and plumes on top
    for (const x of [-53, -48.5]) {
      const fx = x + 0.8 + 0.035
      for (let i = 0; i < 6; i++) {
        const z = 36 + 1.067 * (i + 0.5)
        box(fx, Y + 1.15, z, 0.04, 2.0, 1.0, [PLUM2, ROSE, GOLD][i % 3])
        put('half', fx + 0.03, Y + 1.95, z, 0.6, 0.18, 0.04, [GOLD, PLUMD, PLUMD][i % 3], 0, PI / 2, 0)
        box(fx + 0.03, Y + 1.1, z + 0.36, 0.03, 0.34, 0.04, IVORY)
        dot(fx + 0.04, Y + 1.5, z, 0.03, GOLD, true)
      }
      bx(x - 0.03, x + 0.84, Y + 2.2, Y + 2.26, 35.97, 42.43, PLUMD)
      for (let i = 0; i < 4; i++) {
        const z = 36.6 + i * 1.55
        cyl(x + 0.4, Y + 2.26, Y + 2.5, z, 0.22, [PLUM2, ROSE, GOLD, JEWEL[i]][i])
        cyl(x + 0.4, Y + 2.4, Y + 2.44, z, 0.235, BRASS)
        if (i % 2) put('spire', x + 0.4, Y + 2.9, z, 0.07, 0.7, 0.07, JEWEL[(i + 3) % 7], 0, 0, 0.2)
      }
    }
    sign('Costume lockers', -50.7, Y + 3.45, 35.85, 2.6, 0.46, PLUM, 0, GOLD)
    for (const x of [-51.6, -49.8]) beam([x, 11.2, 35.85], [x, Y + 3.7, 35.85], 0.012, INK)
    // three garment rails (quick-change show A, B, C), brass bars, gowns, coats and bells on hangers
    if (!ctx.P.streets)
      for (const [r, z] of [44, 45.8, 47.6].entries()) {
        // the present rails are in park/crew-wardrobe.mjs
        const pal = [
          ['#2fb59f', '#4da1d9', '#95dba3', '#39c6cb'],
          [PLUM2, ROSE, GOLD, '#d84178'],
          ['#ff8063', '#f9bd44', '#ff9ab8', '#ad73db'],
        ][r]
        for (const x of [-53.2, -49.9, -46.6]) {
          cyl(x, Y, Y + 1.88, z, 0.035, BRASS)
          bx(x - 0.3, x + 0.3, Y, Y + 0.04, z - 0.05, z + 0.05, BRASS)
        }
        beam([-53.2, Y + 1.86, z], [-46.6, Y + 1.86, z], 0.03, BRASS)
        dot(-53.2, Y + 1.92, z, 0.06, pal[0], true)
        dot(-46.6, Y + 1.92, z, 0.06, pal[1], true)
        for (let i = 0; i < 15; i++) {
          const x = -53.0 + 0.44 * i,
            c = pal[(i + Math.floor(randomAt(r * 40 + i) * 3)) % 4],
            k = (i + r) % 3
          box(x, Y + 1.84, z, 0.05, 0.05, 0.03, BRASS)
          if (k === 0) put('flute', x, Y + 1.18, z, 0.2, 1.3, 0.18, c)
          if (k === 1) {
            box(x, Y + 1.3, z, 0.3, 0.9, 0.12, c)
            box(x, Y + 1.0, z + 0.01, 0.32, 0.07, 0.14, mixc(c, '#ffffff', 0.4))
          }
          if (k === 2) {
            put('spire', x, Y + 1.14, z, 0.2, 1.4, 0.18, c)
          }
        }
      }
    bx(-53.64, -53.6, Y + 0.1, Y + 2.5, 43.3, 48.3, PLUMD)
    sign('Quick change', -53.58, Y + 2.2, 45.8, 2.5, 0.44, PLUM, PI / 2, GOLD)
    // wig wall and prop wall along the east edge, back panel in deep plum, shelves in rose
    bx(-44.5, -44.42, Y, Y + 3.5, 36.2, 47.6, PLUMD)
    for (const t of [0.5, 1.15, 1.8, 2.45]) bx(-45.1, -44.5, Y + t, Y + t + 0.05, 36.2, 47.6, ROSE)
    for (let i = 0; i <= 8; i++) bx(-45.1, -44.5, Y, Y + 2.5, 36.2 + i * 1.425 - 0.03, 36.2 + i * 1.425 + 0.03, PLUM2)
    for (let t = 0; t < 3; t++)
      for (let i = 0; i < 12; i++) {
        const z = 36.55 + i * 0.43,
          y = Y + 0.55 + 0.65 * t,
          c = ['#ff8063', '#39c6cb', '#ad73db', '#f9bd44', '#d84178', '#4da1d9', '#95dba3', '#fff1c4'][Math.floor(randomAt(i * 5 + t) * 8)]
        put('round', -44.85, y + 0.12, z, 0.09, 0.12, 0.09, '#d8c7e6')
        const k = (i + t) % 4
        if (k === 0) put('round', -44.85, y + 0.2, z, 0.14, 0.14, 0.14, c)
        if (k === 1) put('spire', -44.85, y + 0.32, z, 0.12, 0.38, 0.12, c)
        if (k === 2) {
          put('round', -44.85, y + 0.19, z, 0.13, 0.12, 0.13, c)
          put('flute', -44.84, y + 0.0, z, 0.1, 0.2, 0.1, c)
        }
        if (k === 3) {
          put('round', -44.85, y + 0.22, z, 0.12, 0.2, 0.12, c)
          put('seed', -44.85, y + 0.4, z, 0.07, 0.07, 0.07, mixc(c, '#ffffff', 0.5))
        }
      }
    sign('Wigs', -44.54, Y + 3.1, 39, 1.8, 0.5, PLUM, -PI / 2, GOLD)
    for (let t = 0; t < 3; t++)
      for (let i = 0; i < 7; i++) {
        const z = 42.5 + i * 0.7,
          y = Y + 0.55 + 0.65 * t,
          k = (i * 2 + t) % 6,
          c = JEWEL[(i + t * 2) % 7]
        if (k === 0) {
          put('band', -44.85, y + 0.1, z, 0.17, 0.17, 0.17, GOLD, PI / 2)
          for (let s = 0; s < 5; s++) put('spire', -44.85 + 0.17 * cos(s * 1.25), y + 0.2, z + 0.17 * sin(s * 1.25), 0.03, 0.14, 0.03, GOLD)
        }
        if (k === 1) {
          beam([-44.95, y, z - 0.15], [-44.7, y + 0.5, z + 0.15], 0.015, c)
          dot(-44.7, y + 0.52, z + 0.15, 0.04, c, true)
        }
        if (k === 2) dot(-44.85, y + 0.14, z, 0.13, c, i % 2 === 0)
        if (k === 3) {
          put('half', -44.85, y, z, 0.3, 0.25, 0.1, c, 0, 0, 0)
          put('spire', -44.85, y + 0.3, z - 0.1, 0.04, 0.2, 0.04, IVORY)
          put('spire', -44.85, y + 0.3, z + 0.1, 0.04, 0.2, 0.04, IVORY)
        }
        if (k === 4) {
          put('band', -44.84, y + 0.22, z, 0.18, 0.18, 0.18, c, 0, PI / 2, 0)
          put('band', -44.85, y + 0.22, z, 0.12, 0.12, 0.12, GOLD, 0, PI / 2, 0)
        }
        if (k === 5) put('stone', -44.85, y + 0.13, z, 0.15, 0.12, 0.15, c, randomAt(i) * 3, 0, 0)
      }
    sign('Props', -44.54, Y + 3.1, 45, 1.8, 0.5, PLUM, -PI / 2, GOLD)
    for (const z of [39, 45]) bx(-44.52, -44.46, Y + 2.88, Y + 3.34, z - 1.0, z + 1.0, PLUM2)
    // costume care, north end: rose floor and a folding table for show linens, spare rail, chute hatch to the Laundry below
    rect([-54, 49.4], [-44.2, 55.9], Y, mixc(ROSE, '#ffffff', 0.3), 0.01)
    rect([-54, 49.35], [-44.2, 49.45], Y + 0.01, GOLD, 0.01)
    bx(-49.6, -44.2, Y, Y + 2.8, 55.76, 55.9, PLUM2)
    bx(-49.6, -44.2, Y, Y + 0.15, 55.7, 55.9, PLUMD)
    if (!ctx.P.streets) {
      // the costume wall stands here now, park/crew-wardrobe.mjs
      bx(-53.8, -45.0, Y + 1.65, Y + 1.71, 55.1, 55.8, '#e7c9a0')
      for (let i = 0; i < 14; i++)
        bx(
          -53.6 + 0.55 * i,
          -53.6 + 0.55 * i + 0.4,
          Y + 1.71,
          Y + 1.74 + 0.1 * randomAt(i),
          55.2,
          55.7,
          [PLUM2, GOLD, ROSE, '#d84178', WHITE][i % 5],
        )
    }
    for (const [x, z] of [[-52.6, 52.0], [-49.4, 52.0], [-52.6, 52.9], [-49.4, 52.9]])
      bx(x - 0.03, x + 0.03, Y, Y + 0.88, z - 0.03, z + 0.03, '#8a96a8')
    bx(-52.7, -49.3, Y + 0.88, Y + 0.94, 51.9, 53.0, WHITE)
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++)
        bx(
          -52.55 + i * 0.78,
          -52.55 + i * 0.78 + 0.5,
          Y + 0.94 + j * 0.07,
          Y + 1.0 + j * 0.07,
          52.2,
          52.7,
          [PLUM2, GOLD, ROSE, AQUA, WHITE, '#d84178'][(i + j * 2) % 6],
        )
    // spare-costume rail along the west edge
    if (!ctx.P.streets) {
      cyl(-53.7, Y, Y + 1.8, 53.2, 0.035, BRASS)
      cyl(-53.7, Y, Y + 1.8, 55.4, 0.035, BRASS)
      beam([-53.7, Y + 1.78, 53.2], [-53.7, Y + 1.78, 55.4], 0.03, BRASS)
      for (let i = 0; i < 5; i++) put('flute', -53.7, Y + 1.12, 53.45 + 0.4 * i, 0.18, 1.2, 0.16, JEWEL[(i * 2) % 7])
    }
    // chute hatch: a down-arrow hatch to the Laundry at level B
    bx(-47.4, -45.4, Y + 0.2, Y + 1.4, 55.62, 55.78, AQUAD)
    bx(-47.3, -45.5, Y + 0.3, Y + 1.3, 55.58, 55.62, AQUA)
    put('tri', -46.4, Y + 0.8, 55.56, 0.5, 0.5, 0.02, WHITE, 0, 0, PI)
    sign('To laundry', -46.4, Y + 1.62, 55.56, 1.4, 0.3, AQUAD, PI, WHITE)
    // repair desk with sewing machine, spools and a blank dress form
    if (!ctx.P.streets) {
      bx(-49.0, -46.9, Y + 0.78, Y + 0.84, 50.0, 50.9, '#e7c9a0')
      for (const [x, z] of [[-48.95, 50.05], [-46.95, 50.05], [-48.95, 50.85], [-46.95, 50.85]])
        bx(x - 0.03, x + 0.03, Y, Y + 0.78, z - 0.03, z + 0.03, '#8a96a8')
      bx(-48.4, -47.8, Y + 0.84, Y + 1.0, 50.3, 50.6, INK)
      bx(-48.4, -48.3, Y + 1.0, Y + 1.3, 50.3, 50.6, INK)
      bx(-48.4, -47.8, Y + 1.25, Y + 1.32, 50.3, 50.6, INK)
      dot(-48.05, Y + 1.1, 50.45, 0.05, SIG, true)
      for (let i = 0; i < 5; i++) put('post', -47.3 + 0.12 * i, Y + 0.9, 50.7, 0.04, 0.12, 0.04, JEWEL[i])
      put('flute', -47.3, Y + 1.13, 50.3, 0.2, 0.3, 0.16, GOLD)
      cyl(-46.4, Y, Y + 1.1, 50.5, 0.03, STEEL)
      put('flute', -46.4, Y + 1.35, 50.5, 0.2, 0.5, 0.15, '#d8c7e6')
      put('round', -46.4, Y + 1.7, 50.5, 0.09, 0.09, 0.09, '#d8c7e6')
      bx(-46.55, -46.25, Y, Y + 0.03, 50.35, 50.65, STEEL)
    }
    sign('Costume care', -49.1, Y + 3.25, 49.5, 2.6, 0.5, PLUM, 0, GOLD)
    for (const x of [-50.4, -47.8]) beam([x, 11.2, 49.5], [x, Y + 3.5, 49.5], 0.012, INK)
  }
}
