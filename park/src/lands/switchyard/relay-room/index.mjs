// The finished Relay Works (roomKits), one file for each set piece.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as robot from './robot.mjs'
import * as shelf from './shelf.mjs'
import * as workshop from './workshop.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-9, 0.08, -70.5]
export const PIECES = {shell, robot, shelf, workshop}
export const {build, warm, light} = finishedRoom({
  name: 'Relay Works',
  origin: ORIGIN,
  shade: [-8, -0.3, -10, 4, 5.6, 2],
  eye: [-2.0, 2.1, -3.5],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-8, -0.3, -10, 4, 5.6, 2], only: /Relay Works|shell0/i, not: /try/},
]
export const INSIDE = [-7.5, -0.2, -9.5, 3.5, 5.2, 1.5]
