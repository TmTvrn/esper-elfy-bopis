import { createApi } from '../lab/api.js'

// Private front studies, keyed by the same sighting IDs as pack-study/index.html.
const studies = [
  ['001-02', 'study-02/01', 1152, 864, 'Abyss Club · Exploration Submarine'],
  ['001-04', 'study-02/01', 1344, 756, 'Abyss Club · Reef Research Station'],
  ['001-05', 'study-02/01', 1248, 832, 'Abyss Club · Deep Sea Exploration Set'],
  ['004-01', 'study-02/02', 832, 1248, 'Presto Parlor · Magic Kit'],
  ['004-02', 'study-02/02', 832, 1248, 'Presto Parlor · Illusions'],
  ['004-03', 'study-02/02', 832, 1248, 'Presto Parlor · Vanishing Box'],
  ['011-01', 'study-02/03', 1152, 864, 'Moon Holiday · Lunar Base'],
  ['011-02', 'study-02/03', 1152, 864, 'Moon Holiday · Explorer Set'],
  ['011-03', 'study-02/03', 1152, 864, 'Moon Holiday · Habitat Module'],
  ['013-01', 'study-02/04', 864, 1152, 'Sky Science · Tornado Kit'],
  ['013-02', 'study-02/04', 1152, 864, 'Sky Science · Weather Station'],
  ['038-02', 'study-02/04', 1024, 1024, 'Prism Play · Kaleidoscope'],
  ['017-01', 'study-02/05', 1248, 832, 'Frostbound · Tracked Snow Truck'],
  ['023-02', 'study-02/05', 1248, 832, 'Bolt Crew · Crane Truck'],
  ['034-01', 'study-02/05', 1248, 832, 'Ready Crew · Rescue City'],
  ['021-02', 'study-02/06', 1024, 1024, 'Fold City · Harbor Crane'],
  ['024-03', 'study-02/06', 1024, 1024, 'Block Party · Corner Café'],
  ['028-06', 'study-02/06', 1152, 864, 'Ticktock Kingdom · Clockwork Keep'],
  ['014-03', 'study-02/07', 864, 1152, 'Hatchwood · Enchanted Egg'],
  ['026-03', 'study-02/07', 864, 1152, 'Moss & Moon · Woodland Friends'],
  ['020-03', 'study-02/07', 832, 1248, 'Gloop Lab · Squish Creatures'],
  ['027-03', 'study-02/08', 1024, 1024, 'Splashworks · Canal Lock Set'],
  ['027-04', 'study-02/08', 1024, 1024, 'Splashworks · Waterwheel Factory'],
  ['027-05', 'study-02/08', 1024, 1024, 'Splashworks · Pipe Builder Set'],
  ['032-04', 'study-02/09', 1152, 864, 'Windwonder · Walking Friends'],
  ['032-07', 'study-02/09', 864, 1152, 'Windwonder · Tea Cup Parade'],
  ['023-03', 'study-02/09', 1248, 832, 'Bolt Crew · Walking Robot'],
  ['006-01', 'study-02/10', 832, 1248, 'Skypost · Gliders'],
  ['035-03', 'study-02/10', 864, 1152, 'Bubbleform · Bubble Boat'],
  ['040-04', 'study-02/10', 1024, 1024, 'Cozy Construct · Castle Fort'],
  ['007-01', '2k', 2336, 1752, 'Loopworks · Marble Elevator'],
  ['007-02', '2k', 2336, 1752, 'Loopworks · Magnetic Pendulums'],
  ['002-03', '2k', 2336, 1752, 'Deep Glow · Tunnel Driller'],
  ['002-02', '2k', 2336, 1752, 'Deep Glow · Crystal Cavern Playset'],
  ['010-01', '2k', 2048, 2048, 'Tiny Batch · Noodle Shop'],
  ['010-04', '2k', 2048, 2048, 'Tiny Batch · Ice Pop Studio'],
  ['003-01', '2k', 2048, 2048, 'Noise Parade · Mini Synth'],
  ['003-06', '2k', 2720, 1530, 'Noise Parade · Marble Music'],
  ['039-01', '2k', 2336, 1752, 'Cosmic Sprout · Greenhouse Kit · Day'],
  ['039-02', '2k', 2336, 1752, 'Cosmic Sprout · Greenhouse Kit · Night'],
  ['014-01', '2k', 2336, 1752, 'Hatchwood · Orchard Dragon'],
  ['014-02', '2k', 2336, 1752, 'Hatchwood · Dusk Dragon'],
  ['121-01', 'cutouts', 864, 1152, 'N.E.O · Limited Edition'],
  ['133-01', 'cutouts', 832, 1248, 'Robot Commander · Lights & Sounds'],
  ['025-05', 'cutouts', 1024, 1024, 'Soft Studio · Mini Fashion Studio'],
  ['022-03', 'cutouts', 1024, 1024, 'Ink Parade · Screen Print Studio'],
  ['088-02', 'cutouts', 1344, 756, 'Stellar Express · All Orbits Aboard'],
  ['070-03', 'cutouts', 1344, 756, 'Lev Craft · Hover Car'],
  ['067-01', 'cutouts', 1024, 1024, 'Z-PIX 64 · Play a Bigger World'],
  ['070-05', 'cutouts', 1152, 864, 'Nexus · Holographic Board Game'],
]

export const ORIGINAL_ITEMS = {}
const file = {}
for (const [id, folder, w, h, title] of studies) {
  file[id] = 'pack-study/' + folder + '/' + id + '.png'
  ORIGINAL_ITEMS[file[id]] = { id, title, w, h }
}

const ink = '#202441', paper = '#FFF4D7', brass = '#FDD279'
// Each bank lists stock from floor to eye level. Keep the last Night kit (039-02)
// off the regular shelves. Its single visible unit belongs to the order fixture.
const bays = [
  ['21', 'Discovery Lab', '#167875', '#8DDACA', [
    ['DEEP DIVE', '001-04', '001-05', '001-02', '002-03'],
    ['WATERWORKS', '002-02', '027-05', '027-04', '027-03'],
    ['UPDRAFT', '013-02', '013-01', '006-01', '038-02'],
  ], ['035-03', 'BUBBLE BOAT', -1.86]],
  ['22', 'Build & Rescue', '#B43929', '#F5AC36', [
    ['CITY KITS', '040-04', '028-06', '024-03', '021-02'],
    ['HEAVY LIFT', '007-01', '007-02', '023-02', '017-01'],
    ['ROBOT CREW', '034-01', '133-01', '121-01', '023-03'],
  ], ['121-01', 'N.E.O   •   LIMITED EDITION', 1.86]],
  ['23', 'Hatchwood Hollow', '#573658', '#F6AE71', [
    ['DRAGON NURSERY', '014-01', '014-02', '014-03', '026-03'],
    ['CLOCKWORK GARDEN', '032-04', '032-07', '039-01', '039-01'],
    ['POCKET MAGIC', '020-03', '004-01', '004-02', '004-03'],
  ]],
  ['24', 'Studio Arcade', '#3A4184', '#7EF2D3', [
    ['PRINT & PRESS', '010-01', '010-04', '022-03', '025-05'],
    ['SOUND & PLAY', '070-03', '003-06', '003-01', '070-05'],
    ['ORBITAL EXPRESS', '088-02', '011-01', '011-02', '011-03'],
  ], ['067-01', 'Z-PIX 64   •   PLAY STATION', 0]],
]

function build([id, title, tone, trim, banks, feature]) {
  const { api, prims, used, errors } = createApi(id, ORIGINAL_ITEMS)
  const block = (x, y, z, w, h, d, color, rz = 0) => api.box({ x, y, z, w, h, d, color, rz })
  const sign = (text, x, y, z, w, h, bg = ink, fg = paper) => api.label({ text, x, y, z, w, h, bg, fg })

  banks.forEach(([family, ...ids], i) => {
    const x = (i - 1) * 1.86
    const edge = id === '23' ? (i === 1 ? -0.44 : -0.08) : (i === 1 ? 0.20 : 0.03)
    const back = edge - 0.63
    block(x, 0, (-2.45 + back) / 2, 1.86, 2.27, back + 2.45, tone)
    block(x, 0, edge - 0.32, 1.86, 0.18, 0.64, ink)
    for (const side of [-1, 1]) block(x + side * 0.904, 0, back + 0.3, 0.05, 2.1, 0.6, tone)
    block(x, 2.03, edge - 0.29, 1.86, 0.24, 0.68, tone)
    sign(family, x, 2.08, edge + 0.054, 1.75, 0.15, tone)
    ids.forEach((sku, row) => {
      const img = file[sku], aspect = api.aspect(img), y = 0.235 + 0.455 * row
      // The stepped water shelves recede by one palm from bottom to top.
      const z = edge - (id === '21' ? 0.065 * row : 0)
      block(x, y - 0.055, (back + z) / 2, 1.76, 0.055, z - back, paper)
      block(x, y - 0.064, z + 0.012, 1.76, 0.064, 0.024, trim)
      const count = Math.ceil(1.67 / (0.36 / aspect + 0.016))
      const step = 1.67 / count, w = step - 0.016
      for (let j = 0; j < count; j++) {
        for (const depth of [0.11, 0.285]) {
          api.pack({ img, x: x + (j - (count - 1) / 2) * step, y, z: z - depth, w, d: 0.155, side: tone })
        }
      }
      api.shadow({ x, y: y + 0.001, z: z - 0.16, w: 1.68, d: 0.32, strength: 0.38 })
      sign(ORIGINAL_ITEMS[img].title, x, y - 0.057, z + 0.027, 1.03, 0.05, paper, ink)
    })
  })

  // The header silhouettes suggest a wave, a truss, gables and an equalizer.
  api.at({ z: id === '23' ? -0.36 : 0 }, () => {
    block(0, 2.27, -0.28, 5.62, 0.08, 1.04, trim)
    block(0, 2.35, 0, 3.02, 0.41, 0.36, ink)
    sign(title.toUpperCase(), 0, 2.385, 0.185, 2.34, 0.34)
    for (const side of [-1, 1]) {
      sign(id, side * 1.34, 2.375, 0.192, 0.24, 0.36, trim, ink)
      for (let j = 0; j < 6; j++) {
        const x = side * (1.64 + 0.2 * j)
        if (id === '21') {
          block(x, 2.35, 0, 0.17, [0.37, 0.25, 0.12, 0.24, 0.42, 0.55][j], 0.32, j % 2 ? tone : trim)
        } else if (id === '22') {
          block(x, 2.34, 0, 0.095, 0.44, 0.23, j % 2 ? trim : ink, (j % 2 ? 25 : -25) * side)
        } else if (id === '23') {
          block(x, 2.35, 0, 0.2, 0.52 - Math.abs(2.5 - j) * 0.14, 0.3, tone)
        } else {
          const n = [3, 5, 2, 4, 6, 2][j]
          for (let k = 0; k < n; k++) block(x, 2.35 + 0.105 * k, 0, 0.17, 0.095, 0.32, k > 3 ? '#F97776' : trim)
        }
      }
      if (id === '22') block(side * 2.14, 2.76, 0, 1.27, 0.08, 0.31, tone)
      if (id === '23') block(side * 2.14, 2.5, 0.17, 0.21, 0.21, 0.07, brass, 45)
    }
  })

  // A raised sample and a row of take-home boxes share a single floor pedestal.
  if (feature) {
    const [sku, heading, x] = feature, img = file[sku], aspect = api.aspect(img)
    block(x, 0, 0.96, 1.2, 0.41, 0.86, tone)
    block(x, 0.41, 0.96, 1.24, 0.06, 0.9, trim)
    block(x, 0.47, 0.76, 0.83, 0.42, 0.41, ink)
    sign(heading, x, 0.14, 1.395, 1.1, 0.16, tone)
    api.card({ img, x, y: 0.89, z: 0.76, w: Math.min(0.68, 0.81 / aspect), bill: 21 })
    for (const j of [-1, 0, 1]) api.pack({ img, x: x + 0.37 * j, y: 0.47, z: 1.19, w: Math.min(0.35, 0.39 / aspect), d: 0.18, side: tone })
    api.shadow({ x, z: 0.96, w: 1.48, d: 1.11, strength: 0.55 })
  }
  if (errors.length) throw new Error(errors.join(', '))
  return { id, title, prims, used }
}

export const ORIGINALS = bays.map(build)
