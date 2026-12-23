// Writes test/store.json, the packs of the running park, for the headless tests and balance runs of the spree.
//   node tools/day-shot.mjs x.jpg --file src/shift/spree/tools/bake-store.mjs     (from park/)
import {writeFileSync} from 'node:fs'

export default async page => {
  const rows = await page.evaluate(async () => {
    const {default: data} = await import('/data/shelf-fill.json')
    const {itemsFromShelves} = await import('/src/shift/spree/catalog.mjs')
    study.work.start('spree')
    const n = v => +v.toFixed(2)
    return itemsFromShelves(study.work.goods.shelf, data.products).map(q => [
      q.key,
      q.l,
      n(q.x),
      n(q.y),
      n(q.z),
      n(q.ang),
      n(q.w),
      n(q.h),
      n(q.d),
    ])
  })
  writeFileSync(new URL('../test/store.json', import.meta.url), JSON.stringify(rows))
  return `${rows.length} packs`
}
