// Station from the front door to the spring: the Keel, the Post Office, guest care, Pipe Row, the Lagoon: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {frontKeel} from './front-keel.mjs'
import {frontPost} from './front-post.mjs'
import {frontCare} from './front-care.mjs'
import {frontGlass} from './front-glass.mjs'
import {frontOut} from './front-out.mjs'
import {frontLagoon} from './front-lagoon.mjs'
import {frontFigures} from './front-figures.mjs'
import {frontStore} from './front-store.mjs'
import {frontStairs} from './front-stairs.mjs'
import {frontRock} from './front-rock.mjs'
import {frontFar} from './front-far.mjs'
import {frontPickup} from './front-pickup.mjs'
import {frontPipe} from './front-pipe.mjs'
import {frontAid} from './front-aid.mjs'
import {frontDrive} from './front-drive.mjs'
import {green} from './green.mjs'
import {geode} from './geode.mjs'
export function landFront(){
 frontKeel();frontPost();frontPipe();frontGlass();frontCare();frontOut();frontLagoon();frontFigures();frontStore();frontStairs();frontPickup();frontFar();frontRock();geode();frontAid();frontDrive();green()
}
