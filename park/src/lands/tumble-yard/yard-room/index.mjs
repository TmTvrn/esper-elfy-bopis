// Finished Tumble Yard — indoor soft-play yard with Mendmoss, stepped tower
// & ball run, climbing wall (no unrequested sign), and pear lantern.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as architecture from './architecture.mjs'
import * as tower from './tower.mjs'
import * as mendmoss from './mendmoss.mjs'
import * as playzone from './playzone.mjs'
import * as props from './props.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [31.0, 0.0, 25.8]
export const PIECES = {architecture, tower, mendmoss, playzone, props}
export const {build, warm, light} = finishedRoom({
  name: 'Tumble Yard',
  origin: ORIGIN,
  shade: [-6.0, -0.2, 0.5, 6.0, 5.5, 10.5],
  eye: [0.1, 1.85, 0.5],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-6.0, -0.2, 0.5, 6.0, 5.5, 10.5], only: /Tumble|Grove|yard/i},
]
export const INSIDE = [-6.0, -0.2, 0.5, 6.0, 5.5, 10.5]
