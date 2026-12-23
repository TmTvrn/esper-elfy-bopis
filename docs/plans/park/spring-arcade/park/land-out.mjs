// Outdoors: the mountain front, plaza, parking, Drive Up, pond and tram: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {ctx} from '../model.mjs'
import {mountain} from './mountain.mjs'
import {shelfwalk} from './shelfwalk.mjs'
import {railscreen} from './railscreen.mjs'
import {smell} from './smell.mjs'
import {shore} from './shore.mjs'
import {lake} from './lake.mjs'
import {lakelife} from './lakelife.mjs'
import {line} from './line.mjs'
import {hills} from './hills.mjs'
import {roofs} from './roofs.mjs'
import {rail} from './rail.mjs'
import {carpark} from './carpark.mjs'
import {palace} from './palace.mjs'
import {spiral} from './spiral.mjs'
import {paths} from './paths.mjs'
import './props-out.mjs'
import './folk.mjs'
export function landOut(){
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
