#!/usr/bin/env node
// Headless smoke of the private Explore floor for tools/refactor-gate.sh. Slow (minutes) and
// memory-hungry under software WebGL: run it alone, never in parallel with another browser.
// node tools/gate-floor-smoke.mjs OUT_JSON
//   GATE_PORT (default 5397), GATE_CHANNEL (e.g. "chrome" on a Mac; default: Playwright's Chromium)
//   GATE_ACTION_TIMEOUT_MS extends the Playwright action budget on CPU-only hosts.
//   Default is Playwright's 30 seconds. Navigation and all pass conditions are unchanged.
// Checks:
//   1. Every `floor/?…shot=<name>` link in tracked text files names a known fixed view
//      (floorQA.settle rejects unknown keys before its first await; `overview` is handled by run.js).
//   2. `floor/?qa=1&shot=gate` and `floor/?qa=1` + Explore settle with 0 HTTP 4xx/5xx, 0 page errors,
//      0 "Unknown shot" warnings and 0 LFS pointers served as images or models.
//   3. Explore: walking moves the visitor, two adjacent Star Post packs each land in the basket
//      under the name the prompt showed, the Lantern Lift reaches floor 02, Esc -> End run ->
//      Explore restarts at the Station, and the Star Post shelf still resolves a pack on return
//      (live texture growth between the two visits is recorded, not judged).
//      Ramps are not scripted yet (they need a guided walk; see the checkpoint doc).
import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isLfsPointer } from './lfs-pointer.mjs'

const ROOT = process.env.GATE_TREE || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outFile = process.argv[2]
if (!outFile) throw Error('usage: node tools/gate-floor-smoke.mjs OUT_JSON')
const port = process.env.GATE_PORT || '5397'
const actionTimeout = Number(process.env.GATE_ACTION_TIMEOUT_MS ?? 30000)
if (!Number.isSafeInteger(actionTimeout) || actionTimeout < 30000 || actionTimeout > 600000) {
  throw Error('GATE_ACTION_TIMEOUT_MS must be an integer from 30000 to 600000')
}
const base = `http://127.0.0.1:${port}/art-source/shelf-atlas/display-lab/floor/`
const { chromium } = createRequire(import.meta.url)('playwright')

// 1. Shot names cited anywhere in the repository.
const grep = execFileSync('git', ['grep', '-h', '-o', '-I', '-E', 'floor/\\?[^ )"\'<>]*shot=[A-Za-z0-9_-]+'],
  { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }).toString()
const shots = [...new Set([...grep.matchAll(/shot=([A-Za-z0-9_-]+)/g)].map(m => m[1]))].sort()

const report = { base, actionTimeout, shots: shots.length, unknownShots: [], pages: {}, http: [], pageErrors: [],
  consoleErrors: [], unknownShotWarnings: [], lfsPointers: [] }
const server = spawn(process.execPath, [path.join(ROOT, 'art-source/shelf-atlas/display-lab/tools/serve.mjs'), port],
  { cwd: ROOT, stdio: ['ignore', 'pipe', 'inherit'] })
let browser
try {
  await Promise.race([once(server.stdout, 'data'),
    once(server, 'exit').then(() => { throw Error('serve.mjs exited before listening on port ' + port) })])
  browser = await chromium.launch({ channel: process.env.GATE_CHANNEL || undefined, headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  report.browser = browser.version()
  async function open(query) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 })
    page.setDefaultTimeout(actionTimeout)
    page.on('pageerror', e => report.pageErrors.push(`${query}: ${e.message}`))
    page.on('console', m => {
      if (m.type() === 'error') report.consoleErrors.push(`${query}: ${m.text()}`)
      if (/Unknown shot/.test(m.text())) report.unknownShotWarnings.push(`${query}: ${m.text()}`)
    })
    page.on('response', async r => {
      if (r.status() >= 400) report.http.push(`${r.status()} ${r.url()}`)
      const type = r.headers()['content-type'] || ''
      // serve.mjs streams images and models chunked, often without content-length, so read the body.
      const length = r.headers()['content-length']
      if (r.status() === 200 && /image|gltf|octet/.test(type) && (length === undefined || Number(length) < 1024)) {
        try {
          const body = await r.body()
          if (isLfsPointer(body)) report.lfsPointers.push(r.url())
        } catch {}
      }
    })
    const started = Date.now()
    await page.goto(base + query, { waitUntil: 'load', timeout: 120000 })
    await page.waitForFunction(() => window.floorQA !== undefined, null, { timeout: 120000 })
    return { page, started }
  }

  // Fixed camera: membership check for every cited shot, then one settled view.
  {
    const { page, started } = await open('?qa=1&shot=gate')
    report.unknownShots = await page.evaluate(async names => {
      const unknown = []
      for (const name of names) {
        if (name === 'overview') continue
        let rejected = null
        window.floorQA.settle(name).catch(e => { if (rejected === null) rejected = e.message })
        await Promise.resolve()
        if (rejected && /^Unknown fixed shot/.test(rejected)) unknown.push(name)
      }
      return unknown
    }, shots)
    const stats = await page.evaluate(() => window.floorQA.settle('gate'))
    report.pages.gate = { ms: Date.now() - started, calls: stats.calls, triangles: stats.triangles,
      textures: stats.textures, failedTextures: stats.stock.failed }
    await page.close()
  }
  // Explore from the menu, as a visitor: navigation, Star Post price selection, the lift,
  // restart and a return visit. Held keys are advanced with floorQA.stepSim at 60 Hz so the
  // distance walked does not depend on the software renderer's frame rate.
  {
    const { page, started } = await open('?qa=1')
    const settle = () => page.evaluate(() => window.floorQA.settle())
    const hold = async (key, seconds) => {
      await page.keyboard.down(key)
      await page.evaluate(s => window.floorQA.stepSim(s), seconds)
      await page.keyboard.up(key)
    }
    const prompt = () => page.locator('#study .prompt span').textContent().catch(() => null)
    const basket = () => page.evaluate(() => [...document.querySelectorAll('#post-basket dt')]
      .map((dt, i) => [dt.textContent, document.querySelectorAll('#post-basket dd')[i]?.textContent]))
    const checks = report.explore = {}
    await page.locator('#browse').click()
    const first = await settle()
    report.pages.explore = { ms: Date.now() - started, calls: first.calls, triangles: first.triangles,
      textures: first.textures, failedTextures: first.stock.failed }
    // Navigation: two simulated seconds of W from the Station.
    await hold('KeyW', 2)
    const walked = await settle()
    const moved = Math.hypot(walked.eye[0] - first.eye[0], walked.eye[2] - first.eye[2])
    checks.navigation = { moved: +moved.toFixed(2), passed: moved > 1 }
    // Star Post: Q goes to the counter, a second Q to the shelf beside it. Take the aimed pack,
    // then look at its neighbour and take that one. Each basket line must match the prompt.
    await page.keyboard.press('KeyQ'); await settle()
    await page.keyboard.press('KeyQ'); const shelf = await settle()
    const picks = []
    for (const turn of [false, true]) {
      if (turn) {
        await page.evaluate(() => window.floorQA.turnToNeighbor())
        // The look event precedes the HUD refresh. On software WebGL even one
        // frame can exceed 500 ms. Sample the same settled view as the first pick.
        await settle()
      }
      const aimed = await prompt()
      await page.keyboard.press('KeyE'); await page.waitForTimeout(500)
      picks.push({ aimed, basket: await basket() })
    }
    // The prompt reads "Take <name>  ·  $<price>"; the basket line must carry the same name and price.
    const matches = picks.map(p => {
      const m = p.aimed?.match(/^Take (.+?)\s{2}·\s{2}(\$[\d.]+)$/)
      return !!m && p.basket.some(([name, price]) => name.replace(/^\d+ × /, '') === m[1] && price === m[2])
    })
    checks.starPost = { picks, passed: matches.every(Boolean) && picks[0].aimed !== picks[1].aimed && picks[1].basket.length >= 2 }
    // Lantern Lift: walk from the stop into the cabin, ride to floor 02 and wait for arrival.
    await page.keyboard.press('Backspace'); await page.keyboard.press('Backspace')
    await page.keyboard.press('KeyO'); await settle()
    await hold('KeyW', 1.4)
    await page.keyboard.press('Digit2')
    await page.evaluate(() => window.floorQA.stepSim(30))
    const lifted = await settle()
    checks.lift = { eyeY: +lifted.eye[1].toFixed(2), passed: lifted.eye[1] > first.eye[1] + 3 }
    // Restart: pause, end the run, explore again, then return to the Star Post shelf.
    await page.keyboard.press('Escape'); await page.waitForTimeout(500)
    const paused = await page.locator('#start').isVisible()
    // The menu animates in, so Playwright never sees the button as stable; click it directly.
    const press = async () => { await page.evaluate(() => document.getElementById('browse').click()); await page.waitForTimeout(500) }
    if (paused) { await press(); await press() }
    const again = await settle()
    await page.keyboard.press('KeyQ'); await settle()
    await page.keyboard.press('KeyQ')
    const back = await settle()
    const returned = await prompt()
    const growth = back.textures / shelf.textures
    checks.restart = { paused, eyeY: +again.eye[1].toFixed(2), passed: paused && Math.abs(again.eye[1] - first.eye[1]) < 0.01 }
    // Live textures at the same shelf pose, first visit vs return, are recorded for review only:
    // collectibles are never disposed today (docs/plans/explore-performance-overhaul.md, A4).
    checks.returnVisit = { prompt: returned, texturesFirstVisit: shelf.textures, texturesReturn: back.textures,
      growth: +growth.toFixed(2), passed: !!returned && /^Take /.test(returned) }
    await page.close()
  }
} catch (e) {
  report.pageErrors.push('runner: ' + e.message)
} finally {
  await browser?.close()
  server.kill()
}
const exploreFailures = Object.entries(report.explore || {}).filter(([, c]) => !c.passed).map(([k]) => k)
report.exploreFailures = exploreFailures
const failed = exploreFailures.length + report.unknownShots.length + report.http.length + report.pageErrors.length +
  report.unknownShotWarnings.length + report.lfsPointers.length +
  Object.values(report.pages).reduce((n, p) => n + (p.failedTextures?.length || 0), 0)
report.passed = failed === 0
writeFileSync(outFile, JSON.stringify(report, null, 2) + '\n')
console.log(`floor smoke: ${shots.length} cited shots, ${report.unknownShots.length} unknown, ` +
  `${report.http.length} HTTP errors, ${report.pageErrors.length} page errors, ` +
  `${report.lfsPointers.length} LFS pointers, ${report.consoleErrors.length} console errors (info)`)
for (const [name, p] of Object.entries(report.pages)) console.log(`  ${name}: ${p.ms} ms, ${p.calls} draws, ${p.triangles} triangles`)
for (const [name, c] of Object.entries(report.explore || {})) console.log(`  ${c.passed ? 'ok  ' : 'FAIL'} ${name} ${JSON.stringify({ ...c, passed: undefined, picks: undefined })}`)
for (const line of [...report.unknownShots.map(s => 'unknown shot ' + s), ...report.http, ...report.pageErrors].slice(0, 20)) console.log('  ' + line)
process.exitCode = report.passed ? 0 : 1
