// The finished Bolt Crew workshop (artWorkshop), one file for each set piece.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as cave from './cave.mjs'
import * as bench from './bench.mjs'
import * as foundry from './foundry.mjs'
import * as kids from './kids.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-1.8, 0.08, -58.6]
export const PIECES = {cave, bench, foundry, kids}
export const {build, warm, light} = finishedRoom({
  name: 'Bolt Crew Workshop',
  origin: ORIGIN,
  shade: [-6.5, -0.3, -11.5, 4.5, 5.2, 1.5],
  eye: [-1.2, 1.6, -4.5],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-6.5, -0.3, -11.5, 4.5, 5.2, 1.5], only: /Bolt Crew|Workshop|shell0/i, not: /try/},
]
export const INSIDE = [-6.0, -0.2, -11.0, 4.0, 4.8, 1.0]
