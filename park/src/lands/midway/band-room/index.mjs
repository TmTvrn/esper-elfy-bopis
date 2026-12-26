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
