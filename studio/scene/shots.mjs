// Pictures of the running park, to look at a finished room from every side after it has moved in. The whole park starts, so take all pictures in one go.
//   node studio/scene/shots.mjs <view> <folder> "-29,3,65>-30,5,76>50" "…>night"
// `@.7,.9` behind a camera also names what lies under that spot of the picture, counted from the upper left corner.
// A camera is where it stands > what it looks at > its angle, and `night` if wanted. Places are x, up, north: north is minus z of the world.
// The first picture always shows the view itself, whatever its camera says.
import {mkdirSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {inPark} from '../../park/tools/lib/browser.mjs'
import {takeTurn} from '../../park/tools/lib/turns.mjs'

const [view, folder, ...cameras] = process.argv.slice(2),
  end = await takeTurn('park')
try {
  await inPark('/?still&seed=1#' + view, async page => {
    page.on('console', m => /error|warn/i.test(m.type()) && !/404|GPU stall|ReadPixels|defined twice/.test(m.text()) && console.log(m.text().slice(0, 700)))
    const start = Date.now()
    await page.waitForFunction(() => window.study?.work, null, {timeout: 480e3, polling: 300})
    await page.evaluate(() => window.study.ready)
    console.log(`the park stood after ${((Date.now() - start) / 1000).toFixed(0)} s`)
    mkdirSync(folder, {recursive: true})
    let hour = 14
    for (const [i, camera] of cameras.entries()) {
      const [aim, spot] = camera.split('@'),
        [from, to, fov = '60', when] = aim.split('>'),
        want = when === 'night' ? 22 : 14
      const say = await page.evaluate(
        ({view, from, to, fov, want, change}) => {
          const {cam, renderer} = window.study,
            put = s => new cam.position.constructor(...s.split(',').map((v, k) => (k === 2 ? -v : +v)))
          window.study.choose(view)
          if (change) (window.study.hour(want), window.study.draw())
          cam.position.copy(put(from))
          cam.fov = +fov
          cam.lookAt(put(to))
          cam.updateProjectionMatrix()
          cam.updateMatrixWorld()
          window.study.draw()
          return `${renderer.info.render.triangles} triangles, ${renderer.info.render.calls} draws`
        },
        {view, from, to, fov, want, change: want !== hour},
      )
      hour = want
      const url = await page.evaluate(() => (window.study.draw(), window.study.draw(), document.getElementById('view').toDataURL('image/jpeg', 0.9))),
        file = join(folder, `${i}.jpg`)
      writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'))
      console.log(file, camera, say)
      if (spot)
        console.log(
          await page.evaluate(async ([x, y]) => {
            const {T} = await import('/src/style/pbr/kit.mjs'),
              ray = new T.Raycaster(),
              hits = []
            ray.setFromCamera(new T.Vector2(2 * x - 1, 1 - 2 * y), window.study.cam)
            window.study.world.traverse(m => m.isMesh && m.visible && hits.push(...ray.intersectObject(m, false)))
            return hits
              .sort((a, b) => a.distance - b.distance)
              .slice(0, 5)
              .map(h => `  ${h.object.name || h.object.parent?.name} ${[h.point.x, h.point.y, -h.point.z].map(v => v.toFixed(2))}`)
              .join('\n')
          }, spot.split(',').map(Number)),
        )
    }
  }, {viewport: {width: 1200, height: 675}})
} finally {
  end()
}
