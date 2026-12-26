// The finished Clockwork Garden (Scene 28), one file for each set piece.
// finished-room.mjs puts it together with warm golden-hour conservatory light, soft shade, and reflections.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as pendulum from './pendulum.mjs'
import * as stations from './stations.mjs'
import * as marble from './marble.mjs'
import * as movement from './movement.mjs'
import * as counters from './counters.mjs'
import * as cast from './cast.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

// World origin directly below the artClock hero camera [-27.4, 7.65, 44] (plan-space z = 44 -> Three.js z = -44) on floor 1 (y = 6.08).
export const ORIGIN = [-27.4, 6.08, -44.0]
export const PIECES = {shell, pendulum, stations, marble, movement, counters, cast}
export const {build, warm, light} = finishedRoom({
  name: 'Clockwork Garden',
  origin: ORIGIN,
  shade: [-8.4, -0.1, -8.1, 1.7, 4.9, 5.1],
  eye: [-3.4, 2.0, -1.2],
  pieces: PIECES,
  light: LIGHT,
})

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
export const CLEAR = [
  {box: [-8.4, -0.3, -8.1, 1.8, 5.0, 5.2], only: /Clock Garden|clock1|night1|pave_clock|big-tick|glass movement/i, not: /try/},
  {box: [-8.3, 3.6, -8.0, 1.7, 5.0, 5.1], only: /lid1|shell1|details1/},
]
export const INSIDE = [-8.1, -0.2, -7.8, 1.4, 4.75, 4.9]
