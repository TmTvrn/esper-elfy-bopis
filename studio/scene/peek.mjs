// Quick pictures of a room, without a sheet: enlarged parts of the finished picture's own view, or any camera you like.
//   node studio/scene/peek.mjs goo-falls <folder> .1,.2,.5,.6 "-1,1.6,-2>-4,1,-3>50"
// A part is left, top, right, bottom of the picture, 0 to 1. A camera is where it stands > what it looks at > its angle, in the room's meters.
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {inPark} from '../../park/tools/lib/browser.mjs'
import {takeTurn} from '../../park/tools/lib/turns.mjs'
const [room, folder, ...list] = process.argv.slice(2),
  end = await takeTurn('lab')
try {
  await inPark(`/scene/${room}?save&peek&piece=all`, async page => {
    page.on('console', m => (m.type() === 'error' || /THREE|shader/i.test(m.text())) && !/favicon|404/.test(m.text()) && console.error(m.text().slice(0, 1500)))
    page.on('pageerror', e => (console.error(e.message), end(), process.exit(1))) // a room that breaks would never be ready
    const stop = Date.now() + 600e3
    while (Date.now() < stop && !(await page.evaluate(() => !!window.sheet).catch(() => false))) await new Promise(r => setTimeout(r, 200))
    for (const [i, a] of list.entries()) {
      const args = a.includes('>') ? [null, ...a.split('>').map((s, k) => (k < 2 ? s.split(',').map(Number) : +s))] : [a.split(',').map(Number)],
        url = await page.evaluate(args => window.shot(...args), args)
      writeFileSync(join(folder, `peek${i}.jpg`), Buffer.from(url.split(',')[1], 'base64'))
    }
  }, {viewport: {width: 1672, height: 941}})
} finally {
  end()
}
