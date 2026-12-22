// Station from the front door to the spring: the Keel, the Post Office, guest care, Pipe Row, the Lagoon: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {frontKeel} from './front-keel.mjs'
import {frontPost} from './front-post.mjs'
import {frontGlass} from './front-glass.mjs'
import {frontPipe} from './front-pipe.mjs'
export function landFront(){
 frontKeel();frontPost();frontPipe();frontGlass()
}
