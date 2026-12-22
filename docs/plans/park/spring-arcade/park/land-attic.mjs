// Level 2, the Attic: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {trail} from './attic-trail.mjs'
import {cloudParts} from './attic-cloud.mjs'
import {fronts} from './attic-fronts.mjs'
import {cast} from './attic-cast.mjs'
import {orchard} from './attic-orchard.mjs'
import {lived} from './attic-lived.mjs'
import {tideMotion} from './tide-motion.mjs'
import {falls} from './falls.mjs'
import {eye} from './attic-eye.mjs'
import {acts} from './attic-acts.mjs'
import {walls} from './attic-walls.mjs'
import {gather} from './attic-lean.mjs'
import {evening} from './attic-evening.mjs'
import {corners} from './attic-corners.mjs'
import {runway} from './attic-runway.mjs'
import {geodeDoor} from './attic-geode.mjs'
export function landAttic(){trail();cloudParts();fronts();cast();orchard();falls();eye();lived();walls();acts();evening();corners();geodeDoor();runway();gather();tideMotion()}
