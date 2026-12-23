// The eyes of the Grin.
import * as T from 'three'
import {ctx, V} from '../../core/scene-context.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {mark, add} from '../../motion/machine-kit.mjs'

// Grin: the eyes on the dress and the two guardians blink.
export function runGrinEyes() {
  runNearCamera('grin eyes', '0', () => {
    const halls = ctx.groups.audienceG
    if (!halls) return null
    halls.updateMatrixWorld(true)
    const eyes = []
    for (const s of [-1, 1])
      for (const [x, y] of [[3.67, 5.02], [4.97, 3.79], [5.6, 2.34]])
        eyes.push([-28.55 + s * x, 1.5 + y, 0.6, 0.36])
    for (const s of [-1, 1]) eyes.push([-36.89 + s * 0.58, 7.08, 0.27, 0.27])
    const ray = new T.Raycaster(),
      dir = new T.Vector3(0, 0, -1)
    const hit = (x, y) => {
      ray.set(V(x, y, 68), dir)
      return ray.intersectObject(halls, true).find(h => h.object.visible)
    }
    const disc = new T.CircleGeometry(1, 20),
      lids = []
    eyes.forEach(([x, y, w, h], i) => {
      const front = hit(x, y)
      if (!front) return
      const o = new T.Mesh(disc, new T.MeshBasicMaterial({color: i > 5 ? '#2a2140' : '#4a1426'}))
      o.position.set(x, y, front.point.z + 0.05)
      o.visible = false
      add('G', mark(o, 'grin lid'))
      lids.push({o, x, y, w, h, i})
    })
    if (!lids.length) return null
    return t => {
      for (const l of lids) {
        // Never all together: each pair keeps its own time.
        const every_ = 5.3 + (l.i > 5 ? 0 : l.i % 3) * 1.7,
          u = (t + every_ - 2 - (l.i > 5 ? 3 : 0)) % every_,
          k = u < 0.3 ? Math.sin((u / 0.3) * Math.PI) : 0
        l.o.visible = k > 0.05
        l.o.scale.set(l.w, l.h * k, 1)
        l.o.position.y = l.y + l.h * (1 - k)
      }
    }
  })
}
