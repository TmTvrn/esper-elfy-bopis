// The finished Canopy Dining, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as floor from './floor.mjs'
import * as canopy from './canopy.mjs'
import * as blossom from './blossom.mjs'
import * as bells from './bells.mjs'
import * as tables from './tables.mjs'
import * as wall from './wall.mjs'
import * as sign from './sign.mjs'
import * as cast from './cast.mjs'
import * as meals from './meals.mjs'
import * as wheel from './wheel.mjs'
import * as corner from './corner.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-12.8, 6.08, -3.75]
export const PIECES = {floor, canopy, blossom, bells, tables, wall, sign, cast, meals, wheel, corner}
export const {build, warm, light} = finishedRoom({name: 'Canopy Dining', origin: ORIGIN, shade: [-1, -0.1, -4, 20, 4, 4], eye: [3, 1.8, 0], pieces: PIECES, light: LIGHT})

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
export const CLEAR = [
  {box: [-1.2, -0.3, -4.2, 34, 5, 4.4], only: /Dining|canopyDining/, not: /try/},
  {box: [-1, -0.3, -4, 34, 0.05, 3.7], only: /pave_market/},
  {box: [-1.2, -0.1, -4.2, 34, 0.2, 3.7], only: /Loop · west · glass|sun|patch/i, not: /try/},
  {box: [-1, 3.3, -3.9, 34, 5, 3.85], only: /lid1|shell1|details1/},
  {box: [-1, 0.05, 3.3, 34, 3.2, 3.75], only: /Loop · west/},
  {box: [-1, 0.05, 3.3, 34, 4.6, 3.95], only: /Facade>box|shell1|Loop · south/},
]
export const INSIDE = [-0.7, -0.3, -3.6, 33.1, 3.9, 3.6]
