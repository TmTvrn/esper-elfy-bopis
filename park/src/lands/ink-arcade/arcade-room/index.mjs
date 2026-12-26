// Finished Ink Arcade room: Brush-Stroke Spirits, Great Printing Press & Ink-Block Booths,
// Studio Print Counter & Paper Imp, and Paper-Fold Gallery with origami mountain & lanterns.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as booths from './booths.mjs'
import * as counter from './counter.mjs'
import * as gallery from './gallery.mjs'
import * as spirits from './spirits.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [14.4, 0.08, -57.6]
export const PIECES = {shell, booths, counter, gallery, spirits}
export const {build, warm, light} = finishedRoom({
  name: 'Ink Arcade',
  origin: ORIGIN,
  shade: [-0.8, -0.1, -8.6, 8.8, 8.0, 2.0],
  eye: [4.6, 2.4, -3.8],
  pieces: PIECES,
  light: LIGHT,
})

const OLD = /Ink Arcade|print-shop|print-counter|stencil|doodlevolt/i
export const CLEAR = [
  {box: [-0.8, -0.2, -8.8, 9.0, 8.4, 2.0], only: OLD},
  {box: [0.4, 0.02, -8.6, 8.8, 8.2, 1.8], only: /shell0|lid0|details0/},
]
export const INSIDE = [-0.6, 0, -8.5, 8.7, 7.9, 1.8]
