// The ceiling of the Little Lagoon: the sign, the ripple window, three hanging bulbs, and the faceted roof up to the back wall.
import {Set3} from '../../../style/pbr/kit.mjs'
import {sign} from './ceiling/sign.mjs'
import {frame, water} from './ceiling/window.mjs'
import {bulbs} from './ceiling/bulbs.mjs'
import {roof} from './ceiling/roof.mjs'

export const ready = true
export function build() {
  const s = new Set3('ceiling')
  sign(s)
  frame(s)
  bulbs(s)
  roof(s)
  s.own(water())
  return {group: s.finish()} // the water moves by the room's clock
}
