// The room at full size from the camera of the picture and from any other places, in one go. Meters of the room's frame.
//   node studio/scene/from.mjs fossil-dig <folder> "-2,1.6,-3>-9,2.4,-5>60" …
// Writes <folder>/0.webp (the picture's camera), 1.webp, 2.webp … A camera is where it stands > what it looks at > its angle.
import {mkdirSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {inPark} from '../../park/tools/lib/browser.mjs'
import {takeTurn} from '../../park/tools/lib/turns.mjs'
const [room, folder, ...cameras] = process.argv.slice(2),
  end = await takeTurn('lab')
try {
  await inPark(`/scene/${room}?save&piece=all`, async page => {
    page.on('console', m => (m.type() === 'error' || /THREE|shader/i.test(m.text())) && !/favicon|404/.test(m.text()) && console.error(m.text().slice(0, 1500)))
    const stop = Date.now() + 200e3
    while (Date.now() < stop && !(await page.evaluate(() => !!window.sheet).catch(() => false))) await new Promise(r => setTimeout(r, 200))
    console.log((await page.evaluate(() => window.sheet.lines)).join('\n'))
    mkdirSync(folder, {recursive: true})
    for (const [i, c] of ['', ...cameras].entries()) {
      const [at, look, fov] = c.split('>').map(v => v.split(',').map(Number))
      const url = await page.evaluate(([a, l, f]) => (a ? window.snap(a, l, f) : window.sheet.view), c ? [at, look, fov?.[0]] : [])
      writeFileSync(join(folder, `${i}.webp`), Buffer.from(url.split(',')[1], 'base64'))
    }
  }, {viewport: {width: 1672, height: 941}})
} finally {
  end()
}
