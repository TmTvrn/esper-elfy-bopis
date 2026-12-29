// The finished Goo Falls, one file for each set piece. finished-room.mjs puts it together, studio/scene/README.md says how to work on it.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as floor from './floor.mjs'
import * as cave from './cave.mjs'
import * as pipes from './pipes.mjs'
import * as monster from './monster.mjs'
import * as hand from './hand.mjs'
import * as tank from './tank.mjs'
import * as falls from './falls.mjs'
import * as nightsilk from './nightsilk.mjs'
import * as lamps from './lamps.mjs'
import * as cabinet from './cabinet.mjs'
import * as cups from './cups.mjs'
import * as stories from './stories.mjs'
import * as gloop from './gloop.mjs'
import * as aisle from './aisle.mjs'
import * as friends from './friends.mjs'
import * as quiver from './quiver.mjs'
import {joined} from '../../../style/pbr/joined.mjs'
import {dropUnseen} from '../../../style/pbr/unseen.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-32.4, 0, -19.6]
/** Where the eyes of guests can be, in the room's own frame. */
const EYES = [-3.6, 0.3, -17.6, 3.3, 2.6, 7]
export const PIECES = {floor, cave, pipes, monster, hand, tank, falls, nightsilk, lamps, cabinet, cups, stories, gloop, aisle, friends, quiver}
const room = finishedRoom({name: 'Goo Falls', origin: ORIGIN, shade: [-7.6, -0.1, -18, 4.4, 8, 1.8], eye: [-1.4, 1.7, -5], pieces: PIECES, light: LIGHT})
export const {warm, light} = room
/** apart: leave the pieces whole, for the workbench. */
export const build = (only, apart) => {
  const group = room.build(only)
  if (!!apart) dropUnseen(group, EYES) // a piece drawn alone from behind stays whole
  return apart ? group : joined(group, {tones: true})
}

// What the park takes away here, in the room's own frame, and where the camera has to stand for the room's own lens.
const STAYS = /people|fig_|walkers|guest_|plinth_|podium_|map_|bin|safety|signs_|perch|fit0|packs|logo|Logos|details0|Mondomold|Mothgoo|Quantum|spout_|jelly_|end wall|streets|structure|artToys|toys30|curio0|lagoon0/
const OLD = /sluice0|goo0|moves0|water|glow/
export const CLEAR = [
  {box: [-7.7, -0.05, -16.6, 4.4, 10.9, 0.5], only: /Light shafts/}, // a green haze over everything; the room has beams of its own
  {box: [-7.7, -0.05, -10, 0.66, 1.76, 0.5], only: OLD, not: STAYS}, // grating and tank up to the brim of Quiver Glop
  {box: [-7.7, -0.05, -16.6, 0.66, 1.76, -12.3], only: OLD, not: STAYS},
  {box: [-7.7, -0.05, -12.3, 0.66, 1.2, -10], only: OLD, not: STAYS}, // Quiver Glop stands on the tank here and stays
  {box: [-7.7, 1.76, -10, 0.66, 5.95, 0.5], only: OLD, not: STAYS}, // monster and hand
  {box: [-7.7, 1.76, -16.6, 0.66, 5.95, -12.3], only: OLD, not: STAYS},
  {box: [-7.7, 1.2, -12.65, -4.06, 5, -9.8], only: OLD, not: STAYS}, // the old goo round Quiver Glop
  {box: [-4.07, 1.1, -10.6, -3.5, 5, -9.8], only: OLD, not: STAYS},
  {box: [-4.07, 1.1, -12.65, -3.5, 5, -11.7], only: OLD, not: STAYS},
  {box: [-4.07, 1.58, -11.7, -3.5, 5, -10.6], only: OLD, not: STAYS},
  {box: [-3.79, 1.1, -11.7, -3.5, 1.6, -10.6], only: /artGoo/, not: STAYS},
  {box: [-4.07, 1.1, -11.7, -3.5, 1.6, -10.6], only: /goo0>(seed|round|band|dome)|moves0|water/, not: STAYS}, // and round its sign, whose board and posts stay
  {box: [-7.7, 1.2, -16.9, 4.4, 10.9, 0.5], only: /sluice0|water/, not: STAYS}, // pipes, lamps, slot
  {box: [0.4, -0.05, -14.3, 3.2, 6.6, -0.4], only: /Nightsilk|goo0|moves0/, not: STAYS}, // trough, wave, vat
  {box: [2.9, -0.05, -5.95, 4.3, 3.75, -2.4], only: /Nightsilk/, not: STAYS}, // cabinet
  {box: [-3.76, -0.05, -16.4, 0.3, 0.1, 0.5], only: /Mondomold/}, // its painted arrow would shine up through our grating
  {box: [-7.7, -0.05, -16.6, 0.66, 5.95, 0.5], only: /goo jaw|Goo Sluice · lump/},
  // slivers of old goo in the name sign of Quiver Glop. The sign itself is a sheet at x -3.82 with the same name, so both boxes stop short of it
  {box: [-4.4, 0.9, -11.75, -3.828, 1.85, -10.3], only: /artGoo:goo0$/},
  {box: [-3.812, 0.9, -11.75, -3.6, 1.85, -10.3], only: /artGoo:goo0$/},
  {box: [-3.83, 0.9, -11.06, -3.81, 1.39, -11.02], only: /artGoo:goo0$/},
  {box: [-5.3, 1.4, -12, -4.2, 4, -10.3], only: /jelly_gardener/}, // Quiver Glop himself, built anew in quiver.mjs
  // what the old pipes and the old case left behind on the right: collars that hold nothing, rings, bolts, posts and the old name
  {box: [0.3, 3.45, -16.6, 4.3, 5.6, 0.5], only: /goo0/, not: STAYS},
  {box: [-7.6, 4.2, -16.6, 0.66, 5.6, 0.5], only: /goo0/, not: STAYS},
  {box: [-4.6, 5.6, -16.6, 1.4, 10.9, 0.5], only: /goo0/, not: STAYS}, // hoops and light discs that float in the slot
  {box: [2.9, -0.05, -6.6, 4.3, 3.75, -1.6], only: /Nightsilk/, not: STAYS},
  {box: [3.1, -0.05, -5.95, 4.3, 3.75, -2.45], only: /goo0/, not: STAYS},
  {box: [3.1, 2.1, -6.1, 4.3, 3.75, -2], only: /goo0/, not: STAYS},
  {box: [3.8, 2.15, -3.75, 3.95, 2.95, -3.05], only: /fit0/}, // the round mark of the old shelf, which the cabinet cuts in half
  {box: [3.3, 2.05, -6, 4.1, 2.6, -0.8], only: /fit0>stone/}, // green lumps on the shelf beside the cabinet
  // figures and stands built anew: the picture goes, name plates, touch areas and falls stay
  {box: [-3.8, -0.05, -4.2, -2.4, 3.2, -2.7], only: /fig_geyser/},
  {box: [-3.8, -0.05, -4.2, -2.4, 0.62, -2.7], only: /plinth_/},
  {box: [-3.8, -0.05, -2, -1.195, 2.6, 0.8], only: /podium_pipe|fig_big_gloop/},
  {box: [-3.8, -0.05, -12.6, -2.66, 0.6, -7], only: /plinth_/},
  {box: [-3.8, 0.3, -12.6, -2.4, 2.4, -7], only: /fig_(wrack|plasmo)/},
]
export const INSIDE = [-7.4, 0, -17.5, 4.2, 5.6, 0.2]
