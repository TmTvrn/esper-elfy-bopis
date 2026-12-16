// Wayfinding always stays in the world. Small overhead labels use the map layer.
import { createApi } from '../lab/api.js'
import { LAYER_CEILING, LAYER_PLAYER } from '../../../../game/src/render/layers.js'

const navy = '#262344', paper = '#fff3d5', honey = '#ffcb57'
const colors = ['#a83e30', '#753568', '#1a507d', '#a84e28', '#08655e', '#583d90']
const tone = id => colors[Math.floor((Number(id) - 1) / 4)]

function baySigns(bay) {
  const { api, prims } = createApi('01'), color = tone(bay.id)
  const label = (text, x, w, bg, fg) => api.label({ text, x, y: 3.39, z: 0.69, w, h: 0.65, bg, fg })
  for (const x of [-1.64, 1.64]) api.box({ x, y: 4.05, z: 0.55, w: 0.045, h: 3.9, d: 0.045, color: navy })
  api.box({ x: 0, y: 3.32, z: 0.55, w: 4.45, h: 0.79, d: 0.24, color: navy })
  label(bay.id, -1.72, 0.85, honey, navy)
  label(bay.title.toUpperCase(), 0.425, 3.44, color, paper)
  api.box({ x: 0, y: 0.015, z: 1.75, w: 5.72, h: 0.004, d: 0.105, color })
  // Short back panel keeps the other department out of the gaps.
  api.box({ x: 0, y: 0, z: -2.68, w: 6.08, h: 2.32, d: 0.04, color: '#ddd0ba' })
  return prims
}

function overhead(bays) {
  const { api, prims } = createApi('02')
  function panel(text, x, z, w, h, bg, fg = paper) {
    api.label({ text, x, y: 5.5 - h / 2, z, w, h, rx: -90, ry: 180, bg, fg })
  }
  for (const bay of bays) panel(bay.id, bay.x, bay.z - 0.45 * bay.side, 4.1, 2.6, tone(bay.id))
  panel('R1  RESERVE', 32.25, 54, 10.6, 2.2, navy)
  panel('STAGE 03', 67, 5, 9.2, 2.2, navy)
  panel('BAY 03', 63.5, -3.4, 7.4, 2.2, '#08655e')
  panel('ENTRANCE', 15, 1, 10.1, 2.2, navy)
  return prims
}

function building() {
  const { api, prims } = createApi('03')
  const label = (text, x, y, z, w, h, bg, fg = paper) => api.label({ text, x, y, z, w, h, bg, fg, ry: 180 })
  // Entrance marquee and hanging cross-aisle directions.
  api.box({ x: 15, y: 3.21, z: -0.54, w: 9.6, h: 2.23, d: 0.47, color: navy })
  const brand = ['#ff6558', honey, '#50d290', '#749cff', '#ff77b9']
  for (const [i, letter] of Array.from('BOPIS').entries()) {
    label(letter, 18.48 - 1.74 * i, 3.46, -0.8, 1.63, 1.73, brand[i], navy)
  }
  // Use the existing central tower as a four-sided directory. Each face
  // points to the same destinations in world space.
  api.shadow({ x: 40, z: 27, y: 0.014, w: 5.2, d: 5.2, strength: 0.56 })
  for (let i = 0; i < 4; i++) {
    api.at({ x: 40, z: 27, ry: 90 * i }, () => {
      api.label({ text: 'BOPIS', x: 0, y: 5.64, z: 1.31, w: 2.58, h: 1.62, bg: navy, fg: honey })
      for (const [row, text] of ['RESERVE', 'PICKUP', 'GAMES', 'FIGURES'].entries()) {
        const dir = ['↑', '←', '↓', '→'][([2, 3, 3, 1][row] - i + 4) % 4]
        api.label({ text: dir + '  ' + text, x: 0, y: 3.94 - row * 0.57, z: 0.814, w: 1.58, h: 0.55, bg: [navy, colors[4], colors[2], colors[0]][row], fg: paper })
      }
      for (let k = 0; k < 5; k++) api.box({ x: 0.32 * (k - 2), y: 0.51, z: 0.812, w: 0.32, h: 1.48, d: 0.016, color: brand[k] })
    })
  }
  label('DRIVE UP    •    01 – 06', 66.7, 4.04, -8.04, 9, 0.91, navy, honey)
  label('R1    /    RESERVE', 35.5, 3.08, 49.95, 5, 0.86, navy)
  label('STAGE   03     →', 61.8, 3.65, 1, 4.4, 0.72, navy)
  // Repeating warm light strips mark the walking lanes.
  for (const z of [4, 10.8, 23.7, 28.6, 42.5, 48]) {
    for (let x = 4; x < 61; x += 8) {
      api.box({ x, y: 6.9, z, w: 6.75, h: 0.16, d: 0.52, color: '#554664' })
      api.box({ x, y: 6.85, z, w: 6.64, h: 0.06, d: 0.43, color: '#fffbd9' })
    }
  }
  return prims
}

export function furnish(lab, bays) {
  for (const bay of bays) lab.addBay({ ...bay, prims: bay.prims.concat(baySigns(bay)) })
  const extra = (id, prims) => lab.addBay({ id, x: 0, z: 0, ry: 0, prims })
  extra('signs', building())
  extra('map', overhead(bays))
  const { api, prims } = createApi('04')
  api.label({ text: '☾ PICK', x: 28.1, y: 4.52, z: 29.2, w: 5.9, h: 1.96, rx: -90, ry: 180, bg: honey, fg: navy })
  extra('pick', prims)
  lab.build()
  for (const { id, group } of lab.bays) {
    if (id === 'map' || id === 'pick') group.traverse(obj => obj.layers.set(LAYER_PLAYER))
    if (id === 'signs') group.traverse(obj => obj.layers.set(LAYER_CEILING))
  }
  return lab.bays.find(b => b.id === 'pick').group
}
