// Station north of the spring and east of x 13: the north departments, Tumble Yard, Skyway, the Rail door: everything modelled new for the present plan. Coordinates here are the plan's own (layout.json), so nothing in
// this file is carried by relocate.mjs. Draw with the kit in park/kit.mjs or with group()/box() from ../model.mjs.
import {ctx} from '../core/scene-context.mjs'
import {canyon} from './switchyard/canyon-hall.mjs'
import {tumble} from './tumble-yard/soft-play.mjs'
import {linings} from './switchyard/shop-interior-linings.mjs'
import {yard} from './switchyard/turntable-court.mjs'
import {under} from './diggings/sleeping-mech.mjs'
import {ink} from './ink-arcade/print-shop.mjs'
import {games} from './game-night/game-room.mjs'
import {gate} from './star-post/east-gate.mjs'
import {extras} from './switchyard/canyon-corners.mjs'
import {acts} from './station-north/turn-of-the-tide-acts.mjs'
import {rooms} from './switchyard/wheel-bench-and-departures.mjs'
import {reliefs} from './switchyard/yard-wall-reliefs.mjs'
import {far} from './switchyard/signal-bridge.mjs'
import {surveyWall} from './diggings/survey-wall.mjs'
import {marks} from './switchyard/signal-keeper.mjs'
export function landNorth(){
 linings();canyon();yard();under();ink();games();gate();tumble();extras();rooms();reliefs();far();surveyWall();marks();acts()
}
