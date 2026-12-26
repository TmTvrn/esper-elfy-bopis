// Scene 42 — Guest Lot · VEYR Scouts Lane (artVeyr, Level 0).
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as lane from './lane.mjs'
import * as scouts from './scouts.mjs'
import * as chargers from './chargers.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-33.0, 0, -32.0]
export const PIECES = {lane, scouts, chargers}
export const {build, warm, light} = finishedRoom({
  name: 'Guest Lot · VEYR Scouts Lane',
  origin: ORIGIN,
  shade: [-12, -0.4, -12, 10, 7, 10],
  eye: [3.5, 1.7, 4.2],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-12, -0.4, -12, 12, 7, 12], only: /VEYR|Guest court|Guest approach|commuter pods/i},
]
export const INSIDE = [-12, -0.4, -12, 10, 7, 10]
