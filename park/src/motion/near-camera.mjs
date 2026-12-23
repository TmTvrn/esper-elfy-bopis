// Runs a machine only while the camera is near its floor, and reports which ones run and which found nothing to move.
import {ctx} from '../core/scene-context.mjs'
import {every} from '../core/clock.mjs'

/** For the tests and window.study: names of the running and the missing machines, and update() of each by name. */
export const report = {running: [], missing: []}

/** build() returns update(t,view), or nothing if its parts are not there. spot: [x, north, metres], to stop further off than that. */
export function runNearCamera(name, level, build, spot) {
  try {
    const update = build()
    if (!update) {
      report.missing.push(name)
      return
    }
    const h = ctx.D.levels[level],
      below = level === 'B'
    update(0)
    report.running.push(name)
    ;(report.update ??= {})[name] = update
    every((t, dt, view) => {
      if (view?.cam && (view.cut ? view.deck !== level : below ? view.cam.position.y > 1 : Math.abs(view.cam.position.y - h - 3) > 11))
        return
      if (spot && view?.cam && Math.hypot(view.cam.position.x - spot[0], -view.cam.position.z - spot[1]) > spot[2]) return
      update(t, view)
    })
  } catch (e) {
    report.missing.push(name + ': ' + e.message)
    console.warn('moves', name, e)
  }
}
