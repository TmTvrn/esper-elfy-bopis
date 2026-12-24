// node print.mjs sheet out.jpg [names...]   a contact sheet, large and at shelf size
//   --file=12 before the names reads only the design files that start with 12
// node print.mjs build                      SVGs, the park's picture sheet, and the shelf fronts
import {dirname} from 'node:path'
import {mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {launchBrowser} from '../../park/tools/lib/browser.mjs'
const here = p => fileURLToPath(new URL(p, import.meta.url))
const [job, ...rest] = process.argv.slice(2).filter(a => !a.startsWith('--file='))
const only = process.argv.find(a => a.startsWith('--file='))?.slice(7) ?? ''
const all = {}
for (const f of readdirSync(here('designs')).filter(f => f.startsWith(only)).sort()) Object.assign(all, (await import('./designs/' + f)).default)
// gradients are numbered as they are made; number them again within each drawing, so one design never changes another's file
const draw = k => {
  const seen = {}
  let n = 0
  return all[k].draw(...all[k].size).replace(/(id="|url\(#)g(\d+)(?=["\)])/g, (_, a, i) => a + 'g' + (seen[i] ??= n++))
}
const src = k => 'data:image/svg+xml;base64,' + Buffer.from(draw(k)).toString('base64')
const browser = await launchBrowser()

if (job === 'sheet') {
  const [out, ...want] = rest,
    keys = Object.keys(all).filter(k => !want.length || want.some(w => k.startsWith(w)))
  const page = await browser.newPage({viewport: {width: 1960, height: 800}})
  await page.setContent(
    `<style>body{margin:14px;background:#8d8a94;display:flex;flex-wrap:wrap;gap:16px;align-items:end}img{margin-right:4px}</style>` +
      keys.map(k => `<div><img src="${src(k)}" height="420"><img src="${src(k)}" height="110"></div>`).join(''),
  )
  await page.waitForTimeout(400)
  await page.screenshot({path: out, fullPage: true, type: 'jpeg', quality: 92})
}

if (job === 'build') {
  // a design named after a product of the shelves is that product's front, and lives in the shelf atlas
  const SOLD = JSON.parse(readFileSync(here('../../park/data/shelf-fill.json'), 'utf8')).products
  const shelf = k => k in SOLD
  const SIZE = 4096,
    GAP = 6
  // how many pixels of the sheet each design gets, by its height
  const tall = k =>
    /^game-gloop/.test(k) ? 512 : /^game-(moon-mar|spore|moon-moth|goo|star|gear|tide|comet)/.test(k) ? 250 : /^bill/.test(k) ? 720 :
    /^relay-paints/.test(k) ? 256 : /^relay/.test(k) ? 540 : /^game-/.test(k) ? 400 : /^skyway-starter/.test(k) ? 440 : /^skyway/.test(k) ? 380 :
    /^hover-deck/.test(k) ? 800 : /^pin/.test(k) ? 620 : /^couture/.test(k) ? 256 : /^canyon|^doll|^snack/.test(k) ? 440 : /^gift/.test(k) ? 430 :
    /^windup|^automata/.test(k) ? 430 : 256
  const items = Object.keys(all)
    .filter(k => !shelf(k))
    .map(k => ({k, h: tall(k), w: Math.round((tall(k) * all[k].size[0]) / all[k].size[1])}))
    .sort((a, b) => b.h - a.h || b.w - a.w)
  // skyline packing: each picture goes where its top ends highest
  let sky = [{x: 0, y: GAP, w: SIZE}]
  for (const q of items) {
    let best = null
    for (let i = 0; i < sky.length; i++) {
      let y = 0, left = q.w + GAP, j = i
      if (sky[i].x + q.w + GAP > SIZE) continue
      while (left > 0) { y = Math.max(y, sky[j].y); left -= sky[j].w; j++ }
      if (!best || y < best.y) best = {x: sky[i].x, y}
    }
    Object.assign(q, best)
    const end = q.x + q.w + GAP, next = []
    for (const s of sky) {
      if (s.x + s.w <= q.x || s.x >= end) { next.push(s); continue }
      if (s.x < q.x) next.push({x: s.x, y: s.y, w: q.x - s.x})
      if (s.x + s.w > end) next.push({x: end, y: s.y, w: s.x + s.w - end})
    }
    next.push({x: q.x, y: q.y + q.h + GAP, w: q.w + GAP})
    sky = next.sort((a, b) => a.x - b.x)
    if (q.y + q.h > SIZE) throw new Error('The sheet is full at ' + q.k)
  }
  const height = Math.ceil(Math.max(...items.map(q => q.y + q.h)) / 256) * 256
  const page = await browser.newPage()
  const webp = (list, w, h, quality) =>
    page.evaluate(
      async ({list, w, h, quality}) => {
        const c = new OffscreenCanvas(w, h), g = c.getContext('2d')
        for (const q of list) {
          const i = new Image()
          i.src = q.src
          await i.decode()
          // two pixels of its own edge all round, so nothing of a neighbour shows from afar
          g.drawImage(i, q.x - 2, q.y - 2, q.w + 4, q.h + 4)
          g.drawImage(i, q.x, q.y, q.w, q.h)
        }
        const b = new Uint8Array(await (await c.convertToBlob({type: 'image/webp', quality})).arrayBuffer())
        let s = ''
        for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768))
        return btoa(s)
      },
      {list, w, h, quality},
    )
  const save = async (path, ...a) => (mkdirSync(dirname(here(path)), {recursive: true}), writeFileSync(here(path), Buffer.from(await webp(...a), 'base64')))
  await save('../../park/assets/studio-prints.webp', items.map(q => ({...q, src: src(q.k)})), SIZE, height, 0.88)
  const table = Object.fromEntries(items.map(q => [q.k, [q.x, q.y, q.w, q.h]]).sort())
  writeFileSync(here('../../park/data/studio-prints.json'), JSON.stringify({size: [SIZE, height], prints: table}).replace(/\],/g, '],\n') + '\n')
  mkdirSync(here('../../park/tools/bakes/shelf_fill/prints'), {recursive: true})
  for (const k of Object.keys(all).filter(k => shelf(k)))
    await save(`../../park/tools/bakes/shelf_fill/prints/${k}.webp`, [{src: src(k), x: 0, y: 0, w: 512, h: 512}], 512, 512, 0.95)
  mkdirSync(here('svg'), {recursive: true})
  for (const k of Object.keys(all)) writeFileSync(here(`svg/${k.replace('/', '__')}.svg`), draw(k))
  console.log(Object.keys(all).length, 'designs, sheet', SIZE, 'x', height)
}
await browser.close()
