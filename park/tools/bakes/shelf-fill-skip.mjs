// Finds the display copies that would poke into another module's work and writes them to data/shelf-fill-skip.json, so the
// page does not have to measure four million triangles on every visit.
//   node tools/bakes/shelf-fill-skip.mjs            after a shelf, a display or data/shelf-fill.json has changed
//   WHY=S7 node tools/bakes/shelf-fill-skip.mjs     also says what the packs whose id starts with S7 run into
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {inPark} from '../lib/browser.mjs'
import {PARK} from '../lib/paths.mjs'
const {hits, stats, why} = await inPark('/?still&fill=clip', async page => {
  await page.waitForFunction(() => window.study?.ctx.stock?.hits, null, {timeout: 300000})
  return page.evaluate(() => {
    const {hits, stats, why} = study.ctx.stock
    return {hits, stats, why}
  })
})
if (process.env.WHY) for (const id of hits) if (id.startsWith(process.env.WHY)) console.log(id, why[id])
writeFileSync(resolve(PARK, 'data/shelf-fill-skip.json'), JSON.stringify(hits.sort()) + '\n')
console.log(hits.length, 'left out,', stats.packs, 'packs drawn', JSON.stringify(stats.levels))
process.exit(0)
