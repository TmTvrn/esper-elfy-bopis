// The finished Pellune's Den, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as canopy from './canopy.mjs'
import * as lanterns from './lanterns.mjs'
import * as pit from './pit.mjs'
import * as throne from './throne.mjs'
import * as racks from './racks.mjs'
import * as stand from './stand.mjs'
import * as corners from './corners.mjs'
import * as fort from './fort.mjs'
import * as back from './back.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-31.5, 12.08, -17.6]
export const PIECES = {shell, canopy, lanterns, pit, throne, racks, stand, corners, fort, back}
export const {build, warm, light} = finishedRoom({name: 'Pellune Den', origin: ORIGIN, shade: [-9, -0.1, -18.6, 6, 6, 1], eye: [0.5, 1.8, -4], pieces: PIECES, light: LIGHT})

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
export const CLEAR = [
  // the lanterns and little clouds that swayed under the old ceiling
  {box: [-8.6, 1.9, -18.2, 5.3, 6.2, 0.9], only: /moon lantern|drifting cloud|sleepy sprout|pendant_cloud/},
  {box: [-8.7, 0.0, -17, -8.1, 6, 0.6], only: /trail2|Facade|cloud2>stone|quilts/, not: /goods/},
  {box: [-8.7, 2.1, -9.2, -7.9, 6, 0.6], only: /cloud2/},
  {box: [4.95, 0.02, -12.05, 6.1, 6, 0.1], only: /walls_cloud|cloud2|trail2/},
  {box: [-8.5, -0.2, -18.2, 5.0, 0.055, 0.5], only: /trail2|structure/},
  {box: [-8.6, 2.05, -12.5, 5.3, 6.1, 0.9], only: /artCloud|cloud2|drifting|sleepy sprout|details2/, not: /goods|BABY/},
  {box: [-8.6, 2.4, -18.3, 5.0, 6.1, -12.5], only: /artCloud|cloud2|drifting|details2|lid|shell2|pendant/},
  {box: [-2.2, 0.0, -7.7, 3.4, 0.95, -2.2], only: /cloud2/},
  {box: [-2.6, 0, -8, 4.1, 0.13, -1.2], only: /cloud2|trail2/},
  {box: [-1.4, 0.2, -7.6, 2.5, 2.7, -4.9], only: /cloud2/},
  {box: [4.15, 0.0, -5.4, 5.0, 2.4, -2.9], only: /fit2|cloud2|trail2/},
  {box: [-5.9, 0.0, -9.6, 2.65, 2.05, -8.2], only: /fit2|cloud2/, not: /cards/},
  {box: [-7.5, 0.05, -8.0, -4.9, 2.4, -5.2], only: /cloud2|artCloud|FUZZY|sign/i, not: /goods/},
  {box: [-4.4, 0, -4.4, -1.1, 0.4, -2.2], only: /cloud2|shell2>box|trail2/},
  {box: [2.4, 0, -3.2, 3.9, 0.47, -1.6], only: /plinth|cloud2/},
  {box: [2.4, 0, -10.2, 3.9, 0.47, -8.7], only: /plinth/},
  {box: [-7.3, 0.02, -2.4, -4.5, 0.41, -0.9], only: /cloud2>box/},
  {box: [-8.7, 0.3, -10.2, -7.7, 3, -7.35], only: /cloud2/},
  {box: [-8.6, 0.0, -20, -0.2, 2.3, -10.3], only: /cloud2/},
  {box: [-1, 0.0, -14.4, 2.45, 2.2, -10.2], only: /cloud2>(seed|round|post|dome|spire)|quilts/},
  {box: [-7.2, 0.0, -9.8, -5.52, 2.6, -8.2], only: /cloud2/},
  {box: [2.45, 0.47, -9.9, 3.9, 2.3, -8.0], only: /cloud2|artCloud/},
  {box: [-0.6, 0, -13.6, 4.4, 0.12, -9.6], only: /cloud2|trail2/},
  {box: [-8.9, 0, -18.5, -7.9, 6, -16.6], only: /walls_cloud|cloud2|trail2|quilts/},
  {box: [-8.6, 0.0, -18.4, 4.9, 6, -17.2], only: /fit2|cloud2|walls_cloud|quilts|shell2>box/},
  {box: [4.8, 0.02, -18.1, 5.9, 6, -11.95], only: /walls_cloud|trail2|cloud2|quilts/},
  {box: [2.4, 0.02, -17.2, 5.2, 2.6, -12.05], only: /cloud2>(seed|round)/},
]
export const INSIDE = [-8.4, -0.3, -18, 5.3, 5.9, 0.6]
