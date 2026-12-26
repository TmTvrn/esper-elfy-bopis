// Scene 45 — Tide Court · Meeting Star (Ollo's Ring Seat, frontMeet, Level 0).
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as plaza from './plaza.mjs'
import * as ollo from './ollo.mjs'
import * as alcoves from './alcoves.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [19.0, 0, 9.0]
export const PIECES = {plaza, ollo, alcoves}
export const {build, warm, light} = finishedRoom({
  name: 'Tide Court · Meeting Star',
  origin: ORIGIN,
  shade: [-10, -0.4, -10, 10, 7, 10],
  eye: [-5.0, 1.62, 5.9],
  pieces: PIECES,
  light: LIGHT,
})

export const CLEAR = [
  {box: [-10, -0.4, -10, 10, 7, 10], only: /Care court|meeting star|FIRST AID|CALM ROOM|MEET HERE/i},
]
export const INSIDE = [-10, -0.4, -10, 10, 7, 10]
