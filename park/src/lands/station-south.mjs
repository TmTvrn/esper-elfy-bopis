// Station from the front door to the spring: the Keel, the Post Office, guest care, Pipe Row, the Lagoon: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {frontKeel} from './tide-court/keel-entrance.mjs'
import {frontPost} from './star-post/post-office.mjs'
import {frontCare} from './star-post/care-court.mjs'
import {frontGlass} from '../outdoors/road-front-windows.mjs'
import {frontOut} from '../outdoors/way-to-the-cars.mjs'
import {frontLagoon} from './tide-court/lagoon-mural.mjs'
import {frontFigures} from '../people/figure-name-plates.mjs'
import {frontStore} from './star-post/lost-and-found.mjs'
import {frontStairs} from '../building/south-east-stair-hall.mjs'
import {frontRock} from '../outdoors/front-cliff-spring.mjs'
import {frontFar} from './pipe-row/clean-water-gauges.mjs'
import {frontPickup} from './star-post/pickup-counter.mjs'
import {frontPipe} from './pipe-row/settling-run.mjs'
import {frontAid} from './star-post/first-aid-room.mjs'
import {frontDrive} from '../outdoors/drive-up-guests.mjs'
import {green} from '../building/greenery.mjs'
import {geode} from '../outdoors/geode-gate.mjs'
export function landFront(){
 frontKeel();frontPost();frontPipe();frontGlass();frontCare();frontOut();frontLagoon();frontFigures();frontStore();frontStairs();frontPickup();frontFar();frontRock();geode();frontAid();frontDrive();green()
}
