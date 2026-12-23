// Garden displays that stand in two lands, built in one step. The call order is the drawing order.
import {ctx} from '../core/scene-context.mjs'
import {buildAtrium} from '../lands/orchard-trail/stillgrove-atrium.mjs'
import {buildMudberryPlayground} from '../lands/orchard-trail/mudberry-playground.mjs'
import {buildScarflingMascot} from '../lands/star-post/scarfling-mascot.mjs'

export function buildGardenDisplays() {
  const {group} = ctx
  group('garden2')
  group('night2')
  group('garden2')
  buildAtrium()
  buildMudberryPlayground()
  buildScarflingMascot()
}
