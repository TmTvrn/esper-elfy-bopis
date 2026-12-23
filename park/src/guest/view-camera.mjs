// The visitor's camera: where it stands, where it looks and which level or cutaway it shows.
import * as T from 'three'
import {V} from '../core/scene-context.mjs'
import {default as D} from '../../data/modelled-rooms.json'
const {sin, cos} = Math,
  {clamp} = T.MathUtils

/** views: see views/index.mjs. show() is called when the level or the cutaway changes, changed() when the picture does. */
export function makeViewCamera({cam, views, show, changed}) {
  const view = {
    selected: undefined,
    deck: undefined,
    cut: undefined,
    yaw: undefined,
    tilt: undefined,
    origin: undefined,
    range: undefined, // what a cutaway turns round, and from how far
    atCart: false, // eye height of somebody in a cart
    seated: null, // where to go back to when they stand up
    aim(yaw = view.yaw, tilt = view.tilt) {
      view.yaw = yaw
      view.tilt = tilt
      const dir = V(sin(yaw) * cos(tilt), sin(tilt), cos(yaw) * cos(tilt))
      if (view.cut) cam.position.copy(view.origin).addScaledVector(dir, -view.range)
      cam.lookAt(cam.position.clone().add(dir))
      changed()
    },
    /** Stands at `at` and looks at `to`, both in the scene's own coordinates. */
    frame(at, to, fov) {
      view.origin = to
      const d = to.clone().sub(at)
      view.range = d.length()
      d.normalize()
      view.yaw = Math.atan2(d.x, -d.z)
      view.tilt = Math.asin(d.y)
      // A far view needs a far near plane, or thin floors shimmer through each other.
      cam.near = clamp(view.range * 0.006, 0.045, 1.2)
      cam.position.copy(at)
      cam.fov = fov
      cam.updateProjectionMatrix()
      view.aim()
    },
    choose(id) {
      const [, level, at, to, fov] = views[id]
      view.seated = null
      view.selected = id
      view.deck = level
      view.cut = id.startsWith('deck')
      show()
      const pos = V(...at)
      if (!view.cut && view.atCart && level !== 'all') pos.y = D.levels[level] + 1.03
      view.frame(pos, V(...to), fov)
    },
    /** For the film: a free camera on a level. */
    pose(level, at, to, fov) {
      if (level !== view.deck || view.cut || view.seated) {
        view.deck = level
        view.cut = false
        view.seated = null
        show()
      }
      view.frame(at, to.clone(), fov)
    },
    /** Stays where a walk ended. */
    stay(level, at, yaw, tilt) {
      view.deck = level
      view.cut = false
      cam.near = 0.045
      cam.position.copy(at)
      cam.updateProjectionMatrix()
      view.yaw = yaw
      view.tilt = tilt
      show()
      view.aim()
    },
    /** Puts the roofs back before somebody walks under them. */
    whole() {
      if (view.cut) {
        view.cut = false
        show()
      }
    },
    sit(chair) {
      view.seated = {pos: cam.position.clone(), yaw: view.yaw, tilt: view.tilt}
      cam.position.set(chair.x, chair.y, -chair.z)
      view.aim(chair.s > 0 ? Math.PI : 0, -0.22)
    },
    drag(dx, dy) {
      const s = 0.005 * (view.cut ? 1 : -1)
      view.aim(view.yaw + dx * s, clamp(view.tilt + dy * s, -1.56, view.cut ? -0.12 : 1.53))
    },
    zoom(d) {
      if (view.cut) {
        view.range = clamp(view.range * Math.exp(d * 0.001), 7, 240)
        view.aim()
      } else {
        cam.fov = clamp(cam.fov + d * 0.03, 23, 90)
        cam.updateProjectionMatrix()
        changed()
      }
    },
    /** Metres to walk: forward, right and up. */
    move(f, r, h) {
      const v = V(sin(view.yaw) * f + cos(view.yaw) * r, h, cos(view.yaw) * f - sin(view.yaw) * r)
      if (view.cut) {
        view.origin.add(v)
        view.aim()
      } else cam.position.add(v)
      changed()
    },
  }
  return view
}
