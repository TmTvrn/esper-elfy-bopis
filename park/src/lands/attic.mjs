// Level 2, the Attic: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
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
