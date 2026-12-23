// Outdoors: the mountain front, plaza, parking, Drive Up, pond and tram: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {mountain} from '../building/mountain.mjs'
import {shelfwalk} from './cliff-rooms.mjs'
import {railscreen} from './freight-yard-screen.mjs'
import {smell} from '../props/smell-post.mjs'
import {shore} from './shore.mjs'
import {lake} from './lake.mjs'
import {lakelife} from './lake-life.mjs'
import {line} from './night-circuit-beam.mjs'
import {hills} from './bay-islands.mjs'
import {roofs} from '../building/old-roof.mjs'
import {rail} from './rail-station.mjs'
import {carpark} from './car-park.mjs'
import {palace} from './building-front.mjs'
import {spiral} from './spiral-garden.mjs'
import {paths} from './garden-paths.mjs'
import './landscape-kit.mjs'
import './story-props.mjs'
export function buildOutdoors(){
 mountain()
 shelfwalk()
 railscreen()
 smell()
 roofs()
 rail()
 carpark()
 palace()
 spiral()
 paths()
 shore()
 lake()
 lakelife()
 line()
 hills()
}
export {buildOutdoors as landOut} // forward
