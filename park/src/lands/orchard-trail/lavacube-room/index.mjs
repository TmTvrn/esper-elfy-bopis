// Finished Attic Plaza · Sector 13 Lava Cube room (Scene 40): modular procedural PBR build
// exporting the full finished-rooms.mjs contract at Level 2 (ORIGIN = [18.6, 12.08, 34.2]).
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as plaza from './plaza.mjs'
import * as cube from './cube.mjs'
import * as crystals from './crystals.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [18.6, 12.08, 34.2]
export const PIECES = {plaza, cube, crystals}
export const {build, warm, light} = finishedRoom({
  name: 'Attic Plaza · Sector 13 Lava Cube',
  origin: ORIGIN,
  shade: [-5.5, -0.3, -6.2, 6.5, 5.2, 5.2],
  eye: [4.4, 1.62, 0.8],
  pieces: PIECES,
  light: LIGHT,
})

// Rough park geometry replaced when this room is mounted at ORIGIN = [18.6, 12.08, 34.2]
export const CLEAR = [
  {box: [-4.5, -0.3, -6.0, 5.8, 5.0, 4.5], only: /Sector 13|Lava Cube|lava|volcano2/i, not: /try/},
]
export const INSIDE = [-5.2, -0.2, -5.8, 6.2, 5.0, 4.8]
