// The finished Crystal Choir, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as crown from './crown.mjs'
import * as gate from './gate.mjs'
import * as wares from './wares.mjs'
import * as racks from './racks.mjs'
import * as keeper from './keeper.mjs'
import * as alcove from './alcove.mjs'
import * as window from './window.mjs'
import * as columns from './columns.mjs'
import * as crystals from './crystals.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-30.5, 12.08, -40.5]
export const PIECES = {shell, crown, gate, wares, racks, keeper, alcove, window, columns, crystals}
export const {build, warm, light} = finishedRoom({name: 'Crystal Choir', origin: ORIGIN, shade: [-5, -0.1, -11.7, 5.6, 6, 3.5], eye: [0.3, 1.8, -2.5], pieces: PIECES, light: LIGHT})

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
export const CLEAR = [
  {box: [-4.95, -0.2, -11.5, 4.5, 0.05, 4.5], only: /choir floor|trail2 · still/},
  {box: [-5.05, 0.02, -11.5, -4.55, 5.75, -2.05], only: /walls_cloud|toys42>Gyreway/},
  // the choir, its ring and the keeper
  {box: [-5, 3.2, -9.9, 4, 6.2, 3], only: /details2|lid2>box|choir/},
  {box: [-4.84, 2.3, -8.6, -1.9, 6, -3], only: /stepped gate|choir light|trail2/},
  {box: [-0.85, 0.05, -7.45, 0.35, 3.2, -3.6], only: /chime keeper|toys42|fit2>(spire|post|box|shelf light)|details2>(post|box)/},
  // the gate and its shelf
  {box: [-4.6, -0.1, -8.4, -1.9, 3, -4.7], only: /toys42/, not: /visitor/},
  {box: [-4.95, 0.02, -6.4, -3.6, 3.6, -2.5], only: /toys42|walls_cloud/, not: /visitor/},
  // the shelves around the goods
  {box: [3.4, -0.05, -7.65, 4.6, 4.3, 0.75], only: /fit2>(box|spire|post|shelf light)|details2>(box|post|spire|stone)|trail2/},
  // the back wall and the corner on the right
  {box: [-4.6, 0.05, -11.95, -0.6, 5.75, -10.3], only: /toys42|people2>Gyreway|walls_cloud/},
  {box: [-0.62, 0.02, -12, 4.13, 5.75, -9.7], only: /toys42|walls_cloud/},
  {box: [4.03, 0.02, -10.65, 4.5, 5.6, -7.55], only: /walls_cloud/},
  {box: [3.2, 0.02, -9.8, 4.2, 2.6, -8.5], only: /case_tide/},
  {box: [-4.6, -0.02, -10.9, -3.6, 2.4, -9.5], only: /case_cloud/},
]
export const INSIDE = [-4.9, -0.3, -11.4, 4.3, 5.9, 3.4]
