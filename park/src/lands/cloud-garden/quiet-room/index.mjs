// Scene 33 — Cloud Garden Quiet Cove & Dress Runway (artCalm, Level 2).
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as cove from './cove.mjs'
import * as runway from './runway.mjs'
import * as pods from './pods.mjs'
import * as atelier from './atelier.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-26.0, 12.08, 6.5]
export const PIECES = {cove, runway, pods, atelier}
export const {build, warm, light} = finishedRoom({
  name: 'Cloud Garden Quiet Cove & Dress Runway',
  origin: ORIGIN,
  shade: [-10, -0.5, -7, 8, 6, 7],
  eye: [5.99, 1.42, 2.92],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-10, -0.5, -7, 13, 6, 9], only: /quiet garden|dress runway|runway belt|runway dress|stream/i},
]
export const INSIDE = [-10, -0.5, -7, 8, 6, 7]
