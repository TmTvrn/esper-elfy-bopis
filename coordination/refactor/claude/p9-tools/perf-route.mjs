// Pair 9 proposal: Explore perf route, Station -> dense shelf (Snack Express) -> Star Post -> return.
// node perf-route.mjs REPO_ROOT OUT_JSON [port]
// Uses serve.mjs from REPO_ROOT, headless Chromium (SwiftShader), and a non-invasive WebGL hook
// (addInitScript) to count draw calls, triangles and texture uploads per frame. Runs the route twice in
// the same browser context: cold (fresh profile and server, empty HTTP cache) then warm (page reload).
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { once } from 'node:events'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const [root, outFile, port = '5297'] = process.argv.slice(2)
const lab = join(resolve(root), 'art-source/shelf-atlas/display-lab')
const url = `http://127.0.0.1:${port}/art-source/shelf-atlas/display-lab/floor/?qa=1&debug${process.env.EXTRA || ""}`
const VIEW = { width: 1280, height: 800 }

const hook = () => {
  const P = WebGL2RenderingContext.prototype
  const s = window.__perf = { draws: 0, tris: 0, texBytes: 0, texUploads: 0, frames: [] }
  const tri = (mode, n) => mode === 4 ? n / 3 : mode === 5 || mode === 6 ? Math.max(0, n - 2) : 0
  const wrap = (name, f) => { const o = P[name]; P[name] = function (...a) { f(a); return o.apply(this, a) } }
  wrap('drawArrays', a => { s.draws++; s.tris += tri(a[0], a[2]) })
  wrap('drawElements', a => { s.draws++; s.tris += tri(a[0], a[1]) })
  wrap('drawArraysInstanced', a => { s.draws++; s.tris += tri(a[0], a[2]) * a[3] })
  wrap('drawElementsInstanced', a => { s.draws++; s.tris += tri(a[0], a[1]) * a[4] })
  wrap('texStorage2D', a => { let w = a[3], h = a[4]; for (let l = 0; l < a[1]; l++) { s.texBytes += w * h * 4; w = Math.max(1, w >> 1); h = Math.max(1, h >> 1) } s.texUploads++ })
  wrap('texImage2D', a => { s.texUploads++; if (a.length >= 9 && typeof a[3] === 'number') s.texBytes += a[3] * a[4] * 4; else if (a[5]?.width) s.texBytes += a[5].width * a[5].height * 4 })
  let last = 0
  const tick = t => {
    if (s.recording) s.frames.push([t - last, s.draws, s.tris])
    last = t; s.draws = 0; s.tris = 0
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

function summarize(frames, ms) {
  const dt = frames.map(f => f[0]).sort((a, b) => a - b)
  const q = p => dt[Math.min(dt.length - 1, Math.floor(p * dt.length))] ?? null
  const med = q(0.5)
  const avg = k => frames.length ? Math.round(frames.reduce((a, f) => a + f[k], 0) / frames.length) : 0
  return { frames: frames.length, sampleMs: ms, medianFps: med ? +(1000 / med).toFixed(1) : null,
    p50Ms: +q(0.5)?.toFixed(1), p95Ms: +q(0.95)?.toFixed(1), p99Ms: +q(0.99)?.toFixed(1), maxMs: +dt.at(-1)?.toFixed(1),
    stalls33: dt.filter(d => d > 33.3).length, stalls50: dt.filter(d => d > 50).length, stalls100: dt.filter(d => d > 100).length,
    drawsAvg: avg(1), drawsMax: Math.max(0, ...frames.map(f => f[1])), trisAvg: avg(2) }
}

async function segment(page, name, ms, keys = []) {
  console.error("segment", name, new Date().toISOString())
  await page.evaluate(() => { window.__perf.frames = []; window.__perf.recording = true })
  for (const k of keys) await page.keyboard.down(k)
  await page.waitForTimeout(ms)
  for (const k of keys) await page.keyboard.up(k)
  const frames = await page.evaluate(() => { window.__perf.recording = false; return window.__perf.frames })
  const mem = await page.evaluate(() => ({ jsHeapMB: +(performance.memory?.usedJSHeapSize / 2 ** 20).toFixed(1),
    texMB: +(window.__perf.texBytes / 2 ** 20).toFixed(1), texUploads: window.__perf.texUploads }))
  return { name, keys, ...summarize(frames, ms), ...mem }
}

const done = [], partial = {}
async function route(page, label, net) {
  const t0 = Date.now(); net.bytes = 0; net.requests = 0
  await page.goto(url, { waitUntil: 'load', timeout: 120000 })
  await page.waitForFunction(() => window.floorQA !== undefined, null, { timeout: 120000 })
  const loadMs = Date.now() - t0; console.error("qa ready", label, loadMs)
  await page.locator('#browse').click()
  const settle0 = Date.now()
  const station = await page.evaluate(() => window.floorQA.settle()).catch(e => ({ error: e.message }))
  const out = { label, loadToQaMs: loadMs, stationSettleMs: Date.now() - settle0, stationSettled: station, segments: [] }
  out.segments.push(await segment(page, 'station-idle', 5000)); partial.runs = [...done, out]; writeFileSync(outFile + ".partial", JSON.stringify(partial, null, 1))
  out.segments.push(await segment(page, 'station-turn', 6000, ['KeyL'])); partial.runs = [...done, out]; writeFileSync(outFile + ".partial", JSON.stringify(partial, null, 1))
  out.segments.push(await segment(page, 'station-walk', 5000, ['KeyW'])); partial.runs = [...done, out]; writeFileSync(outFile + ".partial", JSON.stringify(partial, null, 1))
  await page.keyboard.press('KeyX') // jump: Snack Express (dense mixed shelf)
  out.segments.push(await segment(page, 'dense-shelf-arrive', 5000)); partial.runs = [...done, out]; writeFileSync(outFile + ".partial", JSON.stringify(partial, null, 1))
  out.segments.push(await segment(page, 'dense-shelf-pan', 6000, ['KeyJ'])); partial.runs = [...done, out]; writeFileSync(outFile + ".partial", JSON.stringify(partial, null, 1))
  await page.keyboard.press('KeyQ') // jump: Star Post checkout
  out.segments.push(await segment(page, 'starpost-arrive', 5000)); partial.runs = [...done, out]; writeFileSync(outFile + ".partial", JSON.stringify(partial, null, 1))
  out.segments.push(await segment(page, 'starpost-pan', 6000, ['KeyL'])); partial.runs = [...done, out]; writeFileSync(outFile + ".partial", JSON.stringify(partial, null, 1))
  await page.keyboard.press('Digit1') // return: Station landing
  out.segments.push(await segment(page, 'station-return', 5000)); partial.runs = [...done, out]; writeFileSync(outFile + ".partial", JSON.stringify(partial, null, 1))
  out.segments.push(await segment(page, 'station-return-turn', 6000, ['KeyL'])); partial.runs = [...done, out]; writeFileSync(outFile + ".partial", JSON.stringify(partial, null, 1))
  out.transferredBytes = net.bytes; out.requests = net.requests; out.wallMs = Date.now() - t0
  out.pilot = await page.evaluate(() => window.floorQA.state()).catch(() => null)
  return out
}

const server = spawn(process.execPath, [join(lab, 'tools/serve.mjs'), port], { stdio: ['ignore', 'pipe', 'inherit'] })
await once(server.stdout, 'data')
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] })
const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 })
await ctx.addInitScript(hook)
const page = await ctx.newPage()
const errors = [], pointers = [], net = { bytes: 0, requests: 0 }
page.on('pageerror', e => errors.push('pageerror ' + e.message))
page.on('console', m => { if (m.type() === 'error') errors.push('console ' + m.text()) })
page.on('requestfailed', r => errors.push('failed ' + r.failure()?.errorText + ' ' + r.url()))
page.on('response', async r => {
  if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  const ct = r.headers()['content-type'] || ''
  if (/image|gltf|octet/.test(ct) && r.status() === 200) {
    const len = +(r.headers()['content-length'] || 0)
    if (len && len < 200) { try { if ((await r.text()).startsWith('version https://git-lfs')) pointers.push(r.url()) } catch {} }
  }
})
page.on('requestfinished', async r => { net.requests++; try { const s = await r.sizes(); net.bytes += s.responseBodySize + s.responseHeadersSize } catch {} })
const gpu = await (async () => { const p = await ctx.newPage(); const g = await p.evaluate(() => { const c = document.createElement('canvas').getContext('webgl2'); const e = c?.getExtension('WEBGL_debug_renderer_info'); return c ? c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER) : 'none' }); await p.close(); return g })()
const report = { device: 'Linux cloud VM (no GPU)', browser: 'Chromium ' + browser.version(), backend: gpu, label: 'SwiftShader software WebGL 2; NOT Mac performance',
  viewport: VIEW, deviceScaleFactor: 1, url, runs: [] }
try {
  done.push(await route(page, "cold", net)); report.runs = done
  done.push(await route(page, "warm", net))
} catch (e) { errors.push('runner ' + e.message) }
report.errors = [...new Set(errors)]; report.lfsPointersServed = pointers
await browser.close(); server.kill()
writeFileSync(outFile, JSON.stringify(report, null, 2) + '\n')
for (const r of report.runs) { console.log(r.label, 'load', r.loadToQaMs, 'settle', r.stationSettleMs, 'bytes', r.transferredBytes); for (const s of r.segments) console.log(' ', s.name.padEnd(20), 'fps', s.medianFps, 'p95', s.p95Ms, 'stalls>50', s.stalls50, 'draws', s.drawsAvg, 'tris', s.trisAvg, 'heap', s.jsHeapMB, 'tex', s.texMB) }
console.log('errors', report.errors.length, 'pointers', pointers.length)
process.exitCode = report.errors.length || pointers.length ? 1 : 0
