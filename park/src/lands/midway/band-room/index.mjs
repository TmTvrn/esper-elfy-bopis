// The finished bandstand of the Midway, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as marquee from './marquee.mjs'
import * as curtains from './curtains.mjs'
import * as maestro from './maestro.mjs'
import * as rail from './rail.mjs'
import * as fountain from './fountain.mjs'
import * as wheel from './wheel.mjs'
import * as players from './players.mjs'
import * as pad from './pad.mjs'
import * as drums from './drums.mjs'
import * as horn from './horn.mjs'
import * as house from './house.mjs'
import * as lamps from './lamps.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [31.04, 6.05, -36.67]
export const PIECES = {shell, marquee, curtains, maestro, rail, fountain, wheel, players, pad, drums, horn, house, lamps}
export const {build, warm, light} = finishedRoom({name: 'Midway Band', origin: ORIGIN, shade: [-5.2, -0.1, -6.5, 9, 5, -1.6], eye: [0.4, 1.8, -2.2], pieces: PIECES, light: LIGHT})

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
const BAND = /Quintet|midway wheel|chasing bulbs|key ring|tied velvet wings/
export const CLEAR = [
  {box: [-3.5, -0.1, -6.4, 4.25, 4.7, -2.3], not: /fig_|people|guest_|bin\d|signs_/},
  {box: [-6, -0.1, -7, 9.6, 5.6, 5], only: BAND},
  {box: [-5.2, -0.1, -6.35, -3.4, 4.2, -5.6], only: /:midway1>|:shell1>/, not: /plain-text/},
  {box: [4.22, 0, -6.34, 9.12, 4.9, -5.9], only: /walls_midway/},
]
export const INSIDE = [-6, -0.3, -6.3, 9, 5, 2.4]
