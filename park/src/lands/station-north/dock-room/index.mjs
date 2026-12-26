// The finished Arrival Dock, one file for each set piece.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as quay from './quay.mjs'
import * as canopy from './canopy.mjs'
import * as boat from './boat.mjs'
import * as cast from './cast.mjs'
import * as props from './props.mjs'
import * as water from './water.mjs'
import * as backdrop from './backdrop.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [18, 0, 44]
export const PIECES = {quay, canopy, boat, cast, props, water, backdrop}
export const {build, warm, light} = finishedRoom({
  name: 'Arrival Dock',
  origin: ORIGIN,
  shade: [-6, -1.5, -24, 32, 12, 8],
  eye: [6, 2.2, -5],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-6, -1.5, -24, 30, 10, 8], only: /Site|peopleSite/, not: /try/},
]
export const INSIDE = [-4, -1, -22, 26, 7, 6]
