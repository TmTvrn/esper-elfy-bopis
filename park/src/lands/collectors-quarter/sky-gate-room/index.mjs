// Sky Gate (loopGate): open-air mountain terrace leading into the Collectors' Quarter.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as terrace from './terrace.mjs'
import * as portal from './portal.mjs'
import * as shops from './shops.mjs'
import * as guests from './guests.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-9.5, 6.3, -87.5]
export const PIECES = {terrace, portal, shops, guests}
export const {build, warm, light} = finishedRoom({
  name: 'Sky Gate',
  origin: ORIGIN,
  shade: [-12, -1, -4, 18, 12, 20],
  eye: [5.5, 3.3, 7.5],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = []
export const INSIDE = [-10, -1, -4, 18, 12, 20]
