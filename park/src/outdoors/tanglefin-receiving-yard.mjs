// The receiving yard where the Tanglefin sets freight down.
import {ctx} from '../core/scene-context.mjs'
import {K} from './tanglefin-kit.mjs'
import {drops} from './tanglefin-cargo.mjs'

// Receiving side, fitted to the open hatch, trolley and parapet of
// model.mjs dockHall. Keep all new parts with their cutaway groups.
export function receiving() {
  const {box, beam, put, group} = ctx
  const ink = '#292c4b',
    steel = '#43506b',
    jade = '#17454e',
    gold = '#ffa42a',
    burnt = '#b94721',
    saffron = '#ff7c17'
  const roller = (x, y, z, r, l, col) => put('post', x, y, z, r, l, r, col, Math.PI / 2)
  group('shell0')
  // Recessed shutters, roller drives and tied return lines on the north wall.
  // Keep the full length of the original luminous slit exposed.
  for (let i = 0; i <= 5; i++) {
    const x = -63.2 + i * 3.5
    for (const dx of [-0.26, 0.26]) {
      box(x + dx, 6.06, 85.09, 0.13, 12.05, 0.22, jade)
      box(x + dx, 6.03, 85.22, 0.074, 11.97, 0.045, '#458075')
    }
    box(x, 11.99, 85.27, 0.89, 1.01, 0.5, jade)
    box(x, 10.32, 85.25, 0.77, 0.32, 0.45, ink)
    box(x, 5.52, 85.24, 0.76, 0.28, 0.42, ink)
    if (i === 5) continue
    const cx = x + 1.75
    box(cx, 7.54, 84.49, 2.79, 5.88, 0.14, '#121e35')
    for (const side of [-1, 1]) {
      const xp = cx + 0.649 * side
      box(xp, 7.45, 84.61, 1.24, 5.46, 0.16, '#26515a')
      for (const sy of [-1, 1]) beam([cx + side * 1.21, 7.5 + sy * 2.56, 84.72], [cx + side * 0.13, 7.5, 84.72], 0.061, '#58918b')
      box(xp, 7.49, 84.72, 1.22, 0.13, 0.13, jade)
      roller(cx + side * 1.05, 10.07, 84.81, 0.275, 0.36, ink)
    }
    for (const [t, len, r, c] of [
      [0, 2.66, 0.157, ink],
      [0, 0.65, 0.174, '#68ada1'],
      [-1, 0.48, 0.22, K.brassD],
      [1, 0.48, 0.22, K.brassD],
      [-0.72, 0.1, 0.202, K.brass],
      [0.72, 0.1, 0.202, K.brass],
    ]) {
      put('post', cx + t, 10.11, 85, r, len, r, c, 0, 0, Math.PI / 2)
    }
    box(cx, 12.1, 84.73, 1.42, 0.34, 0.62, ink)
    box(cx, 12.04, 85.08, 1.14, 0.16, 0.095, burnt)
    box(cx, 12.05, 85.14, 0.89, 0.11, 0.037, '#ffcd50', 0, 0, 0, true)
    for (const sx of [-0.62, 0.62]) put('round', cx + sx, 12.05, 85.12, 0.06, 0.06, 0.05, K.tealB, 0, 0, 0, true)
  }
  box(-54.55, 5.46, 85.03, 20.55, 0.24, 1.21, steel)
  for (const h of [5.86, 6.44]) box(-54.55, h, 85.62, 20.55, 0.082, 0.08, gold)
  for (let i = 0; i <= 10; i++) box(-64.8 + i * 2.05, 5.98, 85.64, 0.085, 1.05, 0.09, ink)
  group('roof')
  // Parapet service bridge with spill rail and a flexible power umbilical.
  box(-54.68, 13.59, 83.31, 18.52, 0.18, 1.48, steel)
  for (let i = 0; i <= 11; i++) {
    const x = -63.91 + i * 1.68
    box(x, 13.31, 83.2, 0.15, 0.61, 1.15, ink)
    box(x, 14.06, 84.17, 0.091, 0.91, 0.095, K.brassD)
    box(x, 13.65, 84.37, 0.28, 0.24, 0.14, K.brass)
  }
  for (const h of [13.99, 14.48]) box(-54.67, h, 84.18, 18.55, 0.07, 0.08, gold)
  const line = [
    [-63.7, 15.32, 83.09],
    [-63.78, 15.24, 83.97],
    [-63.76, 14.84, 84.52],
    [-63.64, 13.69, 84.77],
    [-63.34, 13.18, 84.84],
    [-62.86, 13.16, 84.84],
    [-62.47, 13.52, 84.83],
    [-62.25, 14.51, 84.48],
  ]
  roller(-63.7, 15.32, 83.19, 0.39, 1.1, ink)
  for (let i = 1; i < line.length; i++) {
    beam(line[i - 1], line[i], 0.133, i % 2 ? '#ae4748' : '#803752')
    beam(
      line[i - 1],
      line[i].map((v, k) => v * 0.21 + line[i - 1][k] * 0.79),
      0.158,
      i % 2 ? gold : ink,
    )
  }
  // Deep open web below the existing bridge beam. The drum traverses
  // both rails and four guide lines terminate on the original skid.
  for (const z of [72.5, 75.5]) {
    box(-54.5, 19.12, z, 19.61, 0.25, 0.52, burnt)
    box(-54.5, 19.28, z, 19.61, 0.105, 0.55, saffron)
    box(-54.5, 20.87, z, 19.61, 0.17, 0.88, gold)
    for (let k = 0; k < 22; k++) {
      const x = -64.3 + ((k + 0.5) * 19.6) / 22
      box(x, 19.78, z, 0.21, 1.51, 0.41, k % 2 ? saffron : '#de5a20', 0, 0, k % 2 ? 0.705 : -0.705)
    }
    for (const x of [-55.47, -53.53]) {
      roller(x, 20.91, z, 0.34, 1.06, ink)
      roller(x, 20.91, z, 0.212, 1.14, gold)
    }
    for (const x of [-64.01, -44.99]) box(x, 20.02, z, 0.53, 1.83, 0.95, '#d96521')
  }
  box(-54.5, 20.21, 76, 2.61, 1.46, 0.47, steel)
  box(-54.5, 20.28, 76.26, 2.21, 1.03, 0.14, ink)
  drops(-54.5, 20.18, 76.36, 0, 1.52)
  roller(-54.5, 19.32, 75.73, 0.43, 1.03, burnt)
  roller(-54.5, 19.32, 75.82, 0.31, 1.08, gold)
  for (const k of [-1, 1])
    for (const j of [-1, 1]) {
      const x = -54.5 + k * 1.44,
        z = 74 + j * 1.26
      beam([-54.5 + k * 0.83, 19.81, 74 + j * 1.32], [x, 15.83, z], 0.052, ink)
      box(x, 15.78, z, 0.23, 0.34, 0.19, gold)
      box(x, 15.67, z, 0.32, 0.19, 0.23, ink)
    }
  box(-54.5, 15.62, 74, 3.14, 0.21, 2.82, ink)
  box(-54.5, 15.68, 74, 3.18, 0.115, 2.85, gold)
  for (const [k, h, c] of [[-1, 0.9, '#16bcbc'], [1, 1.2, gold]]) {
    const x = -54.5 + k * 0.69
    box(x, 15.81 + h * 0.5, 74.66, 1.31, h + 0.06, 1.31, c)
    box(x, 15.83 + h, 74.66, 1.36, 0.15, 1.36, '#ffca5c')
    for (const j of [-1, 1]) box(x + j * 0.45, 15.85 + h * 0.5, 74.66, 0.084, h + 0.19, 1.4, ink)
    for (const sx of [-0.65, 0.65]) for (const sz2 of [-0.65, 0.65]) box(x + sx, 15.83 + h, 74.66 + sz2, 0.14, 0.16, 0.14, K.brassL)
    drops(x, 15.76 + h * 0.44, 75.34, 0, 0.65)
  }
  // Pilot lights on the upper corners stand clear of the hatch leaves.
  for (const x of [-64.08, -44.93]) {
    roller(x, 20, 82.16, 0.38, 0.68, burnt)
    put('round', x, 20, 82.57, 0.29, 0.29, 0.2, K.glow, 0, 0, 0, true)
  }
  group('peopleRoof')
  dispatch(-53.3, -1, '#bb5eec', '#7537af', true)
  dispatch(-57.52, 1, '#41daca', '#197d8d', false)
}

function dispatch(x, f, skin, shadow, wave) {
  // The two dockhands face one another, their fin crests swept back.
  const {put, beam} = ctx
  const pt = (u, h, d = 0) => [x + f * u, 13.69 + h, 83.36 + d]
  const part = (kind, u, h, d, w, b, z, c, roll = 0) => put(kind, ...pt(u, h, d), w, b, z, c, 0, 0, f * roll)
  const ball = (u, h, d, w, b, z, c) => part('round', u, h, d, w, b, z, c)
  const limb = (a, b, r, c) => beam(pt(...a), pt(...b), r, c)
  const ink = '#26203e',
    gold = '#ff9e12'
  for (const k of [-1, 1]) {
    limb([k * 0.13, 0.62], [k * 0.18, 0.13], 0.104, '#40306d')
    ball(k * 0.19 + 0.035, 0.093, 0.025, 0.17, 0.102, 0.19, ink)
    part('post', k * 0.17, 0.2, 0, 0.12, 0.068, 0.12, gold)
  }
  part('flute', 0, 0.8, 0, 0.34, 0.66, 0.25, gold)
  part('post', 0, 0.62, 0, 0.329, 0.088, 0.255, '#fff7be')
  for (const d of [-0.12, 0.12]) part('box', 0.12, 0.86, d, 0.14, 0.42, 0.045, '#fff7be')
  part('post', 0, 1.12, 0, 0.217, 0.122, 0.199, ink)
  for (let k = 0; k < 3; k++) {
    const u = -0.19 - k * 0.012,
      h = 1.42 + k * 0.132
    ball(u - 0.17, h - 0.066, 0.01, 0.37, 0.11, 0.128, k ? skin : shadow, 0.44 - k * 0.36)
  }
  ball(0.047, 1.43, 0, 0.427, 0.37, 0.344, skin)
  for (const d of [-0.2, 0.2]) {
    ball(0.34, 1.465, d, 0.118, 0.153, 0.09, ink)
    ball(0.393, 1.527, d + 0.06, 0.042, 0.045, 0.027, '#fffad0')
  }
  limb([-0.2, 1.02, 0.03], [-0.39, 0.77, 0.14], 0.095, ink)
  limb([-0.39, 0.77, 0.14], [-0.5, 0.68, 0.28], 0.096, shadow)
  ball(-0.49, 0.69, 0.28, 0.117, 0.127, 0.1, skin)
  const tip = wave ? [0.75, 1.51, 0.14] : [0.45, 1.02, 0.26]
  limb([0.18, 1.01, 0.1], [0.5, 1.09, 0.2], 0.106, ink)
  limb([0.47, 1.08, 0.2], tip, 0.087, shadow)
  ball(...tip, 0.126, 0.15, 0.115, skin)
  if (wave) {
    for (const u of [0.67, 0.77, 0.87]) limb([0.75, 1.57, 0.14], [u, 1.74 - 0.18 * Math.abs(u - 0.77), 0.13], 0.046, skin)
    // Miniature brass comm-headset + glowing cyan mic tip on waving dispatcher
    ball(0.04, 1.46, 0.34, 0.09, 0.12, 0.06, K.brass)
    limb([0.04, 1.44, 0.34], [0.34, 1.34, 0.22], 0.025, K.brassD)
    put('round', ...pt(0.36, 1.33, 0.21), 0.04, 0.04, 0.04, '#61f8d8', 0, 0, 0, true)
  } else {
    part('box', 0.54, 1.18, 0.085, 0.08, 0.41, 0.44, ink, -0.27)
    put('box', ...pt(0.49, 1.21, 0.085), 0.063, 0.32, 0.4, '#61f8d8', 0, 0, f * -0.27, true)
    part('box', 0.44, 1.28, 0.085, 0.02, 0.04, 0.28, '#fff9d6', -0.27)
  }
}
