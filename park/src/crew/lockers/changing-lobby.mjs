// Zone blades over the lockers, and the lobby to the showers with the universal change room.
import {INK, IVORY, PI, BRASS, AQUA, AQUA2, WHITE, AQUAD, SUN, CORAL, TEAL2, STEEL, MIST} from '../room-kit.mjs'

export function buildChangingLobby({ZON, beam, Y, bx, sign, ZNAME, mirror, box, discZ, dot}) {
  // zone blades above the pairs, both faces
  for (const [x, kind] of [[-64.74, 'bulky'], [-58.94, 'std'], [-53.14, 'compact']]) {
    const [a, b, dk] = ZON[kind],
      fg = kind === 'compact' ? INK : IVORY
    for (const sx of [-0.9, 0.9]) beam([x + sx, 11.2, 30.3], [x + sx, Y + 4.1, 30.3], 0.02, INK)
    bx(x - 1.1, x + 1.1, Y + 3.5, Y + 4.12, 30.22, 30.38, dk)
    sign(ZNAME[kind], x, Y + 3.81, 30.4, 2.0, 0.56, a, PI, fg)
    sign(ZNAME[kind], x, Y + 3.81, 30.2, 2.0, 0.56, a, 0, fg)
  }
  // full-length mirrors at the south ends of the aisles
  for (const x of [-66.19, -60.39, -54.59]) {
    mirror(x - 0.5, x + 0.5, Y + 0.2, Y + 2.2, 20.5, 1, false)
    bx(x - 0.45, x - 0.38, Y, Y + 0.2, 20.35, 20.7, BRASS)
    bx(x + 0.38, x + 0.45, Y, Y + 0.2, 20.35, 20.7, BRASS)
  }
  // lobby between the lockers and the showers: wet/dry mat, towel return bins, drying bench, universal change room
  bx(-52.6, -50.2, Y, Y + 0.02, 23.7, 26.4, '#2b2f4a')
  for (let i = 0; i < 7; i++) bx(-52.5 + i * 0.33, -52.4 + i * 0.33, Y + 0.02, Y + 0.03, 23.8, 26.3, '#3b4064')
  for (let i = 0; i < 3; i++) {
    bx(-51.7 + i * 0.5, -51.3 + i * 0.5, Y, Y + 0.7, 29.0, 29.5, [AQUA, AQUA2, WHITE][i])
    bx(-51.72 + i * 0.5, -51.28 + i * 0.5, Y + 0.7, Y + 0.74, 28.98, 29.52, AQUAD)
  }
  // each towel bin gets a dark return slot, a colour band and a header that reads from both sides
  for (let i = 0; i < 3; i++) {
    const xc = -51.5 + i * 0.5
    bx(xc - 0.14, xc + 0.14, Y + 0.745, Y + 0.76, 29.1, 29.4, INK)
    for (const [zf, d] of [[28.98, -1], [29.52, 1]])
      bx(xc - 0.17, xc + 0.17, Y + 0.36, Y + 0.5, zf + (d > 0 ? 0 : -0.01), zf + (d > 0 ? 0.01 : 0), [SUN, CORAL, TEAL2][i])
  }
  for (const x of [-51.75, -50.15]) bx(x - 0.02, x + 0.02, Y + 0.74, Y + 0.98, 29.2, 29.3, STEEL)
  bx(-51.6, -50.3, Y + 0.9, Y + 1.0, 29.18, 29.32, AQUAD)
  sign('Towels in', -50.95, Y + 0.95, 29.17, 1.2, 0.18, AQUAD, 0, WHITE)
  sign('Towels in', -50.95, Y + 0.95, 29.33, 1.2, 0.18, AQUAD, PI, WHITE)
  // modesty baffle inside the shower entrance: frosted panel on feet, 2.1 m clear on both sides of the open door
  bx(-49.55, -49.5, Y + 0.2, Y + 1.75, 24.5, 25.7, MIST)
  bx(-49.58, -49.47, Y + 1.75, Y + 1.8, 24.45, 25.75, AQUAD)
  bx(-49.58, -49.47, Y + 0.15, Y + 0.2, 24.45, 25.75, AQUAD)
  for (const z of [24.48, 25.72])
    (bx(-49.7, -49.35, Y, Y + 0.04, z - 0.05, z + 0.05, AQUAD), bx(-49.57, -49.48, Y, Y + 1.8, z - 0.03, z + 0.03, AQUAD))
  bx(-52.6, -52.2, Y + 0.43, Y + 0.5, 26.8, 28.6, AQUA2)
  for (const z of [26.9, 28.5]) bx(-52.55, -52.5, Y, Y + 0.43, z, z + 0.05, AQUAD)
  // universal change room (blue wheel badge, fold-down bench, hoist track, open door leaf)
  bx(-52.12, -52.04, Y, Y + 2.5, 20.1, 22.5, MIST)
  bx(-50.2, -50.12, Y, Y + 2.5, 20.1, 22.5, MIST)
  bx(-52.12, -50.12, Y, Y + 2.5, 20.04, 20.12, MIST)
  bx(-52.12, -50.12, Y + 2.5, Y + 2.56, 20.04, 22.5, AQUAD)
  bx(-52.04, -51.4, Y + 0.46, Y + 0.52, 20.12, 21.6, AQUA2)
  beam([-51.8, Y + 2.4, 20.2], [-51.8, Y + 2.4, 22.2], 0.03, STEEL)
  beam([-51.8, Y + 2.4, 21.2], [-51.0, Y + 2.4, 21.2], 0.03, STEEL)
  for (const z of [20.8, 21.7]) beam([-52.0, Y + 1.0, z], [-52.0, Y + 1.65, z], 0.015, STEEL)
  bx(-51.6, -51.0, Y, Y + 0.012, 20.2, 22.4, '#d7e6ea')
  box(-50.2 + 0.45, Y + 1.1, 22.5 + 0.4, 0.04, 2.0, 0.9, AQUA, 0, 0.9, 0)
  discZ(-51.1, Y + 2.2, 22.46, 0.2, 0.03, '#2f6fe0', true)
  discZ(-51.1, Y + 2.2, 22.48, 0.15, 0.03, WHITE, true)
  discZ(-51.1, Y + 2.2, 22.5, 0.09, 0.03, '#2f6fe0', true)
  dot(-51.1, Y + 2.2, 22.53, 0.03, WHITE, true)
  sign('Universal change', -51.1, Y + 2.0, 22.55, 1.7, 0.34, AQUAD, PI, WHITE)
}
