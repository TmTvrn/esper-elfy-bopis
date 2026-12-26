// Renders Clockwork Garden (Scene 28) hero view (sheets/view.webp) and multi-angle sheet (sheets/views.webp)
// via the park's own PBR workbench (/scene/clockwork-garden?bare&save&peek&piece=all), checking geometry stats & NaNs.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {dirname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {inPark} from '../../../park/tools/lib/browser.mjs'
import {takeTurn} from '../../../park/tools/lib/turns.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const info = JSON.parse(readFileSync(join(here, 'room.json'), 'utf8'))

const DEFAULT_CAMS = [
  '-0.2,1.65,3.2>-5.8,2.05,0.8>66',   // 1. South-East looking at Big Tick Pendulum & West Wind-Up Stations
  '-0.5,1.8,1.2>-3.4,2.15,-7.4>64',  // 2. Looking North toward Glass Movement, Curved Counter & Keeper Tock
  '-5.1,2.05,-6.2>-2.8,1.6,1.6>68',  // 3. Reverse corner from North-West looking across Counters, Marble Run & South Portal
  '-3.2,3.4,3.6>-4.5,1.6,-3.5>68',   // 4. Elevated overview of Rose-Terrazzo Compass Floor, Marble Run & Conservatory Vault
]

const cams = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_CAMS
const end = await takeTurn('lab')
let bad = ''
const errors = []

try {
  await inPark(
    `/scene/clockwork-garden?bare&save&peek&piece=all&cam=${encodeURIComponent(cams.join('|'))}`,
    async page => {
      page.on('pageerror', e => {
        bad ||= e.message
        errors.push('PAGEERROR: ' + e.message)
      })
      page.on('response', r => r.status() >= 500 && (bad ||= 'did not load: ' + r.url()))
      page.on('console', m => {
        if (m.type() === 'error' || /THREE|shader/i.test(m.text())) {
          if (!/favicon|404|GPU stall|ReadPixels/.test(m.text())) {
            errors.push('CONSOLE: ' + m.text().slice(0, 1500))
          }
        }
      })

      const stop = Date.now() + 90e3
      while (!bad && Date.now() < stop && !(await page.evaluate(() => !!window.sheet && !!window.views).catch(() => false))) {
        await new Promise(r => setTimeout(r, 200))
      }
      if (bad) throw Error(bad)

      const {viewData, viewsData, stats} = await page.evaluate(async camCfg => {
        const viewData = window.snap(camCfg.at, camCfg.look, camCfg.fov)
        const viewsData = window.views
        // Measure geometry stats & check for NaNs directly on the imported room build
        const mod = await import('/src/lands/clockwork-garden/garden-room/index.mjs')
        const grp = mod.build()
        let tris = 0,
          meshes = 0,
          nans = 0
        const byPiece = {}
        for (const child of grp.children) {
          let pt = 0,
            pm = 0
          child.traverse(m => {
            if (!m.isMesh || !m.geometry) return
            pm++
            meshes++
            const pos = m.geometry.attributes.position
            const norm = m.geometry.attributes.normal
            const t = (m.geometry.index ? m.geometry.index.count : pos.count) / 3
            pt += t
            tris += t
            for (let i = 0; i < pos.array.length; i++) if (!Number.isFinite(pos.array[i])) nans++
            if (norm) for (let i = 0; i < norm.array.length; i++) if (!Number.isFinite(norm.array[i])) nans++
          })
          byPiece[child.name] = {tris: Math.round(pt), meshes: pm}
        }
        return {viewData, viewsData, stats: {tris: Math.round(tris), meshes, nans, byPiece}}
      }, info.camera)

      const sheetsDir = join(here, 'sheets')
      mkdirSync(sheetsDir, {recursive: true})
      writeFileSync(join(sheetsDir, 'view.webp'), Buffer.from(viewData.split(',')[1], 'base64'))
      writeFileSync(join(sheetsDir, 'views.webp'), Buffer.from(viewsData.split(',')[1], 'base64'))

      console.log(`Rendered Clockwork Garden:`)
      console.log(`  Triangles: ${stats.tris}, Meshes: ${stats.meshes}, NaNs: ${stats.nans}, Errors: ${errors.length}`)
      for (const [k, v] of Object.entries(stats.byPiece)) {
        console.log(`    ${k}: ${v.tris} tris, ${v.meshes} meshes`)
      }
      if (errors.length) {
        console.error(errors.join('\n'))
        process.exitCode = 1
      }
      if (stats.nans > 0) {
        console.error(`ERROR: Found ${stats.nans} NaN values in geometry!`)
        process.exitCode = 1
      }
    },
    {viewport: {width: 1672, height: 941}},
  )
} catch (e) {
  console.error(e.message)
  process.exitCode = 1
} finally {
  end()
}
