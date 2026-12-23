// Opens the served park in a headless browser for the tools that need real WebGL or canvas, and cleans up afterwards.
import {execSync} from 'node:child_process'
import {rmSync} from 'node:fs'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {servePark} from './serve-park.mjs'

const SOFTWARE_GL = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']

/** Playwright from the project if it is there, else the one installed for the whole machine. BROWSER_BIN names another browser. */
export async function launchBrowser() {
  const require = createRequire(import.meta.url)
  let chromium
  try {
    ;({chromium} = require('playwright'))
  } catch {
    ;({chromium} = require(join(execSync('npm root -g').toString().trim(), 'playwright')))
  }
  const browser = await chromium.launch({args: SOFTWARE_GL, ...(process.env.BROWSER_BIN && {executablePath: process.env.BROWSER_BIN})}),
    open = browser.newPage.bind(browser)
  browser.newPage = async options => {
    const page = await open(options)
    await page.addInitScript(freeMouse)
    return page
  }
  return browser
}

// Without a window, a locked mouse reports "moved by 0" without end: half a million events in seconds, and gigabytes of them.
// The park can be played without the lock, so the tools never give it.
const freeMouse = () => {
  Element.prototype.requestPointerLock = async () => {}
}

/** Runs `job(page)` on `path` of a fresh server and returns its result. Page errors are printed. */
export async function inPark(path, job, {viewport = {width: 320, height: 180}, scale = 1} = {}) {
  const cacheDir = join(tmpdir(), 'vite-park-' + process.pid),
    server = await servePark({cacheDir})
  let browser
  try {
    browser = await launchBrowser()
    const page = await browser.newPage({viewport, deviceScaleFactor: scale})
    page.setDefaultTimeout(0)
    page.on('pageerror', e => console.error(e.message))
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}${path}`, {waitUntil: 'commit'})
    return await job(page)
  } finally {
    await browser?.close()
    await server.close()
    rmSync(cacheDir, {recursive: true, force: true})
  }
}
