// The finished Pulse Arcade of the Midway, one file for each set piece.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as arch from './arch.mjs'
import * as cabinets from './cabinets.mjs'
import * as signage from './signage.mjs'
import * as stall from './stall.mjs'
import * as props from './props.mjs'
import * as cast from './cast.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [37.4, 6.05, -23.8]
export const PIECES = {shell, arch, cabinets, signage, stall, props, cast}
export const {build, warm, light} = finishedRoom({
  name: 'Pulse Arcade',
  origin: ORIGIN,
  shade: [-15, -0.1, -10, 2, 6, 4.5],
  eye: [-3, 1.8, -1.5],
  pieces: PIECES,
  light: LIGHT,
})

// What the park takes away here, in the room's own frame, and where the camera stands for the room's lens.
export const CLEAR = [
  {box: [-11.5, -0.2, -5.2, 0.5, 4.5, -0.8], only: /Pulse Arcade/i},
  {box: [-8.5, -0.2, 0.4, 0.5, 4.6, 5.2], not: /fig_|people|guest_/},
  {box: [-18, -0.3, -16, 4, 0.14, 6], only: /pave_midway/i},
  {box: [-18, 2.2, -16, 4, 7.5, 6], only: /lid_midway|Midway marquees|signs_solid|signs_glow|signs_lit/i},
]
export const INSIDE = [-14, -0.3, -8, 2, 5.5, 4]
