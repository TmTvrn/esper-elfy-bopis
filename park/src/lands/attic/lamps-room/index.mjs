// Finished Scene 32 — Attic Great Lamps & Shop Portals (level 2, centered on Opal Atelier portal).
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as architecture from './architecture.mjs'
import * as portals from './portals.mjs'
import * as lamps from './lamps.mjs'
import * as livedin from './livedin.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-16.3, 12.08, 12.05]
export const PIECES = {architecture, portals, lamps, livedin}
export const {build, warm, light} = finishedRoom({
  name: 'Attic Great Lamps & Shop Portals',
  origin: ORIGIN,
  shade: [-7.0, -0.2, -4.5, 7.0, 5.8, 7.0],
  eye: [0, 1.85, 5.2],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-7.0, -0.2, -4.5, 7.0, 5.8, 7.0], only: /opal front|orchard front|great lamps|lived-in/i},
]
export const INSIDE = [-7.0, -0.2, -4.5, 7.0, 5.8, 7.0]
