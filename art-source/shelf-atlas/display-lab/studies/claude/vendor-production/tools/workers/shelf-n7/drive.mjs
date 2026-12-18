// usage: node drive.mjs <scene.json repo-rel> <assortment key> <out dir repo-rel> [...more triples]; expects the repo root served on 127.0.0.1:5240
import {createRequire} from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
const require = createRequire(import.meta.url)
let pw
try { pw = require('playwright') } catch { pw = await import(process.env.PLAYWRIGHT_MODULE || 'playwright') }
const {chromium} = pw.chromium ? pw : pw.default
const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../../../../../../..')
const here = path.relative(repo, path.dirname(new URL(import.meta.url).pathname))
const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']})
const a = process.argv.slice(2)
for (let i = 0; i < a.length; i += 3) {
  const p = await b.newPage({viewport: {width: 1600, height: 1000}}); const errs = []
  p.on('pageerror', e => errs.push(String(e))); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()) })
  await p.goto(`http://127.0.0.1:5240/${here}/shelf.html?scene=${encodeURIComponent(a[i])}&key=${a[i + 1]}`)
  try { await p.waitForFunction(() => window.__done, null, {timeout: 180000}) } catch { console.log('TIMEOUT', a[i + 1], errs); continue }
  const shots = await p.evaluate(() => window.__shots)
  for (const [k, v] of Object.entries(shots)) fs.writeFileSync(path.join(repo, a[i + 2], k + '.png'), Buffer.from(v.split(',')[1], 'base64'))
  console.log('rendered', a[i + 1], errs.length ? errs : '')
  await p.close()
}
await b.close()
