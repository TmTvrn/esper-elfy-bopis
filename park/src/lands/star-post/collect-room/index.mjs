// Star Post · Collect (Your Orders Counter) — Level 0 BOPIS pickup hall.
// Full finished-rooms.mjs contract: ORIGIN, PIECES, build, warm, light, LENS, KEY, CLEAR, INSIDE.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as architecture from './architecture.mjs'
import * as counter from './counter.mjs'
import * as lounge from './lounge.mjs'
import * as clerk from './clerk.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [8.6, 0.08, 3.7]
export const PIECES = {architecture, counter, lounge, clerk}
export const {build, warm, light} = finishedRoom({
  name: 'Star Post Collect',
  origin: ORIGIN,
  shade: [-6.5, -0.2, -4.6, 4.0, 4.6, 4.6],
  eye: [-6.0, 1.54, 0.0],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-4.5, -0.2, -4.4, 3.8, 4.4, 4.4], only: /Pickup|Star Post|Collect|shell0/i, not: /try/},
]
export const INSIDE = [-6.2, -0.2, -4.3, 3.6, 4.3, 4.3]
