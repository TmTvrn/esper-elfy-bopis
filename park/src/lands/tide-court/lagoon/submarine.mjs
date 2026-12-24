// The red house of the Little Lagoon on its oval stage: a house to reach and look into. Its tenant is far too big for it.
//   submarine/house.mjs    the enamel ball, windows, door, steps, pipe
//   submarine/stage.mjs    the stage, its lamps and ropes
//   submarine/friends.mjs  the tenant and the three cushions
//   submarine/lib.mjs      helpers and the materials
import {Set3} from '../../../style/pbr/kit.mjs'
import {house} from './submarine/house.mjs'
import {stage} from './submarine/stage.mjs'
import {creature, cushions} from './submarine/friends.mjs'

export const ready = true
export function build() {
  const s = new Set3('submarine')
  stage(s)
  house(s)
  creature(s)
  cushions(s)
  const group = s.finish(),
    eye = group.getObjectByName('eye')
  return {
    group,
    // the eye follows slowly: it looks somewhere else now and then, and comes back
    tick: t => {
      eye.rotation.y = 0.28 * Math.sin(t * 0.37) * Math.sin(t * 0.11)
      eye.rotation.x = 0.1 * Math.sin(t * 0.23) * Math.sin(t * 0.07)
    },
  }
}
