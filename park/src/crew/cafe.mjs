// The crew free kitchen of the campus: serving line, coffee bar, hydration, tray return and seating.
// Cream, lime and teal with an orange accent.
import {ctx} from '../core/scene-context.mjs'
import {randomAt} from '../core/random.mjs'
import {Y, CEIL, WOOD, BARK, AMBER, AMBERL, LEAF, INK, CREAM, IVORY} from './campus-kit.mjs'
import {Y, CEIL, WOOD, BARK, AMBER, AMBERL, LEAF, INK, CREAM, IVORY} from './campus-kit.mjs'

export function buildCafe(kit) {
  const {put, box, beam, sign, group, rect, cone, planter, bush, tree, lantern, well, fig} = kit
  group('crew1')
  const TEAL = '#3f8a86',
    ORG = '#f08a3c',
    LIME = '#cce4a9'
  // annex floor: timber boards in two tones
  for (let i = 0; i < 8; i++) rect(-52.5, 11.55 + i * 0.62, -40.2, 12.1 + i * 0.62, Y - 0.005, 0.03, i % 2 ? '#d9b48a' : '#c9a276')
  // seating: table centrepieces tell the meal story
  for (let i = 1; i < 4; i++)
    for (let j = 0; j < 2; j++) {
      const x = -51.9 + 2.85 * i + 0.7,
        z = 0.9 + j * 3.4 + 0.4
      put('post', x, Y + 0.84, z, 0.1, 0.14, 0.1, [TEAL, ORG, '#ffd27a'][(i + j) % 3])
      bush(x, Y + 0.9, z, 0.16, i % 3, null, i + j)
      if ((i + j) % 2 === 0) {
        put('post', x + 0.35, Y + 0.78, z - 0.1, 0.1, 0.03, 0.1, IVORY)
        put('post', x - 0.3, Y + 0.78, z + 0.1, 0.06, 0.06, 0.06, ORG)
      }
    }
  // skylights, tree and hanging gardens over the dining floor
  well(-49, 2.9, 3.6, 2.6, '#e5d6ae')
  well(-44.5, 2.9, 3.6, 2.6, '#e5d6ae')
  for (const x of [-47.5, -44.5, -41.5]) {
    beam([x, Y + 3.9, 6.2], [x, CEIL, 6.2], 0.012, BARK)
    box(x, Y + 3.8, 6.2, 0.6, 0.18, 0.34, WOOD[2])
    for (let k = 0; k < 5; k++)
      cone([x - 0.2 + k * 0.1, Y + 3.75, 6.2], [x - 0.28 + k * 0.14, Y + 3.1 + 0.2 * randomAt(k + x), 6.25], 0.05, LEAF[k % 3][1 + (k % 2)])
    put('round', x, Y + 3.95, 6.2, 0.3, 0.16, 0.2, LEAF[0][2])
  }
  // acoustic cloud panels
  for (const [x, z, r] of [[-49, 1.2, 1.5], [-45.2, 1.4, 1.4], [-43, 5, 1.3]])
    put('round', x, CEIL - 0.3, z, r, 0.2, r * 0.7, CREAM)
  // east wall booths: banquettes, tables, stools
  for (let b = 0; b < 2; b++) {
    const z0 = 0.4 + b * 1.65,
      z1 = z0 + 1.5,
      zc = (z0 + z1) / 2
    box(-40.65, Y + 0.25, zc, 0.7, 0.5, 1.5, TEAL)
    box(-40.34, Y + 0.85, zc, 0.14, 1.2, 1.5, WOOD[b % 3])
    put('half', -40.34, Y + 1.4, zc, 0.15, 0.3, 1.5, WOOD[b % 3], 0, 0, Math.PI / 2)
    for (const z of [z0 - 0.02, z1 + 0.02]) box(-41.25, Y + 0.7, z, 2.1, 1.4, 0.07, WOOD[(b + 1) % 3])
    put('post', -41.4, Y + 0.38, zc, 0.45, 0.76, 0.45, CREAM)
    put('post', -41.4, Y + 0.76, zc, 0.5, 0.04, 0.5, WOOD[1])
    box(-41.4, Y + 0.9, zc, 0.04, 0.18, 0.04, ORG, 0, 0, 0, true)
    for (const s of [-0.35, 0.35]) put('post', -42.15, Y + 0.24, zc + s, 0.2, 0.48, 0.2, [ORG, LIME][b])
    box(-40.85, Y + 0.52, zc, 0.65, 0.08, 1.45, '#2f726f')
    lantern(-41.2, Y + 3.0, zc, AMBER, 0.14)
  }
  // serving line: front lip, colour-coded stations, rails and lit heat bars, hood, menu signs
  rect(-50.4, 6.68, -40.4, 7.1, Y, 0.95, WOOD[1])
  rect(-50.45, 6.66, -40.35, 7.1, Y + 0.95, 0.06, CREAM)
  const st = [['Soup', '#e0a14a', -50.4], ['Hot', '#e0563c', -47.9], ['Greens', '#5fa65a', -45.4], ['Bakes', '#e8a8a8', -42.9]]
  for (const [name, c, x0] of st) {
    rect(x0, 6.64, x0 + 2.4, 6.72, Y + 0.2, 0.7, c)
    for (let k = 0; k < 3; k++)
      put('post', x0 + 0.5 + k * 0.7, Y + 1.66, 8.6 + 0.2 * (k % 2), 0.28, 0.08, 0.28, ['#cfd8d0', '#e8dcc0', '#b8c9c0'][k])
    box(x0 + 1.2, Y + 2.6, 7.5, 0.06, 0.5, 0.05, '#3a3a3a')
    beam([x0 + 1.2, Y + 2.85, 7.5], [x0 + 1.2, CEIL, 7.5], 0.012, BARK)
    sign(name, x0 + 1.2, Y + 2.4, 7.45, 1.5, 0.45, c === '#e8a8a8' ? '#6a3a44' : '#2b2e55', 0, '#fff1c4')
  }
  for (let x = -50.3; x <= -40.5; x += 2.45) {
    box(x, Y + 2.1, 6.85, 0.04, 0.8, 0.04, '#cfd8d0')
    box(x + 1.2, Y + 2.52, 6.85, 2.4, 0.04, 0.05, '#cfd8d0')
    box(x + 1.2, Y + 2.48, 6.85, 2.4, 0.03, 0.05, AMBERL, 0, 0, 0, true)
  }
  box(-45.4, Y + 3.15, 9.7, 10, 0.5, 2.8, '#9db2b0')
  box(-45.4, Y + 3.65, 9.7, 3.2, 1.3, 1.4, '#8aa09e')
  box(-45.4, Y + 2.88, 9.7, 9.6, 0.04, 2.5, '#ffe1a8', 0, 0, 0, true)
  for (let k = 0; k < 4; k++) beam([-48.5 + 2 * k, Y + 4.3, 9.7], [-48.5 + 2 * k, CEIL, 9.7], 0.05, '#8aa09e')
  // micro-kitchen on the island's north face: fridges, cupboards, sink, snack shelf
  if (!ctx.P?.streets) {
    // the new plan's kitchen is in park/loop-crew.mjs
    rect(-50.4, 11.55, -45.3, 12.35, Y, 0.92, WOOD[0])
    rect(-50.45, 11.52, -45.25, 12.38, Y + 0.92, 0.05, CREAM)
    for (let k = 0; k < 2; k++) rect(-50.4 + k * 0.85, 11.55, -49.6 + k * 0.85, 12.35, Y + 0.92, 1.4, ['#cfd8d0', '#b8cfc9'][k])
    for (let k = 0; k < 5; k++)
      box(-50.2 + k * 1.0, Y + 0.5, 12.36, 0.9, 0.8, 0.03, ['#3f8a86', '#e8dcc0', '#f08a3c', '#e8dcc0', '#3f8a86'][k])
    box(-47.9, Y + 1.02, 11.95, 0.9, 0.05, 0.5, '#8aa09e')
    put('post', -47.9, Y + 1.04, 11.95, 0.18, 0.02, 0.18, '#233')
    beam([-47.9, Y + 1.0, 12.2], [-47.9, Y + 1.4, 12.2], 0.025, '#cfd8d0')
    box(-47.9, Y + 1.4, 12.05, 0.04, 0.04, 0.3, '#cfd8d0')
    box(-46.6, Y + 1.15, 11.9, 0.5, 0.3, 0.4, '#3a3a3a')
    box(-46.6, Y + 1.18, 12.1, 0.35, 0.2, 0.02, '#7fe6ff', 0, 0, 0, true)
    for (let k = 0; k < 3; k++) {
      rect(-48.8 + k * 1.3, 11.52, -47.7 + k * 1.3, 11.6, Y + 1.9, 0.05, WOOD[1])
      for (let q = 0; q < 4; q++)
        put('post', -48.6 + k * 1.3 + q * 0.26, Y + 2.05, 11.54, 0.1, 0.22, 0.1, [ORG, TEAL, '#ffd27a', LIME][(q + k) % 4])
    }
  }
  sign('Micro kitchen', -48, Y + 2.72, 12.45, 2.3, 0.5, '#2b5c5a', Math.PI, '#fff1c4')
  // coffee bar against the island's north face, with a queue rail and stools
  rect(-44.7, 11.55, -40.5, 12.45, Y, 1.0, WOOD[1])
  rect(-44.75, 11.5, -40.45, 12.52, Y + 1.0, 0.06, '#fff2cd')
  box(-43.6, Y + 1.32, 12.0, 0.9, 0.52, 0.5, '#b8c9c0')
  box(-43.6, Y + 1.62, 12.0, 0.7, 0.1, 0.4, '#8aa09e')
  put('post', -42.6, Y + 1.18, 12.0, 0.22, 0.24, 0.22, '#3a3a3a')
  put('post', -42.1, Y + 1.15, 12.0, 0.16, 0.18, 0.16, '#b8c9c0')
  for (let k = 0; k < 5; k++) put('post', -41.4 + k * 0.18, Y + 1.1, 12.3, 0.07, 0.1, 0.07, [CREAM, ORG, TEAL, CREAM, ORG][k])
  for (const x of [-44.2, -41.4]) lantern(x, Y + 2.9, 12.9, AMBER, 0.17)
  sign('Coffee', -42.6, Y + 3.0, 12.55, 1.5, 0.45, '#4a2e1d', Math.PI, '#ffd27a')
  for (let k = 0; k < 4; k++) {
    put('post', -44.1 + k * 0.9, Y + 0.38, 13.05, 0.24, 0.76, 0.24, [ORG, TEAL][k % 2])
    put('post', -44.1 + k * 0.9, Y + 0.78, 13.05, 0.26, 0.05, 0.26, WOOD[1])
  }
  // hydration station: timber tower, three lit taps, cup stack, tiny planter crown
  rect(-52.3, 12.6, -51.0, 13.9, Y, 1.15, WOOD[0])
  rect(-52.3, 12.6, -51.0, 13.9, Y + 1.15, 0.06, CREAM)
  for (let k = 0; k < 3; k++) {
    box(-52.1 + k * 0.45, Y + 0.75, 12.58, 0.2, 0.4, 0.05, '#cfd8d0')
    box(-52.1 + k * 0.45, Y + 0.9, 12.55, 0.08, 0.08, 0.06, ['#7fe6ff', '#8ff0c8', '#ffd27a'][k], 0, 0, 0, true)
  }
  for (let k = 0; k < 4; k++) put('post', -51.4, Y + 1.3 + k * 0.05, 13.3, 0.09, 0.05, 0.09, IVORY)
  bush(-51.65, Y + 1.22, 13.3, 0.35, 1, null, 1)
  sign('Water', -51.65, Y + 2.3, 13.5, 1.3, 0.4, '#1d5d7a', (-Math.PI / 2) * 0, '#bff5ff')
  beam([-51.65, Y + 2.1, 12.62], [-51.65, CEIL, 12.62], 0.012, BARK)
  // high bar with stools
  if (!ctx.P?.streets) {
    rect(-50.3, 14.0, -45.5, 14.7, Y + 1.0, 0.07, WOOD[1])
    for (const x of [-50.1, -48, -45.7]) rect(x - 0.05, 14.2, x + 0.05, 14.5, Y, 1.0, '#8aa09e')
    for (let k = 0; k < 6; k++)
      for (const z of [13.55, 15.15]) {
        put('post', -49.9 + k * 0.85, Y + 0.38, z, 0.16, 0.76, 0.16, '#8aa09e')
        put('post', -49.9 + k * 0.85, Y + 0.78, z, 0.24, 0.06, 0.24, [ORG, TEAL, '#ffd27a'][k % 3])
      }
    for (let k = 0; k < 3; k++) lantern(-49 + k * 1.8, Y + 2.7, 14.35, [AMBER, '#ffd27a', AMBER][k], 0.15)
  }
  // tray return and sorting bins by the east exit
  rect(-43.3, 14.8, -40.6, 15.3, Y, 0.9, '#8aa09e')
  rect(-43.3, 14.8, -40.6, 15.3, Y + 0.9, 0.04, CREAM)
  for (let k = 0; k < 3; k++) {
    const x = -42.85 + k * 0.9
    box(x, Y + 0.4, 15.75, 0.7, 0.8, 0.7, ['#4a9a5a', '#4d86c4', '#9aa4a4'][k])
    // The return is approached from the north. Give the bins different openings.
    // a cream lid rim and a label plate on the north face tell the three streams apart from the approach
    box(x, Y + 0.812, 15.75, 0.64, 0.012, 0.64, CREAM)
    sign(['Scraps', 'Cups', 'Cutlery'][k], x, Y + 0.55, 16.11, 0.6, 0.2, ['#2f6b3a', '#2d5f9a', '#4f5a5a'][k], Math.PI, '#fff1c4')
    if (k === 1) put('post', x, Y + 0.82, 15.75, 0.18, 0.016, 0.18, INK)
    else box(x, Y + 0.82, 15.75, 0.52, 0.016, k === 0 ? 0.38 : 0.13, INK)
  }
  // Full-depth shelves support the trays, leaving empty bays to return more.
  for (let j = 0; j < 4; j++) {
    const h = Y + 1.2 + j * 0.4
    box(-41.95, h, 15.05, 2.7, 0.04, 0.46, '#cfd8d0')
    for (let k = 0; k < 6; k++) {
      if ((j + k) % 3 === 0) continue
      const x = -43.075 + k * 0.45
      box(x, h + 0.045, 15.08, 0.4, 0.05, 0.34, ['#5d6a68', '#6f7c79', '#4f5a5a'][k % 3])
      box(x + 0.08, h + 0.075, 15.1, 0.12, 0.012, 0.1, '#b98a5a')
    }
  }
  for (const x of [-43.3, -40.6]) box(x, Y + 1.6, 15.05, 0.05, 1.5, 0.5, '#8aa09e')
  sign('Used trays', -41.95, Y + 3.1, 15.1, 1.6, 0.42, '#3a3f3f', Math.PI, '#fff1c4')
  beam([-41.95, Y + 2.95, 15.1], [-41.95, CEIL, 15.1], 0.012, BARK)
  // clean trays start the line at its west end, far from the used-tray rack and bins at the east exit
  box(-50.85, Y + 0.45, 6.9, 0.55, 0.9, 0.42, '#cfd8d0')
  box(-50.85, Y + 0.92, 6.9, 0.6, 0.04, 0.46, CREAM)
  for (let k = 0; k < 5; k++) box(-50.85, Y + 0.97 + k * 0.03, 6.9, 0.5, 0.025, 0.38, [CREAM, '#f7e7bf'][k % 2])
  beam([-51.12, Y + 0.94, 6.7], [-51.12, Y + 2.0, 6.7], 0.015, '#cfd8d0')
  beam([-50.58, Y + 0.94, 6.7], [-50.58, Y + 2.0, 6.7], 0.015, '#cfd8d0')
  sign('Clean trays', -50.85, Y + 2.05, 6.7, 1.1, 0.3, '#2b5c5a', 0, '#fff1c4')
  // lantern trees, planter dividers (the thread)
  planter(-43.4, 13.3, -42.6, 14.0, 0.4, WOOD[2])
  tree(-41.2, 13.55, 0.8, 0, 2.5, Y + 0.4, 4)
  planter(-41.7, 13.2, -40.7, 14.2, 0.4, WOOD[2])
  planter(-52.4, 7.1, -51.5, 9.4, 0.45, WOOD[2])
  tree(-51.95, 8.2, 0.9, 1, 2.5, Y + 0.45, 1)
  for (let i = 0; i < 3; i++) bush(-51.95, Y + 0.45, 7.4 + i * 0.8, 0.4, i % 3, null, i)
  planter(-52.4, 9.8, -51.55, 11.3, 0.45, WOOD[2])
  for (let i = 0; i < 3; i++) bush(-52.0, Y + 0.45, 10.0 + i * 0.5, 0.42, (i + 1) % 3, '#ffd27a', i)
  // aisle runner + crew staff figures
  rect(-51.5, 5.9, -41.4, 6.45, Y, 0.012, '#e8a870')
  fig(-47.9, 5.95, 1.57, ORG)
  fig(-45.3, 5.95, 1.57, '#55c4b3')
  fig(-43.2, 13.3, 1.57, '#c8527a')
  fig(-46.6, 14.8, -1.57, AMBER, 1)
  // night
  group('night1')
  for (let x = -50.3; x <= -40.5; x += 2.45) box(x + 1.2, Y + 1.07, 6.8, 2.2, 0.02, 0.06, '#ffb15c', 0, 0, 0, true)
  for (let i = 1; i < 4; i++)
    for (let j = 0; j < 2; j++) box(-51.9 + 2.85 * i + 0.7, Y + 0.8, 0.9 + j * 3.4 + 0.4, 0.3, 0.02, 0.3, '#ffc58a', 0, 0, 0, true)
  box(-51.65, Y + 0.88, 12.58, 0.7, 0.02, 0.04, '#7fe6ff', 0, 0, 0, true)
  if (!ctx.P?.streets) box(-47.9, Y + 0.0 + 1.0, 12.7, 2.5, 0.02, 0.05, '#ffd27a', 0, 0, 0, true)
}
