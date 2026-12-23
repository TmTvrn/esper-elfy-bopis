// A look at a day at work, or at one lab, without a window. Two parks and two labs may run at once; the next one waits its turn.
//   node tools/day-shot.mjs out.jpg                              the start of a day in the whole park (about a minute)
//   node tools/day-shot.mjs out.jpg --lab wrist                  src/shift/wrist/lab.mjs alone (seconds)
//   --do "js"      runs in the page first; w is study.work, day the running day. May be async. Its result is printed.
//   --file f.mjs   the same from a file: export default async page => {...} with Playwright's page
//   --mode day     which kind of shift; --seconds 3 to let it run before the picture; --size 1280x720; --scale 1; --query "&eye=1.05"
import {mkdirSync, rmdirSync, statSync, utimesSync} from 'node:fs'
import {resolve, join} from 'node:path'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import {inPark} from './lib/browser.mjs'
const [out, ...rest] = process.argv.slice(2),
  opt = (name, other) => (rest.includes('--' + name) ? rest[rest.indexOf('--' + name) + 1] : other)
// The whole park takes about 4.5 GB, a lab next to nothing: two of each.
const slots = [0, 1].map(i => join(tmpdir(), (opt('lab') ? 'lab-browser-' : 'park-browser-') + i)),
  wait = ms => new Promise(done => setTimeout(done, ms))
async function slot() {
  for (;;) {
    for (const s of slots)
      try {
        mkdirSync(s)
        return s
      } catch {
        // A holder touches its slot every 5 s; one left behind by a run that died is taken over.
        if (Date.now() - statSync(s, {throwIfNoEntry: false})?.mtimeMs > 40e3) rmdirSync(s)
      }
    await wait(700)
  }
}
const mine = await slot(),
  beat = setInterval(() => utimesSync(mine, new Date(), new Date()), 5000)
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
  clearInterval(beat)
  rmdirSync(mine)
}
