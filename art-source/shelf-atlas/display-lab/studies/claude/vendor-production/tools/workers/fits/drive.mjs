// usage: node drive.mjs cfg1.json outdir1 [cfg2.json outdir2 ...]   (server on :5240 serves /)
import {chromium} from '/opt/node-tools/node_modules/playwright/index.mjs'
import fs from 'node:fs'
const args = process.argv.slice(2)
const browser = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']})
for (let i = 0; i < args.length; i += 2) {
  const [cfg, out] = [args[i], args[i + 1]]; fs.mkdirSync(out, {recursive: true})
  const page = await browser.newPage({viewport: {width: 1400, height: 1050}})
  const errs = []; page.on('console', m => { if (m.type() === 'error') errs.push(m.text()) }); page.on('pageerror', e => errs.push(String(e)))
  await page.goto(`http://127.0.0.1:5240${VP_SCRATCH}/fits/render.html?cfg=${encodeURIComponent(cfg)}`)
  try { await page.waitForFunction(() => window.__done, null, {timeout: 600000}) } catch (e) { console.log('TIMEOUT', cfg, errs); continue }
  const {shots, meas, notes, occl} = await page.evaluate(() => ({shots: window.__shots, meas: window.__meas, notes: window.__notes, occl: window.__occl}))
  for (const [k, v] of Object.entries(shots)) fs.writeFileSync(`${out}/${k}.png`, Buffer.from(v.split(',')[1], 'base64'))
  fs.writeFileSync(`${out}/_meas.json`, JSON.stringify({meas, notes, occl, errs}, null, 1))
  console.log('done', cfg, errs.length ? errs : '')
  await page.close()
}
await browser.close()
