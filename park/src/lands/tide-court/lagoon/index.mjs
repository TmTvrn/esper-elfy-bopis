// The finished Little Lagoon, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as floor from './floor.mjs'
import * as ceiling from './ceiling.mjs'
import * as crystals from './crystals.mjs'
import * as submarine from './submarine.mjs'
import * as table from './table.mjs'
import * as sniffle from './sniffle.mjs'
import * as shelves from './shelves.mjs'
import * as washroom from './washroom.mjs'
import * as crew from './crew.mjs'
import {LIGHT} from './light.mjs'
export {LENS} from './light.mjs'

export const ORIGIN = [-30.5, 0.08, -40]
export const PIECES = {floor, ceiling, crystals, submarine, table, sniffle, shelves, washroom, crew}
export const {build, light} = finishedRoom({name: 'Little Lagoon', origin: ORIGIN, shade: [-6, -0.1, -12, 7, 4.8, 0.4], eye: [0.1, 1.5, -2.6], pieces: PIECES, light: LIGHT})
