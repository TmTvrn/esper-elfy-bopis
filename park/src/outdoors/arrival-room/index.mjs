// The finished front entrance under the viaduct, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../style/pbr/finished-room.mjs'
import * as floor from './floor.mjs'
import * as viaduct from './viaduct.mjs'
import * as sign from './sign.mjs'
import * as lotus from './lotus.mjs'
import * as facade from './facade.mjs'
import * as stalls from './stalls.mjs'
import * as figures from './figures.mjs'
import * as coaches from './coaches.mjs'
import * as garden from './garden.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [2, 0.08, 36]
export const PIECES = {floor, viaduct, sign, lotus, facade, stalls, figures, coaches, garden}
const room = finishedRoom({name: 'Front entrance', origin: ORIGIN, shade: [-18, -0.3, -24, 14, 7.5, 1], step: 0.16, eye: [-2, 2.2, -6], pieces: PIECES, light: LIGHT})
export const {build, warm} = room
/** Lights the room and, in the park, hands the coaches over to the trains; the two shown here are for the workbench. */
export function light(renderer, world, group, around) {
  if (coaches.ride(world)) group.getObjectByName('coaches')?.removeFromParent()
  return room.light(renderer, world, group, around)
}

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
export const CLEAR = [
  {box: [-9.9, -0.3, -21, 5.9, 0.35, 8], only: /L00|Split seed arch|channel|water|pave|:Site>box|ribbon|banks and paving/},
  {box: [-34.5, 0, -17, 35.5, 9, -11], only: /Front piers|Night Circuit/},
  {box: [-40, 2, -15, 40, 5.62, -13], only: /Westbound/},
  {box: [-20, 3, -15.4, 20, 6.2, -12.6], only: /Split seed arch/},
  {box: [-20, 4, -37, 16, 26, -30], only: /emboss/},
  {box: [-14, 8, -36.5, 11, 24, -33], only: /Westbound/},
  {box: [-11.5, 0.02, -40, 7.5, 7, -17.4], only: /Split seed arch/},
  {box: [-44, 5.3, -36.6, 40, 20.05, -31.5], only: /Westbound|land crests|Facade>box/},
  {box: [-44, 17, -36, 40, 24, -31], only: /Cliff walk|:Site|propsout/, not: /mountain|steps/i},
  {box: [-15.5, 0.02, -19.6, -7.6, 4.6, -15.9], only: /Split seed arch|signs_|Gate · rind|:Site>/},
  {box: [3.6, 0.02, -19.6, 11.6, 4.6, -15.9], only: /Split seed arch|signs_|Gate · rind|:Site>/},
  {box: [-12, 0, -16, 12, 5, 2], only: /Under the express/},
  {box: [-16.5, -0.3, -19, -9.6, 5.4, 6], only: /Split seed arch|bench_out|bin1|artParking|Meadow|meadowgrass|dapple/},
  {box: [-10, -0.3, -15.5, 6, 5, 6], only: /Split seed arch|dapple|planter_out/},
  {box: [5.6, -0.3, -16, 14.4, 5, 6], only: /Split seed arch|meadowgrass|drift|lamp_out|Meadow|dapple/},
  {box: [5.7, -0.4, -15.8, 14.4, 0.4, 1.6], only: />water|banks and paving/},
  {box: [-10, 3, -16, -4, 5, -12], only: /artParking/},
]
export const INSIDE = [-9.6, -0.3, -21, 5.6, 5, 3]
