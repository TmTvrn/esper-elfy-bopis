// Opens the finished Sixth-Berth.html, tests the first view into the Spring and writes the Round 3 pictures and frame figures
// again. Those are a frozen record in docs/round-3: run this only to compare, and restore them afterwards.
import {readFileSync, writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {launchBrowser} from '../lib/browser.mjs'
const browser = await launchBrowser()
try {
  const page = await browser.newPage({viewport: {width: 1088, height: 648}})
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.setContent(readFileSync(new URL('../../Sixth-Berth.html', import.meta.url), 'utf8'), {timeout: 120000})
  // One missing dimension spoils the bounds of a whole instanced batch.
  // Include hidden floors and night details before accepting the contact sheets.
  const invalid = await page.evaluate(() => {
    const batches = []
    study.world.traverse(m => {
      if (m.isInstancedMesh && !m.instanceMatrix.array.every(Number.isFinite)) batches.push(m.parent.name + '/' + m.name)
    })
    return batches
  })
  assert.deepEqual(invalid, [], 'Invalid instance transforms in ' + invalid.join(', '))
  const rays = await page.evaluate(() => study.eyeTest())
  console.table(rays)
  assert.deepEqual(errors, [])
  for (const [x, , z, ...hits] of rays)
    if (x === 0)
      assert(
        hits.every(v => (z < 2 ? v !== 'clear' : v === 'clear')),
        'Reveal failed',
      )
  writeFileSync(
    new URL('../../docs/round-3/eyes.tsv', import.meta.url),
    ['x_m\teye_m\tz_m\tleft_glint\tright_glint', ...rays.map(r => r.join('\t'))].join('\n') + '\n',
  )
  const samples = [
    'Devoura',
    'Sluice',
    'Spring-cart',
    'Devoura-night-gray',
    'Sluice-gray',
    'roomFruit',
    'roomFruit-night',
    'roomFossil',
    'roomKits',
    'roomMarket',
    'roomCage',
    'deck1',
    'Arrival',
    'Spring',
    'roomBypass',
    'roomBypass-open',
    'roomVault',
  ]
  const values = ['view\tL05\tL50\tL95\ttriangles\tcalls']
  for (const state of samples) {
    const [id, ...flags] = state.split('-')
    const {image, stats, render} = await page.evaluate(
      ([id, f]) => {
        if (!study.views[id]) throw Error(id)
        if (document.getElementById('doors').classList.contains('active') !== f.includes('open')) document.getElementById('doors').click()
        study.choose(id)
        study.settings(f.includes('night'), f.includes('gray'), f.includes('cart'))
        const cv = document.createElement('canvas'),
          src = study.renderer.domElement
        cv.width = src.width
        cv.height = src.height
        const c = cv.getContext('2d')
        c.filter = src.style.filter || 'none'
        c.drawImage(src, 0, 0)
        const bytes = c.getImageData(0, 0, cv.width, cv.height).data
        const vals = []
        const lin = Array.from({length: 256}, (_, j) => (j < 11 ? j / 3294.6 : ((j / 255 + 0.055) / 1.055) ** 2.4))
        for (let i = 0; i < bytes.length; i += 28) {
          const Y = 0.2126 * lin[bytes[i]] + 0.7152 * lin[bytes[i + 1]] + 0.0722 * lin[bytes[i + 2]]
          vals.push(Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y)
        }
        vals.sort((a, b) => a - b)
        return {
          image: cv.toDataURL('image/webp', 0.92).split(',')[1],
          stats: [0.05, 0.5, 0.95].map(p => vals[Math.floor(vals.length * p)].toFixed(1)),
          render: study.renderer.info.render,
        }
      },
      [id, flags],
    )
    assert(stats[2] - stats[0] > 6, 'Empty image ' + state)
    writeFileSync(new URL('../../docs/round-3/views/02-' + state + '.webp', import.meta.url), Buffer.from(image, 'base64'))
    values.push([state, ...stats, render.triangles, render.calls].join('\t'))
    console.log(values.at(-1))
  }
  assert.deepEqual(errors, [])
  writeFileSync(new URL('../../docs/round-3/frames.tsv', import.meta.url), values.join('\n') + '\n')
} finally {
  await browser.close()
}
