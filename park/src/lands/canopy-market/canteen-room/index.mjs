// Finished Sky Canteen & Melt House room (Scene 31): modular procedural PBR build for
// Dripburger, Melt House, Jelly Milk, open kitchen line, overhead menu gantry, and queue/dining edge.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as dripburger from './dripburger.mjs'
import * as melthouse from './melthouse.mjs'
import * as gantry from './gantry.mjs'
import * as queue from './queue.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-18.0, 6.0, 6.0]
export const PIECES = {shell, dripburger, melthouse, gantry, queue}
export const {build, warm, light} = finishedRoom({
  name: 'Sky Canteen & Melt House',
  origin: ORIGIN,
  shade: [-3.2, -0.2, -5.8, 8.2, 5.2, 6.8],
  eye: [6.4, 1.85, -1.6],
  pieces: PIECES,
  light: LIGHT,
})

// Rough park geometry replaced when this room is mounted at ORIGIN = [-18, 6, 6]
export const CLEAR = [
  {box: [-3.2, -0.2, -5.8, 6.2, 5.1, 6.8], only: /burger1|Melt House|Dripburger|Jelly Milk|Canteen/i, not: /try/},
  {box: [-2.6, -0.2, -5.6, 7.6, 0.08, 6.6], only: /pave_market/},
]
export const INSIDE = [-3.0, -0.2, -5.6, 8.2, 5.0, 6.6]
