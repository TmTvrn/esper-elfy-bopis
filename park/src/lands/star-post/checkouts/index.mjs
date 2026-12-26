// The finished checkouts of the Star Post, one file for each piece. finished-room.mjs puts them together, studio/scene/README.md says how to work on
// one, studio/scene/star-post/brief.md is the plan. The camera looks toward +x and +z here: the windows lie at z 9.9, the desks at z 4.2 to 7.2.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as floor from './floor.mjs'
import * as walls from './walls.mjs'
import * as ceiling from './ceiling.mjs'
import * as rings from './rings.mjs'
import * as sun from './sun.mjs'
import * as drum from './drum.mjs'
import * as kiosk from './kiosk.mjs'
import * as hanging from './hanging.mjs'
import * as desks from './desks.mjs'
import * as signs from './signs.mjs'
import * as clerks from './clerks.mjs'
import * as stories from './stories.mjs'
import {LIGHT} from './light.mjs'
import {CLEARS} from './clear.mjs'
export {LENS, KEY} from './light.mjs'
export {STAYS} from './clear.mjs'

export const ORIGIN = [-29.6, 0.08, -10.18]
export const PIECES = {floor, walls, ceiling, rings, sun, drum, kiosk, hanging, desks, signs, clerks, stories}
export const {build, warm, light} = finishedRoom({name: 'Star Post', origin: ORIGIN, shade: [-5.9, -0.1, -2.4, 16.1, 4.7, 10.2], eye: [3.4, 1.6, 0.6], pieces: PIECES, light: LIGHT})

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
export const CLEAR = Object.values(CLEARS).flat()
export const INSIDE = [-5.9, 0, -2.3, 22.4, 4.7, 9.9]
