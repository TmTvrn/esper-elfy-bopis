// A look at a day at work, or at one lab, without a window. Visits take turns: see lib/turns.mjs.
//   node tools/day-shot.mjs out.jpg                              the start of a day in the whole park (about a minute)
//   node tools/day-shot.mjs out.jpg --lab wrist                  src/shift/wrist/lab.mjs alone (seconds)
//   --do "js"      runs in the page first; w is study.work, day the running day. May be async. Its result is printed.
//   --file f.mjs   the same from a file: export default async page => {...} with Playwright's page
//   --card         stay on the clock-in card (otherwise its button is pressed and the day runs)
//   --mode day     which kind of shift; --seconds 3 to let it run before the picture; --size 1280x720; --scale 1; --query "&eye=1.05"
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {inPark} from './lib/browser.mjs'
import {takeTurn} from './lib/turns.mjs'
const [out, ...rest] = process.argv.slice(2),
  opt = (name, other) => (rest.includes('--' + name) ? rest[rest.indexOf('--' + name) + 1] : other)
const wait = ms => new Promise(done => setTimeout(done, ms))
const endTurn = await takeTurn(opt('lab') ? 'lab' : 'park')
const [width, height] = opt('size', '1280x720').split('x').map(Number),
  name = opt('lab'),
  mode = opt('mode', 'day'),
  path = name ? '/lab/' + name : '/?still&seed=' + opt('seed', '1') + opt('query', '')
try {
  await inPark(
    path,
    async page => {
      page.on('console', m => m.type() === 'error' && console.error('page:', m.text().slice(0, 400)))
      if (!name) {
        await page.waitForFunction(() => window.study?.work, null, {timeout: 240e3, polling: 400})
        await page.evaluate(m => void study.work.start(m), mode)
        // The card at the start holds the clock and the picture until its button is pressed.
        if (mode === 'day' && !rest.includes('--card')) {
          const go = page.getByRole('button', {name: /^Clock in/})
          await go.click({timeout: 60e3}).catch(() => console.error('No clock-in card came up.'))
        }
      } else await wait(800)
      await wait(1000 * opt('seconds', 2))
      if (opt('do'))
        console.log(
          await page.evaluate(
            code => new Function('w', 'day', 'return (async () => { ' + code + ' })()')(window.study?.work, window.study?.work?.shift),
            opt('do'),
          ),
        )
      if (opt('file')) console.log(await (await import(pathToFileURL(resolve(opt('file'))))).default(page))
      await page.screenshot({path: resolve(out), ...(/jpe?g$/.test(out) && {type: 'jpeg', quality: 85}), timeout: 120e3})
    },
    {viewport: {width, height}, scale: +opt('scale', 1)},
  )
} finally {
  endTurn()
}
