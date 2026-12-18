// Screenshots of one bay through the running lab server (node tools/serve.mjs).
// node tools/shot.mjs NN OUT_PREFIX [views=front,oblique,cart]   -> OUT_PREFIX-front.png ...
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
let chromium
try { ({ chromium } = createRequire(import.meta.url)('playwright')) } catch { ({ chromium } = createRequire('/opt/node-tools/')('playwright')) }
const [id = '01', out = join(tmpdir(), 'lab-' + id), views = 'front,oblique,cart'] = process.argv.slice(2)
const url = process.env.LAB_URL || 'http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/'
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()) })
await page.goto(`${url}?bay=${id}`, { waitUntil: 'load' })
await page.waitForFunction(() => window.lab, null, { timeout: 60000 })
await page.addStyleTag({ content: '#menu,#help{display:none!important}' })
for (const v of views.split(',')) {
  await page.evaluate(([id, v]) => window.lab.go(id, v), [id, v])
  await page.waitForTimeout(400)
  await page.waitForFunction(() => window.lab.idle(), null, { timeout: 60000 }).catch(() => {})
  await page.waitForTimeout(500)
  await page.screenshot({ path: `${out}-${v}.png` }); console.log(`${out}-${v}.png`)
}
console.log(JSON.stringify(await page.evaluate(() => window.lab.stats())))
if (errors.length) console.log('page messages:\n ' + [...new Set(errors)].slice(0, 10).join('\n '))
await browser.close()
