// The finished Listening Room · Pulse Garden, one file for each set piece.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as fountain from './fountain.mjs'
import * as singers from './singers.mjs'
import * as stations from './stations.mjs'
import * as rift from './rift.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-13.5, 6.08, -63.5]
export const PIECES = {shell, fountain, singers, stations, rift}
export const {build, warm, light} = finishedRoom({
  name: 'Listening Room',
  origin: ORIGIN,
  shade: [-4.5, -0.3, -12, 5.2, 4.4, 1.5],
  eye: [0.6, 1.8, -4.5],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-4.5, -0.3, -12, 5.2, 4.4, 1.5], only: /Listening|Sound|Pulse|Echo|Rift|shell1/i, not: /try/},
]
export const INSIDE = [-3.8, -0.2, -11.2, 4.5, 4.1, 0.8]
