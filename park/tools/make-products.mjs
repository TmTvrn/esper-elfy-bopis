// Regenerate data/shift-products.json from placement-schedule.tsv (1.3 MB, mostly research rows the game never reads).
//   node tools/make-products.mjs          write        node tools/make-products.mjs --check   fail if it is stale
import {readFileSync, writeFileSync} from 'node:fs'
const here = new URL('.', import.meta.url)
// The schedule has no temperature column yet (see docs/shift-data.md). These few need cold; everything else is ambient.
const COLD = {
  'night-moonmilk-night-shakes': 'chilled',
  'night-petalfast-kiosk': 'chilled',
  'night-icespore-nectar': 'frozen',
  'spoon-rootkind': 'chilled',
  'car-prismelt': 'chilled',
  'car-ghost': 'frozen',
}

export function products(tsv) {
  const [head, ...rows] = tsv.trimEnd().split('\n')
    .map(r => r.split('\t'))
  const at = Object.fromEntries(head.map((h, i) => [h, i]))
  return rows
    .filter(r => r[at.online] === 'OPS' && r[at.fixture] !== 'off floor')
    .map(r => {
      const g = k => r[at[k]],
        [w, h, d] = (g('whd_mm').match(/[\d.]+/g) || [200, 250, 120]).map(Number)
      return {
        key: g('source') + '/' + g('key'),
        name: g('name'),
        zone: g('new_zone'),
        fixture: g('fixture'),
        facings: +g('facings') || 1,
        behind: +g('behind') || 0,
        reserve: +g('reserve') || 0,
        slots: g('reserve_slots').match(/OPS[^\s]+/g) || [],
        size: [w, h, d].map(v => Math.round(v)),
        temp: at.temp != null && g('temp') !== '-' ? g('temp') : COLD[g('key')] || 'ambient',
      }
    })
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const out =
    '[' +
    products(readFileSync(new URL('../data/placement-schedule.tsv', here), 'utf8'))
      .map(p => JSON.stringify(p))
      .join(',\n') +
    ']\n'
  const file = new URL('../data/shift-products.json', here)
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8') !== out) {
      console.error('shift-products.json is stale. Run node tools/make-products.mjs')
      process.exit(1)
    }
  } else writeFileSync(file, out)
}
