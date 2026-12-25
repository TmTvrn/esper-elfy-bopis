// The finished Grin Theatre, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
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
export const PIECES = {shell, curtains, rails, arch, eyes, crown, star, puppet, stage, mask, wings, seats}
export const {build, warm, light} = finishedRoom({name: 'Grin Theatre', origin: ORIGIN, shade: [-9, -0.1, -15, 7, 8, 0.4], eye: [-1, 1.8, -5], pieces: PIECES, light: LIGHT})
