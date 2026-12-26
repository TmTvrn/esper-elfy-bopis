// The finished Game Night · Dice Door, one file for each set piece.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as floor from './floor.mjs'
import * as arch from './arch.mjs'
import * as room from './room.mjs'
import * as tables from './tables.mjs'
import * as cast from './cast.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [-0.3, 0.08, -71.4]
export const PIECES = {floor, arch, room, tables, cast}
export const {build, warm, light} = finishedRoom({
  name: 'Game Night',
  origin: ORIGIN,
  shade: [-5.5, -0.3, -12.5, 5.5, 5.2, 1.0],
  eye: [0, 1.8, -5.5],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-5.2, -0.3, -12.5, 5.2, 5.2, 0.5], only: /Game Night|north_hexstool|shell0/, not: /try/},
]
export const INSIDE = [-4.6, -0.2, -11.8, 4.6, 4.8, 0.2]
