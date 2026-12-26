// The finished Figure Vault, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import {joined} from '../../../style/pbr/joined.mjs'
import {dropUnseen} from './unseen.mjs'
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
import * as shelves from './shelves.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [9, 6, -48.35]
export const PIECES = {shell, ceiling, west, east, crown, sign, case: caseWork, gallery, hero, trio, troupe, editions, shelves}
const room = finishedRoom({name: 'Figure Vault', origin: ORIGIN, shade: [-4.2, 0, -7.8, 7.2, 4.9, 0.6], eye: [1.4, 1.9, -1.6], pieces: PIECES, light: LIGHT})
export const {warm, light} = room
/** apart: leave the pieces whole, for the workbench. */
export function build(only, apart) {
  const group = dropUnseen(room.build(only))
  return apart ? group : joined(group, {tones: true})
}

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
const VAULT = /Figure Vault|skin 03-06 · figure vault|Vault crown/
const SHELF = /fit1>(box|post|shelf light)/ // boards, posts and lit backs, never the goods on them
export const STAYS = /people|fig_|walkers|guest_|packs|logo|try|perch|finds|shelf light/ // guests, goods and what one can touch
export const CLEAR = [
  {box: [-4.1, 0, -7.8, 7.1, 5.6, 0.6], only: VAULT, not: STAYS},
  {box: [-4.01, 4.5, -7.66, 7.01, 4.82, 0.36], only: /details1>box/}, // the ribs of the old ceiling
  {box: [-4.01, 0.05, -7.66, 7.01, 0.1, 0.36], only: /pave_collect/}, // the old paving of this room only
  {box: [-1.8, 0, -3.42, 4.8, 1.85, -3.05], only: /fit1>/, not: STAYS}, // front of the cabinet with its cards. Its back is a stocked shelf
  {box: [-1.7, 1.4, -4.2, 4.7, 1.9, -3.1], only: /fit1>box/}, // its top board
  {box: [1.1, 1.55, -3.8, 1.9, 2.3, -3.5], only: /fit1>(post|box)/}, // the round sign that carried the old wheel
  {box: [1.4, 0.2, -3.8, 1.6, 1.9, -3.4], only: /fit1>box/}, // its middle partition
  {box: [-1.8, 0, -4.2, -1.465, 1.9, -3.05], only: /fit1>box/}, // its ends
  {box: [4.465, 0, -4.2, 4.8, 1.9, -3.05], only: /fit1>box/},
  {box: [-2.8, 0, -7.4, 5.8, 3.4, -6.5], only: SHELF}, // the rear shelf with its frames and crest
  {box: [-1.8, 0, -4.2, 4.8, 1.9, -3.446], only: SHELF}, // the shelf on the back of the cabinet. The cards of the collectors stay
  {box: [-1.8, 0, -4.2, -1.5, 1.9, -3.05], only: /shelf (light|cards)/}, // lit ends of the old cabinet
  {box: [4.5, 0, -4.2, 4.8, 1.9, -3.05], only: /shelf (light|cards)/},
  {box: [5.75, 0, -3.2, 6.45, 2.7, -0.1], only: SHELF}, // the shelf at the east opening
  {box: [5.7, 0.7, -3.3, 6.6, 2.8, -0.05], only: /Green · finds 1/}, // and the plant on it
]
export const INSIDE = [-4, 0, -7.6, 7, 4.8, 1.3]
