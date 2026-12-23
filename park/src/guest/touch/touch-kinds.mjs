// What is touchable: a prop whose name matches a row here. [pattern on the prop's name, kind, its name, what E does, crew only]
// To add a kind, add a row, and a function of the same name in touch-actions.mjs.
import {FIGURES} from '../../../assets/figures.bin.mjs'

export const FAMILIES = [
  [/^(bin1?_|bin1?_out)/, 'bin', 'Trash can', 'Drop a wrapper'],
  [/^water_/, 'water', 'Drinking fountain', 'Run the water'],
  [/^wash_/, 'wash', 'Wash station', 'Wash your hands'],
  [/^tray_/, 'tray', 'Tray return', 'Return a tray'],
  [/^clock_/, 'clock', 'Park clock', 'Hear the time'],
  [/^map_/, 'map', 'Park map', 'Read the map'],
  [/^bell_/, 'bell', 'Hand bell', 'Ring it'],
  [/^songstone/, 'song', 'Singing stone', 'Set it ringing'],
  [/^stamp_/, 'stamp', 'Stamp post', 'Stamp your passport'],
  [/^stamparm_/, 'stamparm', '', ''], // silent: the moving half of a stamp post
  [/^(bench_|perch_|sofa|beanbag|picnic_)/, 'seat', 'Bench', 'Sit'],
  [/^(scope|lookout|spyglass)/, 'scope', 'Lookout scope', 'Hold to look'],
  [/^(vending|vend_|capsule|gacha)/, 'capsule', 'Capsule machine', 'Get a capsule'],
  [/^(planter|plant_)/, 'planter', 'Planter', 'Rustle the leaves'],
  [/^fig_/, 'fig', '', 'Say hello'],
  [/^(plinth_|case_|dome_|podium)/, 'label', 'Display label', 'Read the card'],
  [/^radio/, 'radio', 'Crew radios', 'Check a radio', true],
  [/^(cleancart|mopset|cleankit)/, 'kit', 'Cleaning kit', 'Check the kit', true],
  [/^(aed_|safety_|firstaid)/, 'aid', 'First-aid cabinet', 'Check the seal'],
  [/^cart_?wash/, 'cartwash', 'Cart wash', 'Rinse a wheel', true],
]
// seats: [name, height of the eyes above the floor]
export const SEATS = {
  perch: ['Perch', 1.12],
  sofa: ['Sofa', 0.92],
  beanbag: ['Beanbag', 0.82],
  picnic: ['Picnic table', 1.02],
  bench: ['Bench', 0.98],
}
export const SLUGS = FIGURES.map(f => f.slug).sort((a, b) => b.length - a.length),
  NAMES = Object.fromEntries(FIGURES.map(f => [f.slug, f.name]))
/** The slug of the figure a prop shows, or null. */
export const figureSlug = n => (n.startsWith('fig_') ? SLUGS.find(s => n === `fig_${s}` || n.startsWith(`fig_${s}_`)) : null)
