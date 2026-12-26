// The moving parts of the Star Post.
import * as T from 'three'
import {V} from '../../core/scene-context.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {plain, soft, mark, add} from '../../motion/machine-kit.mjs'

// Star Post: a parcel shoots up the send-home tube. The moons of the planet machine are in checkouts/sun.mjs.
export function runStarPost() {
  runNearCamera('post tube', '0', () => {
    const o = new T.Group(),
      box = new T.Mesh(new T.BoxGeometry(0.3, 0.26, 0.3), soft('#c98b56')),
      band = new T.Mesh(new T.BoxGeometry(0.31, 0.07, 0.31), plain('#7bffd0'))
    o.add(box, band)
    add('0', mark(o, 'tube parcel'))
    return t => {
      const u = (t % 7) / 1.5,
        e = Math.min(1, u * u)
      o.visible = u < 1
      o.position.copy(V(-13.55, 1.3 + 3.1 * e, 14.47))
      o.rotation.y = u * 4
    }
  })
}
