// Level 2: the call list of everything built on the upper floor in the present plan's own coordinates, so nothing built from here
// is carried by relocate.mjs. The call order is the drawing order.
import {trail} from './orchard-trail/trail-giant-and-camp.mjs'
import {cloudParts} from './cloud-garden/quiet-garden.mjs'
import {fronts} from './attic/shop-portals.mjs'
import {cast} from './cloud-garden/choir-conductor-and-weaver.mjs'
import {orchard} from './orchard-trail/bark-walls-and-root-theatre.mjs'
import {lived} from './attic/lived-in-details.mjs'
import {tideMotion} from '../motion/tidekeeper.mjs'
import {falls} from '../building/spring-surrounds.mjs'
import {eye} from '../building/spring-ceiling.mjs'
import {acts} from './attic/turn-of-the-tide-acts.mjs'
import {walls} from './attic/wall-scenes.mjs'
import {gather} from '../core/lean-builder.mjs'
import {evening} from './attic/great-lamps.mjs'
import {corners} from './attic/wall-corners.mjs'
import {runway} from './cloud-garden/dress-runway.mjs'
import {geodeDoor} from './cloud-garden/geode-door.mjs'
export function landAttic(){trail();cloudParts();fronts();cast();orchard();falls();eye();lived();walls();acts();evening();corners();geodeDoor();runway();gather();tideMotion()}
