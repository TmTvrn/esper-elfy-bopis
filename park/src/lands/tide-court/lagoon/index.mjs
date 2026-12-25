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
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-30.5, 0.08, -40]
export const PIECES = {floor, ceiling, crystals, submarine, table, sniffle, shelves, washroom, crew}
export const {build, warm, light} = finishedRoom({name: 'Little Lagoon', origin: ORIGIN, shade: [-6, -0.1, -12, 7, 4.8, 0.4], eye: [0.1, 1.5, -2.6], pieces: PIECES, light: LIGHT})

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
const STAYS = /people|fig_|walkers|guest_|jelly|packs|logo/
export const CLEAR = [
  {box: [-5.6, -0.3, -11.9, 4.5, 4.6, -0.3], not: STAYS}, // the slab above stays
  {box: [-2.6, -0.3, -0.3, 2.4, 0.06, 0.5], not: STAYS}, // the sill to the Goo Sluice. The wall beside it belongs to that hall
  {box: [4.5, -0.3, -7.6, 9, 3.2, -4.7], not: STAYS}, // the washroom keeps its own ceiling and its cabins
  {box: [4.5, -0.3, -4.7, 9, 0.06, -1.9], not: STAYS},
  {box: [-5.6, -0.3, -11.9, 9, 5.2, 0.5], only: /host keeper|host jelly|lagoon0|cut agate arch/},
]
export const INSIDE = [-6, 0, -12.5, 9, 5, 1]
