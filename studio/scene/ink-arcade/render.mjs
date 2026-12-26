// Renders studio/scene/ink-arcade/sheets/view.webp and sheets/views.webp using the studio workbench in bare mode.
// Usage: BROWSER_BIN=/usr/bin/google-chrome node studio/scene/ink-arcade/render.mjs
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {inPark} from '../../../park/tools/lib/browser.mjs'
import {takeTurn} from '../../../park/tools/lib/turns.mjs'

const here = dirname(fileURLToPath(import.meta.url)),
  info = JSON.parse(readFileSync(join(here, 'room.json'), 'utf8'))

const CAMS = [
  // 0: Hero wide from southwest threshold looking across counter, spirits, press & paper mountain
  '1.65,1.72,0.7>5.0,2.8,-5.5>68',
  // 1: Close on the Brush-Stroke Spirits, INK ARCADE marquee & Paper-Fold Gallery mountain wall
  '3.4,2.7,-1.6>4.8,4.1,-7.6>54',
  // 2: East Ink-Block Booth, Great Press drums, glowing ink vats & Doodlevolt case
  '3.8,1.75,-2.8>8.1,1.9,-5.8>58',
  // 3: Curved Print Counter, open Stencil-Kit Rack & West Framed Prints
  '6.2,1.65,-1.4>2.4,1.5,-4.4>58',
  // 4: Reverse angle from northeast looking southwest (verifies multi-angle enclosure & overhead ribbon)
  '7.4,2.2,-7.3>2.4,2.3,-1.0>66',
  // 5: High diagonal overview showing lanterns, folded ribbon, floor medallion & room cohesion
  '1.4,4.7,0.8>5.3,2.2,-5.4>64',
]

const end = await takeTurn('lab')
let bad = ''
const errors = []
try {
  await inPark(`/scene/ink-arcade?bare&save&peek&cam=${encodeURIComponent(CAMS.join('|'))}`, async page => {
    page.on('pageerror', e => {
      bad ||= e.message
      errors.push('pageerror: ' + e.message)
    })
    page.on('response', r => r.status() >= 500 && errors.push('http ' + r.status() + ': ' + r.url()))
    page.on('console', m => {
      if (m.type() === 'error' || /THREE|shader|NaN/i.test(m.text())) {
        if (!/favicon|404/.test(m.text())) errors.push(m.text().slice(0, 500))
      }
    })
    const stop = Date.now() + 90e3
    while (!bad && Date.now() < stop && !(await page.evaluate(() => !!window.sheet && !!window.views).catch(() => false))) {
      await new Promise(r => setTimeout(r, 200))
    }
    if (bad) throw Error(bad)
    const result = await page.evaluate(async ({at, look, fov}) => {
      const view = window.snap(at, look, fov)
      const views = window.views
      // Inspect geometry stats and check for any NaN vertices/normals
      const mod = await import('/src/lands/ink-arcade/arcade-room/index.mjs')
      const g = mod.build()
      let tris = 0,
        meshes = 0,
        nans = 0
      g.traverse(m => {
        if (!m.isMesh) return
        meshes++
        const geo = m.geometry
        const count = geo.index ? geo.index.count : geo.attributes.position.count
        tris += (count / 3) * (m.isInstancedMesh ? m.count : 1)
        for (const attrName of ['position', 'normal']) {
          const a = geo.attributes[attrName]
          if (!a) continue
          const arr = a.array
          for (let i = 0; i < arr.length; i++) if (!Number.isFinite(arr[i])) nans++
        }
      })
      return {view, views, tris: Math.round(tris), meshes, nans}
    }, info.camera)

    mkdirSync(join(here, 'sheets'), {recursive: true})
    writeFileSync(join(here, 'sheets', 'view.webp'), Buffer.from(result.view.split(',')[1], 'base64'))
    writeFileSync(join(here, 'sheets', 'views.webp'), Buffer.from(result.views.split(',')[1], 'base64'))
    console.log(`Rendered Ink Arcade: ${result.tris} triangles, ${result.meshes} meshes, ${result.nans} NaNs`)
    console.log('Saved: studio/scene/ink-arcade/sheets/view.webp')
    console.log('Saved: studio/scene/ink-arcade/sheets/views.webp')
    if (errors.length) {
      console.error('Console errors:\n' + errors.join('\n'))
      process.exitCode = 1
    }
    if (result.nans > 0) {
      console.error('NaNs detected in geometry!')
      process.exitCode = 1
    }
  }, {viewport: {width: 1672, height: 941}})
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
} finally {
  end()
}
