// Finished Tide Court · Under the Keel (The Sixth Boat Entrance) room (Scene 43):
// modular procedural PBR build exporting the full finished-rooms.mjs contract at Level 0.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as hull from './hull.mjs'
import * as channel from './channel.mjs'
import * as pillars from './pillars.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [0, 0, 15.0]
export const PIECES = {hull, channel, pillars}
export const {build, warm, light} = finishedRoom({
  name: 'Tide Court · Under the Keel',
  origin: ORIGIN,
  shade: [-5.6, -0.4, -8.5, 5.6, 6.8, 13.5],
  eye: [0, 1.62, -6.5],
  pieces: PIECES,
  light: LIGHT,
})

// Rough park geometry replaced when this room is mounted at ORIGIN = [0, 0, 15.0]
export const CLEAR = [
  {box: [-5.5, -0.4, -8.2, 5.5, 6.6, 13.0], only: /keel|sixth|boat|spring|channel|Tide Court/i, not: /try/},
]
export const INSIDE = [-5.4, -0.3, -8.0, 5.4, 6.5, 12.8]
