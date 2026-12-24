// Takes the picture and checks the model:   node studio/look.mjs scarfling [more names]
// Writes models/<name>/sheet.webp (reference, before and after, in color, gray and black) and prints what to fix.
import {existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {MODELS, serveStudio, slugs} from './server.mjs'

export async function look(names) {
  const unknown = names.filter(n => !slugs().includes(n))
  if (!names.length || unknown.length) throw Error(unknown.length ? 'No such model: ' + unknown.join(', ') : 'node studio/look.mjs <name> [name ...]')
  let launchBrowser
  try {
    ;({launchBrowser} = await import('../park/tools/lib/browser.mjs'))
  } catch {
    throw Error('Run `npm --prefix park ci` once first.')
  }
  const reports = {},
    server = await serveStudio({onSaved: (slug, r) => (reports[slug] = r)}),
    home = `http://127.0.0.1:${server.address().port}/`
  let browser
  try {
    browser = await launchBrowser().catch(() => {
      throw Error('No Playwright browser here. Run `node studio/server.mjs`, open the page in any browser and press Save sheet.')
    })
    const page = await browser.newPage({viewport: {width: 900, height: 600}}),
      errors = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('console', m => m.type() === 'error' && !/favicon|404/.test(m.text()) && errors.push(m.text()))
    for (const n of names) {
      errors.length = 0
      await page.goto(`${home}?model=${n}&save=1`)
      const end = Date.now() + 40_000
      while (!reports[n] && !errors.length && Date.now() < end) await page.waitForTimeout(50)
      reports[n] ??= {problems: [errors[0] || 'The page did not finish.'], lines: []}
    }
  } finally {
    await browser?.close()
    server.closeAllConnections()
    server.close()
  }
  return reports
}

export function say(reports) {
  for (const [n, r] of Object.entries(reports)) {
    console.log(`\n${n}`)
    for (const l of r.lines) console.log('  ' + l)
    for (const p of r.problems) console.log('  FIX  ' + p)
    if (existsSync(join(MODELS, n, 'sheet.webp'))) console.log(`  picture: studio/models/${n}/sheet.webp`)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const reports = await look(process.argv.slice(2))
    say(reports)
    process.exitCode = Object.values(reports).some(r => r.problems.length) ? 1 : 0
  } catch (e) {
    console.error(e.message)
    process.exitCode = 1
  }
}
