// The finished Ember Peak, one file for each set piece. finished-room.mjs puts it together.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as floor from './floor.mjs'
import * as volcano from './volcano.mjs'
import * as clockwork from './clockwork.mjs'
import * as camp from './camp.mjs'
import * as arch from './arch.mjs'
import * as plaza from './plaza.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [21.5, 12.08, -19.5]
export const PIECES = {floor, volcano, clockwork, camp, arch, plaza}
export const {build, warm, light} = finishedRoom({
  name: 'Ember Peak',
  origin: ORIGIN,
  shade: [-16, -0.2, -14, 4, 6, 5],
  eye: [-4.3, 1.9, -2.5],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = []
export const INSIDE = [-16, -0.3, -14, 4, 6.5, 5]
