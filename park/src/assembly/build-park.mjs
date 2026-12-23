// Builds the whole park into a scene. It needs no renderer and no page, so the checks can build one too.
import * as T from 'three'
import {ctx, openContext} from '../core/scene-context.mjs'
import {setRegions, moveObjects, moveRows} from '../core/relocation.mjs'
import {clearWays, unstack} from '../building/cart-ways.mjs'
import {PHASES} from './build-steps.mjs'
import {lettering} from '../style/lettering.mjs'
import {finishWater} from '../render/water.mjs'
import {prune} from '../render/near-spot.mjs'
import {castReady} from '../people/sculpted-cast.mjs'

function run({steps, present = false, keyless = false}) {
  ctx.plan = present
  for (const [key, step] of Object.entries(steps)) {
    if (!keyless) ctx.src = key
    const t = performance.now()
    step()
    ;(ctx.times ??= {})[key] = Math.round(performance.now() - t)
  }
  ctx.src = ''
  ctx.plan = false
}

// Carries every loose piece from the modelled plan to the present one.
function arrange(world, rows, groups) {
  moveObjects()
  moveRows(rows)
  world.userData.cleared = clearWays(rows, groups) // cart ways through the crew's side
  unstack(rows, groups) // no two floors at one height there
}

// Nothing built moves by itself from here on, so the places are worked out once, before the light is measured from them.
function settle(world) {
  prune(world)
  world.updateMatrixWorld(true)
}

/** onStep(text) is told what comes next and may wait. `ready` resolves when the sculpts stand in their places too. */
export async function buildPark(world, {onStep = async () => {}} = {}) {
  await lettering // the park's own letters, before any sign is drawn
  const sun = new T.DirectionalLight(),
    sky = new T.HemisphereLight()
  world.add(sun, sky)
  openContext(world, {arrange: (rows, groups) => arrange(world, rows, groups)})
  setRegions(ctx.P.moves) // where each room was modelled, and where the plan puts it now
  for (const phase of PHASES) {
    if (phase.say) await onStep(phase.say)
    run(phase)
  }
  await onStep('Setting everything in place')
  ctx.finish()
  await onStep('Filling the lake')
  finishWater()
  settle(world)
  // The sculpts arrive later and are carried to the present plan the same way.
  return {
    ctx,
    sun,
    sky,
    ready: castReady().then(() => {
      moveObjects()
      settle(world)
    }),
  }
}
