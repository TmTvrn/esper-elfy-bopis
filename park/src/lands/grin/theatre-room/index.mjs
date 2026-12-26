// The finished Grin Theatre, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as house from './house.mjs'
import * as curtains from './curtains.mjs'
import * as rails from './rails.mjs'
import * as arch from './arch.mjs'
import * as eyes from './eyes.mjs'
import * as crown from './crown.mjs'
import * as star from './star.mjs'
import * as puppet from './puppet.mjs'
import * as stage from './stage.mjs'
import * as mask from './mask.mjs'
import * as wings from './wings.mjs'
import * as seats from './seats.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-29, 1.52, -65]
export const PIECES = {shell, house, curtains, rails, arch, eyes, crown, star, puppet, stage, mask, wings, seats}
export const {build, warm, light} = finishedRoom({name: 'Grin Theatre', origin: ORIGIN, shade: [-11, -0.1, -15, 9, 7.6, 4.8], eye: [-1, 1.8, -5], pieces: PIECES, light: LIGHT})

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
const OLD = /audienceG|Loop · hall|Loop · moving|Grin · (lamps|steps|house)|mab_milktooth/
export const CLEAR = [
  {box: [-11, -0.2, -13.2, 9, 8, 4.9], only: OLD, not: /Loop · moving/},
  {box: [-4.6, 0, -9.1, -3.6, 1.4, -8], only: /bin1_midway/}, // the drum of the stage is the bin
  {box: [4.4, 0.02, -9.6, 5.9, 0.8, -1.5], only: /shellG/}, // the ramp has its own carpet
  {box: [-11.2, 0.05, -14.4, -5.3, 5, -9.6], only: /backstageG|shellG/}, // the wings
  {box: [0.3, 0, -3, 2.3, 2.6, -2], only: /guest_/}, // the two crystal guests sit here
]
export const INSIDE = [-11, 0, -13, 9, 8, 4.8]
