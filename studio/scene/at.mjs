// What stands at a spot of the picture, and where that is in the room:   node studio/scene/at.mjs .5,.3 .62,.4
// Each spot is from the left and from the top, 0 to 1. Prints x, y, z in meters in the room's frame.
import {inPark} from '../../park/tools/lib/browser.mjs'
import {takeTurn} from '../../park/tools/lib/turns.mjs'
const end = await takeTurn('lab')
try {
  await inPark('/scene/little-lagoon?save&piece=table', async page => {
    const stop = Date.now() + 75e3
    while (Date.now() < stop && !(await page.evaluate(() => !!window.sheet).catch(() => false))) await new Promise(r => setTimeout(r, 200))
    for (const a of process.argv.slice(2)) console.log(a.padEnd(10), JSON.stringify(await page.evaluate(([u, v]) => window.at(u, v), a.split(',').map(Number))))
  }, {viewport: {width: 1672, height: 941}})
} finally {
  end()
}
