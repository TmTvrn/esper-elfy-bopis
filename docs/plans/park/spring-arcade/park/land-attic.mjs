// Level 2, the Attic: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {trail} from './attic-trail.mjs'
import {cloudParts} from './attic-cloud.mjs'
import {fronts} from './attic-fronts.mjs'
export function landAttic(){trail();cloudParts();fronts()}
