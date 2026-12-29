// Finished Opal Atelier — the jewelry counter (Scene 23, view artAtelierCounter).
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as architecture from './architecture.mjs'
import * as counter from './counter.mjs'
import * as niches from './niches.mjs'
import * as tree from './tree.mjs'
import * as displays from './displays.mjs'
import * as signs from './signs.mjs'
import * as guests from './guests.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [37.6, 12.08, 31.2]
export const PIECES = {architecture, counter, niches, tree, displays, signs, guests}
export const {build, warm, light} = finishedRoom({
  name: 'Opal Atelier',
  origin: ORIGIN,
  shade: [-1.5, -0.2, -3.5, 4.5, 4.0, 3.5],
  eye: [0.5, 1.62, 0],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-1.5, -0.2, -3.5, 4.5, 4.0, 3.5], only: /Opal Atelier|Glass Grove|jewelry2/i},
]
export const INSIDE = [-1.5, -0.2, -3.5, 4.5, 3.8, 3.5]
