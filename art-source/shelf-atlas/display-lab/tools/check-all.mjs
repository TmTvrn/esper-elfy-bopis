// Browser check of the whole gallery: every bay, one view each; reports load errors, failed textures, draw calls.
// node tools/check-all.mjs OUT_DIR [view=front]   (needs node tools/serve.mjs running)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'
let chromium
try { ({ chromium } = createRequire(import.meta.url)('playwright')) } catch { ({ chromium } = createRequire('/opt/node-tools/')('playwright')) }
const [out = join(tmpdir(), 'lab-all'), view = 'front'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true })
const url = process.env.LAB_URL || 'http://127.0.0.1:5199/art-source/shelf-atlas/display-lab/'
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 1 })
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
page.on('requestfailed', r => errors.push('request failed ' + r.url()))
await page.goto(url, { waitUntil: 'load' }); await page.waitForFunction(() => window.lab, null, { timeout: 90000 })
await page.addStyleTag({ content: '#menu,#help,#bar{display:none!important}' })
let maxCalls = 0, maxTex = 0
for (let i = 1; i <= 20; i++) {
  const id = String(i).padStart(2, '0')
  await page.evaluate(([id, v]) => window.lab.go(id, v), [id, view]); await page.waitForTimeout(300)
  await page.waitForFunction(() => window.lab.idle(), null, { timeout: 60000 }).catch(() => errors.push('timeout loading ' + id))
  await page.waitForTimeout(300)
  const s = await page.evaluate(() => window.lab.stats()); maxCalls = Math.max(maxCalls, s.calls); maxTex = Math.max(maxTex, s.textures)
  await page.screenshot({ path: `${out}/${id}-${view}.png` })
  console.log(id, `calls ${s.calls} tris ${s.tris} textures ${s.textures} ready ${s.ready}/${s.images}`)
}
const s = await page.evaluate(() => window.lab.stats())
console.log(`max draw calls ${maxCalls}, max live textures ${maxTex}, failed textures ${s.failed.length}`, s.failed.slice(0, 5))
console.log(errors.length ? 'ERRORS:\n ' + [...new Set(errors)].slice(0, 15).join('\n ') : 'no page errors')
await browser.close(); process.exit(errors.length || s.failed.length ? 1 : 0)
