// Scene 30 — Paper Lane: folded-paper gables, accordion-pleated origami awnings,
// print-shop storefronts, brass paper-cutting roller press archway, and hanging folded-paper star lanterns.
import {finishedRoom} from '../../../style/pbr/finished-room.mjs'
import * as shell from './shell.mjs'
import * as gables from './gables.mjs'
import * as awnings from './awnings.mjs'
import * as storefronts from './storefronts.mjs'
import * as props from './props.mjs'
import {LIGHT} from './light.mjs'
export {LENS, KEY} from './light.mjs'

export const ORIGIN = [0.77, 12.08, -6.05]
export const PIECES = {shell, gables, awnings, storefronts, props}
export const {build, warm, light} = finishedRoom({
  name: 'Paper Lane',
  origin: ORIGIN,
  shade: [-4.4, -0.1, -3.4, 18.4, 6.4, 7.0],
  eye: [6.5, 2.2, 1.8],
  pieces: PIECES,
  light: LIGHT,
})

// What the park clears inside Paper Lane's corridor (Level 2 Attic) and where the room's own lens applies.
export const CLEAR = [
  {box: [-4.4, -0.2, -3.4, 18.4, 6.4, 7.0], only: /paper lane|pave_paper|archways/i, not: /try/},
  {box: [-4.2, -0.2, -3.2, 18.2, 0.15, 6.8], only: /lid2|shell2|floor/i},
]
export const INSIDE = [-4.0, -0.2, -3.0, 18.0, 6.2, 6.6]
