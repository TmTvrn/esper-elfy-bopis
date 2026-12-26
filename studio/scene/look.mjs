// Draws one piece beside the finished picture:   node studio/scene/look.mjs table
//   node studio/scene/look.mjs grin-theatre/arch      in another room. Without a room it is little-lagoon
//   behind it as many places of your own as you like, 'x,y,z>x,y,z>fov' in the room: what you see from there goes to sheets/views.webp
//   all          the whole room          materials    every shared material
// Writes <room>/sheets/<piece>.webp: picture and ours, outlines on each other, differences with cells, then the piece alone from four sides.
import {mkdirSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {inPark} from '../../park/tools/lib/browser.mjs'
import {takeTurn} from '../../park/tools/lib/turns.mjs'

const here = dirname(fileURLToPath(import.meta.url)),
  [piece, room = 'little-lagoon'] = (process.argv[2] || '').split('/').reverse()
const cams = process.argv.slice(3)
if (!piece) throw Error('node studio/scene/look.mjs <room>/<piece>, for example grin-theatre/arch')
const end = await takeTurn('lab')
let bad = ''
try {
  await inPark(`/scene/${room}?save&piece=${piece}${cams.length ? '&cam=' + encodeURIComponent(cams.join('|')) : ''}`, async page => {
    page.on('pageerror', e => (bad ||= e.message))
    page.on('response', r => r.status() >= 500 && (bad ||= 'did not load: ' + r.url()))
    page.on('console', m => (m.type() === 'error' || /THREE|shader/i.test(m.text())) && !/favicon|404/.test(m.text()) && console.error(m.text().slice(0, 1500)))
    const stop = Date.now() + 75e3
    while (!bad && Date.now() < stop && !(await page.evaluate(() => !!window.sheet).catch(() => false))) await new Promise(r => setTimeout(r, 200))
    if (bad) throw Error(bad)
    const s = await page.evaluate(() => window.sheet)
    if (!s) throw Error('the page did not finish')
    const put = (f, d) => writeFileSync(join(here, room, 'sheets', f), Buffer.from(d.split(',')[1], 'base64'))
    mkdirSync(join(here, room, 'sheets'), {recursive: true})
    put(piece + '.webp', s.picture)
    if (piece === 'all') put('view.webp', s.view)
    if (cams.length) put('views.webp', await page.evaluate(() => window.views))
    console.log(s.lines.join('\n') + `\npicture: studio/scene/${room}/sheets/${piece}.webp`)
  }, {viewport: {width: 1672, height: 941}})
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
} finally {
  end()
}
