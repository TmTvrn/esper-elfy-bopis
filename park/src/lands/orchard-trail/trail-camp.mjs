// The trail camp in and beside the High Orchard on level 2, and its level-0 cart lane markings. Coordinates: x, height, north (plan metres).
import {ctx} from '../../core/scene-context.mjs'
import {GN} from './camp-kit.mjs'
import {twinmoon} from './twinmoon-ridge.mjs'
import {fuzzwick} from './fuzzwick-camp.mjs'
import {tallymark} from './tallymark-rack.mjs'
import {plants} from './bloom-beds.mjs'
import {packs} from './daypacks.mjs'
import {cartLane} from './cart-lane-markings.mjs'

export default function buildTrailCamp(){
 cartLane()
 ctx.group(GN)
 twinmoon();fuzzwick();tallymark();plants();packs()
}
export {daypack} from './daypacks.mjs' // forward
