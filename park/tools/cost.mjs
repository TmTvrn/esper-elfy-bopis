// What the park costs, measured in one start: the time to open, memory, and one frame at some views. Run it alone on a quiet machine.
//   node park/tools/cost.mjs                      the usual six views
//   node park/tools/cost.mjs Arrival roomFossil   these views
//   node park/tools/cost.mjs --load               only the start, with the files and functions that took the time
// There is no graphics card here, so `picture` is what the processor needs to paint a frame: good for comparing before with after, nothing else.
import {inPark} from './lib/browser.mjs'
import {takeTurn} from './lib/turns.mjs'

const words = process.argv.slice(2),
  load = words.includes('--load'),
  named = words.filter(w => !w.startsWith('--')),
  views = load ? [] : named.length ? named : ['Arrival', 'Sluice', 'roomDining', 'artLagoon', 'artStarPost', 'loopArcade'],
  end = await takeTurn('park'),
  row = (...c) => console.log(c.map((v, i) => (i ? String(v).padStart(11) : String(v).padEnd(26))).join('')),
  MB = n => (n / 1e6).toFixed(0)
try {
  await inPark('/?still&seed=1', async page => {
    const cdp = await page.context().newCDPSession(page)
    if (load) {
      await cdp.send('Profiler.enable')
      await cdp.send('Profiler.setSamplingInterval', {interval: 2000})
      await cdp.send('Profiler.start')
    }
    const start = Date.now()
    await page.waitForFunction(() => window.study?.work, null, {timeout: 900e3, polling: 300})
    row('first picture, s', ((Date.now() - start) / 1000).toFixed(1))
    await page.evaluate(() => window.study.ready)
    row('everything stands, s', ((Date.now() - start) / 1000).toFixed(1))
    if (load) {
      const {profile} = await cdp.send('Profiler.stop'),
        ms = new Map(profile.nodes.map(n => [n.id, 0])),
        files = new Map(),
        calls = new Map(),
        add = (m, k, v) => m.set(k, (m.get(k) ?? 0) + v)
      profile.samples.forEach((id, i) => ms.set(id, ms.get(id) + profile.timeDeltas[i] / 1e6))
      for (const n of profile.nodes) {
        const f = n.callFrame,
          file = f.url.replace(/^https?:\/\/[^/]+\//, '').replace(/\?.*/, '') || '(browser)'
        add(files, file, ms.get(n.id))
        add(calls, `${f.functionName || '(nameless)'} ${file}:${f.lineNumber + 1}`, ms.get(n.id))
      }
      for (const [title, m] of [['by file', files], ['by function', calls]]) {
        console.log(`\n${title}, seconds of its own`)
        for (const [k, v] of [...m].sort((a, b) => b[1] - a[1]).slice(0, 45)) console.log(v.toFixed(2).padStart(8), k)
      }
    }
    await cdp.send('HeapProfiler.collectGarbage')
    const memory = await page.evaluate(() => {
      const by = {},
        seen = new Set(),
        page = {n: 0}
      let triangles = 0
      window.study.world.traverse(o => {
        const g = o.geometry
        if (!g || seen.has(g)) return
        seen.add(g)
        const all = {...g.attributes, ...(g.index ? {index: g.index} : {}), ...(o.isInstancedMesh ? {copies: o.instanceMatrix} : {})}
        triangles += (g.index?.count ?? g.attributes.position?.count ?? 0) / 3
        for (const [k, a] of Object.entries(all)) {
          const array = a.array ?? a.data?.array
          if (array) by[k] = (by[k] ?? 0) + a.count * a.itemSize * array.BYTES_PER_ELEMENT
        }
      })
      const i = window.study.renderer.info
      return {by, triangles, shapes: seen.size, heap: performance.memory?.usedJSHeapSize ?? 0, programs: i.programs.length, textures: i.memory.textures}
    })
    row('page memory, MB', MB(memory.heap))
    row('shapes, MB', MB(Object.values(memory.by).reduce((a, b) => a + b, 0)))
    for (const [k, v] of Object.entries(memory.by).sort((a, b) => b[1] - a[1]).slice(0, 8)) row('  ' + k, MB(v))
    row('triangles stored, million', (memory.triangles / 1e6).toFixed(2))
    row('shapes, programs, pictures', memory.shapes, memory.programs, memory.textures)
    if (views.length) row('\nview', 'picture ms', 'script ms', 'culling ms', 'draws', 'triangles')
    for (const view of views) {
      const r = await page.evaluate(view => {
        const {study} = window,
          {renderer} = study,
          gl = renderer.getContext(),
          dot = new Uint8Array(4),
          wait = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot),
          whole = [],
          script = []
        study.choose(view)
        for (let i = 0; i < 7; i++) {
          const a = performance.now()
          study.now()
          const b = performance.now()
          wait()
          if (i > 1) (whole.push(performance.now() - a), script.push(b - a))
        }
        const mid = l => l.sort((a, b) => a - b)[l.length >> 1].toFixed(0)
        return [mid(whole), mid(script), study.culled.ms?.toFixed(1), renderer.info.render.calls, renderer.info.render.triangles]
      }, view)
      row(view, ...r)
    }
  }, {viewport: {width: 1200, height: 675}})
} finally {
  end()
}
