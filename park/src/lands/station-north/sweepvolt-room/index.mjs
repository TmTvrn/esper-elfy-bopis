// Receiving Dock — SweepVolt Station (Level 0, NW corner of receiving hall).
// Full finished-rooms.mjs contract: ORIGIN, PIECES, build, warm, light, LENS, KEY, CLEAR, INSIDE.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as architecture from './architecture.mjs'
import * as scrubber from './scrubber.mjs'
import * as utility from './utility.mjs'
import * as cargo from './cargo.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-62.0, 0.105, 83.2]
export const PIECES = {architecture, scrubber, utility, cargo}
export const {build, warm, light} = finishedRoom({
  name: 'SweepVolt Station',
  origin: ORIGIN,
  shade: [-3.6, -0.2, -4.5, 5.8, 4.2, 1.2],
  eye: [5.0, 1.595, -3.7],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-3.5, -0.2, -3.8, 5.5, 4.0, 1.1], only: /SweepVolt|Floor care|shell0|dock/i, not: /try/},
]
export const INSIDE = [-3.4, -0.2, -4.2, 5.6, 3.9, 1.0]
