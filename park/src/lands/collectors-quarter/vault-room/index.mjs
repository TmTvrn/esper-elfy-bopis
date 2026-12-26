// The finished Figure Vault, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as ceiling from './ceiling.mjs'
import * as west from './west.mjs'
import * as east from './east.mjs'
import * as crown from './crown.mjs'
import * as sign from './sign.mjs'
import * as caseWork from './case.mjs'
import * as gallery from './gallery.mjs'
import * as hero from './hero.mjs'
import * as trio from './trio.mjs'
import * as troupe from './troupe.mjs'
import * as editions from './editions.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [9, 6, -48.35]
export const PIECES = {shell, ceiling, west, east, crown, sign, case: caseWork, gallery, hero, trio, troupe, editions}
export const {build, warm, light} = finishedRoom({name: 'Figure Vault', origin: ORIGIN, shade: [-4.2, 0, -7.8, 7.2, 4.9, 0.6], eye: [1.4, 1.9, -1.6], pieces: PIECES, light: LIGHT})

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
const VAULT = /Figure Vault|skin 03-06 · figure vault|Vault crown/
export const STAYS = /people|fig_|walkers|guest_|packs|logo|try|perch|finds|shelf light/ // guests, goods and what one can touch
export const CLEAR = [
  {box: [-4.1, 0, -7.8, 7.1, 5.6, 0.6], only: VAULT, not: STAYS},
  {box: [-4.01, 4.5, -7.66, 7.01, 4.82, 0.36], only: /details1>box/}, // the ribs of the old ceiling
  {box: [-4.01, 0.05, -7.66, 7.01, 0.1, 0.36], only: /pave_collect/}, // the old paving of this room only
  {box: [-1.8, 0, -3.42, 4.8, 1.85, -3.05], only: /fit1>/, not: STAYS}, // front of the cabinet with its cards. Its back is a stocked shelf
  {box: [-1.7, 1.4, -4.2, 4.7, 1.9, -3.1], only: /fit1>box/}, // its top board
  {box: [1.1, 1.65, -3.8, 1.9, 2.3, -3.5], only: /fit1>(post|box)/}, // the round sign that carried the old wheel
  {box: [1.4, 0.2, -3.8, 1.6, 1.9, -3.4], only: /fit1>box/}, // its middle partition
  {box: [-1.8, 0, -4.2, -1.465, 1.9, -3.05], only: /fit1>box/}, // its ends
  {box: [4.465, 0, -4.2, 4.8, 1.9, -3.05], only: /fit1>box/},
  {box: [-2.8, 2.13, -7.4, 5.8, 3.4, -6.5], only: /fit1>/, not: STAYS}, // what stood on top of the rear shelf: frames, crest
]
export const INSIDE = [-4, 0, -7.6, 7, 4.8, 1.3]
