import {readFileSync} from 'node:fs'
import {buildWorld} from '../work-floor.mjs'
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
export const data = () => ({
  layout: read('../../../../data/layout.json'),
  stock: read('../../../../data/stock.json'),
  products: read('../../../../data/shift-products.json'),
  spots: read('../../../../data/fallback-job-spots.json'),
})
// Footprints of the small things; the browser reads them off the drawn scene instead.
export const sizes = Object.fromEntries(Object.entries(read('../../../../data/prop-sizes.json')).filter(([, size]) => size))
export const world = o => buildWorld({...data(), sizes, ...o})
