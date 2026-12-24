// Pictures of kit props from four sides, all in the same light, with their triangles and size: before and after a remodel.
//   node tools/model-sheet.mjs <out.jpg> <module that defines them> <name> [name ...]
//   node tools/model-sheet.mjs /tmp/hosts.jpg src/people/figure-stands.mjs fig_brine fig_ollo
// A name ending in * takes every prop that starts like it. GRAY=1 draws in gray. Only that module is loaded, so it takes seconds.
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {inPark} from './lib/browser.mjs'

const [out, module, ...names] = process.argv.slice(2)
if (!names.length) throw Error('node tools/model-sheet.mjs <out.jpg> <module> <name> [name ...]')
const picture = await inPark('/blank', page =>
  page.evaluate(async job => (await import('/tools/lib/model-sheet-page.mjs')).sheet(job), {module, names, gray: !!process.env.GRAY}),
)
writeFileSync(resolve(out), Buffer.from(picture.split(',')[1], 'base64'))
console.log(out)
