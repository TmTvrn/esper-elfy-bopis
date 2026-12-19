// Pair 9 proposal: headless smoke of the public build (game/dist via vite preview).
// node public-smoke.mjs GAME_DIR [port]
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
const { chromium } = createRequire(import.meta.url)('playwright')
const [game, port = '4317'] = process.argv.slice(2)
const result = { distFiles: 0, distBytes: 0, privateRefs: [], lfsPointers: [], shots: {}, errors: [] }
const walk = d => readdirSync(d).flatMap(n => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p] })
for (const f of walk(join(game, 'dist'))) {
  result.distFiles++; result.distBytes += statSync(f).size
  const buf = readFileSync(f)
  if (buf.subarray(0, 40).toString().startsWith('version https://git-lfs')) result.lfsPointers.push(f)
  if (/\.(js|html|css|json)$/.test(f) && /art-source|display-lab|shelf-atlas|coordination\/|research\//.test(buf.toString())) result.privateRefs.push(f)
}
const srv = spawn(join(game, 'node_modules/.bin/vite'), ['preview', '--port', port, '--strictPort', '--host', '127.0.0.1'], { cwd: game, stdio: ['ignore', 'pipe', 'inherit'] })
for (let i = 0; i < 100; i++) { try { await fetch(`http://127.0.0.1:${port}/`); break } catch { await new Promise(r => setTimeout(r, 200)) } }
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
for (const q of ['?shot=entrance', '?shot=shelf_close', '?shot=overview', '?shot=entrance&renderer=webgl', '']) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errs = []
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => m.type() === 'error' && errs.push(m.text()))
  page.on('response', r => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()))
  const t = Date.now()
  await page.goto(`http://127.0.0.1:${port}/${q}`, { waitUntil: 'load' })
  await page.waitForTimeout(4000)
  if (!q) { // menu -> Explore, walk, scan
    await page.locator('#browse').click().catch(e => errs.push('browse ' + e.message))
    await page.keyboard.down('KeyW'); await page.waitForTimeout(1500); await page.keyboard.up('KeyW')
    await page.keyboard.press('KeyE'); await page.keyboard.press('Tab'); await page.waitForTimeout(500); await page.keyboard.press('Tab')
    await page.keyboard.press('Escape')
  }
  result.shots[q || 'menu+explore'] = { ms: Date.now() - t, errors: errs }
  result.errors.push(...errs.map(e => (q || 'menu') + ': ' + e))
  await page.close()
}
await browser.close(); srv.kill()
console.log(JSON.stringify(result, null, 1))
process.exitCode = result.errors.length || result.lfsPointers.length || result.privateRefs.length ? 1 : 0
