// The finished Beach (bayBeach), one file for each set piece.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as terrain from './terrain.mjs'
import * as beachprops from './beachprops.mjs'
import * as cast from './cast.mjs'
import * as skyline from './skyline.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [39.5, 0, 24.5]
export const PIECES = {terrain, beachprops, cast, skyline}
export const {build, warm, light} = finishedRoom({
  name: 'The Beach',
  origin: ORIGIN,
  shade: [-6, -1.0, -6, 36, 16, 32],
  eye: [6, 2.2, 4.5],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-6, -1.0, -6, 36, 14, 32], only: /beach|shore|lake|Site/i, not: /try/},
]
export const INSIDE = [-4, -0.5, -4, 30, 10, 26]
