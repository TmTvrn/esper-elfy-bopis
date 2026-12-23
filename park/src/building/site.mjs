// The ground round the building: plates, water edges, trees and track supports.
import {cutRects} from '../core/rectangles.mjs'
import {plant, C} from '../core/planting.mjs'
import {ctx} from '../core/scene-context.mjs'
import {default as D} from '../../data/modelled-rooms.json'
const {sin, cos} = Math

export function buildSite() {
  const {put, box, pad, beam, tube, sign, group} = ctx
  group('Site')
  // The ground plates are cut round the freight basin and its entrance channel so the water at y -0.6 shows;
  // the basin floor sits 1.5 m below the surface (basin.mjs draws the quay).
  const [bx0, bx1, bz0, bz1] = D.site.Basin,
    basinCut = [[bx0, bz0, bx1 - bx0, bz1 - bz0], [-125, bz1, 9, 27]] // basin (D.site.Basin) plus its entrance channel
  // Under the Station the ground plates are cut away too (the Station slab covers them), so the Underway is a real room, not a slot in the rock.
  const hole = basinCut.concat(cutRects([[-40, 0, 80, 82], [-70, 0, 30, 84]], D.holes['0']))
  const plate = (x0, x1, z0, z1, y, h, c) => {
    for (const [x, z, w, d] of cutRects([[x0, z0, x1 - x0, z1 - z0]], hole)) box(x + w / 2, y, z + d / 2, w, h, d, c)
  }
  // Solid ground under everything paved; the meadow, the coast and the sea round it are in park/shore.mjs.
  plate(-152, 45, -41, 98, -0.32, 0.44, '#559386')
  for (const [x, z, w, d] of basinCut) pad([x, z, w, d], -2.3, 0.2, '#1f5566')
  // The near peaks, saddles and roof crest are one strata mesh now (park/mountain.mjs, drawn from park/land-out.mjs).
  // The meadow, its trees and the lake are drawn in park/shore.mjs. This row of low plants stays along the harbour.
  for (let i = 0; i < 42; i++)
    if (-137 + i * 2.3 > -112 && !(Math.abs(-137 + i * 2.3 + 71) < 16))
      plant(-137 + i * 2.3, 0, 88 + sin(i) * 2, i === 11 ? 0.57 : i === 38 || i === 39 ? 1.5 : 2 + 0.7 * cos(i), i % 2) // two of them stand under the line by the freight yard and stay low
  for (const [k, [x, X, z, Z]] of Object.entries(D.site)) {
    if (['Basin', 'Air', 'Fire'].includes(k)) continue // open water, the ferry landing (park/lake.mjs), the grass-paved strip (park/shore.mjs)
    if (k === 'Coral' || k === 'Moon') continue // garden terraces, park/rail.mjs
    const y = k === 'Bridge' ? 6 : k === 'Shelf' ? -0.12 : 0
    pad(
      [x, z, X - x, Z - z],
      y - 0.24,
      0.23,
      /Coral|Moon|Dock|Bridge|Walk|Veranda/.test(k) ? '#dcad8a' : k === 'Shelf' ? '#967c99' : '#4c506c',
    )
  }
  for (const [k, [x, X, z, Z]] of Object.entries(D.stalls)) {
    if (/^(Bay|Hold|Berth)/.test(k)) continue // dock.mjs paints its own bays
    if (k === 'G08') continue // park/paths.mjs
    pad([x + 0.1, z + 0.1, X - x - 0.2, Z - z - 0.2], 0, 0.055, k.startsWith('Bay') ? '#b98993' : '#8b92a4')
    if (k[0] === 'B' || k[0] === 'G' || parseInt(k.slice(1)) % 3 === 1) continue // guest pods: park/carpark.mjs
    if (k === 'G17' || k === 'G18') continue // the paved way in and the cart shelter
    let a = (x + X) / 2,
      b = (z + Z) / 2
    put('stone', a, 0.73, b, 1.25, 0.75, 2.16, C[k.charCodeAt(2) % 8])
    put('round', a, 1.14, b, 0.87, 0.59, 1.4, '#233856')
  }
  for (let i = 0; i < 9; i++) {
    let x = -95 + 10 * i
    plant(x, 0, i === 8 ? -46.5 : -39, 1.6 + 0.45 * cos(i), i % 2)
  }
  const water = [[0, 0.12, 28], [-3, 0.12, 19], [-3, 0.12, 12], [-3, 0.12, 1]]
  // the new stream lies flush in the floor
  // Tangent stations cut through the ridge. The open middle bay frames the return train.
  for (const [k, [x, X, z, Z]] of Object.entries(D.platforms)) {
    if (k === 'RAIL') continue
    let y = D.stops[k][2]
    pad([x, z, X - x, Z - z], y - 0.4, 0.4, C[3])
    sign(k, (x + X) / 2, y + 3.1, z + 0.1, 5, 1.1)
  }
  for (const x of [-16, -10.5, -3.5, 3.5, 10.5, 16]) {
    // posts stand at the car joints, clear of the doors
    beam([x, 12, 55.6], [x, 16.6, 56], 0.21, C[1])
    beam([x, 16.6, 56], [x, 17.6, 59.5], 0.24, C[6])
    beam([x, 17.6, 59.5], [x, 16.6, 63], 0.24, C[6])
    beam([x, 16.6, 63], [x, 10.5, 63], 0.24, C[1])
  }
  box(0, 17.8, 59.6, 33, 0.36, 8.6, C[1])
  for (let x of [-17, 17]) for (let j = 0; j < 4; j++) put('stone', x, 17.2 + j * 0.6, 60, 5 - j * 0.6, 1.3, 4 - j * 0.48, C[1 + (j % 2)])
  for (const x of [-10, 10]) {
    for (let j = 0; j < 2; j++) {
      // the 9 m fire lane stays open
      const z = -15.8 + j * 3.85
      // the new plan has banded rock here (park/geode.mjs)
      plant(x * 1.05, [2.75, 4.95][j], z, 0.9, j % 2)
    }
  }
  // In the new plan two lit boughs frame the first view instead (park/line.mjs)
  // The beam itself is one swept girder in park/line.mjs. These three fluted columns stand under it.
  for (let [x, z] of [[-74, 60], [42, 60], [-44, 90]]) {
    const rail = D.track.find(([u, v]) => Math.abs(x - u) < 0.001 && Math.abs(z - v) < 0.001)
    const y = rail[2] - 1.12
    put('flute', x, y / 2, z, 0.93, y, 0.93, C[1])
    put('flute', x, y - 0.35, z, 1.24, 0.7, 1.24, C[2], Math.PI)
  }
  // The coaches at the platforms are the moving trains in park/moves.mjs.
}
