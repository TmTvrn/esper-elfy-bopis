// Between the picture and the room. Spots count from the left and from the top of the picture, 0 to 1. Meters are in the room's frame.
//   node studio/scene/at.mjs .5,.3 .62,.4      what stands there TODAY. The old room is not where the picture has it.
//   node studio/scene/at.mjs .5,.3@-4.2        the point behind that spot at depth z = -4.2. Use this to place new things.
//   node studio/scene/at.mjs 0.2,0.85,-3.2     the spot where this point of the room lands
//   node studio/scene/at.mjs grin-theatre .5,.3    in another room. Without a room it is little-lagoon
import {inPark} from '../../park/tools/lib/browser.mjs'
import {takeTurn} from '../../park/tools/lib/turns.mjs'
const spots = process.argv.slice(2),
  room = /^[a-z]/.test(spots[0] || '') ? spots.shift() : 'little-lagoon'
const end = await takeTurn('lab')
try {
  await inPark(`/scene/${room}?save&piece=all`, async page => {
    const stop = Date.now() + 75e3
    while (Date.now() < stop && !(await page.evaluate(() => !!window.sheet).catch(() => false))) await new Promise(r => setTimeout(r, 200))
    for (const a of spots) console.log(a.padEnd(10), JSON.stringify(await page.evaluate(a => (a.length === 4 ? window.deep(a[0], a[1], a[3]) : a.length === 3 ? window.spot(a) : window.at(...a)), a.includes('@') ? [...a.split('@')[0].split(',').map(Number), 0, +a.split('@')[1]] : a.split(',').map(Number))))
  }, {viewport: {width: 1672, height: 941}})
} finally {
  end()
}
